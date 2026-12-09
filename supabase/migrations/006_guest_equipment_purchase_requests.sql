-- Guest requests apply only to the separate public, non-chemical equipment catalogue.
-- Prices and item descriptions are snapshotted from PostgreSQL, not trusted from the browser.

ALTER TABLE public.equipment_orders
  ALTER COLUMN customer_id DROP NOT NULL,
  ALTER COLUMN customer_email SET DEFAULT '';

ALTER TABLE public.equipment_order_items
  ADD COLUMN IF NOT EXISTS equipment_name_am TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_equipment_orders_guest_phone
  ON public.equipment_orders(customer_phone, created_at DESC);

-- Provide ordinary equipment category choices for the new Admin catalogue.
INSERT INTO public.equipment_categories
  (slug, name_en, name_am, description_en, description_am, is_archived)
VALUES
  ('mixing-processing', 'Mixing & Processing Hardware', 'የማደባለቂያ እና ማቀነባበሪያ መሣሪያዎች',
   'Stainless steel blending vessels and agitator units.', 'የአይዝጌ ብረት ማደባለቂያ ታንኮችና መሳሪያዎች።', FALSE),
  ('packaging-filling', 'Packaging & Filling Equipment', 'የማሸጊያ እና መሙያ መሣሪያዎች',
   'Bottle filling, capping, and packaging machinery.', 'የጠርሙስ መሙያ፣ መክደኛና ማሸጊያ ማሽኖች።', FALSE),
  ('transfer-metering', 'Transfer & Metering Hardware', 'የማስተላለፊያ እና መለኪያ መሣሪያዎች',
   'Transfer pumps and metering equipment.', 'የማስተላለፊያ ፓምፖችና መለኪያ መሳሪያዎች።', FALSE),
  ('measurement-weighing', 'Measurement & Weighing Systems', 'የመለኪያ እና ሚዛን ሥርዓቶች',
   'Industrial scales and weighing systems.', 'የኢንዱስትሪ ሚዛኖችና የመለኪያ ሥርዓቶች።', FALSE)
ON CONFLICT (slug) DO NOTHING;

CREATE OR REPLACE FUNCTION public.submit_equipment_purchase_request(
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_customer_email TEXT,
  p_delivery_address TEXT,
  p_order_notes TEXT,
  p_items JSONB
)
RETURNS TABLE (
  order_id UUID,
  order_number TEXT,
  total_etb NUMERIC,
  created_at TIMESTAMPTZ
)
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
  IF LENGTH(TRIM(COALESCE(p_customer_phone, ''))) < 7 OR LENGTH(TRIM(p_customer_phone)) > 24 THEN
    RAISE EXCEPTION 'Enter a valid contact phone number.';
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

  IF auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.customer_profiles cp WHERE cp.id = auth.uid()
  ) THEN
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

    SELECT *
      INTO v_equipment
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
      v_order_id,
      (v_item->>'equipment_id')::UUID,
      v_item->>'equipment_name_en',
      v_item->>'equipment_name_am',
      v_item->>'equipment_sku',
      (v_item->>'unit_price_etb')::NUMERIC,
      (v_item->>'quantity')::INTEGER,
      (v_item->>'line_total_etb')::NUMERIC
    );
  END LOOP;

  RETURN QUERY SELECT v_order_id, v_order_number, v_total, v_created_at;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_equipment_purchase_request(TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_equipment_purchase_request(TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) TO anon, authenticated;
