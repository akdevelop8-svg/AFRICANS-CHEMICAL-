-- Free-text category names are stored on equipment_items, so category_id is optional.
CREATE OR REPLACE FUNCTION public.validate_equipment_before_publish()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.publication_status::text = 'PUBLISHED' THEN
    IF COALESCE(TRIM(NEW.name_en), '') = '' OR COALESCE(TRIM(NEW.name_am), '') = '' THEN
      RAISE EXCEPTION 'Cannot publish equipment without English and Amharic names.';
    END IF;
    IF COALESCE(TRIM(NEW.category_en), '') = '' AND COALESCE(TRIM(NEW.category_am), '') = '' THEN
      RAISE EXCEPTION 'Cannot publish equipment without a category name.';
    END IF;
    IF COALESCE(TRIM(NEW.image_url), '') = '' THEN
      RAISE EXCEPTION 'Cannot publish equipment without a unique product image.';
    END IF;
    IF EXISTS (
      SELECT 1 FROM public.equipment_items existing
      WHERE existing.id <> NEW.id
        AND LOWER(TRIM(existing.image_url)) = LOWER(TRIM(NEW.image_url))
    ) THEN
      RAISE EXCEPTION 'Equipment image URL must be unique across equipment items.';
    END IF;
    IF COALESCE(TRIM(NEW.short_description_en), TRIM(NEW.description_en), '') = ''
       AND COALESCE(TRIM(NEW.short_description_am), TRIM(NEW.description_am), '') = '' THEN
      RAISE EXCEPTION 'Cannot publish equipment without a short description in either language.';
    END IF;
    IF COALESCE(TRIM(NEW.full_description_en), '') = ''
       AND COALESCE(TRIM(NEW.full_description_am), '') = '' THEN
      RAISE EXCEPTION 'Cannot publish equipment without a full description in either language.';
    END IF;
    IF NEW.price_etb IS NULL OR NEW.price_etb <= 0 THEN
      RAISE EXCEPTION 'Cannot publish equipment without a valid price in ETB.';
    END IF;
    IF NEW.availability IS NULL THEN
      RAISE EXCEPTION 'Cannot publish equipment without an availability status.';
    END IF;
    IF NEW.publication_confirmed IS DISTINCT FROM TRUE THEN
      RAISE EXCEPTION 'Administrator confirmation is required before publishing.';
    END IF;
    NEW.is_published := TRUE;
  ELSE
    NEW.is_published := FALSE;
  END IF;
  RETURN NEW;
END;
$$;

UPDATE public.equipment_items
SET category_id = NULL
WHERE category_id IN (
  SELECT id FROM public.equipment_categories
  WHERE slug IN ('mixing-processing', 'packaging-filling', 'transfer-metering', 'measurement-weighing')
);

DELETE FROM public.equipment_categories
WHERE slug IN ('mixing-processing', 'packaging-filling', 'transfer-metering', 'measurement-weighing');

CREATE OR REPLACE FUNCTION public.submit_equipment_purchase_request(
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_customer_email TEXT,
  p_delivery_address TEXT,
  p_order_notes TEXT,
  p_items JSONB
)
RETURNS TABLE (order_id UUID, order_number TEXT, total_etb NUMERIC, created_at TIMESTAMPTZ)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_item JSONB;
  v_equipment_id UUID;
  v_quantity INTEGER;
  v_equipment public.equipment_items%ROWTYPE;
  v_snapshots JSONB := '[]'::JSONB;
  v_total NUMERIC(12,2) := 0;
  v_order_id UUID;
  v_order_number TEXT;
  v_customer_id UUID := NULL;
  v_created_at TIMESTAMPTZ := NOW();
