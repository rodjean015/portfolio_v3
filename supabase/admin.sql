-- Admin access for the /admin dashboard. Run once in the Supabase SQL Editor, AFTER schema.sql.
--
-- schema.sql lets ANY signed-in user manage posts, links and media. With sign-ups enabled,
-- a stranger could register and edit or delete your content. This replaces those policies
-- so only users listed in public.admins can write. The database enforces this, not just the app.
--
-- After running it:
--   1. Authentication → Users → "Add user": create your admin account (email + password).
--   2. Run the insert at the bottom with that email.
--   3. Authentication → Sign In / Providers → turn OFF "Allow new users to sign up".

-- Who is an admin ---------------------------------------------------------

create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
-- No policies: the table is not readable or writable through the API.
-- Manage it from the SQL editor. is_admin() below reads it with definer rights.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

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

-- Make yourself an admin (edit the email, then run) -------------------------

-- insert into public.admins (user_id)
-- select id from auth.users where email = 'you@example.com'
-- on conflict do nothing;
