// The one place where Supabase rows (snake_case) become the shared types (camelCase).
import type { Category, Course, Lang, Resource, ResourceType, Stage } from '../types';

/** Columns read for a course, with the type of each of its resources for Course.counts. */
export const COURSE_COLUMNS =
  'id, slug, code, title, stage, semester, description, instructor, prefinal_weight, color, sort_order, is_published, resources(type, is_published)';

const RESOURCE_FIELDS =
  'id, course_id, type, category, title, description, url, file_path, language, tags, source, sort_order, is_published, open_count, created_at';

/** Columns read for a resource, with its course (null for the General library). */
export const RESOURCE_COLUMNS = `${RESOURCE_FIELDS}, course:courses(slug, title, stage, is_published)`;

/** Same, but only resources that have a course: needed to filter on the course's stage. */
export const RESOURCE_COLUMNS_WITH_COURSE = `${RESOURCE_FIELDS}, course:courses!inner(slug, title, stage, is_published)`;

export interface CourseRow {
  id: string;
  slug: string;
  code: string | null;
  title: string;
  stage: number;
  semester: number;
  description: string;
  instructor: string | null;
  prefinal_weight?: number | null;
  color: string;
  sort_order: number;
  is_published: boolean;
  resources?: { type: string; is_published: boolean }[] | null;
}

export interface ResourceRow {
  id: string;
  course_id: string | null;
  type: string;
  category: string;
  title: string;
  description: string | null;
  url: string | null;
  file_path: string | null;
  language: string;
  tags: string[] | null;
  source: string | null;
  sort_order: number;
  is_published: boolean;
  open_count: number;
  created_at: string;
  course?: { slug: string; title: string; stage: number; is_published: boolean } | null;
}

export function toCourse(row: CourseRow): Course {
  const counts = { video: 0, pdf: 0, link: 0 };
  for (const r of row.resources ?? []) {
    if (r.is_published && r.type in counts) counts[r.type as ResourceType] += 1;
  }
  return {
    id: row.id,
    slug: row.slug,
    code: row.code,
    title: row.title,
    stage: row.stage as Stage,
    semester: row.semester as 1 | 2,
    description: row.description ?? '',
    instructor: row.instructor,
    prefinalWeight: row.prefinal_weight ?? null,
    color: row.color,
    sortOrder: row.sort_order,
    isPublished: row.is_published,
    counts,
  };
}

/** `fileUrl` turns a path in the pdfs bucket into its public URL. */
export function toResource(row: ResourceRow, fileUrl: (path: string) => string): Resource {
  return {
    id: row.id,
    courseId: row.course_id,
    courseSlug: row.course?.slug ?? null,
    courseTitle: row.course?.title ?? null,
    type: row.type as ResourceType,
    category: row.category as Category,
    title: row.title,
    description: row.description,
    url: row.url,
    fileUrl: row.file_path ? fileUrl(row.file_path) : null,
    language: row.language as Lang,
    tags: row.tags ?? [],
    source: row.source,
    sortOrder: row.sort_order,
    isPublished: row.is_published,
    openCount: row.open_count,
    createdAt: row.created_at,
  };
}

/**
 * Visitors only ever get published rows from the database. A signed-in admin gets every row,
 * so the public site checks again: the resource and its course must both be published.
 */
export function isVisible(row: ResourceRow): boolean {
  return row.is_published && (!row.course || row.course.is_published);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Ids come from URLs; anything that is not a uuid cannot match a row (and would make Postgres fail). */
export function isUuid(value: string): boolean {
  return UUID.test(value);
}

/**
 * Turns what a student typed into a safe ilike pattern for a PostgREST `or` filter:
 * wildcards and the characters that separate filters are dropped. Empty when nothing is left.
 */
export function toLikePattern(q: string): string {
  const words = q
    .replace(/[%_*,()\\"]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .join(' ');
  return words ? `%${words}%` : '';
}

/** One row returned by the search_library function. */
export interface SearchHit {
  kind: 'course' | 'resource';
  id: string;
  rank: number;
}

/** Puts items in the order of `ids` (best search match first); items not in `ids` are dropped. */
export function orderByIds<T extends { id: string }>(items: T[], ids: string[]): T[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  return ids.flatMap((id) => {
    const item = byId.get(id);
    return item ? [item] : [];
  });
}
