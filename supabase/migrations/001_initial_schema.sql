-- ============================================================================
-- AFRICANS CHEMICAL — Initial PostgreSQL Schema Migration
-- Compatible with Supabase PostgreSQL 15+
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enumerations
DO $$ BEGIN
  CREATE TYPE app_role AS ENUM ('OWNER', 'ADMIN', 'EDITOR', 'VIEWER');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE product_record_status AS ENUM (
    'DRAFT',
    'PENDING_REVIEW',
    'APPROVED_FOR_INTERNAL_RECORDS',
    'ARCHIVED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE risk_summary_level AS ENUM ('LOW', 'MEDIUM', 'HIGH');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE sds_document_status AS ENUM (
    'CURRENT',
    'EXPIRING_SOON',
    'EXPIRED',
    'NEEDS_REVIEW'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE enquiry_status AS ENUM ('NEW', 'IN_REVIEW', 'RESPONDED', 'ARCHIVED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. profiles (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  department TEXT DEFAULT 'Operations',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 2. user_roles
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'VIEWER',
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);

CREATE TRIGGER trg_user_roles_updated_at
  BEFORE UPDATE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 3. product_categories (Internal classification taxonomy)
CREATE TABLE IF NOT EXISTS public.product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_am TEXT NOT NULL,
  description_en TEXT DEFAULT '',
  description_am TEXT DEFAULT '',
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_product_categories_updated_at
  BEFORE UPDATE ON public.product_categories
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 4. safety_documents (Confidential SDS & compliance records in private Storage)
CREATE TABLE IF NOT EXISTS public.safety_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_title TEXT NOT NULL,
  document_code TEXT NOT NULL UNIQUE,
  storage_bucket TEXT NOT NULL DEFAULT 'safety-documents',
  storage_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
  issue_date DATE NOT NULL,
  review_date DATE NOT NULL,
  status sds_document_status NOT NULL DEFAULT 'NEEDS_REVIEW',
  classification_source TEXT NOT NULL,
  review_notes TEXT DEFAULT '',
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_safety_documents_status ON public.safety_documents(status);

CREATE TRIGGER trg_safety_documents_updated_at
  BEFORE UPDATE ON public.safety_documents
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 5. internal_products (Strictly private internal records; never public)
CREATE TABLE IF NOT EXISTS public.internal_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_name TEXT NOT NULL,
  internal_code TEXT NOT NULL UNIQUE,
  category_id UUID REFERENCES public.product_categories(id) ON DELETE RESTRICT,
  product_type TEXT NOT NULL,
  general_description TEXT NOT NULL,
  supplier_info TEXT NOT NULL,
  product_image_path TEXT,
  supporting_doc_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  primary_sds_id UUID REFERENCES public.safety_documents(id) ON DELETE SET NULL,
  status product_record_status NOT NULL DEFAULT 'DRAFT',
  internal_notes TEXT DEFAULT '',
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internal_products_status ON public.internal_products(status);
CREATE INDEX IF NOT EXISTS idx_internal_products_category ON public.internal_products(category_id);

CREATE TRIGGER trg_internal_products_updated_at
  BEFORE UPDATE ON public.internal_products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 6. product_classifications (GHS formal categories + SDS-backed risk summary)
CREATE TABLE IF NOT EXISTS public.product_classifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.internal_products(id) ON DELETE CASCADE,
  sds_document_id UUID REFERENCES public.safety_documents(id) ON DELETE SET NULL,
  ghs_hazard_categories JSONB NOT NULL DEFAULT '[]'::jsonb,
  ghs_pictograms JSONB NOT NULL DEFAULT '[]'::jsonb,
  signal_word TEXT CHECK (signal_word IN ('DANGER', 'WARNING', 'NONE')),
  risk_summary risk_summary_level NOT NULL,
  risk_rationale TEXT NOT NULL,
  classification_source TEXT NOT NULL,
  verification_date DATE NOT NULL,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id)
);

CREATE INDEX IF NOT EXISTS idx_product_classifications_risk ON public.product_classifications(risk_summary);

