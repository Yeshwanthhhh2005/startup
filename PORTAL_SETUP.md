# Client portal setup

People log in from the **Log in** button in the site header (`/login`):

- **Log in** with email and password, or "Email me a sign-in link instead".
- **Create account**: anyone can sign up. A new account sees a "Your account is
  ready" screen, with no data, until you connect it to a client (step 5). The
  database rules guarantee an unconnected account can't see anyone's data.
- **Forgot password** emails a link to `/reset-password` to choose a new one.

After logging in, people land in the client portal at `/portal`.

Until Supabase is connected:

- **On your computer (`npm run dev`)**, everything runs in *preview mode* with
  sample data and simulated login (any email and password works), under a
  yellow "Preview mode" banner.
- **On the live site**, the login page and portal show "The client portal is
  being set up".

## 1. Create a Supabase project

Create a free project at [supabase.com](https://supabase.com).

## 2. Create the database tables

In the project: **SQL Editor → New query**. Paste the contents of
`supabase/migrations/0001_client_portal.sql` and click **Run**.

This creates the tables (clients, profiles, projects, milestones, files,
invoices, support requests) and a private `client-files` storage bucket. It also
adds the security rules that let each client see only their own data.

## 3. Configure sign-in

In **Authentication**:

1. **Sign In / Providers**:
   - Keep "Allow new users to sign up" **on** (the site's Create account tab
     needs it). Turn it off later if you want invite-only accounts.
   - **Email** provider: on, with "Confirm email" **on**, so new accounts must
     prove they own their address.
   - Set the **minimum password length to 8**, to match the rules the site
     shows when people choose a password.
2. **URL Configuration**:
   - **Site URL**: your live address, for example `https://yourdomain.com`
   - **Redirect URLs**: add each of these, for both `http://localhost:5173`
     and `https://yourdomain.com`: `/portal`, `/login`, `/reset-password`
3. **Emails (SMTP settings)**: before going live, set up your own SMTP
   provider. Supabase's built-in email is only for testing and sends a handful
   of emails per hour.
4. **Bot protection (recommended with open sign-up)**: under **Attack
   Protection**, consider enabling CAPTCHA to stop automated sign-ups.

## 4. Connect the website

1. Copy `.env.example` to a new file named `.env` in the project folder.
2. Fill in the two values from **Project Settings → API**: the Project URL and
   the `anon` `public` key. Never use the `service_role` key here.
3. Restart the dev server (`npm run dev`). The preview banner disappears and the
   portal now uses real sign-in.
4. On your hosting provider, add the same two variables as environment
   variables and redeploy.

## 5. Connect an account to a client

An account needs to exist first. Either:

- the person **creates an account** themselves on `/login`, or
- you **invite** them: **Authentication → Users → Invite user**. The invite
  email takes them to a page where they set their password.

Then open `supabase/seed-example.sql`, edit the values marked `EDIT` (use the
account's email), and run it in the SQL Editor. It creates the client, links
the account to it, and adds an example project, milestones and invoice. Delete
those parts if you don't want them. The next time they open the portal, they
see their workspace instead of "Your account is ready".

To add more people from the same company, let them create an account (or
invite them), then insert a row in `profiles` with their user id and the same
`client_id`.

**New sign-ups** appear under **Authentication → Users**. Each one's name and
company (if they gave one) are in the user's `raw_user_meta_data`.

## Day-to-day

Manage everything in the **Table Editor**. Clients see changes immediately.

| What | Where | Notes |
| --- | --- | --- |
| Project progress | `projects` | `phase` should match a lifecycle name from the Our Approach page (e.g. `Development & Integration`) so the portal shows "Phase 06 of 09". `status` is `active`, `on_hold` or `completed`; `progress` is 0 to 100. |
| Milestones | `milestones` | Set `completed_at` when done; `position` controls the order. |
| Invoices | `invoices` | `amount_cents` is in cents. `status`: `draft` (hidden from the client), `open`, `paid`, `overdue`, `void`. Open invoices past `due_on` show as overdue automatically. |
| Files | Storage → `client-files` | Upload into a folder named with the client's id (`<client_id>/file.pdf`), then add a row in `files` with that `storage_path`. |
| Invoice PDFs | Storage → `client-files` | Upload like a file and put its path in the invoice's `pdf_path`. |
| Support requests | `support_requests` | Clients create these. Change `status` to `in_progress` or `resolved` as you work on them. |

## Website forms

The "Start a Project" and "Contact & Support" forms are handled by the Python API in `backend/`.
See [backend/README.md](backend/README.md) to save them to Supabase and have them emailed to you.

## Hosting note

The site uses addresses like `/portal/projects`. Configure your host to serve
`index.html` for every path (often called "SPA fallback" or a rewrite rule),
otherwise refreshing those pages returns a 404.