BEGIN
  IF LENGTH(TRIM(COALESCE(p_customer_name, ''))) < 2 OR LENGTH(TRIM(p_customer_name)) > 120 THEN
    RAISE EXCEPTION 'Enter a valid customer name.';
  END IF;
  IF LENGTH(TRIM(COALESCE(p_customer_phone, ''))) < 5 OR LENGTH(TRIM(p_customer_phone)) > 40 THEN
    RAISE EXCEPTION 'Enter a valid phone number or Telegram username.';
  END IF;
  IF LENGTH(TRIM(COALESCE(p_delivery_address, ''))) < 3 OR LENGTH(TRIM(p_delivery_address)) > 300 THEN
    RAISE EXCEPTION 'Enter a valid delivery or pickup address.';
  END IF;
  IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'A request must contain an equipment item list.';
  END IF;
  IF jsonb_array_length(p_items) < 1 OR jsonb_array_length(p_items) > 40 THEN
    RAISE EXCEPTION 'A request must contain between 1 and 40 equipment lines.';
  END IF;

  IF auth.uid() IS NOT NULL AND EXISTS (SELECT 1 FROM public.customer_profiles cp WHERE cp.id = auth.uid()) THEN
    v_customer_id := auth.uid();
  END IF;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items) LOOP
    BEGIN
      v_equipment_id := NULLIF(v_item->>'equipmentId', '')::UUID;
      v_quantity := NULLIF(v_item->>'quantity', '')::INTEGER;
    EXCEPTION WHEN invalid_text_representation THEN
      RAISE EXCEPTION 'Invalid equipment selection or quantity.';
    END;
    IF v_equipment_id IS NULL OR v_quantity IS NULL OR v_quantity < 1 OR v_quantity > 99 THEN
      RAISE EXCEPTION 'Equipment quantity must be between 1 and 99.';
    END IF;

    SELECT * INTO v_equipment
    FROM public.equipment_items
    WHERE id = v_equipment_id
      AND publication_status::TEXT = 'PUBLISHED'
      AND is_published = TRUE
      AND availability::TEXT <> 'OUT_OF_STOCK'
      AND price_etb IS NOT NULL
      AND price_etb > 0;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'One of the selected equipment items is no longer available.';
    END IF;
    IF v_equipment.availability::TEXT = 'IN_STOCK'
      AND v_equipment.stock_quantity IS NOT NULL
      AND v_quantity > v_equipment.stock_quantity THEN
      RAISE EXCEPTION 'Requested quantity exceeds available stock for equipment %.', v_equipment.sku;
    END IF;

    v_total := v_total + (v_equipment.price_etb * v_quantity);
    v_snapshots := v_snapshots || jsonb_build_array(jsonb_build_object(
      'equipment_id', v_equipment.id,
      'equipment_name_en', v_equipment.name_en,
      'equipment_name_am', v_equipment.name_am,
      'equipment_sku', COALESCE(v_equipment.sku, ''),
      'unit_price_etb', v_equipment.price_etb,
      'quantity', v_quantity,
      'line_total_etb', v_equipment.price_etb * v_quantity
    ));
  END LOOP;

  v_order_id := gen_random_uuid();
  v_order_number := 'ACQ-' || TO_CHAR(v_created_at, 'YYYYMMDD') || '-' ||
    UPPER(SUBSTRING(REPLACE(v_order_id::TEXT, '-', '') FROM 1 FOR 8));

  INSERT INTO public.equipment_orders (
    id, order_number, customer_id, customer_name, customer_email,
    customer_phone, delivery_address, order_notes, total_etb, status, created_at
  ) VALUES (
    v_order_id, v_order_number, v_customer_id, TRIM(p_customer_name),
    COALESCE(NULLIF(TRIM(p_customer_email), ''), ''),
    TRIM(p_customer_phone), TRIM(p_delivery_address),
    LEFT(COALESCE(p_order_notes, ''), 2000), v_total, 'PENDING', v_created_at
  );

  FOR v_item IN SELECT value FROM jsonb_array_elements(v_snapshots) LOOP
    INSERT INTO public.equipment_order_items (
      order_id, equipment_id, equipment_name_en, equipment_name_am,
      equipment_sku, unit_price_etb, quantity, line_total_etb
    ) VALUES (
      v_order_id, (v_item->>'equipment_id')::UUID,
      v_item->>'equipment_name_en', v_item->>'equipment_name_am',
      v_item->>'equipment_sku', (v_item->>'unit_price_etb')::NUMERIC,
      (v_item->>'quantity')::INTEGER, (v_item->>'line_total_etb')::NUMERIC
    );
  END LOOP;
  RETURN QUERY SELECT v_order_id, v_order_number, v_total, v_created_at;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_equipment_purchase_request(TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_equipment_purchase_request(TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) TO anon, authenticated;
