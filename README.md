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

## How the project is organised

- `BIBLE.md`: the full spec (design, data model, pages, rules).
- `AGENTS.md`: file ownership and workflow rules both developers' AI agents follow (`CLAUDE.md` points to it).
- `src/types.ts`, `src/config.ts`: the shared contract.
- `src/lib/`: data access (`api.ts`), link helpers (`media.ts`), Supabase, admin data (`admin.ts`).
- `src/pages/`, `src/components/`: the public website; `src/pages/admin/`, `src/components/admin/`: admin area.
