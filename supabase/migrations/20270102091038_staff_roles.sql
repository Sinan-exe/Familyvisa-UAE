-- Each staff member gets a role that decides which parts of the panel, and which rows, they can use.
-- Logins are created and removed by the "staff" Edge Function, never straight from the app.
alter table public.staff
  add column role text not null default 'sales' check (role in ('admin', 'sales', 'editor')),
  add column email text check (char_length(email) <= 254);

-- Everyone already on the list could do everything, so they stay that way.
update public.staff s set role = 'admin', email = u.email from auth.users u where u.id = s.user_id;
alter table public.staff alter column email set not null, alter column role drop default;

-- area is 'customers' (leads, quotes), 'website' (prices, pages, blog, SEO) or 'staff'.
create function private.can(area text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.staff
    where user_id = (select auth.uid())
      and (role = 'admin' or (role = 'sales' and area = 'customers') or (role = 'editor' and area = 'website'))
  )
$$;
revoke execute on function private.can(text) from public;
grant execute on function private.can(text) to authenticated;

alter policy "Staff manage leads" on public.enquiries
  using ((select private.can('customers'))) with check ((select private.can('customers')));
alter policy "Staff manage lead notes" on public.lead_notes
  using ((select private.can('customers'))) with check ((select private.can('customers')));
alter policy "Staff manage quotes" on public.quotes
  using ((select private.can('customers'))) with check ((select private.can('customers')));

alter policy "Staff can edit prices" on public.fees
  using ((select private.can('website'))) with check ((select private.can('website')));
alter policy "Staff can edit settings" on public.settings
  using ((select private.can('website'))) with check ((select private.can('website')));
alter policy "Staff can edit pages" on public.pages
  using ((select private.can('website'))) with check ((select private.can('website')));
alter policy "Staff manage posts" on public.posts
  using ((select private.can('website'))) with check ((select private.can('website')));
alter policy "Staff manage keywords" on public.keywords
  using ((select private.can('website'))) with check ((select private.can('website')));
alter policy "Staff manage keyword ranks" on public.keyword_ranks
  using ((select private.can('website'))) with check ((select private.can('website')));
alter policy "Staff manage SEO tasks" on public.seo_tasks
  using ((select private.can('website'))) with check ((select private.can('website')));
alter policy "Staff manage redirects" on public.redirects
  using ((select private.can('website'))) with check ((select private.can('website')));
alter policy "Staff can edit SEO settings" on public.seo_settings
  using ((select private.can('website'))) with check ((select private.can('website')));
alter policy "Staff can see blog pictures" on storage.objects
  using (bucket_id = 'blog' and (select private.can('website')));
alter policy "Staff can upload blog pictures" on storage.objects
  with check (bucket_id = 'blog' and (select private.can('website')));
alter policy "Staff can delete blog pictures" on storage.objects
  using (bucket_id = 'blog' and (select private.can('website')));

drop function private.is_staff();

-- Admins see everyone. Nobody can change their own role, so an admin can't lock themselves out.
alter policy "Staff can see their own row" on public.staff
  using (user_id = (select auth.uid()) or (select private.can('staff')));
alter policy "Staff can see their own row" on public.staff rename to "Staff see themselves and admins see everyone";
grant update (name, role) on public.staff to authenticated;
create policy "Admins can change other staff" on public.staff for update to authenticated
  using (user_id <> (select auth.uid()) and (select private.can('staff')))
  with check (user_id <> (select auth.uid()) and (select private.can('staff')));
