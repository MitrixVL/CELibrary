# CE Library — Project Bible

The spec both AI agents read (Claude Code for Dev 2, Google Antigravity for Dev 1). Prompts name the sections they need; read only those.
If you change this file, change the Bible tab in the shared doc too (and the other way round).

## 1. Vision

A free online library for Computer Engineering students at the University of Sulaimani.
Every course has videos (YouTube), PDFs (books, lecture notes, past exams) and useful links,
organised by stage (year 1 to 4) and semester. Two admins add content through an `/admin`
page: adding a course or a resource never needs a code change or a redeploy.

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
project pauses after 7 days without traffic (D2-10 adds a keep-alive). Large books go in as a
Google Drive link ("Anyone with the link") instead of an upload.

## 3. Team and file ownership

| Area | Owner | Files |
| --- | --- | --- |
| Public website: design, pages, components, languages | Dev 1 | `src/components/` (not `admin/`), `src/pages/` (not `admin/`), `src/styles/`, `src/i18n/`, `public/`, `index.html`, Tailwind config |
| Data, Supabase, admin page, deploy, scripts | Dev 2 | `src/lib/`, `src/pages/admin/`, `src/components/admin/`, `supabase/`, `scripts/`, `.github/`, `vercel.json`, `.env.example` |
| Shared contract (message your partner first, small separate PR) | Both | `src/types.ts`, `src/config.ts`, `src/App.tsx`, `package.json`, `AGENTS.md`, `CLAUDE.md`, `BIBLE.md` |

Rules:
- Public UI never imports Supabase. It only calls functions from `src/lib/api.ts` and `src/lib/media.ts`.
- Admin pages may reuse `src/components/ui/*` but never edit them.
- One branch per prompt, named `<prompt-id>-<short-name>` (e.g. `d1-03-home`).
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

`src/lib/api.ts` (Dev 2 implements, Dev 1 only calls; returns mock data until D2-03)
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

`src/lib/media.ts` (Dev 2, pure functions, in the starter project)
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

| Route | Page | Owner |
| --- | --- | --- |
| `/` | Home: search, quick links, 4 stages, Recently added, Most opened, site stats | Dev 1 |
| `/stage/:n` | Courses of one stage, semester tabs, course cards | Dev 1 |
| `/course/:slug` | Course header, type and category filters in the URL, resources grouped by category; `?open=<id>` opens one resource | Dev 1 |
| `/general` | Resources not tied to a course | Dev 1 |
| `/search?q=&type=&stage=` | Results grouped into Courses and Resources | Dev 1 |
| `/suggest` | Form for students to suggest a resource | Dev 1 |
| `/about` | About the library | Dev 1 |
| `/styleguide` | Every UI component, development builds only | Dev 1 |
| `/admin/*` | Admin area, routed to `src/pages/admin/index.tsx` | Dev 2 |
| `*` | 404 | Dev 1 |

## 7. Design (owned by Dev 1)

The look of the site belongs to Dev 1: colours, fonts, layout, logo, imagery, dark mode or not,
and the tone of the wording. Agents never invent a style on their own: they ask Dev 1, or follow
the decisions recorded at the end of this section.

Requirements that hold whatever the design:
- Mobile first: works from 375 px wide; touch targets at least 44 px.
- Accessible: visible focus, labels on every input, alt text, AA colour contrast.
- Kurdish-ready: all UI text goes through `t('key')` from `src/i18n`; layouts work right to left
  (Kurdish Sorani, `ckb`, arrives in D1-09); the fonts cover Arabic script.
- Video, PDF and link resources are easy to tell apart at a glance.
- Fast on a phone with mobile data: no heavy images or large font files.
- `course.color` holds one of the keys in `COURSE_COLORS` in `src/config.ts` (`blue`, `teal`,
  `violet`, `amber`, `rose`, `slate`; the database only accepts these). The design decides what
  each key looks like.
- The admin area is English only and reuses Dev 1's `src/components/ui` and theme.

Design decisions (Dev 1 records them here, so both agents and the admin area follow them):
- Fonts: `Inter` for Latin text and `Noto Sans Arabic` for Kurdish/Arabic (`[dir="rtl"]` uses `--font-arabic`).
- Accent colour: `blue-700` (hover `blue-800`, white text) in light mode; `blue-400` (hover `blue-300`, `slate-950` text) in dark mode.
- Greys: light uses `slate-50` background, `white` surface, `slate-900`/`slate-600` text, `slate-200` 1 px borders; dark uses `slate-950` background, `slate-900` surface, `slate-100`/`slate-400` text, `slate-800` 1 px borders (no gradients, shadows only on hover).
- Corner radius: `rounded-xl` (`0.75rem`) for cards and modals; `rounded-lg` (`0.5rem`) for buttons, inputs, badges and chips.
- Light and dark mode: Tailwind v4 class strategy (`.dark` on `<html>`), follows system preference by default, toggleable (`light`/`dark`/`system`), saved in `localStorage` (`ce-library-theme`) with a no-flash inline script in `index.html`.
- Resource types: `TypeBadge` pairs a Lucide icon and colour — `video` red (`red-600`/`dark:red-400`, `PlayCircle`), `pdf` amber (`amber-600`/`dark:amber-400`, `FileText`), `link` emerald (`emerald-600`/`dark:emerald-400`, `Link2`).
- `COURSE_COLORS` keys: 4 px left border on `Card` and matching tinted `Badge` — `blue` (`blue-700`/`dark:blue-400`), `teal` (`teal-600`/`dark:teal-400`), `violet` (`violet-600`/`dark:violet-400`), `amber` (`amber-600`/`dark:amber-400`), `rose` (`rose-600`/`dark:rose-400`), `slate` (`slate-600`/`dark:slate-400`).

## 8. Admin panel

- `/admin/login`: email and password (Supabase Auth). Public sign-up is turned off; the two
  admins are created in the Supabase dashboard and added to the `admins` table.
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
- Only files you own were changed (or shared files your partner agreed to).
- Committed on its own branch, pushed, pull request opened, and ticked in the shared doc.
