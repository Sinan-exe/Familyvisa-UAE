-- Emails left in the Hero's "Get my quote" form.
create table public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) between 3 and 254),
  created_at timestamptz not null default now()
);

alter table public.quote_requests enable row level security;

-- Visitors can add a request but never read the list. View it in the dashboard.
revoke all on public.quote_requests from anon, authenticated;
grant insert (email) on public.quote_requests to anon, authenticated;

create policy "Anyone can request a quote"
  on public.quote_requests for insert
  to anon, authenticated
  with check (true);
