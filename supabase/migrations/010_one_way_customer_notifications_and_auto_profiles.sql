-- Automatic ACTIVE customer profile creation from Supabase Auth signup metadata.
-- Public registration must never create a staff role or an Admin account.
CREATE OR REPLACE FUNCTION public.handle_customer_auth_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF COALESCE(NEW.raw_user_meta_data->>'account_type', '') = 'customer' THEN
    INSERT INTO public.customer_profiles
      (id, full_name, email, phone, organization, account_status)
    VALUES
      (
        NEW.id,
        LEFT(COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''), 'Customer'), 120),
        LOWER(NEW.email),
        LEFT(COALESCE(NEW.raw_user_meta_data->>'phone', ''), 32),
        LEFT(COALESCE(NEW.raw_user_meta_data->>'organization', ''), 160),
        'ACTIVE'
      )
    ON CONFLICT (id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_customer_auth_signup ON auth.users;
CREATE TRIGGER on_customer_auth_signup
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_customer_auth_signup();

-- Customer notifications are one-way: Admin/staff -> all users or one customer.
DROP POLICY IF EXISTS "Public can send visitor or customer messages" ON public.site_messages;
DROP POLICY IF EXISTS "Public can read published admin broadcasts only" ON public.site_messages;
DROP POLICY IF EXISTS "Public can read broadcast or own thread messages" ON public.site_messages;
DROP POLICY IF EXISTS "Customers can read own admin notifications" ON public.site_messages;

CREATE POLICY "Public can read published admin broadcasts only"
  ON public.site_messages
  FOR SELECT TO anon, authenticated
  USING (sender_kind = 'ADMIN' AND recipient_target = 'ALL_USERS');

CREATE POLICY "Customers can read own admin notifications"
  ON public.site_messages
  FOR SELECT TO authenticated
  USING (
    sender_kind = 'ADMIN'
    AND recipient_target = 'USER:' || auth.uid()::text
  );

CREATE TABLE IF NOT EXISTS public.site_message_reads (
  message_id UUID NOT NULL REFERENCES public.site_messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (message_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_site_message_reads_user
  ON public.site_message_reads (user_id, read_at DESC);

ALTER TABLE public.site_message_reads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customers read own notification receipts" ON public.site_message_reads;
DROP POLICY IF EXISTS "Customers mark own notifications read" ON public.site_message_reads;

CREATE POLICY "Customers read own notification receipts"
  ON public.site_message_reads
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Customers mark own notifications read"
  ON public.site_message_reads
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.site_messages sm
      WHERE sm.id = message_id
        AND sm.sender_kind = 'ADMIN'
        AND (
          sm.recipient_target = 'ALL_USERS'
          OR sm.recipient_target = 'USER:' || auth.uid()::text
        )
    )
  );

GRANT SELECT, INSERT ON public.site_message_reads TO authenticated;
