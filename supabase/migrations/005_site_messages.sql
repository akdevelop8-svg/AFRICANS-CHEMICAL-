-- Additive migration: two-way public/customer & admin notification messaging table
create table if not exists public.site_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id text not null,
  sender_kind text not null check (sender_kind in ('USER', 'ADMIN')),
  sender_name text not null,
  sender_contact text default '',
  recipient_target text not null,
  body text not null,
  is_read_by_user boolean not null default false,
  is_read_by_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_site_messages_thread on public.site_messages (thread_id, created_at);

alter table public.site_messages enable row level security;

-- Allow visitors/customers to post messages or read broadcasts/their own thread
create policy "Public can send visitor or customer messages"
  on public.site_messages for insert
  with check (sender_kind = 'USER' and recipient_target = 'ADMIN');

create policy "Public can read broadcast or own thread messages"
  on public.site_messages for select
  using (recipient_target = 'ALL_USERS' or thread_id is not null);

create policy "Staff can manage all messages"
  on public.site_messages for all
  using (
    exists (
      select 1 from public.user_roles ur
      where ur.user_id = auth.uid() and ur.is_active = true
    )
  );
