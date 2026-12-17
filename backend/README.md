# Python API

A small FastAPI service that receives the website's two public forms:

| Form | Endpoint | Saved to (Supabase) |
| --- | --- | --- |
| Start a Project | `POST /api/inquiries` | `project_inquiries` |
| Contact & Support | `POST /api/support-messages` | `support_messages` |

Each submission is **saved to Supabase and emailed to you** (through [Resend](https://resend.com)) at
the same time. It counts as received if either one works, so an email outage or a database problem
alone never loses a lead. If both fail, the visitor is asked to email you directly.

Also included: input checks matching the site's own (with the same error wording), a hidden
"honeypot" field that quietly drops bot submissions, and a per-visitor rate limit (5 per 10 minutes).

The client portal is unchanged: it still talks to Supabase directly.

## Layout

```
api/index.py            Vercel entry point (every /api/* request goes here)
backend/app/main.py     routes and error handling
backend/app/schemas.py  form fields and their rules
backend/app/submissions.py  save + email, in parallel
backend/app/storage.py  Supabase REST insert (service-role key, server only)
backend/app/notify.py   email via Resend
backend/app/config.py   settings from environment variables
backend/tests/          tests (no network: Supabase and Resend are faked)
requirements.txt        what Vercel installs
```

## Run it on your computer

From the `project` folder, once:

```bash
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r backend/requirements-dev.txt
```

Then, in two terminals (activate the venv in the first):

```bash
npm run api     # Python API on http://127.0.0.1:8000  (docs: /api/docs)
npm run dev     # website on http://localhost:5173, forwards /api to the API
```

With no keys in `.env`, the API **prints each submission in its terminal** instead of saving or
emailing it, so you can try the forms without any accounts.

Tests: `npm run test:api` (or `python -m pytest backend`).

## Go live

### 1. Create the tables

In Supabase: **SQL Editor → New query**, paste `supabase/migrations/0002_public_forms.sql`, **Run**.
(Run `0001_client_portal.sql` first if you haven't.) The tables are locked: the website's public
key and portal clients can't read them; only the API can write to them.

### 2. Set up email (free)

1. Sign up at [resend.com](https://resend.com) and create an API key.
2. Until you verify your own domain there, Resend only delivers to **your Resend account's email
   address**, from its test sender. That's enough to start: set `NOTIFY_EMAIL_TO` to that address.
3. Later, verify your domain in Resend and set `NOTIFY_EMAIL_FROM`, e.g.
   `Studio / Technology <hello@yourdomain.com>`, to send to any address.

### 3. Add the variables on Vercel

**Project → Settings → Environment Variables**:

| Variable | Value |
| --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → `service_role` key. **Secret.** |
| `SUPABASE_URL` | Your project URL (optional if `VITE_SUPABASE_URL` is already set) |
| `RESEND_API_KEY` | From Resend |
| `NOTIFY_EMAIL_TO` | Where inquiries go (comma-separate several) |
| `NOTIFY_EMAIL_FROM` | Optional, once your domain is verified |
| `CONTACT_EMAIL` | Optional: the address shown to visitors if sending fails |

Never prefix these with `VITE_`: that would put them in the website's public code.

Then redeploy. Check `https://<your-site>/api/health`: it shows `"storage": true` and
`"email": true` once both are set. On Vercel with neither set, the forms show an error with your
email address rather than pretending to send.

### 4. Day to day

New submissions arrive by email: reply directly, since Reply-To is the visitor. All of them are
also in Supabase → **Table Editor** → `project_inquiries` / `support_messages`, where you can move
`status` along (`new` → `contacted` → `qualified` → `won`/`lost`, or `spam`) and add `notes`.

## API reference

Both endpoints take JSON with camelCase fields (see `backend/app/schemas.py`) and return:

- `201 {"ok": true, "id": "<uuid>"}`: received
- `422 {"ok": false, "message", "fieldErrors": {field: message}}`: fix the listed fields
- `429 {"ok": false, "message"}`: too many submissions from this visitor; try later
- `503 {"ok": false, "message", "fallbackEmail"}`: couldn't be delivered; email instead

Interactive docs at `/api/docs` while running.
