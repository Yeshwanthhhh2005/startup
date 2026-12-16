-- ─────────────────────────────────────────────────────────────────────────────
-- Client portal schema
--
-- Model: a "client" is an organisation. Each signed-in user has a profile that
-- links them to exactly one client. Clients can only ever read rows that belong
-- to their own client_id (enforced by Row Level Security below). Your team
-- manages all data from the Supabase dashboard, which bypasses RLS.
--
-- Run this once in the Supabase SQL editor (or with `supabase db push`).
-- ─────────────────────────────────────────────────────────────────────────────

-- Clients (organisations) ------------------------------------------------------
create table if not exists public.clients (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  created_at  timestamptz not null default now()
);

-- Profiles: one per auth user, linking the user to a client --------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  client_id   uuid not null references public.clients (id) on delete cascade,
  full_name   text,
  created_at  timestamptz not null default now()
);

-- The signed-in user's client. SECURITY DEFINER so policies can call it without
-- recursing through the profiles policy.
create or replace function public.current_client_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select client_id from public.profiles where id = auth.uid()
$$;

revoke all on function public.current_client_id() from public;
grant execute on function public.current_client_id() to authenticated;

-- Projects ---------------------------------------------------------------------
-- `phase` uses the lifecycle names from the "Our Approach" page, e.g.
-- 'Development & Integration', so the portal can show "Phase 06 of 09".
create table if not exists public.projects (
  id           uuid primary key default gen_random_uuid(),
  client_id    uuid not null references public.clients (id) on delete cascade,
  name         text not null,
  service      text,
  phase        text not null default 'Initial Consultation',
  status       text not null default 'active'
               check (status in ('active', 'on_hold', 'completed')),
  progress     int  not null default 0 check (progress between 0 and 100),
  summary      text,
  started_on   date,
  target_date  date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists projects_client_id_idx on public.projects (client_id);

-- Milestones -------------------------------------------------------------------
create table if not exists public.milestones (
  id            uuid primary key default gen_random_uuid(),
  project_id    uuid not null references public.projects (id) on delete cascade,
  title         text not null,
  due_date      date,
  completed_at  timestamptz,
  position      int not null default 0
);
create index if not exists milestones_project_id_idx on public.milestones (project_id);

-- Shared files (metadata; the file itself lives in the `client-files` bucket) --
-- storage_path must start with the client's id: '<client_id>/<file name>'.
create table if not exists public.files (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid not null references public.clients (id) on delete cascade,
  project_id    uuid references public.projects (id) on delete set null,
  name          text not null,
  storage_path  text not null,
  size_bytes    bigint,
  uploaded_at   timestamptz not null default now()
);
create index if not exists files_client_id_idx on public.files (client_id);

-- Invoices (view only for clients; 'draft' invoices are never shown) -----------
create table if not exists public.invoices (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid not null references public.clients (id) on delete cascade,
  project_id    uuid references public.projects (id) on delete set null,
  number        text not null,
  amount_cents  bigint not null check (amount_cents >= 0),
  currency      text not null default 'USD',
  issued_on     date not null default current_date,
  due_on        date,
  status        text not null default 'open'
                check (status in ('draft', 'open', 'paid', 'overdue', 'void')),
  pdf_path      text  -- optional, inside the `client-files` bucket
);
create index if not exists invoices_client_id_idx on public.invoices (client_id);

-- Support requests (clients can create and read their own) ---------------------
create table if not exists public.support_requests (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null default public.current_client_id()
              references public.clients (id) on delete cascade,
  created_by  uuid default auth.uid() references auth.users (id) on delete set null,
  project_id  uuid references public.projects (id) on delete set null,
  topic       text not null,
  subject     text not null check (char_length(subject) between 1 and 200),
  message     text not null check (char_length(message) between 1 and 5000),
  status      text not null default 'open'
              check (status in ('open', 'in_progress', 'resolved')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists support_requests_client_id_idx on public.support_requests (client_id);

-- Keep updated_at current when your team edits a row --------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

drop trigger if exists support_requests_touch on public.support_requests;
create trigger support_requests_touch before update on public.support_requests
  for each row execute function public.touch_updated_at();

-- ─────────────────────────────── Row Level Security ─────────────────────────────
alter table public.clients          enable row level security;
alter table public.profiles         enable row level security;
alter table public.projects         enable row level security;
alter table public.milestones       enable row level security;
alter table public.files            enable row level security;
alter table public.invoices         enable row level security;
alter table public.support_requests enable row level security;

drop policy if exists "Clients read own client" on public.clients;
create policy "Clients read own client" on public.clients
  for select to authenticated using (id = public.current_client_id());

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
  for select to authenticated using (id = auth.uid());

drop policy if exists "Clients read own projects" on public.projects;
create policy "Clients read own projects" on public.projects
  for select to authenticated using (client_id = public.current_client_id());

drop policy if exists "Clients read own milestones" on public.milestones;
create policy "Clients read own milestones" on public.milestones
  for select to authenticated using (
    exists (
      select 1 from public.projects p
      where p.id = milestones.project_id and p.client_id = public.current_client_id()
    )
  );

drop policy if exists "Clients read own files" on public.files;
create policy "Clients read own files" on public.files
  for select to authenticated using (client_id = public.current_client_id());

drop policy if exists "Clients read own invoices" on public.invoices;
create policy "Clients read own invoices" on public.invoices
  for select to authenticated using (
    client_id = public.current_client_id() and status <> 'draft'
  );

drop policy if exists "Clients read own support requests" on public.support_requests;
create policy "Clients read own support requests" on public.support_requests
  for select to authenticated using (client_id = public.current_client_id());

-- Clients may only open new requests for their own client, as themselves, and
-- only against one of their own projects (or none).
drop policy if exists "Clients create support requests" on public.support_requests;
create policy "Clients create support requests" on public.support_requests
  for insert to authenticated with check (
    client_id = public.current_client_id()
    and created_by = auth.uid()
    and status = 'open'
    and (
      support_requests.project_id is null
      or exists (
        select 1 from public.projects p
        where p.id = support_requests.project_id and p.client_id = public.current_client_id()
      )
    )
  );

-- ───────────────────────────────── File storage ────────────────────────────────
insert into storage.buckets (id, name, public)
values ('client-files', 'client-files', false)
on conflict (id) do nothing;

-- Clients can download objects under their own '<client_id>/' folder only.
drop policy if exists "Clients read own files in storage" on storage.objects;
create policy "Clients read own files in storage" on storage.objects
  for select to authenticated using (
    bucket_id = 'client-files'
    and (storage.foldername(name))[1] = public.current_client_id()::text
  );
