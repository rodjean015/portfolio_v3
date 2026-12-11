-- Contact form storage. Run once in the Supabase SQL editor.
-- Visitors (anon key) may only INSERT; nobody can read messages with the anon key.
-- Read them in the Supabase dashboard (Table editor → contact_messages).

create table if not exists public.contact_messages (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 2 and 120),
  email       text not null check (char_length(email) between 3 and 200),
  topic       text not null default 'New project',
  message     text not null check (char_length(message) between 10 and 5000),
  handled     boolean not null default false
);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can send a contact message" on public.contact_messages;
create policy "Anyone can send a contact message"
  on public.contact_messages
  for insert
  to anon
  with check (true);
