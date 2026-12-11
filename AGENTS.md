# CE Library

A free study library for University of Sulaimani Computer Engineering students: videos, PDFs and
links for every course, by stage (1 to 4) and semester. React + Vite + TypeScript + Tailwind,
Supabase for data, Vercel for hosting. The full spec is `BIBLE.md`.

Two people build this in the same GitHub repo, each with their own AI coding agent: Dev 1 uses
Google Antigravity, Dev 2 uses Claude Code. Both agents follow this file. Every prompt says
whether it is for Dev 1 or Dev 2 (prompt ids `D1-xx` and `D2-xx`).

## Who owns what

| Area | Owner | Files |
| --- | --- | --- |
| Public website: design, pages, components, languages | Dev 1 | `src/components/` (not `admin/`), `src/pages/` (not `admin/`), `src/styles/`, `src/i18n/`, `public/`, `index.html` |
| Data, Supabase, admin page, deploy, scripts | Dev 2 | `src/lib/`, `src/pages/admin/`, `src/components/admin/`, `supabase/`, `scripts/`, `.github/`, `vercel.json`, `.env.example` |
| Shared contract | Both | `src/types.ts`, `src/config.ts`, `src/App.tsx`, `package.json`, `AGENTS.md`, `CLAUDE.md`, `BIBLE.md` |

## Rules

- Edit only the files your dev owns. Change a shared file only when the prompt says so; if a
  change to a shared file is truly needed, stop and tell the user so they can agree it with
  their partner first.
- The public UI never imports Supabase. It only calls `src/lib/api.ts` and `src/lib/media.ts`.
- Admin pages may reuse `src/components/ui/*` but never edit them.
- The visual design belongs to Dev 1 (BIBLE.md section 7). Never invent colours, fonts or
  layout style: ask Dev 1, or follow the decisions recorded in section 7.
- Every `/admin/*` route lives in `src/pages/admin/index.tsx`, never in `App.tsx`.
- No numbers or labels hard-coded where `src/config.ts` already has them.
- Read only the `BIBLE.md` sections a prompt names.
- Never commit `.env`. The Supabase `service_role` key never goes in the repo or the site.

## Workflow for every prompt

1. Start from the latest main: `git checkout main` then `git pull`.
2. Create a branch named `<prompt-id>-<short-name>`, e.g. `d1-03-home` or `d2-01-schema`.
3. Do the work. Check it in the browser with `npm run dev` (http://localhost:5173).
4. Before finishing: `npm run build` and `npm run lint` pass, and `npm test` passes when `src/lib` changed.
5. Commit, `git push -u origin <branch>`, and open a pull request with `gh pr create`
   (if `gh` is not installed, give the user the GitHub link to open it).
6. Tell the user to merge it on GitHub and tick the prompt in the shared doc.

## Commands

- `npm run dev`: local site
- `npm run build`: type-check and build
- `npm run lint`: ESLint
- `npm test`: Vitest (helpers in `src/lib`)
- `npm run format`: Prettier
