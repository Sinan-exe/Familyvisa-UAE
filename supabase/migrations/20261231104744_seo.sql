-- SEO: tracked keywords, ranking work, redirects from old addresses, and Google's codes.

create table public.keywords (
  id bigint generated always as identity primary key,
  phrase text not null check (char_length(phrase) between 2 and 100),
  path text not null check (path like '/%' and char_length(path) <= 200),
  created_at timestamptz not null default now()
);
create unique index keywords_phrase_idx on public.keywords (lower(phrase));

-- One check per keyword per day. No position means it wasn't in the first 100 results.
create table public.keyword_ranks (
  keyword_id bigint not null references public.keywords (id) on delete cascade,
  checked_on date not null,
  position smallint check (position between 1 and 100),
  primary key (keyword_id, checked_on)
);

create table public.seo_tasks (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 200),
  kind text not null check (kind in ('content', 'page', 'backlink', 'profile', 'technical', 'other')),
  url text check (url ~ '^https?://' and char_length(url) <= 500),
  note text check (char_length(note) <= 2000),
  due_on date,
  done_on date,
  created_at timestamptz not null default now()
);
create index seo_tasks_open_idx on public.seo_tasks (due_on) where done_on is null;
create index seo_tasks_done_idx on public.seo_tasks (done_on desc) where done_on is not null;

create table public.redirects (
  id bigint generated always as identity primary key,
  from_path text not null unique check (from_path ~ '^/[^/?#\s][^?#\s]*$' and char_length(from_path) <= 300),
  to_path text not null check (to_path ~ '^/([^/\\?#\s][^\\?#\s]*)?$' and char_length(to_path) <= 300),
  created_at timestamptz not null default now(),
  check (from_path <> to_path)
);

-- Empty means not set up. The formats are checked here too, because these go into every page.
create table public.seo_settings (
  id text primary key,
  value text not null default '',
  updated_at timestamptz not null default now(),
  check (value = '' or case id
    when 'google_verification' then value ~ '^[A-Za-z0-9_-]{20,100}$'
    when 'bing_verification' then value ~ '^[A-Za-z0-9]{16,64}$'
    when 'analytics_id' then value ~ '^G-[A-Z0-9]{4,20}$'
    else false end)
);
create trigger touch before update on public.seo_settings for each row execute function private.touch();

alter table public.keywords enable row level security;
alter table public.keyword_ranks enable row level security;
alter table public.seo_tasks enable row level security;
alter table public.redirects enable row level security;
alter table public.seo_settings enable row level security;
revoke all on public.keywords, public.keyword_ranks, public.seo_tasks, public.redirects, public.seo_settings
  from anon, authenticated;

-- The website itself reads these two.
grant select on public.redirects, public.seo_settings to anon, authenticated;
create policy "Anyone can read redirects" on public.redirects for select to anon using (true);
create policy "Anyone can read SEO settings" on public.seo_settings for select to anon, authenticated using (true);

grant select, insert, update, delete on public.keywords, public.keyword_ranks, public.seo_tasks, public.redirects
  to authenticated;
grant update (value) on public.seo_settings to authenticated;
create policy "Staff manage keywords" on public.keywords for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff manage keyword ranks" on public.keyword_ranks for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff manage SEO tasks" on public.seo_tasks for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff manage redirects" on public.redirects for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff can edit SEO settings" on public.seo_settings for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));

insert into public.seo_settings (id) values ('google_verification'), ('bing_verification'), ('analytics_id');

insert into public.seo_tasks (title, kind, url, note) values
  ('Add the website to Google Search Console', 'technical', 'https://search.google.com/search-console', 'Do this once the site is online. Paste the code Google gives you under Google setup.'),
  ('Send the sitemap to Google', 'technical', 'https://search.google.com/search-console', 'In Search Console, open Sitemaps and enter sitemap.xml'),
  ('Check that the Google Business Profile links to the new website', 'profile', 'https://business.google.com', null),
  ('List the old website’s addresses under Old links', 'technical', null, 'Do this before the new site replaces the old one, so its Google rankings carry over.');
