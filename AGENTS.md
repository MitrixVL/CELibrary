# CE Library

A free study library for University of Sulaimani Computer Engineering students: videos, PDFs and
links for every course, by stage (1 to 4) and semester. React + Vite + TypeScript + Tailwind,
Supabase for data, Vercel for hosting. The full spec is `BIBLE.md`.

From 11 December 2026 one developer builds the rest with Claude Code: every remaining prompt,
`D1-xx` (public website) and `D2-xx` (data, admin, deployment) alike. Dev 1 (Google Antigravity)
built the design and the first public pages and has stopped; if anyone else joins again, they work
through pull requests like everything else.

## How the code is split

| Area                                                 | Files                                                                                                                       |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Public website: pages, components, design, languages | `src/components/` (not `admin/`), `src/pages/` (not `admin/`), `src/styles/`, `src/i18n/`, `public/`, `index.html`          |
| Data, Supabase, admin area, deploy, scripts          | `src/lib/`, `src/pages/admin/`, `src/components/admin/`, `supabase/`, `scripts/`, `.github/`, `vercel.json`, `.env.example` |
| Shared contract                                      | `src/types.ts`, `src/config.ts`, `src/App.tsx`, `package.json`                                                              |

## Rules

- The public UI never imports Supabase. It only calls `src/lib/api.ts` and `src/lib/media.ts`.
- The admin area reuses `src/components/ui`; a change there must keep the public site working.
- The design is settled (BIBLE.md section 7, built by Dev 1). Follow it; change the look only when
  the user asks, and then update section 7.
- All UI text on the public site goes through `t('key')` from `src/i18n`. The admin area is English only.
- Every `/admin/*` route lives in `src/pages/admin/index.tsx`, never in `App.tsx`.
- No numbers or labels hard-coded where `src/config.ts` already has them.
- Read only the `BIBLE.md` sections a prompt names.
- Never commit `.env`. The Supabase `service_role` key never goes in the repo or the site.
- When `BIBLE.md` changes, change the Bible tab in the shared doc too.

## Workflow for every prompt

1. Start from the latest main: `git checkout main` then `git pull`.
2. Create a branch named `<prompt-id>-<short-name>`, e.g. `d1-08-pages` or `d2-07-resources`.
3. Do the work. Check it in the browser with `npm run dev` (http://localhost:5173).
4. Before finishing: `npm run build` and `npm run lint` pass, and `npm test` passes when `src/lib` changed.
5. Commit, `git push -u origin <branch>`, and open a pull request with `gh pr create`.
6. Merge it when the user says so, and tick the prompt in the shared doc.

## Commands

- `npm run dev`: local site
- `npm run build`: type-check and build
- `npm run lint`: ESLint
- `npm test`: Vitest (helpers in `src/lib`)
- `npm run format`: Prettier
