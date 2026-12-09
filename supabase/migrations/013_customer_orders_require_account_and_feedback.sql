-- Require signed-in ACTIVE customer accounts for equipment purchase requests.
CREATE OR REPLACE FUNCTION public.submit_equipment_purchase_request(
  p_customer_name TEXT, p_customer_phone TEXT, p_customer_email TEXT,
  p_delivery_address TEXT, p_order_notes TEXT, p_items JSONB
)
RETURNS TABLE (order_id UUID, order_number TEXT, total_etb NUMERIC, created_at TIMESTAMPTZ)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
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
  v_customer_id UUID;
  v_customer_name TEXT;
  v_customer_email TEXT;
  v_created_at TIMESTAMPTZ := NOW();
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Please sign in to your customer account before ordering.';
  END IF;
  SELECT cp.id, cp.full_name, cp.email INTO v_customer_id, v_customer_name, v_customer_email
  FROM public.customer_profiles cp
  WHERE cp.id = auth.uid() AND cp.account_status = 'ACTIVE';
  IF v_customer_id IS NULL THEN
    RAISE EXCEPTION 'An active customer account is required to place an order.';
  END IF;
  IF LENGTH(TRIM(COALESCE(p_customer_phone, ''))) < 5 OR LENGTH(TRIM(p_customer_phone)) > 40 THEN
    RAISE EXCEPTION 'Enter a valid phone number or Telegram username.';
  END IF;
  IF LENGTH(TRIM(COALESCE(p_delivery_address, ''))) < 3 OR LENGTH(TRIM(p_delivery_address)) > 300 THEN
    RAISE EXCEPTION 'Enter a valid delivery or pickup address.';
  END IF;
  IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'A request must contain an equipment item list.'; END IF;
  IF jsonb_array_length(p_items) < 1 OR jsonb_array_length(p_items) > 40 THEN RAISE EXCEPTION 'A request must contain between 1 and 40 equipment lines.'; END IF;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items) LOOP
    BEGIN
      v_equipment_id := NULLIF(v_item->>'equipmentId', '')::UUID;
      v_quantity := NULLIF(v_item->>'quantity', '')::INTEGER;
    EXCEPTION WHEN invalid_text_representation THEN RAISE EXCEPTION 'Invalid equipment selection or quantity.';
    END;
    IF v_equipment_id IS NULL OR v_quantity IS NULL OR v_quantity < 1 OR v_quantity > 99 THEN RAISE EXCEPTION 'Equipment quantity must be between 1 and 99.'; END IF;
    SELECT * INTO v_equipment FROM public.equipment_items
    WHERE id = v_equipment_id AND publication_status::TEXT = 'PUBLISHED'
      AND is_published = TRUE AND availability::TEXT <> 'OUT_OF_STOCK'
      AND price_etb IS NOT NULL AND price_etb > 0;
    IF NOT FOUND THEN RAISE EXCEPTION 'One of the selected equipment items is no longer available.'; END IF;
    IF v_equipment.availability::TEXT = 'IN_STOCK' AND v_equipment.stock_quantity IS NOT NULL AND v_quantity > v_equipment.stock_quantity THEN
      RAISE EXCEPTION 'Requested quantity exceeds available stock for equipment %.', v_equipment.sku;
    END IF;
    v_total := v_total + (v_equipment.price_etb * v_quantity);
    v_snapshots := v_snapshots || jsonb_build_array(jsonb_build_object(
      'equipment_id', v_equipment.id, 'equipment_name_en', v_equipment.name_en,
      'equipment_name_am', v_equipment.name_am, 'equipment_sku', COALESCE(v_equipment.sku, ''),
      'unit_price_etb', v_equipment.price_etb, 'quantity', v_quantity,
      'line_total_etb', v_equipment.price_etb * v_quantity
    ));
  END LOOP;

  v_order_id := gen_random_uuid();
  v_order_number := 'ACQ-' || TO_CHAR(v_created_at, 'YYYYMMDD') || '-' || UPPER(SUBSTRING(REPLACE(v_order_id::TEXT, '-', '') FROM 1 FOR 8));
  INSERT INTO public.equipment_orders (
    id, order_number, customer_id, customer_name, customer_email, customer_phone,
    delivery_address, order_notes, total_etb, status, created_at
  ) VALUES (
    v_order_id, v_order_number, v_customer_id, v_customer_name, v_customer_email,
    TRIM(p_customer_phone), TRIM(p_delivery_address), LEFT(COALESCE(p_order_notes, ''), 2000),
    v_total, 'PENDING', v_created_at
  );
  FOR v_item IN SELECT value FROM jsonb_array_elements(v_snapshots) LOOP
    INSERT INTO public.equipment_order_items (
      order_id, equipment_id, equipment_name_en, equipment_name_am, equipment_sku,
      unit_price_etb, quantity, line_total_etb
    ) VALUES (
      v_order_id, (v_item->>'equipment_id')::UUID, v_item->>'equipment_name_en',
      v_item->>'equipment_name_am', v_item->>'equipment_sku', (v_item->>'unit_price_etb')::NUMERIC,
      (v_item->>'quantity')::INTEGER, (v_item->>'line_total_etb')::NUMERIC
    );
  END LOOP;
  RETURN QUERY SELECT v_order_id, v_order_number, v_total, v_created_at;
END;
$$;
REVOKE ALL ON FUNCTION public.submit_equipment_purchase_request(TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.submit_equipment_purchase_request(TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) FROM anon;
GRANT EXECUTE ON FUNCTION public.submit_equipment_purchase_request(TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) TO authenticated;

DROP POLICY IF EXISTS "Public can send visitor or customer messages" ON public.site_messages;
CREATE POLICY "Active customers can submit feedback"
  ON public.site_messages FOR INSERT TO authenticated
  WITH CHECK (
    sender_kind = 'USER' AND recipient_target = 'ADMIN'
    AND thread_id = (SELECT auth.uid())::TEXT
    AND EXISTS (SELECT 1 FROM public.customer_profiles cp WHERE cp.id = (SELECT auth.uid()) AND cp.account_status = 'ACTIVE')
  );
