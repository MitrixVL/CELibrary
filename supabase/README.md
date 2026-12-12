# Supabase setup

The database, logins and PDF storage for CE Library. Do this once, in order.

## 1. Create the project

1. Sign in at [supabase.com](https://supabase.com) and click **New project**.
2. Name: `ce-library`. Region: **Central EU (Frankfurt)**, the closest to Iraq.
   Save the database password in a password manager (you rarely need it, but you can't see it again).
3. Wait about two minutes for the project to start.

## 2. Turn off public sign-up

Only the two admins may have accounts.
**Authentication → Sign In / Providers → turn off "Allow new users to sign up" → Save.**

## 3. Connect the site

1. Open **Project Settings → API Keys** (or click **Connect** at the top of the dashboard).
2. Copy `.env.example` to `.env` in the project folder and fill in:
   - `VITE_SUPABASE_URL`: the Project URL, like `https://abcdefgh.supabase.co`
   - `VITE_SUPABASE_ANON_KEY`: the **publishable** key (`sb_publishable_...`) or the legacy **anon** key.
     Both are safe in a browser.
3. Never put the **secret** / **service_role** key in `.env`, the repo, the site or a chat.
4. Anyone else who runs the site locally needs the same two values; send them privately.

## 4. Create the tables and security rules

1. Open **SQL Editor → New query**.
2. Paste the whole of `supabase/migrations/001_init.sql` and click **Run**.
   You should see "Success. No rows returned".
3. Check: **Table Editor** shows `courses`, `resources`, `admins`, `suggestions`, each marked
   RLS enabled; **Storage** shows a public bucket `pdfs`.

Run each migration file only once. Later files (`002_...`, `003_...`) are run the same way, in order.

## 5. Make the two admins

1. **Authentication → Users → Add user → Create new user.** Enter the email and a strong password
   and tick **Auto Confirm User**. Do this for both of you.
2. In the **SQL Editor**, run (with your two real emails):

   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users
   where email in ('first-admin@example.com', 'second-admin@example.com');

   select * from public.admins;  -- should list both
   ```

To remove an admin later: `delete from public.admins where email = '...';`

## 6. Check it

From the project folder:

```bash
node scripts/check-db.mjs
```

Every line should say PASS: visitors can read courses and resources, but cannot add or edit
content or read suggestions and admins.

## Free plan notes

- 500 MB database, 1 GB file storage, 50 MB per file.
- A free project pauses after 7 days without visitors. The keep-alive workflow prevents that (see
  the main README); if it ever pauses anyway, open the dashboard and click **Restore**.
- `003_stats.sql` adds `track_open`, which counts how often each resource is opened (for
  "popular"), and keeps `updated_at` unchanged when only that count changes.
