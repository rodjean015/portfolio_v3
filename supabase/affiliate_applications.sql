-- Affiliate program applications. Run once in the Supabase SQL editor.
-- Visitors (anon key) may only INSERT; read applications in the Supabase dashboard
-- (Table editor → affiliate_applications).

create table if not exists public.affiliate_applications (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 2 and 120),
  email       text not null check (char_length(email) between 3 and 200),
  source      text not null default 'My network',
  message     text not null check (char_length(message) between 10 and 3000),
  approved    boolean not null default false
);

alter table public.affiliate_applications enable row level security;

drop policy if exists "Anyone can apply to the affiliate program" on public.affiliate_applications;
create policy "Anyone can apply to the affiliate program"
  on public.affiliate_applications
  for insert
  to anon
  with check (true);
