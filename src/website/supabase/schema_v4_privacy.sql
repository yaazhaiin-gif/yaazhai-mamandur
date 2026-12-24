-- YAAZHAI — Privacy Centre support (DPDP): consent records, self-service account deletion, deleted-accounts register,
-- and online privacy requests. SAFE TO RE-RUN. Run AFTER schema.sql, schema_v2_growth.sql and schema_v3_google.sql.
-- Paste into Supabase → SQL Editor (clear the editor first) → Run.

-- 0) Columns the Privacy Centre reads (harmless if schema_v3 already added them)
alter table public.profiles add column if not exists full_name  text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists provider   text not null default 'email';

-- 1) Consent record kept on each profile
alter table public.profiles add column if not exists privacy_accepted_at timestamptz;
alter table public.profiles add column if not exists terms_accepted_at   timestamptz;
alter table public.profiles add column if not exists consent_version     text;

-- 2) Register of deleted accounts (what the admin dashboard shows under "Deleted Accounts")
create table if not exists public.deleted_accounts (
  id                 bigint generated always as identity primary key,
  user_id            uuid not null,
  email              text not null,
  full_name          text,
  provider           text,
  account_created_at timestamptz,
  deleted_at         timestamptz not null default now(),
  deleted_by         text not null default 'user',
  reason             text
);
create index if not exists deleted_accounts_deleted_idx on public.deleted_accounts (deleted_at desc);
alter table public.deleted_accounts enable row level security;
drop policy if exists "deleted admin read" on public.deleted_accounts;
create policy "deleted admin read" on public.deleted_accounts for select using (public.is_admin());
drop policy if exists "deleted admin delete" on public.deleted_accounts;
create policy "deleted admin delete" on public.deleted_accounts for delete using (public.is_admin());
grant select, delete on public.deleted_accounts to authenticated;
-- Nobody can INSERT directly: rows are written only by delete_my_account() below.

-- 3) Online privacy request / grievance form
create table if not exists public.privacy_requests (
  id           bigint generated always as identity primary key,
  user_id      uuid references auth.users(id) on delete set null,
  email        text not null check (char_length(email) between 5 and 254),
  request_type text not null check (request_type in ('access','correction','erasure','consent_withdrawal','nomination','complaint','other')),
  message      text check (message is null or char_length(message) <= 2000),
  status       text not null default 'open' check (status in ('open','in_progress','resolved')),
  created_at   timestamptz not null default now()
);
create index if not exists privacy_requests_created_idx on public.privacy_requests (created_at desc);
alter table public.privacy_requests enable row level security;
drop policy if exists "preq own insert" on public.privacy_requests;
create policy "preq own insert" on public.privacy_requests for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "preq own select" on public.privacy_requests;
create policy "preq own select" on public.privacy_requests for select using (user_id = auth.uid());
drop policy if exists "preq admin read" on public.privacy_requests;
create policy "preq admin read" on public.privacy_requests for select using (public.is_admin());
drop policy if exists "preq admin update" on public.privacy_requests;
create policy "preq admin update" on public.privacy_requests for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "preq admin delete" on public.privacy_requests;
create policy "preq admin delete" on public.privacy_requests for delete using (public.is_admin());
grant select, insert on public.privacy_requests to authenticated;
grant update, delete on public.privacy_requests to authenticated;

-- 4) Record that the signed-in person agreed to the Privacy Policy and Terms (keeps the first agreement date)
create or replace function public.record_consent(p_version text, p_at timestamptz default null)
returns void language plpgsql security definer set search_path = public as $$
declare t timestamptz := least(coalesce(p_at, now()), now());
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  update public.profiles
     set privacy_accepted_at = coalesce(privacy_accepted_at, t),
         terms_accepted_at   = coalesce(terms_accepted_at, t),
         consent_version     = p_version
   where id = auth.uid();
end $$;
revoke all on function public.record_consent(text, timestamptz) from public, anon;
grant execute on function public.record_consent(text, timestamptz) to authenticated;

-- 5) Self-service account deletion.
--    Writes the person to deleted_accounts (so the admin can see who deleted), then removes the login and,
--    through the existing cascades, the profile, usage stats, login activity and feedback. Pre-registrations
--    made with the same email are removed too. Administrator accounts cannot be deleted this way.
create or replace function public.delete_my_account(p_reason text default null)
returns void language plpgsql security definer set search_path = public, auth as $$
declare uid uuid := auth.uid(); r record; em text; created timestamptz;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  select * into r from public.profiles where id = uid;
  if r.is_admin then raise exception 'Administrator accounts cannot be deleted here'; end if;
  select email, created_at into em, created from auth.users where id = uid;
  em := lower(coalesce(r.email, em));
  insert into public.deleted_accounts (user_id, email, full_name, provider, account_created_at, deleted_by, reason)
  values (uid, em, r.full_name, r.provider, coalesce(r.created_at, created), 'user', left(p_reason, 300));
  delete from public.pass_enquiries where user_id = uid or email = em;
  delete from auth.users where id = uid;
end $$;
revoke all on function public.delete_my_account(text) from public, anon;
grant execute on function public.delete_my_account(text) to authenticated;
