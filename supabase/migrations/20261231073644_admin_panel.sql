-- Admin panel: staff, live prices, business details, page text, blog posts, leads and quotes.

create schema if not exists private;
grant usage on schema private to anon, authenticated;

-- Who may use the admin panel. Rows are added by hand, so signing up gives no access.
create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  created_at timestamptz not null default now()
);
alter table public.staff enable row level security;
revoke all on public.staff from anon, authenticated;
grant select on public.staff to authenticated;
create policy "Staff can see their own row" on public.staff
  for select to authenticated using (user_id = (select auth.uid()));

create function private.is_staff() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.staff where user_id = (select auth.uid())) $$;
revoke execute on function private.is_staff() from public;
grant execute on function private.is_staff() to authenticated;

create function private.touch() returns trigger
language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end $$;

-- Prices, in whole AED. The calculator, every page and new quotes read these.
create table public.fees (
  id text primary key,
  label text not null,
  hint text not null,
  amount integer not null check (amount between 0 and 1000000),
  position smallint not null,
  updated_at timestamptz not null default now()
);

-- Contact details and rules shown around the site.
create table public.settings (
  id text primary key,
  section text not null,
  label text not null,
  hint text,
  kind text not null check (kind in ('text', 'number')),
  value text not null check (char_length(value) between 1 and 500),
  position smallint not null,
  updated_at timestamptz not null default now()
);

create table public.pages (
  path text primary key,
  name text not null,
  seo_title text not null check (char_length(seo_title) between 1 and 200),
  seo_description text not null check (char_length(seo_description) between 1 and 400),
  headline text,
  note text,
  renewal_headline text,
  renewal_note text,
  faqs jsonb not null default '[]' check (jsonb_typeof(faqs) = 'array'),
  renewal_faqs jsonb not null default '[]' check (jsonb_typeof(renewal_faqs) = 'array'),
  updated_at timestamptz not null default now()
);

create table public.posts (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title text not null check (char_length(title) between 1 and 200),
  excerpt text not null default '' check (char_length(excerpt) <= 400),
  body text not null default '' check (char_length(body) <= 100000),
  cover_url text,
  seo_title text check (char_length(seo_title) <= 200),
  seo_description text check (char_length(seo_description) <= 400),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status = 'draft' or published_at is not null)
);
create index posts_published_idx on public.posts (published_at desc) where status = 'published';

-- Enquiries become leads the team can follow up. Visitors still can't set these columns.
alter table public.enquiries
  add column status text not null default 'new'
    check (status in ('new', 'contacted', 'quoted', 'won', 'lost')),
  add column source text not null default 'website'
    check (source in ('website', 'whatsapp', 'phone', 'walk-in', 'referral', 'other')),
  add column follow_up_on date,
  add column updated_at timestamptz not null default now();
create index enquiries_status_created_idx on public.enquiries (status, created_at desc);
create index enquiries_created_idx on public.enquiries (created_at desc);
create index enquiries_follow_up_idx on public.enquiries (follow_up_on)
  where follow_up_on is not null and status not in ('won', 'lost');

create table public.lead_notes (
  id bigint generated always as identity primary key,
  enquiry_id bigint not null references public.enquiries (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  author text not null,
  created_at timestamptz not null default now()
);
create index lead_notes_enquiry_idx on public.lead_notes (enquiry_id, created_at desc);

-- Prices are copied into the quote, so later price changes never alter one already sent.
create table public.quotes (
  id bigint generated always as identity primary key,
  token uuid not null unique default gen_random_uuid(),
  enquiry_id bigint references public.enquiries (id) on delete set null,
  customer_name text not null check (char_length(customer_name) between 1 and 100),
  customer_phone text check (customer_phone ~ '^\+?[0-9]{7,15}$'),
  title text not null check (char_length(title) between 1 and 200),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 40),
  total integer not null,
  note text check (char_length(note) <= 2000),
  valid_until date not null,
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index quotes_enquiry_idx on public.quotes (enquiry_id);
create index quotes_status_created_idx on public.quotes (status, created_at desc);

create trigger touch before update on public.fees for each row execute function private.touch();
create trigger touch before update on public.settings for each row execute function private.touch();
create trigger touch before update on public.pages for each row execute function private.touch();
create trigger touch before update on public.posts for each row execute function private.touch();
create trigger touch before update on public.enquiries for each row execute function private.touch();
create trigger touch before update on public.quotes for each row execute function private.touch();

alter table public.fees enable row level security;
alter table public.settings enable row level security;
alter table public.pages enable row level security;
alter table public.posts enable row level security;
alter table public.lead_notes enable row level security;
alter table public.quotes enable row level security;

revoke all on public.fees, public.settings, public.pages, public.posts, public.lead_notes, public.quotes
  from anon, authenticated;

-- What visitors may read.
grant select on public.fees, public.settings, public.pages, public.posts to anon, authenticated;
create policy "Anyone can read prices" on public.fees for select to anon, authenticated using (true);
create policy "Anyone can read settings" on public.settings for select to anon, authenticated using (true);
create policy "Anyone can read pages" on public.pages for select to anon, authenticated using (true);
create policy "Visitors can read published posts" on public.posts for select to anon using (status = 'published');

-- What staff may change. Prices, settings and pages are edited, never added or removed.
grant update (amount) on public.fees to authenticated;
grant update (value) on public.settings to authenticated;
grant update (seo_title, seo_description, headline, note, renewal_headline, renewal_note, faqs, renewal_faqs)
  on public.pages to authenticated;
grant insert, update, delete on public.posts to authenticated;
grant select, insert, update, delete on public.enquiries, public.quotes to authenticated;
grant select, insert, delete on public.lead_notes to authenticated;

create policy "Staff can edit prices" on public.fees for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff can edit settings" on public.settings for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff can edit pages" on public.pages for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff manage posts" on public.posts for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff manage leads" on public.enquiries for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff manage lead notes" on public.lead_notes for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff manage quotes" on public.quotes for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));

