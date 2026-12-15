-- Admin access for the /admin dashboard. Run once in the Supabase SQL Editor, AFTER schema.sql.
--
-- schema.sql lets ANY signed-in user manage posts, links and media. This Supabase project
-- also serves the shop, where anyone can sign up with Google, so this replaces those
-- policies: only users whose app metadata role is "superadmin" can write. The database
-- enforces this, not just the app.
--
-- app_metadata (raw_app_meta_data) can't be changed by users themselves, only by the
-- service role or the SQL editor, so it is safe to trust for this.
--
-- Make someone an admin (run in the SQL editor):
--   update auth.users
--   set raw_app_meta_data = raw_app_meta_data || '{"role": "superadmin"}'::jsonb
--   where email = 'you@example.com';
--
-- Remove admin access:
--   update auth.users
--   set raw_app_meta_data = raw_app_meta_data - 'role'
--   where email = 'you@example.com';

-- Who is an admin ---------------------------------------------------------

-- Reads auth.users directly (not the session token), so granting or removing the role
-- takes effect on the next request, without signing out and back in.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select raw_app_meta_data ->> 'role' = 'superadmin'
       from auth.users
      where id = auth.uid()),
    false
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Older versions of this file kept admins in a public.admins table. It's no longer used;
-- if you ran that version, you can remove it:
-- drop table if exists public.admins;

-- Posts -------------------------------------------------------------------

drop policy if exists "Authenticated users can manage posts" on public.posts;
drop policy if exists "Admins can manage posts" on public.posts;
create policy "Admins can manage posts"
  on public.posts for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Affiliate links -----------------------------------------------------------

drop policy if exists "Authenticated users can manage affiliate links" on public.affiliate_links;
drop policy if exists "Admins can manage affiliate links" on public.affiliate_links;
create policy "Admins can manage affiliate links"
  on public.affiliate_links for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Media bucket (uploads) ----------------------------------------------------

drop policy if exists "Authenticated users can upload media" on storage.objects;
drop policy if exists "Authenticated users can update media" on storage.objects;
drop policy if exists "Authenticated users can delete media" on storage.objects;
drop policy if exists "Admins can upload media" on storage.objects;
drop policy if exists "Admins can update media" on storage.objects;
drop policy if exists "Admins can delete media" on storage.objects;

create policy "Admins can upload media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and public.is_admin());

create policy "Admins can update media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and public.is_admin());

create policy "Admins can delete media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and public.is_admin());
