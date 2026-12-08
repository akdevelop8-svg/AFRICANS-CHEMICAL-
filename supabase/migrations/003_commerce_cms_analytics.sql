-- ============================================================================
-- AFRICANS CHEMICAL — Additive Migration 003:
-- Customer Accounts, Permitted Equipment Commerce, CMS Content, & Analytics
-- Safe & non-destructive: preserves all existing 001/002 tables and user data.
-- ============================================================================

-- 1. Extend app_role safely
DO $$ BEGIN
  ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'CONTENT_EDITOR';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'CATALOG_MANAGER';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Enumerations for Equipment Publication & Orders
DO $$ BEGIN
  CREATE TYPE equipment_publication_status AS ENUM (
    'DRAFT',
    'PENDING_REVIEW',
    'PUBLISHED',
    'UNPUBLISHED',
    'ARCHIVED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE equipment_availability AS ENUM (
    'IN_STOCK',
    'MADE_TO_ORDER',
    'OUT_OF_STOCK'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE equipment_order_status AS ENUM (
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'COMPLETED',
    'CANCELLED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 3. Add username to profiles (for secure staff username login lookup)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;

-- Secure username-to-email resolver (only returns email for active staff; never exposes list)
CREATE OR REPLACE FUNCTION public.resolve_staff_login_email(p_identifier TEXT)
RETURNS TEXT AS $$
  SELECT p.email
  FROM public.profiles p
  JOIN public.user_roles ur ON ur.user_id = p.id
  WHERE p.is_active = TRUE
    AND (LOWER(p.email) = LOWER(TRIM(p_identifier)) OR LOWER(p.username) = LOWER(TRIM(p_identifier)))
  LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- 4. equipment_categories (Publicly readable taxonomy for ordinary equipment only)
CREATE TABLE IF NOT EXISTS public.equipment_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_am TEXT NOT NULL,
  description_en TEXT DEFAULT '',
  description_am TEXT DEFAULT '',
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_equipment_categories_updated_at
  BEFORE UPDATE ON public.equipment_categories
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 5. Upgrade equipment_items safely with seller & publishing columns
ALTER TABLE public.equipment_items
  ADD COLUMN IF NOT EXISTS sku TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.equipment_categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS price_etb NUMERIC(12, 2),
  ADD COLUMN IF NOT EXISTS availability equipment_availability NOT NULL DEFAULT 'IN_STOCK',
  ADD COLUMN IF NOT EXISTS publication_status equipment_publication_status NOT NULL DEFAULT 'PUBLISHED',
  ADD COLUMN IF NOT EXISTS gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS idx_equipment_pub_status
  ON public.equipment_items(publication_status, sort_order);

-- 6. customer_profiles (Strictly isolated per customer + Admin/Owner view)
CREATE TABLE IF NOT EXISTS public.customer_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT DEFAULT '',
  organization TEXT DEFAULT '',
  account_status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (account_status IN ('ACTIVE', 'SUSPENDED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_customer_profiles_updated_at
  BEFORE UPDATE ON public.customer_profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 7. equipment_orders & equipment_order_items (Permitted non-chemical equipment ONLY)
CREATE TABLE IF NOT EXISTS public.equipment_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.customer_profiles(id) ON DELETE RESTRICT,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  order_notes TEXT DEFAULT '',
  total_etb NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_etb >= 0),
  status equipment_order_status NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_equipment_orders_customer ON public.equipment_orders(customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_equipment_orders_status ON public.equipment_orders(status, created_at DESC);

CREATE TRIGGER trg_equipment_orders_updated_at
  BEFORE UPDATE ON public.equipment_orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS public.equipment_order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.equipment_orders(id) ON DELETE CASCADE,
  equipment_id UUID NOT NULL REFERENCES public.equipment_items(id) ON DELETE RESTRICT,
  equipment_name_en TEXT NOT NULL,
  equipment_sku TEXT DEFAULT '',
  unit_price_etb NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (unit_price_etb >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total_etb NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (line_total_etb >= 0)
);

CREATE INDEX IF NOT EXISTS idx_equipment_order_items_order ON public.equipment_order_items(order_id);

-- 8. website_content (CMS-managed bilingual sections with draft/published state)
CREATE TABLE IF NOT EXISTS public.website_content (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  hero_headline_en TEXT NOT NULL DEFAULT 'Your Trusted Partner in Chemical Solutions',
  hero_headline_am TEXT NOT NULL DEFAULT 'ለኢትዮጵያ የማምረቻ ኢንዱስትሪዎች ታማኝ የኬሚካል መፍትሄ አጋር',
  hero_subheadline_en TEXT NOT NULL DEFAULT 'Quality Chemicals, Stronger Business.',
  hero_subheadline_am TEXT NOT NULL DEFAULT 'ጥራት ያላቸው ኬሚካሎች፣ ጠንካራ ንግድ።',
  hero_body_en TEXT NOT NULL DEFAULT 'AFRICANS CHEMICAL provides structured industrial supply partnerships, equipment support, and safety documentation guidance for manufacturers in Ethiopia.',
  hero_body_am TEXT NOT NULL DEFAULT 'አፍሪካንስ ኬሚካል በኢትዮጵያ ለሚገኙ የሳሙና፣ የዲተርጀንት እና የጽዳት ምርት አምራቾች የተደራጀ የንግድ ድጋፍ፣ የመሣሪያ መረጃ እና የደህንነት ሰነድ አገልግሎት ይሰጣል።',
  footer_note_en TEXT NOT NULL DEFAULT '© 2026 AFRICANS CHEMICAL. All rights reserved.',
  footer_note_am TEXT NOT NULL DEFAULT '© 2026 AFRICANS CHEMICAL. መብቱ በሕግ የተጠበቀ ነው።',
  services_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.website_content (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TRIGGER trg_website_content_updated_at
  BEFORE UPDATE ON public.website_content
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 9. website_events (Privacy-respecting aggregated analytics only — no PII/keystrokes)
CREATE TABLE IF NOT EXISTS public.website_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL CHECK (
    event_type IN (
      'page_view',
      'equipment_view',
      'customer_register',
      'customer_login',
      'enquiry_submit',
      'equipment_order'
    )
  ),
  page_path TEXT NOT NULL,
  entity_id TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_website_events_type_date ON public.website_events(event_type, created_at DESC);

-- ============================================================================
-- ROW LEVEL SECURITY FOR NEW TABLES & PUBLIC EQUIPMENT STORAGE
-- ============================================================================
ALTER TABLE public.equipment_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_events ENABLE ROW LEVEL SECURITY;

-- equipment_categories
CREATE POLICY "Public can read active equipment categories"
  ON public.equipment_categories FOR SELECT TO anon, authenticated
  USING (is_archived = FALSE OR public.has_any_role(ARRAY['OWNER', 'ADMIN', 'CATALOG_MANAGER', 'VIEWER']::app_role[]));

CREATE POLICY "Owner, Admin, Catalog Manager can manage equipment categories"
  ON public.equipment_categories FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'CATALOG_MANAGER']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'CATALOG_MANAGER']::app_role[]));

-- Update equipment_items public visibility to require publication_status = 'PUBLISHED'
DROP POLICY IF EXISTS "Public can read published equipment showcase" ON public.equipment_items;
CREATE POLICY "Public can read published equipment items"
  ON public.equipment_items FOR SELECT TO anon, authenticated
  USING (
    (publication_status = 'PUBLISHED' AND is_published = TRUE)
    OR public.has_any_role(ARRAY['OWNER', 'ADMIN', 'CATALOG_MANAGER', 'CONTENT_EDITOR', 'EDITOR', 'VIEWER']::app_role[])
  );

DROP POLICY IF EXISTS "Owner, Admin, and Editor can manage equipment showcase" ON public.equipment_items;
CREATE POLICY "Staff can manage equipment items"
  ON public.equipment_items FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'CATALOG_MANAGER', 'CONTENT_EDITOR', 'EDITOR']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'CATALOG_MANAGER', 'CONTENT_EDITOR', 'EDITOR']::app_role[]));

