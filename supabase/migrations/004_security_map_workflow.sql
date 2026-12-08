-- ============================================================================
-- AFRICANS CHEMICAL — Additive Migration 004:
-- Equipment 6-State Workflow ('APPROVED'), Publication Completeness Trigger,
-- Verified Address (Office No. 200) & Map Pin Settings, & Unified Auth Lookup
-- Non-destructive: preserves all 001/002/003 tables, rows, and user data.
-- ============================================================================

-- 1. Extend equipment_publication_status safely with 'APPROVED'
DO $$ BEGIN
  ALTER TYPE equipment_publication_status ADD VALUE IF NOT EXISTS 'APPROVED' AFTER 'PENDING_REVIEW';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Extend equipment_items with rich description, spec, publication gate, and actor audit columns
ALTER TABLE public.equipment_items
  ADD COLUMN IF NOT EXISTS short_description_en TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS short_description_am TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS full_description_en TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS full_description_am TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS specifications_en TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS specifications_am TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS publication_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS created_by_name TEXT NOT NULL DEFAULT 'AFRICANS CHEMICAL',
  ADD COLUMN IF NOT EXISTS reviewed_by_name TEXT,
  ADD COLUMN IF NOT EXISTS approved_by_name TEXT,
  ADD COLUMN IF NOT EXISTS published_by_name TEXT,
  ADD COLUMN IF NOT EXISTS last_edited_by_name TEXT,
  ADD COLUMN IF NOT EXISTS archived_by_name TEXT;

-- Backfill existing published items safely so existing listings keep valid state
UPDATE public.equipment_items
SET
  short_description_en = CASE WHEN short_description_en = '' THEN description_en ELSE short_description_en END,
  short_description_am = CASE WHEN short_description_am = '' THEN description_am ELSE short_description_am END,
  full_description_en = CASE WHEN full_description_en = '' THEN description_en ELSE full_description_en END,
  full_description_am = CASE WHEN full_description_am = '' THEN description_am ELSE full_description_am END,
  publication_confirmed = CASE WHEN publication_status = 'PUBLISHED' THEN TRUE ELSE publication_confirmed END
WHERE short_description_en = '' OR full_description_en = '';

-- 3. Database-level completeness & duplicate-image validation trigger before publishing equipment
CREATE OR REPLACE FUNCTION public.validate_equipment_before_publish()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_equipment_before_publish ON public.equipment_items;
CREATE TRIGGER trg_validate_equipment_before_publish
  BEFORE INSERT OR UPDATE ON public.equipment_items
  FOR EACH ROW EXECUTE FUNCTION public.validate_equipment_before_publish();

-- 4. Update company_settings safely with Office No. 200 & interactive map pin fields
ALTER TABLE public.company_settings
  ADD COLUMN IF NOT EXISTS office_number TEXT NOT NULL DEFAULT 'Office No. 200',
  ADD COLUMN IF NOT EXISTS map_lat NUMERIC(9, 6) NOT NULL DEFAULT 9.031900,
  ADD COLUMN IF NOT EXISTS map_lng NUMERIC(9, 6) NOT NULL DEFAULT 38.732400,
  ADD COLUMN IF NOT EXISTS map_plus_code TEXT NOT NULL DEFAULT '2PJJ+GXC, Addis Ababa, Ethiopia';

UPDATE public.company_settings
SET
  office_number = COALESCE(NULLIF(office_number, ''), 'Office No. 200'),
  location_en = CASE
    WHEN location_en NOT ILIKE '%Office No. 200%' THEN 'Addis Ababa, Ethiopia — Merkato, Sebategna area, Y.Z Building, Office No. 200'
    ELSE location_en
  END,
  location_am = CASE
    WHEN location_am NOT LIKE '%200%' THEN 'አዲስ አበባ፣ ኢትዮጵያ — መርካቶ፣ ሰባተኛ አካባቢ፣ ዋይ.ዜድ (Y.Z) ሕንፃ፣ ቢሮ ቁጥር 200'
    ELSE location_am
  END
WHERE id = 1;

-- 5. Unified secure login identifier lookup (supports staff email/username like 'AFRICANS CHEMICAL' or customer email)
-- Returns only email so Supabase Auth still enforces password verification.
CREATE OR REPLACE FUNCTION public.resolve_login_email(p_identifier TEXT)
RETURNS TEXT AS $$
DECLARE
  v_clean TEXT := LOWER(TRIM(COALESCE(p_identifier, '')));
  v_email TEXT;
BEGIN
  IF v_clean = '' THEN
    RETURN NULL;
  END IF;

  -- Check active staff profiles by email or username (case-insensitive, e.g. 'AFRICANS CHEMICAL')
  SELECT p.email INTO v_email
  FROM public.profiles p
  JOIN public.user_roles ur ON ur.user_id = p.id
  WHERE p.is_active = TRUE
    AND (LOWER(p.email) = v_clean OR LOWER(COALESCE(p.username, '')) = v_clean)
  LIMIT 1;

  IF v_email IS NOT NULL THEN
    RETURN v_email;
  END IF;

  -- Otherwise check active customer profiles by email
  SELECT cp.email INTO v_email
  FROM public.customer_profiles cp
  WHERE cp.account_status = 'ACTIVE'
    AND LOWER(cp.email) = v_clean
  LIMIT 1;

  RETURN v_email;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public;
