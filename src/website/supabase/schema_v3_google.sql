-- YAAZHAI — Google sign-in support. Safe to re-run. Paste into Supabase → SQL Editor → Run.
alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists provider text not null default 'email';
alter table public.login_activity add column if not exists provider text not null default 'email';

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, provider)
  values (new.id, lower(new.email),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    coalesce(new.raw_app_meta_data->>'provider', 'email'))
  on conflict do nothing;
  return new;
end $$;

-- When an existing email account later signs in with Google, keep the profile up to date.
create or replace function public.sync_profile_from_auth() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set
    full_name  = coalesce(full_name,  new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    avatar_url = coalesce(avatar_url, new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    provider   = case when (new.raw_app_meta_data->'providers') ? 'google' then 'google' else provider end
  where id = new.id;
  return new;
end $$;
drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated after update on auth.users for each row execute function public.sync_profile_from_auth();

-- Fill in existing accounts.
update public.profiles p set
  provider   = case when (u.raw_app_meta_data->'providers') ? 'google' then 'google' else coalesce(u.raw_app_meta_data->>'provider','email') end,
  full_name  = coalesce(p.full_name,  u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name'),
  avatar_url = coalesce(p.avatar_url, u.raw_user_meta_data->>'avatar_url', u.raw_user_meta_data->>'picture')
from auth.users u where u.id = p.id;
