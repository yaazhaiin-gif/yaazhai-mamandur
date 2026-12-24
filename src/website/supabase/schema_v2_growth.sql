-- YAAZHAI — Supabase schema v2 (growth + validation). SAFE TO RE-RUN.
-- Run AFTER supabase/schema.sql. Paste into Supabase → SQL Editor → Run.
-- Adds: feedback (rating + "would you pay?"), pass_enquiries (pre-registration for Experience 2).

-- 1) FEEDBACK — one row per signed-in user per site (they can edit it later)
create table if not exists public.feedback (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  email       text not null,
  site        text not null default 'mamandur',
  rating      smallint not null check (rating between 1 and 5),
  would_pay   text not null check (would_pay in ('yes','maybe','no')),
  comment     text check (comment is null or char_length(comment) <= 1000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, site)
);

-- 2) PASS ENQUIRIES — pre-registration. Visitors need not have an account (email is captured).
create table if not exists public.pass_enquiries (
  id          bigint generated always as identity primary key,
  user_id     uuid references auth.users(id) on delete set null,
  email       text not null check (email = lower(email) and char_length(email) between 5 and 254 and position('@' in email) > 1),
  pass_type   text not null check (pass_type in ('heritage_pass','heritage_subscription')),
  source      text not null default 'website' check (char_length(source) <= 40),
  created_at  timestamptz not null default now(),
  unique (email, pass_type)
);
create index if not exists pass_enquiries_created_idx on public.pass_enquiries (created_at desc);
create index if not exists feedback_created_idx on public.feedback (created_at desc);

alter table public.feedback       enable row level security;
alter table public.pass_enquiries enable row level security;

-- feedback: a user writes/reads only their own row; admin reads/deletes all.
drop policy if exists "feedback own select" on public.feedback;
create policy "feedback own select" on public.feedback for select using (user_id = auth.uid());
drop policy if exists "feedback own insert" on public.feedback;
create policy "feedback own insert" on public.feedback for insert with check (user_id = auth.uid());
drop policy if exists "feedback own update" on public.feedback;
create policy "feedback own update" on public.feedback for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "feedback admin read" on public.feedback;
create policy "feedback admin read" on public.feedback for select using (public.is_admin());
drop policy if exists "feedback admin delete" on public.feedback;
create policy "feedback admin delete" on public.feedback for delete using (public.is_admin());

-- pass_enquiries: anyone (signed in or not) may ADD one; nobody can read others'; admin reads/deletes all.
-- A signed-in user can only attach their own user_id (prevents pinning an enquiry on someone else).
drop policy if exists "enquiry insert" on public.pass_enquiries;
create policy "enquiry insert" on public.pass_enquiries for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
drop policy if exists "enquiry own select" on public.pass_enquiries;
create policy "enquiry own select" on public.pass_enquiries for select using (user_id = auth.uid());
drop policy if exists "enquiry admin read" on public.pass_enquiries;
create policy "enquiry admin read" on public.pass_enquiries for select using (public.is_admin());
drop policy if exists "enquiry admin delete" on public.pass_enquiries;
create policy "enquiry admin delete" on public.pass_enquiries for delete using (public.is_admin());

-- Explicit grants (harmless if already present; needed on newer Supabase projects)
grant insert on public.pass_enquiries to anon, authenticated;
grant select, delete on public.pass_enquiries to authenticated;
grant select, insert, update, delete on public.feedback to authenticated;
