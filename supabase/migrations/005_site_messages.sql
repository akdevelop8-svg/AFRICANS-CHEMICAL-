-- Additive migration: two-way public/customer & admin notification messaging table.
CREATE TABLE IF NOT EXISTS public.site_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id TEXT NOT NULL,
  sender_kind TEXT NOT NULL CHECK (sender_kind IN ('USER', 'ADMIN')),
  sender_name TEXT NOT NULL,
  sender_contact TEXT DEFAULT '',
  recipient_target TEXT NOT NULL,
  body TEXT NOT NULL,
  is_read_by_user BOOLEAN NOT NULL DEFAULT FALSE,
  is_read_by_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_messages_thread
  ON public.site_messages (thread_id, created_at);

ALTER TABLE public.site_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can send visitor or customer messages" ON public.site_messages;
DROP POLICY IF EXISTS "Public can read broadcast or own thread messages" ON public.site_messages;
DROP POLICY IF EXISTS "Staff can manage all messages" ON public.site_messages;
DROP POLICY IF EXISTS "Public can read published admin broadcasts only" ON public.site_messages;

-- Anyone may contact the company. Visitors cannot read private threads.
CREATE POLICY "Public can send visitor or customer messages"
  ON public.site_messages FOR INSERT TO anon, authenticated
  WITH CHECK (sender_kind = 'USER' AND recipient_target = 'ADMIN');

-- Anonymous visitors may read only company-wide Admin broadcasts.
CREATE POLICY "Public can read published admin broadcasts only"
  ON public.site_messages FOR SELECT TO anon, authenticated
  USING (sender_kind = 'ADMIN' AND recipient_target = 'ALL_USERS');

-- Active staff roles may manage all message threads.
CREATE POLICY "Staff can manage all messages"
  ON public.site_messages FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.user_roles ur
      JOIN public.profiles p ON p.id = ur.user_id
      WHERE ur.user_id = auth.uid() AND p.is_active = TRUE
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.user_roles ur
      JOIN public.profiles p ON p.id = ur.user_id
      WHERE ur.user_id = auth.uid() AND p.is_active = TRUE
    )
  );
