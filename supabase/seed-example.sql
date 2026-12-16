-- ─────────────────────────────────────────────────────────────────────────────
-- Example: onboard one client. Edit the values marked EDIT, then run it in the
-- Supabase SQL editor.
--
-- Before running: the person needs an account. Either they created one on the
-- site (Log in → Create account), or you invited them:
--   Authentication → Users → "Invite user" → their email
-- ─────────────────────────────────────────────────────────────────────────────
do $$
declare
  v_client_name text := 'Acme Inc.';           -- EDIT: the client organisation
  v_user_email  text := 'jane@acme.com';       -- EDIT: the account's email
  v_full_name   text := 'Jane Doe';            -- EDIT: shown as "Welcome back, Jane"

  v_client_id  uuid;
  v_user_id    uuid;
  v_project_id uuid;
begin
  select id into v_user_id from auth.users where lower(email) = lower(v_user_email);
  if v_user_id is null then
    raise exception 'No account with email %. Ask them to create one on the site, or invite them (Authentication → Users → Invite user).', v_user_email;
  end if;

  insert into public.clients (name) values (v_client_name) returning id into v_client_id;

  insert into public.profiles (id, client_id, full_name)
  values (v_user_id, v_client_id, v_full_name);

  -- EDIT or delete: a first project with milestones.
  -- `phase` should match a lifecycle name from the Our Approach page.
  insert into public.projects (client_id, name, service, phase, progress, summary, started_on, target_date)
  values (
    v_client_id,
    'Customer Support Assistant',
    'AI & Intelligent Systems',
    'Requirement Discovery',
    10,
    'Retrieval-augmented assistant grounded in the help centre.',
    current_date,
    current_date + 90
  )
  returning id into v_project_id;

  insert into public.milestones (project_id, title, due_date, position) values
    (v_project_id, 'Discovery workshop',     current_date + 7,  1),
    (v_project_id, 'Architecture sign-off',  current_date + 21, 2),
    (v_project_id, 'Working prototype',      current_date + 45, 3),
    (v_project_id, 'Production launch',      current_date + 90, 4);

  -- EDIT or delete: an invoice (amount is in cents: 1850000 = 18,500.00).
  insert into public.invoices (client_id, project_id, number, amount_cents, currency, due_on, status)
  values (v_client_id, v_project_id, 'INV-0001', 1850000, 'USD', current_date + 30, 'open');

  raise notice 'Client % created with id % (use this id as the folder name for their files).', v_client_name, v_client_id;
end $$;
