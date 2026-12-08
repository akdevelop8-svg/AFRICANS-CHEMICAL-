-- ============================================================================
-- AFRICANS CHEMICAL — Row Level Security (RLS) & Private Storage Policies
-- ============================================================================

-- Helper: Look up the active role of the currently authenticated user
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS app_role AS $$
  SELECT ur.role
  FROM public.user_roles ur
  JOIN public.profiles p ON p.id = ur.user_id
  WHERE ur.user_id = auth.uid()
    AND p.is_active = TRUE
  LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.has_any_role(allowed_roles app_role[])
RETURNS BOOLEAN AS $$
  SELECT COALESCE(public.get_my_role() = ANY(allowed_roles), FALSE);
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- Enable RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internal_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_classifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.general_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;

-- 1. profiles
CREATE POLICY "Authenticated staff can view profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR', 'VIEWER']::app_role[]));

CREATE POLICY "Owner can manage profiles"
  ON public.profiles FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['OWNER']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER']::app_role[]));

-- 2. user_roles (Strict OWNER only for mutations)
CREATE POLICY "Staff can read own role and Owner reads all"
  ON public.user_roles FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR public.has_any_role(ARRAY['OWNER']::app_role[])
  );

CREATE POLICY "Owner can manage user roles"
  ON public.user_roles FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['OWNER']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER']::app_role[]));

-- 3. product_categories (Private internal taxonomy — zero public read)
CREATE POLICY "Staff can read product categories"
  ON public.product_categories FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR', 'VIEWER']::app_role[]));

CREATE POLICY "Owner and Admin can manage product categories"
  ON public.product_categories FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]));

-- 4. safety_documents (Confidential SDS — zero public read)
CREATE POLICY "Staff can view safety documents"
  ON public.safety_documents FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR', 'VIEWER']::app_role[]));

CREATE POLICY "Owner and Admin can manage safety documents"
  ON public.safety_documents FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]));

-- 5. internal_products (Strictly confidential internal records — zero public read)
CREATE POLICY "Staff can view internal products"
  ON public.internal_products FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR', 'VIEWER']::app_role[]));

CREATE POLICY "Owner, Admin, and Editor can create or edit draft/approved content"
  ON public.internal_products FOR INSERT TO authenticated
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR']::app_role[]));

CREATE POLICY "Owner and Admin can update all internal products"
  ON public.internal_products FOR UPDATE TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]));

CREATE POLICY "Editor can update non-approved internal products without approving"
  ON public.internal_products FOR UPDATE TO authenticated
  USING (
    public.has_any_role(ARRAY['EDITOR']::app_role[])
    AND status IN ('DRAFT', 'PENDING_REVIEW')
  )
  WITH CHECK (
    public.has_any_role(ARRAY['EDITOR']::app_role[])
    AND status IN ('DRAFT', 'PENDING_REVIEW')
  );

CREATE POLICY "Owner can delete internal products"
  ON public.internal_products FOR DELETE TO authenticated
  USING (public.has_any_role(ARRAY['OWNER']::app_role[]));

-- 6. product_classifications (Confidential GHS/Risk classifications — zero public read)
CREATE POLICY "Staff can view product classifications"
  ON public.product_classifications FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR', 'VIEWER']::app_role[]));

CREATE POLICY "Owner and Admin can manage product classifications"
  ON public.product_classifications FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]));

-- 7. equipment_items (Published non-chemical equipment is public)
CREATE POLICY "Public can read published equipment showcase"
  ON public.equipment_items FOR SELECT TO anon, authenticated
  USING (is_published = TRUE OR public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR', 'VIEWER']::app_role[]));

CREATE POLICY "Owner, Admin, and Editor can manage equipment showcase"
  ON public.equipment_items FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR']::app_role[]));

-- 8. news_posts (Published announcements are public)
CREATE POLICY "Public can read published news posts"
  ON public.news_posts FOR SELECT TO anon, authenticated
  USING (is_published = TRUE OR public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR', 'VIEWER']::app_role[]));

CREATE POLICY "Owner, Admin, and Editor can manage news posts"
  ON public.news_posts FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR']::app_role[]));

-- 9. general_enquiries (Public can INSERT only; only staff can read/manage)
CREATE POLICY "Public can submit general corporate enquiries"
  ON public.general_enquiries FOR INSERT TO anon, authenticated
  WITH CHECK (
    enquiry_topic IN ('COMPANY_INFO', 'BUSINESS_PARTNERSHIP', 'GENERAL_WEBSITE')
    AND status = 'NEW'
  );

CREATE POLICY "Staff can read general enquiries"
  ON public.general_enquiries FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR', 'VIEWER']::app_role[]));

CREATE POLICY "Owner and Admin can update general enquiries"
  ON public.general_enquiries FOR UPDATE TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]));

-- 10. activity_logs (Owner and Admin read; staff append)
CREATE POLICY "Owner and Admin can read activity logs"
  ON public.activity_logs FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[]));

CREATE POLICY "Authenticated staff can append activity logs"
  ON public.activity_logs FOR INSERT TO authenticated
  WITH CHECK (public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR']::app_role[]));

-- 11. company_settings (Public read; Owner update)
CREATE POLICY "Public can read company settings"
  ON public.company_settings FOR SELECT TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Owner can update company settings"
  ON public.company_settings FOR UPDATE TO authenticated
  USING (public.has_any_role(ARRAY['OWNER']::app_role[]))
  WITH CHECK (public.has_any_role(ARRAY['OWNER']::app_role[]));

-- ============================================================================
-- SUPABASE PRIVATE STORAGE BUCKET & POLICIES FOR SDS DOCUMENTS
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'safety-documents',
  'safety-documents',
  FALSE,
  10485760, -- 10 MB
  ARRAY['application/pdf', 'image/png', 'image/jpeg', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
ON CONFLICT (id) DO NOTHING;

-- Strictly authenticated staff access to confidential SDS storage bucket
CREATE POLICY "Authenticated staff can view safety documents files"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'safety-documents'
    AND public.has_any_role(ARRAY['OWNER', 'ADMIN', 'EDITOR', 'VIEWER']::app_role[])
  );

CREATE POLICY "Owner and Admin can upload safety documents files"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'safety-documents'
    AND public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[])
  );

CREATE POLICY "Owner and Admin can delete safety documents files"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'safety-documents'
    AND public.has_any_role(ARRAY['OWNER', 'ADMIN']::app_role[])
  );
