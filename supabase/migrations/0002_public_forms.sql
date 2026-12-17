-- ─────────────────────────────────────────────────────────────────────────────
-- Public website forms: "Start a Project" inquiries and "Contact & Support" messages.
--
-- The Python API (backend/) writes these rows with the service-role key, which
-- bypasses Row Level Security. RLS is on with NO policies, so the website's
-- public (anon) key and signed-in portal clients can never read or write them.
-- Your team reads and updates them in the Supabase Table Editor.
--
-- Run once in the Supabase SQL editor, after 0001_client_portal.sql.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.project_inquiries (
  id           uuid primary key default gen_random_uuid(),
  full_name    text not null check (char_length(full_name) between 1 and 120),
  email        text not null check (char_length(email) between 3 and 254),
  company      text not null check (char_length(company) between 1 and 160),
  country      text not null check (char_length(country) between 1 and 80),
  service      text not null check (char_length(service) between 1 and 80),
  budget       text check (char_length(budget) <= 80),
  timeline     text check (char_length(timeline) <= 80),
  description  text not null check (char_length(description) between 1 and 5000),
  -- Your pipeline: change as you follow up.
  status       text not null default 'new'
               check (status in ('new', 'contacted', 'qualified', 'won', 'lost', 'spam')),
  notes        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists project_inquiries_created_at_idx on public.project_inquiries (created_at desc);
create index if not exists project_inquiries_status_idx on public.project_inquiries (status);

create table if not exists public.support_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 120),
  email       text not null check (char_length(email) between 3 and 254),
  topic       text not null check (char_length(topic) between 1 and 80),
  message     text not null check (char_length(message) between 1 and 5000),
  status      text not null default 'new'
              check (status in ('new', 'in_progress', 'resolved', 'spam')),
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists support_messages_created_at_idx on public.support_messages (created_at desc);
create index if not exists support_messages_status_idx on public.support_messages (status);

-- Keep updated_at current when your team edits a row (function from 0001).
drop trigger if exists project_inquiries_touch on public.project_inquiries;
create trigger project_inquiries_touch before update on public.project_inquiries
  for each row execute function public.touch_updated_at();

drop trigger if exists support_messages_touch on public.support_messages;
create trigger support_messages_touch before update on public.support_messages
  for each row execute function public.touch_updated_at();

-- Locked down: RLS on, no policies, and no table privileges for the public roles.
alter table public.project_inquiries enable row level security;
alter table public.support_messages  enable row level security;
revoke all on public.project_inquiries from anon, authenticated;
revoke all on public.support_messages  from anon, authenticated;
