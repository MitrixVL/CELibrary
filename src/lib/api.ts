// The only data functions the public UI may call. See BIBLE.md section 5. Owned by Dev 2.
// Reads Supabase; without VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY it falls back to the
// fake data in ./mock.ts so the site still runs.
import type {
  Course,
  NewSuggestion,
  Resource,
  ResourceFilter,
  ResourceType,
  SearchResult,
  Stage,
  Stats,
} from '../types';
import { ApiError } from './errors';
import {
  COURSE_COLUMNS,
  RESOURCE_COLUMNS,
  RESOURCE_COLUMNS_WITH_COURSE,
  isUuid,
  isVisible,
  toCourse,
  toLikePattern,
  toResource,
  type CourseRow,
  type ResourceRow,
} from './mappers';
import * as mock from './mockApi';
import { PDF_BUCKET, supabase } from './supabase';

export { ApiError };

if (!supabase) {
  console.warn(
    'CE Library: VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing in .env, so the site shows sample data from src/lib/mock.ts.',
  );
}

interface DbError {
  message: string;
  code?: string;
}

/** Turns a Supabase error into an ApiError with an i18n key. */
function fail(error: DbError): never {
  const offline = !error.code && /fetch|network|timeout/i.test(error.message);
  throw new ApiError(offline ? 'errors.network' : 'errors.generic', error.message);
}

function fileUrl(path: string): string {
  return supabase!.storage.from(PDF_BUCKET).getPublicUrl(path).data.publicUrl;
}

function toResources(rows: unknown): Resource[] {
  return (rows as ResourceRow[]).filter(isVisible).map((row) => toResource(row, fileUrl));
}

export async function getCourses(stage?: Stage): Promise<Course[]> {
  if (!supabase) return mock.getCourses(stage);
  let query = supabase.from('courses').select(COURSE_COLUMNS).eq('is_published', true);
  if (stage) query = query.eq('stage', stage);
  const { data, error } = await query
    .order('stage')
    .order('semester')
    .order('sort_order')
    .order('title');
  if (error) fail(error);
  return (data as unknown as CourseRow[]).map(toCourse);
}

export async function getCourse(slug: string): Promise<Course | null> {
  if (!supabase) return mock.getCourse(slug);
  const { data, error } = await supabase
    .from('courses')
    .select(COURSE_COLUMNS)
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();
  if (error) fail(error);
  return data ? toCourse(data as unknown as CourseRow) : null;
}

export async function getResources(filter: ResourceFilter): Promise<Resource[]> {
  if (!supabase) return mock.getResources(filter);
  let query = supabase
    .from('resources')
    .select(filter.stage ? RESOURCE_COLUMNS_WITH_COURSE : RESOURCE_COLUMNS)
    .eq('is_published', true);

  if (filter.courseId === null) query = query.is('course_id', null);
  else if (filter.courseId !== undefined) {
    if (!isUuid(filter.courseId)) return [];
    query = query.eq('course_id', filter.courseId);
  }
  if (filter.type) query = query.eq('type', filter.type);
  if (filter.category) query = query.eq('category', filter.category);
  if (filter.stage) query = query.eq('course.stage', filter.stage);
  if (filter.q) {
    // Simple text match for now; D2-04 replaces it with full-text search.
    const p = toLikePattern(filter.q);
    if (p) query = query.or(`title.ilike.${p},description.ilike.${p},source.ilike.${p}`);
  }

  query = query.order('sort_order').order('created_at', { ascending: false });
  if (filter.limit) query = query.limit(filter.limit);
  const { data, error } = await query;
  if (error) fail(error);
  return toResources(data);
}

export async function getResource(id: string): Promise<Resource | null> {
  if (!supabase) return mock.getResource(id);
  if (!isUuid(id)) return null;
  const { data, error } = await supabase
    .from('resources')
    .select(RESOURCE_COLUMNS)
    .eq('id', id)
    .eq('is_published', true)
    .maybeSingle();
  if (error) fail(error);
  return data ? (toResources([data])[0] ?? null) : null;
}

export async function getRecentResources(limit = 8): Promise<Resource[]> {
  if (!supabase) return mock.getRecentResources(limit);
  const { data, error } = await supabase
    .from('resources')
    .select(RESOURCE_COLUMNS)
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) fail(error);
  return toResources(data);
}

export async function getPopularResources(limit = 8): Promise<Resource[]> {
  if (!supabase) return mock.getPopularResources(limit);
  const { data, error } = await supabase
    .from('resources')
    .select(RESOURCE_COLUMNS)
    .eq('is_published', true)
    .order('open_count', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) fail(error);
  return toResources(data);
}

export async function search(q: string, filter: ResourceFilter = {}): Promise<SearchResult> {
  if (!supabase) return mock.search(q, filter);
  const p = toLikePattern(q);
  if (q.trim().length < 2 || !p) return { courses: [], resources: [] };

  // Simple text match for now; D2-04 replaces it with ranked full-text search.
  let courseQuery = supabase
    .from('courses')
    .select(COURSE_COLUMNS)
    .eq('is_published', true)
    .or(`title.ilike.${p},code.ilike.${p},description.ilike.${p},instructor.ilike.${p}`);
  if (filter.stage) courseQuery = courseQuery.eq('stage', filter.stage);

  const [courses, resources] = await Promise.all([
    courseQuery.order('stage').order('semester').order('sort_order').limit(20),
    getResources({ ...filter, q, limit: filter.limit ?? 30 }),
  ]);
  if (courses.error) fail(courses.error);
  return { courses: (courses.data as unknown as CourseRow[]).map(toCourse), resources };
}

export async function getStats(): Promise<Stats> {
  if (!supabase) return mock.getStats();
  const db = supabase;
  const countResources = (type: ResourceType) =>
    db
      .from('resources')
      .select('id', { count: 'exact', head: true })
      .eq('is_published', true)
      .eq('type', type);

  const results = await Promise.all([
    db.from('courses').select('id', { count: 'exact', head: true }).eq('is_published', true),
    countResources('video'),
    countResources('pdf'),
    countResources('link'),
  ]);
  for (const r of results) if (r.error) fail(r.error);
  const [courses, video, pdf, link] = results.map((r) => r.count ?? 0);
  return { courses, video, pdf, link };
}

const blankToNull = (s?: string) => (s?.trim() ? s.trim() : null);

export async function submitSuggestion(s: NewSuggestion): Promise<void> {
  if (!supabase) return mock.submitSuggestion(s);
  if (s.website) return; // honeypot filled: a bot. Pretend it worked.
  const title = s.title.trim();
  const url = s.url.trim();
  if (title.length < 3 || title.length > 150 || !/^https?:\/\/\S+$/i.test(url)) {
    throw new ApiError('errors.invalid');
  }
  const { error } = await supabase.from('suggestions').insert({
    name: blankToNull(s.name),
    course_id: s.courseId && isUuid(s.courseId) ? s.courseId : null,
    course_text: blankToNull(s.courseText),
    title,
    url,
    note: blankToNull(s.note),
  });
  if (error?.code === '23514') throw new ApiError('errors.invalid', error.message); // a check failed
  if (error) fail(error);
}

export async function trackOpen(resourceId: string): Promise<void> {
  void resourceId; // the real counter arrives in D2-10
}
