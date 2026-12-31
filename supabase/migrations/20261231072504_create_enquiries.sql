-- Call-back requests from the website's enquiry form.
create table public.enquiries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (phone ~ '^\+?[0-9]{7,15}$'),
  bringing text[] not null check (
    cardinality(bringing) between 1 and 3
    and bringing <@ array['spouse', 'children', 'parents']
  ),
  kind text not null check (kind in ('new', 'renewal')),
  message text check (char_length(message) between 1 and 1000)
);

alter table public.enquiries enable row level security;

-- Visitors can add an enquiry but never read, change or delete one.
-- The team reads the list in the Supabase dashboard.
revoke all on public.enquiries from anon, authenticated;
grant insert (name, phone, bringing, kind, message) on public.enquiries to anon;

create policy "Visitors can send an enquiry"
  on public.enquiries for insert
  to anon
  with check (true);
