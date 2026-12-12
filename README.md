# CE Library

A free study library for University of Sulaimani Computer Engineering students: videos, PDFs and
links for every course, by stage and semester. New content is added from the `/admin` page, with
no code changes.

## Run it on your computer

You need [Node.js LTS](https://nodejs.org/) and [Git](https://git-scm.com/).

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

Without a `.env` file the site runs on built-in sample data. To use the real database, copy
`.env.example` to `.env` and fill in the Supabase Project URL and anon key (from Supabase >
Project Settings > API Keys; never commit `.env`).

## Scripts

| Command           | What it does                        |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start the local site                |
| `npm run build`   | Type-check and build for production |
| `npm run preview` | Serve the production build locally  |
| `npm run lint`    | Check the code with ESLint          |
| `npm test`        | Run the unit tests                  |
| `npm run format`  | Format the code with Prettier       |
| `npm run backup`  | Save every table to `backups/`      |

## Deploy

The live site is **https://uosce.vercel.app**, hosted on [Vercel](https://vercel.com) (free plan,
project `ce-library`, which also answers at `ce-library.vercel.app`) and connected to this GitHub
repo:

- Every push to `main` (a merged pull request) updates the live site.
- Every pull request gets its own preview link, posted on the pull request by the Vercel bot.
- `vercel.json` sends every address to `index.html`, so links such as `/course/calculus-1` work
  when opened directly, and caches the built files in `/assets` for a year (their names change
  on every build).

Vercel settings (Project > Settings): framework **Vite**, build command `npm run build`, output
`dist`. Under **Environment Variables**, `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set
for **Production** and **Preview** (the same values as `.env`). These two are safe in the browser;
the Supabase `service_role` key never goes in Vercel, the repo or the site. After changing a
variable, redeploy (Deployments > the latest > Redeploy) so the build picks it up.

In Supabase > Authentication > URL Configuration, **Site URL** is `https://uosce.vercel.app`. To
change the address, add the new one under Vercel > Project > Settings > Domains and update the
Site URL to match.

Adding courses and resources happens in `/admin` and never needs a redeploy.

## Keep-alive

A free Supabase project pauses after 7 days without visitors.
`.github/workflows/keep-alive.yml` reads one course every 3 days so that never happens. It needs
two repository secrets (GitHub > the repo > Settings > Secrets and variables > Actions > New
repository secret):

- `SUPABASE_URL`: the same value as `VITE_SUPABASE_URL` in `.env`
- `SUPABASE_ANON_KEY`: the same value as `VITE_SUPABASE_ANON_KEY` in `.env` (the public key)

To test it: GitHub > Actions > Keep Supabase awake > Run workflow. A green tick means Supabase
answered. GitHub emails the repo owner if a run fails. GitHub also turns scheduled workflows off
after 60 days without commits; if that happens, the Actions tab shows an Enable button.

## Backups

Once a month, save every table (courses, resources, suggestions, admins) and the list of uploaded
PDFs to `backups/<date>.json`:

```bash
npm run backup
```

It needs the Supabase **secret** key (`sb_secret_...`, or the legacy `service_role` key) from
Supabase > Project Settings > API Keys, which can read and change everything. Keep it only in a
file named `.env.local` in the project folder, on your own computer:

```
SUPABASE_SERVICE_ROLE_KEY=paste-the-secret-key-here
```

Never give it a `VITE_` name (that would put it in the website), and never put it in `.env`,
Vercel, GitHub or a chat. `.env.local` and `backups/` are git-ignored. Copy the backup files
somewhere safe, such as a private cloud drive. The PDFs themselves are not copied; download them
from Supabase > Storage > pdfs if you need them.

## How the project is organised

- `BIBLE.md`: the full spec (design, data model, pages, rules).
- `AGENTS.md`: the project rules and the workflow for every prompt (`CLAUDE.md` points to it).
- `src/types.ts`, `src/config.ts`: the shared contract.
- `src/lib/`: data access (`api.ts`), link helpers (`media.ts`), Supabase, admin data (`admin.ts`).
- `src/pages/`, `src/components/`: the public website; `src/pages/admin/`, `src/components/admin/`: admin area.