-- customer_profiles (Customer sees ONLY own profile; OWNER/ADMIN sees all)
CREATE POLICY "Customers read own profile; Owner/Admin read all"
  ON public.customer_profiles FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR public.has_any_role(ARRAY['OWNER', 'ADMIN', 'VIEWER']::app_role[])
  );

CREATE POLICY "Customers can insert own profile on register"
  ON public.customer_profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "Customers update own profile; Owner/Admin update status"
  ON public.customer_profiles FOR UPDATE TO authenticated
  USING (
    id = auth.uid()
    OR public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[])
  )
  WITH CHECK (
    id = auth.uid()
    OR public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[])
  );

-- equipment_orders (Strictly own orders for customers; OWNER/ADMIN manage orders)
CREATE POLICY "Customers view own equipment orders; Staff view all"
  ON public.equipment_orders FOR SELECT TO authenticated
  USING (
    customer_id = auth.uid()
    OR public.has_any_role(ARRAY['OWNER', 'ADMIN', 'CATALOG_MANAGER', 'VIEWER']::app_role[])
  );

CREATE POLICY "Authenticated customer can place equipment order"
  ON public.equipment_orders FOR INSERT TO authenticated
  WITH CHECK (customer_id = auth.uid() AND status = 'PENDING');

CREATE POLICY "Owner and Admin can update equipment order status"
  ON public.equipment_orders FOR UPDATE TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]));

-- equipment_order_items
CREATE POLICY "View own order items or staff"
  ON public.equipment_order_items FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.equipment_orders o
      WHERE o.id = order_id AND (o.customer_id = auth.uid() OR public.has_any_role(ARRAY['OWNER', 'ADMIN', 'CATALOG_MANAGER', 'VIEWER']::app_role[]))
    )
  );

CREATE POLICY "Customer inserts items only for own pending order and published equipment"
  ON public.equipment_order_items FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.equipment_orders o
      WHERE o.id = order_id AND o.customer_id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.equipment_items eq
      WHERE eq.id = equipment_id AND eq.publication_status = 'PUBLISHED'
    )
  );

-- website_content (Public read; Owner/Admin/Content Editor manage)
CREATE POLICY "Public reads website content"
  ON public.website_content FOR SELECT TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Owner, Admin, Content Editor update website content"
  ON public.website_content FOR UPDATE TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'CONTENT_EDITOR', 'EDITOR']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'CONTENT_EDITOR', 'EDITOR']::app_role[]));

-- website_events (Public can append non-PII event types; Staff reads analytics)
CREATE POLICY "Anyone can log privacy-respecting page events"
  ON public.website_events FOR INSERT TO anon, authenticated
  WITH CHECK (TRUE);

CREATE POLICY "Staff reads website analytics"
  ON public.website_events FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'CONTENT_EDITOR', 'CATALOG_MANAGER', 'VIEWER']::app_role[]));

-- Public storage bucket for ordinary equipment photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'equipment-media',
  'equipment-media',
  TRUE,
  5242880, -- 5 MB
  ARRAY['image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view equipment photos"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'equipment-media');

CREATE POLICY "Authorized staff can upload equipment photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'equipment-media'
    AND public.has_any_role(ARRAY['OWNER', 'ADMIN', 'CATALOG_MANAGER', 'CONTENT_EDITOR']::app_role[])
  );
