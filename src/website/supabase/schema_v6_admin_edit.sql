-- YAAZHAI v6: lets the administrator EDIT records from the admin dashboard
-- (delete rights already exist from earlier schema files). Run once in Supabase -> SQL Editor.
drop policy if exists "feedback admin update" on public.feedback;
create policy "feedback admin update" on public.feedback for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "enquiry admin update" on public.pass_enquiries;
create policy "enquiry admin update" on public.pass_enquiries for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "stats admin update" on public.user_stats;
create policy "stats admin update" on public.user_stats for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "stats admin insert" on public.user_stats;
create policy "stats admin insert" on public.user_stats for insert with check (public.is_admin());
