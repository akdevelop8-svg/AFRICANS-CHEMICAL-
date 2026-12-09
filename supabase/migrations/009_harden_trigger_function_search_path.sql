-- Harden the two trigger functions against mutable search_path resolution.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.validate_equipment_before_publish()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.publication_status::text = 'PUBLISHED' THEN
    IF COALESCE(TRIM(NEW.name_en), '') = '' OR COALESCE(TRIM(NEW.name_am), '') = '' THEN
      RAISE EXCEPTION 'Cannot publish equipment without English and Amharic names.';
    END IF;
    IF NEW.category_id IS NULL THEN
      RAISE EXCEPTION 'Cannot publish equipment without an assigned category.';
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
    IF COALESCE(TRIM(NEW.short_description_en), TRIM(NEW.description_en), '') = '' THEN
      RAISE EXCEPTION 'Cannot publish equipment without a short description.';
    END IF;
    IF COALESCE(TRIM(NEW.full_description_en), '') = '' THEN
      RAISE EXCEPTION 'Cannot publish equipment without a full description.';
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
