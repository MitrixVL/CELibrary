# CE Library — Project Bible

The project spec. Claude Code builds every remaining prompt (Dev 1, using Google Antigravity, built the design and the first public pages). Prompts name the sections they need; read only those.
If you change this file, change the Bible tab in the shared doc too (and the other way round).

## 1. Vision

A free online library for Computer Engineering students at the University of Sulaimani.
Every course has videos (YouTube), PDFs (books, lecture notes, past exams) and useful links,
organised by stage (year 1 to 4) and semester. The two people who run it share one admin login
(username `HKMSSH`) and add content through an `/admin` page: adding a course or a resource never needs a code change or a redeploy.

Goal: a student finds the material for any course in 3 clicks or one search, on a phone.

## 2. Tech stack

| Part | Choice |
| --- | --- |
| App | React + Vite + TypeScript (npm) |
| Styling | Tailwind CSS, icons from `lucide-react` |
| Routing | React Router |
| Content, login, PDF storage | Supabase (Postgres + Auth + Storage), free plan |
| Hosting | Vercel, free plan: `main` deploys to production, every pull request gets a preview link |
| Tests | Vitest for `src/lib` helpers |
| Code | One GitHub repo, one branch per prompt, pull requests into `main` |

Free-plan limits: Supabase gives 500 MB database, 1 GB file storage, 50 MB per file. A free
project pauses after 7 days without traffic; a GitHub Actions keep-alive reads it every 3 days.
Large books go in as a Google Drive link ("Anyone with the link") instead of an upload.

## 3. How the code is split

One developer builds the rest with Claude Code (from 11 December 2026). Prompt ids keep their
`D1-xx` (public website) and `D2-xx` (data, admin, deployment) names.

| Area | Files |
| --- | --- |
| Public website: pages, components, design, languages | `src/components/` (not `admin/`), `src/pages/` (not `admin/`), `src/styles/`, `src/i18n/`, `public/`, `index.html` |
| Data, Supabase, admin area, deploy, scripts | `src/lib/`, `src/pages/admin/`, `src/components/admin/`, `supabase/`, `scripts/`, `.github/`, `vercel.json`, `.env.example` |
| Shared contract | `src/types.ts`, `src/config.ts`, `src/App.tsx`, `package.json` |

Rules:
- Public UI never imports Supabase. It only calls functions from `src/lib/api.ts` and `src/lib/media.ts`.
- The admin area reuses `src/components/ui`; a change there must keep the public site working.
- One branch per prompt, named `<prompt-id>-<short-name>` (e.g. `d1-08-pages`).
- Every prompt ends with: `npm run build` passes, commit, push, pull request.

## 4. Content model (Supabase)

Stages are fixed (1 to 4) and live in `src/config.ts`, not in a table.

**courses**
| Column | Type | Notes |
| --- | --- | --- |
| id | uuid pk | default `gen_random_uuid()` |
| slug | text unique | URL name, e.g. `data-structures` |
| code | text null | course code, if the department uses one |
| title | text | |
| stage | int | 1 to 4 |
| semester | int | 1 or 2 |
| description | text | default `''` |
| instructor | text null | |
| prefinal_weight | int null | % of the grade from the pre-final, 0 to 100; the final exam is the rest. Null = unknown (migration 004) |
| color | text | a key from `COURSE_COLORS` in `src/config.ts` |
| sort_order | int | default 0 |
| is_published | bool | default true |
| created_at, updated_at | timestamptz | |

**resources**
| Column | Type | Notes |
| --- | --- | --- |
| id | uuid pk | |
| course_id | uuid null | fk courses, on delete restrict. Null = General library |
| type | text | `video`, `pdf`, `link` |
| category | text | `book`, `lecture`, `lab`, `exam`, `tutorial`, `tool`, `other` |
| title | text | |
| description | text null | |
| url | text null | YouTube, Google Drive or any web link |
| file_path | text null | path in the `pdfs` storage bucket for uploaded PDFs |
| language | text | `en`, `ku`, `ar`; default `en` |
| tags | text[] | default `{}` |
| source | text null | author, channel or website |
| sort_order | int | default 0 |
| is_published | bool | default true |
| open_count | int | default 0 (D2-10) |
| created_at, updated_at | timestamptz | |
| created_by | uuid null | the admin who added it |

Check: `url` or `file_path` must be set.

**admins**: `user_id` (uuid pk, references auth.users), `email`, `created_at`.

**suggestions**: `id`, `name` null, `course_id` null, `course_text` null, `title`, `url`,
`note` null, `status` (`new`, `added`, `rejected`; default `new`), `created_at`.

**Storage**: public bucket `pdfs`, PDF only, 50 MB max, path `<course-slug>/<uuid>-<safe-filename>.pdf`
(`general/` for General resources).

**Search** (D2-04): a `tsvector` column on courses and resources using the `simple` config
(works for Kurdish and Arabic words too), GIN index, and an RPC `search_library(q, max)`.

## 5. Shared contract