CREATE TRIGGER trg_product_classifications_updated_at
  BEFORE UPDATE ON public.product_classifications
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 7. equipment_items (Public non-chemical informational showcase)
CREATE TABLE IF NOT EXISTS public.equipment_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en TEXT NOT NULL,
  name_am TEXT NOT NULL,
  category_en TEXT NOT NULL,
  category_am TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_am TEXT NOT NULL,
  image_url TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_equipment_published ON public.equipment_items(is_published, sort_order);

CREATE TRIGGER trg_equipment_items_updated_at
  BEFORE UPDATE ON public.equipment_items
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 8. news_posts (Public bilingual announcements managed by admins)
CREATE TABLE IF NOT EXISTS public.news_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_am TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  summary_am TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_am TEXT NOT NULL,
  category_en TEXT NOT NULL DEFAULT 'Company Announcement',
  category_am TEXT NOT NULL DEFAULT 'የኩባንያ ማስታወቂያ',
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_news_posts_published ON public.news_posts(is_published, published_at DESC);

CREATE TRIGGER trg_news_posts_updated_at
  BEFORE UPDATE ON public.news_posts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 9. general_enquiries (Corporate contact submissions — non-order enquiries only)
CREATE TABLE IF NOT EXISTS public.general_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  organization TEXT DEFAULT '',
  phone_or_contact TEXT NOT NULL,
  enquiry_topic TEXT NOT NULL CHECK (enquiry_topic IN ('COMPANY_INFO', 'BUSINESS_PARTNERSHIP', 'GENERAL_WEBSITE')),
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  preferred_language TEXT NOT NULL DEFAULT 'am' CHECK (preferred_language IN ('am', 'en')),
  status enquiry_status NOT NULL DEFAULT 'NEW',
  internal_notes TEXT DEFAULT '',
  handled_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_general_enquiries_status ON public.general_enquiries(status, created_at DESC);

CREATE TRIGGER trg_general_enquiries_updated_at
  BEFORE UPDATE ON public.general_enquiries
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 10. activity_logs (Immutable audit trail for OWNER/ADMIN review)
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL,
  actor_role app_role NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.activity_logs(created_at DESC);

-- 11. company_settings (Single-row editable corporate metadata)
CREATE TABLE IF NOT EXISTS public.company_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  company_name TEXT NOT NULL DEFAULT 'AFRICANS CHEMICAL',
  location_en TEXT NOT NULL DEFAULT 'Addis Ababa, Ethiopia — Merkato, Sebategna area, Y.Z Building',
  location_am TEXT NOT NULL DEFAULT 'አዲስ አበባ፣ ኢትዮጵያ — መርካቶ፣ ሰባተኛ አካባቢ፣ ዋይ.ዜድ (Y.Z) ሕንፃ',
  overview_en TEXT NOT NULL DEFAULT '',
  overview_am TEXT NOT NULL DEFAULT '',
  mission_en TEXT NOT NULL DEFAULT '',
  mission_am TEXT NOT NULL DEFAULT '',
  vision_en TEXT NOT NULL DEFAULT '',
  vision_am TEXT NOT NULL DEFAULT '',
  contact_email TEXT DEFAULT '',
  contact_phone TEXT DEFAULT '',
  office_hours_en TEXT DEFAULT '',
  office_hours_am TEXT DEFAULT '',
  default_language TEXT NOT NULL DEFAULT 'am' CHECK (default_language IN ('am', 'en')),
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_company_settings_updated_at
  BEFORE UPDATE ON public.company_settings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Insert default company settings row (missing fields remain blank & editable in Admin)
INSERT INTO public.company_settings (id, company_name, location_en, location_am)
VALUES (
  1,
  'AFRICANS CHEMICAL',
  'Addis Ababa, Ethiopia — Merkato, Sebategna area, Y.Z Building',
  'አዲስ አበባ፣ ኢትዮጵያ — መርካቶ፣ ሰባተኛ አካባቢ፣ ዋይ.ዜድ (Y.Z) ሕንፃ'
)
ON CONFLICT (id) DO NOTHING;