-- A customer opens one quote by its secret link. Drafts, phone numbers and other quotes stay private.
create function private.get_quote(quote_token uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'id', id, 'customer_name', customer_name, 'title', title, 'items', items, 'total', total,
    'note', note, 'valid_until', valid_until, 'status', status, 'created_at', created_at)
  from public.quotes where token = quote_token and status <> 'draft'
$$;
revoke execute on function private.get_quote(uuid) from public;
grant execute on function private.get_quote(uuid) to anon, authenticated;

create function public.get_quote(quote_token uuid) returns jsonb
language sql stable security invoker set search_path = ''
as $$ select private.get_quote(quote_token) $$;
revoke execute on function public.get_quote(uuid) from public;
grant execute on function public.get_quote(uuid) to anon, authenticated;

-- Blog pictures: public to view, staff to upload.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('blog', 'blog', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
create policy "Staff can see blog pictures" on storage.objects for select to authenticated
  using (bucket_id = 'blog' and (select private.is_staff()));
create policy "Staff can upload blog pictures" on storage.objects for insert to authenticated
  with check (bucket_id = 'blog' and (select private.is_staff()));
create policy "Staff can delete blog pictures" on storage.objects for delete to authenticated
  using (bucket_id = 'blog' and (select private.is_staff()));

insert into public.fees (id, label, hint, amount, position) values
  ('entryPermitOutside', 'Entry permit, from abroad', 'Per person, applying from outside the UAE', 550, 1),
  ('entryPermitInside', 'Entry permit, already here', 'Per person, applying from inside the UAE', 1190, 2),
  ('changeStatus', 'Change of status', 'Per person who is already in the UAE', 690, 3),
  ('medical', 'Medical test', 'Per person aged 18 or over', 320, 4),
  ('emiratesId', 'Emirates ID', 'Per person', 390, 5),
  ('residence', 'Residence visa', 'Per person', 550, 6),
  ('familyFile', 'Family file', 'Once, the first time someone sponsors', 270, 7),
  ('service', 'Our service charge', 'Per application', 150, 8);

insert into public.settings (id, section, label, hint, kind, value, position) values
  ('phone', 'Contact', 'Phone number', 'As visitors should see it', 'text', '+971 58 102 9999', 1),
  ('whatsapp', 'Contact', 'WhatsApp number', 'Every WhatsApp button opens this number', 'text', '+971 58 102 9999', 2),
  ('email', 'Contact', 'Email', null, 'text', 'sales@familyvisauae.ae', 3),
  ('address', 'Contact', 'Office address', null, 'text', 'Shop 21-1, Al Nahda Center, Al Nahda Street, Al Qusais, Dubai', 4),
  ('map_url', 'Contact', 'Google Maps link', null, 'text', 'https://maps.google.com/?cid=16739470543294506288', 5),
  ('salary', 'Visa rules', 'Salary for a spouse or children', 'AED a month', 'number', '4000', 6),
  ('salary_housed', 'Visa rules', 'Salary when the employer gives a home', 'AED a month', 'number', '3000', 7),
  ('salary_parents', 'Visa rules', 'Salary for parents', 'AED a month', 'number', '10000', 8),
  ('deposit', 'Visa rules', 'Deposit for parents', 'AED for each request', 'number', '5000', 9),
  ('rating', 'Google reviews', 'Rating', 'Out of 5, copied from your Google listing', 'number', '4.6', 10),
  ('review_count', 'Google reviews', 'Number of reviews', null, 'number', '62', 11);