`src/types.ts`
```ts
export type ResourceType = 'video' | 'pdf' | 'link';
export type Category = 'book' | 'lecture' | 'lab' | 'exam' | 'tutorial' | 'tool' | 'other';
export type Lang = 'en' | 'ku' | 'ar';
export type Stage = 1 | 2 | 3 | 4;

export interface Course {
  id: string; slug: string; code: string | null; title: string;
  stage: Stage; semester: 1 | 2; description: string; instructor: string | null;
  prefinalWeight: number | null; // pre-final % of the grade; the final is 100 minus it
  color: string; sortOrder: number; isPublished: boolean;
  counts: { video: number; pdf: number; link: number };
}

export interface Resource {
  id: string; courseId: string | null; courseSlug: string | null; courseTitle: string | null;
  type: ResourceType; category: Category; title: string; description: string | null;
  url: string | null; fileUrl: string | null; // fileUrl = public URL of an uploaded PDF
  language: Lang; tags: string[]; source: string | null;
  sortOrder: number; isPublished: boolean; openCount: number; createdAt: string;
}

export interface ResourceFilter {
  courseId?: string | null; // null = General library
  courseSlug?: string; // the course page loads its resources alongside the course
  type?: ResourceType; category?: Category; stage?: Stage; q?: string; limit?: number;
}

export interface NewSuggestion {
  name?: string; courseId?: string; courseText?: string;
  title: string; url: string; note?: string;
  website?: string; // honeypot: must stay empty
}

export interface Stats { courses: number; video: number; pdf: number; link: number }
export interface SearchResult { courses: Course[]; resources: Resource[] }
```

`src/lib/api.ts` (the only data access for the public pages; falls back to `src/lib/mock.ts` without Supabase keys)
```ts
getCourses(stage?: Stage): Promise<Course[]>
getCourse(slug: string): Promise<Course | null>
getResources(filter: ResourceFilter): Promise<Resource[]>
getResource(id: string): Promise<Resource | null>
getRecentResources(limit?: number): Promise<Resource[]>      // default 8
getPopularResources(limit?: number): Promise<Resource[]>     // default 8, by openCount
search(q: string, filter?: ResourceFilter): Promise<SearchResult>
getStats(): Promise<Stats>
submitSuggestion(s: NewSuggestion): Promise<void>
trackOpen(resourceId: string): Promise<void>                 // fire and forget
```
Errors: functions throw `ApiError` with a `key` (an i18n key such as `errors.network`).

`src/lib/media.ts` (pure functions)
```ts
getYouTubeId(url: string): string | null
getYouTubeEmbedUrl(url: string): string | null   // videos and playlists, youtube-nocookie.com
getYouTubeThumbnail(url: string): string | null
getDriveEmbedUrl(url: string): string | null      // drive.google.com/file/d/<id>/preview
detectResourceType(url: string): ResourceType     // youtube → video, .pdf or Drive file → pdf, else link
```

`src/config.ts`: site name `CE Library`, university and department names, the 4 stages with
names, category list, type list, course colour palette keys, `MAX_PDF_MB = 50`.

## 6. Pages and routes

| Route | Page |
| --- | --- |
| `/` | Home: search, quick links, 4 stages, Recently added, Most opened, site stats |
| `/stage/:n` | Courses of one stage, semester tabs, course cards |
| `/course/:slug` | Course header, type and category filters in the URL, resources grouped by category; `?open=<id>` opens one resource |
| `/general` | Resources not tied to a course |
| `/search?q=&type=&stage=` | Results grouped into Courses and Resources |
| `/suggest` | Form for students to suggest a resource |
| `/about` | About the library |
| `/styleguide` | Every UI component, development builds only |
| `/admin/*` | Admin area, routed to `src/pages/admin/index.tsx` |
| `*` | 404 |

## 7. Design

Dev 1 designed the look (warm stone and soft pastels) and it is now settled. Follow the decisions
below; change the look only when the user asks, and update this section when you do.

Requirements that hold whatever the design:
- Mobile first: works from 375 px wide; touch targets at least 44 px.
- Accessible: visible focus, labels on every input, alt text, AA colour contrast.
- Two languages: English (`en`) and Kurdish Sorani (`ckb`, right to left). All UI text goes
  through `t('key')` from `src/i18n`; `ckb.ts` must hold every key in `en.ts` (the type check
  enforces it), and phrases marked `// check` wait for a native speaker. The header button (and
  the mobile menu) switches language; the choice is saved in localStorage (`ce-library-locale`)
  and `LocaleRoot` sets `<html lang dir>`. Layouts use logical classes (`ms-`, `pe-`, `start-`,
  `end-`) and arrows flip with `rtl:rotate-180`. Course and resource titles keep their own
  direction (`<bdi>`, `dir="auto"`); links and codes stay left to right. Dates use translated
  month names (browsers have no Kurdish date data); numbers use Latin digits.
