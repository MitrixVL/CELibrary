# Supabase setup

The database, logins and PDF storage for CE Library. Do this once, in order.

## 1. Create the project

1. Sign in at [supabase.com](https://supabase.com) and click **New project**.
2. Name: `ce-library`. Region: **Central EU (Frankfurt)**, the closest to Iraq.
   Save the database password in a password manager (you rarely need it, but you can't see it again).
3. Wait about two minutes for the project to start.

## 2. Turn off public sign-up

Only the admins may have accounts.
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

Run each migration file only once. Later files (`002_...` to `004_...`) are run the same way, in order.

## 5. Make the admin login

Admins sign in at `/admin/login` with a **username**. Supabase only signs in by email, so the
site sends the username as `<username>@uosce.admin` (lower case). That address never gets mail, so
a forgotten password is reset here in the dashboard, not by email.

The live site has **one shared login**, `HKMSSH` (`hkmssh@uosce.admin`), used by both people who
run the library. To set up a login (or add another one later):

1. **Authentication → Users → Add user → Create new user.** Enter `<username>@uosce.admin` (for
   example `hkmssh@uosce.admin`) and a strong password, and tick **Auto Confirm User**.
2. In the **SQL Editor**, run (with that username):

   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users
   where email = 'hkmssh@uosce.admin';

   select * from public.admins;  -- should list it
   ```

To remove an admin later: `delete from public.admins where email = '...';`

### Give an existing admin a username and a new random password

Replace both `new@uosce.admin` and `old@example.com`, then run this in the **SQL Editor**. The
result shows the new password once: save it in a password manager.

```sql
with pw as (
  select translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/', '-_') as p
),
u as (
  update auth.users
  set email = 'new@uosce.admin',
      encrypted_password = extensions.crypt((select p from pw), extensions.gen_salt('bf')),
      email_confirmed_at = coalesce(email_confirmed_at, now()),
      updated_at = now()
  where email = 'old@example.com'
  returning id
),
i as (
  update auth.identities
  set identity_data = identity_data || jsonb_build_object('email', 'new@uosce.admin'),
      updated_at = now()
  where user_id in (select id from u) and provider = 'email'
  returning user_id
),
a as (
  update public.admins set email = 'new@uosce.admin'
  where user_id in (select id from u)
  returning user_id
)
select (select count(*) from u) as accounts_changed, (select p from pw) as new_password;
```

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
- `004_course_grades.sql` adds `courses.prefinal_weight`: how much of a course's grade comes from
  the pre-final (the final exam is the rest). The site shows it as "Pre-final 50% · Final 50%".
- `curriculum.sql` (not a migration) adds the courses of semesters 1 to 6 from the department's
  curriculum sheets with their pre-final weights. Run it after 004; running it again is safe.
