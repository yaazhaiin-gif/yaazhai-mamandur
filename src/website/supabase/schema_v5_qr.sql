-- YAAZHAI — QR code entry tracking. Safe to re-run. Paste into Supabase → SQL Editor → Run (after schema.sql).
-- qr_scans  : anonymous "someone opened the QR page" counter (code, device, per-session id). No name, no IP.
-- qr_logins : the signed-in person (user_id + email) who entered through a QR code. Admin-only to read.

create table if not exists public.qr_scans (
  id bigint generated always as identity primary key,
  code text not null default 'general' check (code ~ '^[A-Za-z0-9_-]{1,40}$'),
  visitor text check (visitor is null or char_length(visitor) <= 64),
  device text check (device is null or char_length(device) <= 20),
  created_at timestamptz not null default now()
);
create table if not exists public.qr_logins (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  code text not null default 'general' check (code ~ '^[A-Za-z0-9_-]{1,40}$'),
  created_at timestamptz not null default now()
);
create index if not exists qr_scans_created_idx on public.qr_scans (created_at desc);
create index if not exists qr_logins_created_idx on public.qr_logins (created_at desc);

alter table public.qr_scans enable row level security;
alter table public.qr_logins enable row level security;
grant insert on public.qr_scans to anon, authenticated;
grant insert, select on public.qr_logins to authenticated;

drop policy if exists "qr scans insert" on public.qr_scans;
create policy "qr scans insert" on public.qr_scans for insert to anon, authenticated with check (true);
drop policy if exists "qr scans admin read" on public.qr_scans;
create policy "qr scans admin read" on public.qr_scans for select using (public.is_admin());
drop policy if exists "qr scans admin delete" on public.qr_scans;
create policy "qr scans admin delete" on public.qr_scans for delete using (public.is_admin());

drop policy if exists "qr logins own insert" on public.qr_logins;
create policy "qr logins own insert" on public.qr_logins for insert with check (user_id = auth.uid());
drop policy if exists "qr logins own select" on public.qr_logins;
create policy "qr logins own select" on public.qr_logins for select using (user_id = auth.uid());
drop policy if exists "qr logins admin read" on public.qr_logins;
create policy "qr logins admin read" on public.qr_logins for select using (public.is_admin());
drop policy if exists "qr logins admin delete" on public.qr_logins;
create policy "qr logins admin delete" on public.qr_logins for delete using (public.is_admin());