- Video, PDF and link resources are easy to tell apart at a glance.
- Fast on a phone with mobile data: no heavy images or large font files.
- `course.color` holds one of the keys in `COURSE_COLORS` in `src/config.ts` (`blue`, `teal`,
  `violet`, `amber`, `rose`, `slate`; the database only accepts these). The design decides what
  each key looks like.
- The admin area is English only (always left to right, whatever the visitor chose) and reuses
  `src/components/ui` and the same theme.

Design decisions (read from `src/styles/index.css` and `src/components/ui`):
- Fonts: `Plus Jakarta Sans` for Latin text and `Noto Sans Arabic` for Kurdish/Arabic (`[dir="rtl"]` uses `--font-arabic`). The LTR stack leaves Noto out, and the header's "کوردی" button uses the device's own Arabic-script font, so English visitors never download Noto; Google Fonts load without blocking the first paint.
- Light theme: white canvas (`#FFFFFF`), stone panels (`#F5EFEA`, hover `#ECE3DB`), warm borders (`#ECE4DD`, `#E7DDD5`), ink text (`#111111`), muted text (`#6C6560`; `#57514C` on ghost buttons).
- Dark theme: page `#141312`, surfaces `#1E1C1A`, panels `#262320`, borders `#2E2A27` / `#38332F`, text `#F7F4F1`, muted `#B5AEA8`.
- Accent: there is no blue. Primary buttons are ink (`#111111`, hover `#2A2725`, white text); in dark mode stone (`#F5EFEA`, ink text). Secondary buttons are stone panels; ghost buttons are transparent with a stone hover. Focus rings are ink (stone in dark mode).
- Placeholders: `#6C6560` (dark `#9D958E`), at least 4.5:1 on the stone input fill.
- Shapes: cards `rounded-[24px]`, modals `rounded-[28px]`; buttons, badges and chips fully rounded (`rounded-full`); inputs `rounded-2xl` on a stone fill, no border until hover.
- Pastels (`--color-pastel-*` tokens): rose `#F6CFD4`, amber `#FBE0BC`, violet `#DCD8FF`, teal `#C7F2E2`, blue `#D4E8FF`, slate `#F5EFEA`, each with a darker tint in dark mode.
- `COURSE_COLORS` keys: `Card accent` fills the whole card with that key's pastel (border one shade darker); `Badge` uses the same tint.
- Resource types: `TypeBadge` pairs a Lucide icon with a pastel: `video` rose (`PlayCircle`), `pdf` amber (`FileText`), `link` mint/teal (`Link2`).
- Light and dark mode: `.dark` class on `<html>`, follows the system by default, toggle in the header, saved in `localStorage` (`ce-library-theme`), no-flash script in `index.html`.
- Many colours are written as hex values inside the components; reuse the values above (or the `@theme` tokens) for anything new.

## 8. Admin panel

- `/admin/login`: username and password (Supabase Auth). Supabase signs in by email, so a
  username is sent as `<username>@uosce.admin` (`ADMIN_LOGIN_DOMAIN` in `src/config.ts`, an address
  that never gets mail); a full email still works. Public sign-up is turned off. Both people
  share one login, `HKMSSH` (`hkmssh@uosce.admin`), the only row in the `admins` table; more
  admins can be added the same way (supabase/README.md section 5).
- `/admin`: counts and the last 10 resources added, new suggestions.
- `/admin/courses`: list by stage and semester, add, edit, reorder, publish/unpublish, delete
  (refused while a course still has resources).
- `/admin/resources`: searchable table, add and edit form. Pasting a URL detects the type; a
  YouTube URL prefills title and channel from `https://www.youtube.com/oembed?url=<url>&format=json`.
  PDF upload by drag and drop with a progress bar. "Save and add another".
- `/admin/resources/bulk`: paste `Title | URL` lines or upload a CSV, preview, insert all.
- `/admin/suggestions`: Add (opens the resource form prefilled) or Reject.
- Prefer unpublishing over deleting.

## 9. Security and rules

- Row Level Security on every table. Visitors: read published courses and resources, insert
  suggestions. Admins (`is_admin()` = user is in `admins`): everything.
- Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` reach the browser. The `service_role`
  key never goes in the repo, the site or a chat. `.env*` is git-ignored.
- Copyright: upload only material that may be shared: notes and slides from instructors,
  open textbooks, past exams the department releases. Commercial textbooks get a link to a
  legal source, not an upload.
- Performance: YouTube shows a thumbnail first and loads the player on click; lists over 50
  items paginate; images lazy-load.

## 10. Adding content (for admins)

- Video: paste a YouTube video or playlist link.
- PDF: upload (50 MB max) or paste a Google Drive link shared as "Anyone with the link".
- Link: any web page.
- Titles are clear and numbered where it helps: "Lecture 3: Linked Lists", "Final exam 2024".
- Set category and language every time; add tags for topics students search for.

## 11. Definition of done (every prompt)

- `npm run build` passes with no TypeScript errors.
- Works at 375 px and 1280 px wide, in every theme the site has.
- Committed on its own branch, pushed, pull request opened, and ticked in the shared doc.
