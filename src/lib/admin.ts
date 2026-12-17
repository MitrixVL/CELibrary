// Data functions for the admin area only (signed-in admins see every row, published or not).
// The public site uses ./api.ts instead.
import type { CourseColor } from '../config';
import type { Category, Resource, ResourceType, Stage } from '../types';
import type { CourseInput } from './courseForm';
import { ApiError } from './errors';
import { RESOURCE_COLUMNS, isUuid, toLikePattern, toResource, type ResourceRow } from './mappers';
import { parseOEmbed, type ResourceInput } from './resourceForm';
import { PDF_BUCKET, SUPABASE_ANON_KEY, SUPABASE_URL, supabase } from './supabase';

export interface AdminRecentResource {
  id: string;
  title: string;
  type: ResourceType;
  courseTitle: string | null;
  isPublished: boolean;
  createdAt: string;
}

export interface AdminSuggestion {
  id: string;
  title: string;
  url: string;
  name: string | null;
  courseText: string | null;
  createdAt: string;
}

export interface Dashboard {
  counts: { courses: number; video: number; pdf: number; link: number; newSuggestions: number };
  recent: AdminRecentResource[];
  newSuggestions: AdminSuggestion[];
}

function db() {
  if (!supabase) throw new ApiError('errors.generic', 'Supabase is not configured.');
  return supabase;
}

function check<T extends { error: { message: string } | null }>(result: T): T {
  if (result.error) throw new ApiError('errors.generic', result.error.message);
  return result;
}

export async function getDashboard(): Promise<Dashboard> {
  const client = db();
  const count = (table: string) => client.from(table).select('id', { count: 'exact', head: true });

  const [courses, video, pdf, link, newCount, recent, suggestions] = await Promise.all([
    count('courses'),
    count('resources').eq('type', 'video'),
    count('resources').eq('type', 'pdf'),
    count('resources').eq('type', 'link'),
    count('suggestions').eq('status', 'new'),
    client
      .from('resources')
      .select('id, title, type, is_published, created_at, course:courses(title)')
      .order('created_at', { ascending: false })
      .limit(10),
    client
      .from('suggestions')
      .select('id, title, url, name, course_text, created_at')
      .eq('status', 'new')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);
  [courses, video, pdf, link, newCount, recent, suggestions].forEach(check);

  type RecentRow = {
    id: string;
    title: string;
    type: ResourceType;
    is_published: boolean;
    created_at: string;
    course: { title: string } | null;
  };
  type SuggestionRow = {
    id: string;
    title: string;
    url: string;
    name: string | null;
    course_text: string | null;
    created_at: string;
  };

  return {
    counts: {
      courses: courses.count ?? 0,
      video: video.count ?? 0,
      pdf: pdf.count ?? 0,
      link: link.count ?? 0,
      newSuggestions: newCount.count ?? 0,
    },
    recent: ((recent.data ?? []) as unknown as RecentRow[]).map((r) => ({
      id: r.id,
      title: r.title,
      type: r.type,
      courseTitle: r.course?.title ?? null,
      isPublished: r.is_published,
      createdAt: r.created_at,
    })),
    newSuggestions: ((suggestions.data ?? []) as unknown as SuggestionRow[]).map((s) => ({
      id: s.id,
      title: s.title,
      url: s.url,
      name: s.name,
      courseText: s.course_text,
      createdAt: s.created_at,
    })),
  };
}

// ---------------------------------------------------------------------------
// Courses (D2-06)
// ---------------------------------------------------------------------------

export interface AdminCourse {
  id: string;
  slug: string;
  code: string | null;
  title: string;
  stage: Stage;
  semester: 1 | 2;
  description: string;
  instructor: string | null;
  prefinalWeight: number | null;
  color: CourseColor;
  sortOrder: number;
  isPublished: boolean;
  /** Every resource of the course, published or not. */
  counts: { video: number; pdf: number; link: number; total: number };
}

interface AdminCourseRow {
  id: string;
  slug: string;
  code: string | null;
  title: string;
  stage: number;
  semester: number;
  description: string;
  instructor: string | null;
  prefinal_weight: number | null;
  color: string;
  sort_order: number;
  is_published: boolean;
  resources: { type: ResourceType }[] | null;
}

const ADMIN_COURSE_COLUMNS =
  'id, slug, code, title, stage, semester, description, instructor, prefinal_weight, color, sort_order, is_published, resources(type)';

function toAdminCourse(row: AdminCourseRow): AdminCourse {
  const counts = { video: 0, pdf: 0, link: 0, total: 0 };
  for (const r of row.resources ?? []) {
    counts[r.type] += 1;
    counts.total += 1;
  }
  return {
    id: row.id,
    slug: row.slug,
    code: row.code,
    title: row.title,
    stage: row.stage as Stage,
    semester: row.semester as 1 | 2,
    description: row.description,
    instructor: row.instructor,
    prefinalWeight: row.prefinal_weight,
    color: row.color as CourseColor,
    sortOrder: row.sort_order,
    isPublished: row.is_published,
    counts,
  };
}

/** Turns a database error into a message an admin can act on. */
function adminError(error: { message: string; code?: string }): ApiError {
  if (error.code === '23505')
    return new ApiError('errors.invalid', 'That slug is already used by another course.');
  if (error.code === '23503')
    return new ApiError(
      'errors.invalid',
      'This course still has resources. Move or delete them first, or unpublish the course.',
    );
  if (error.code === '23514')
    return new ApiError('errors.invalid', 'A value is not allowed: check the form.');
  if (error.code === '42501')
    return new ApiError('errors.generic', 'Not allowed: are you still signed in as an admin?');
  if (!error.code && /fetch|network/i.test(error.message))
    return new ApiError('errors.network', 'Could not reach the server. Check your connection.');
  return new ApiError('errors.generic', error.message);
}

/** Row Level Security hides rows instead of failing: nothing changed means no access (or gone). */
function notChanged(what = 'course'): ApiError {
  return new ApiError(
    'errors.generic',
    `Nothing was changed: the ${what} is gone, or you are no longer signed in as an admin.`,
  );
}

/** Every course, published or not, by stage, semester and order. */
export async function listCourses(): Promise<AdminCourse[]> {
  const { data, error } = await db()
    .from('courses')
    .select(ADMIN_COURSE_COLUMNS)
    .order('stage')
    .order('semester')
    .order('sort_order')
    .order('title');
  if (error) throw adminError(error);
  return (data as unknown as AdminCourseRow[]).map(toAdminCourse);
}

/** True when another course already uses this slug. */
export async function isSlugTaken(slug: string, exceptId?: string): Promise<boolean> {
  let query = db().from('courses').select('id').eq('slug', slug);
  if (exceptId) query = query.neq('id', exceptId);
  const { data, error } = await query.limit(1);
  if (error) throw adminError(error);
  return data.length > 0;
}

function toCourseRow(input: CourseInput) {
  const orNull = (s: string) => (s.trim() ? s.trim() : null);
  return {
    title: input.title.trim(),
    slug: input.slug,
    code: orNull(input.code),
    stage: input.stage,
    semester: input.semester,
    description: input.description.trim(),
    instructor: orNull(input.instructor),
    prefinal_weight: input.prefinal.trim() === '' ? null : Number(input.prefinal),
    color: input.color,
    is_published: input.isPublished,
  };
}

/** Adds a course at `sortOrder` (the page puts new courses last in their semester). */
export async function createCourse(input: CourseInput, sortOrder: number): Promise<void> {
  const { error } = await db()
    .from('courses')
    .insert({ ...toCourseRow(input), sort_order: sortOrder });
  if (error) throw adminError(error);
}

/** Saves the form; `sortOrder` is given when the course moves to another stage or semester. */
export async function updateCourse(
  id: string,
  input: CourseInput,
  sortOrder?: number,
): Promise<void> {
  const row =
    sortOrder === undefined ? toCourseRow(input) : { ...toCourseRow(input), sort_order: sortOrder };
  const { data, error } = await db().from('courses').update(row).eq('id', id).select('id');
  if (error) throw adminError(error);
  if (!data.length) throw notChanged();
}

export async function setCoursePublished(id: string, isPublished: boolean): Promise<void> {
  const { data, error } = await db()
    .from('courses')
    .update({ is_published: isPublished })
    .eq('id', id)
    .select('id');
  if (error) throw adminError(error);
  if (!data.length) throw notChanged();
}

/** Saves the order of one semester's courses: the first id gets sort_order 1, and so on. */
export async function reorderCourses(ids: string[]): Promise<void> {
  const client = db();
  const results = await Promise.all(
    ids.map((id, i) =>
      client
        .from('courses')
        .update({ sort_order: i + 1 })
        .eq('id', id),
    ),
  );
  for (const r of results) if (r.error) throw adminError(r.error);
}

/** Deletes a course that has no resources (the database refuses otherwise). */
export async function deleteCourse(id: string): Promise<void> {
  const client = db();
  const { count, error: countError } = await client
    .from('resources')
    .select('id', { count: 'exact', head: true })
    .eq('course_id', id);
  if (countError) throw adminError(countError);
  if (count) throw adminError({ message: 'has resources', code: '23503' });
  const { data, error } = await client.from('courses').delete().eq('id', id).select('id');
  if (error) throw adminError(error);
  if (!data.length) throw notChanged();
}

// ---------------------------------------------------------------------------
// Resources (D2-07)
// ---------------------------------------------------------------------------

/** A resource as the admin sees it: any resource, plus where its uploaded file lives. */
export interface AdminResource extends Resource {
  filePath: string | null;
}

export const RESOURCES_PAGE_SIZE = 25;

export interface AdminResourceQuery {
  q?: string;
  /** '' = every course, 'general' = the General library, otherwise a course id. */
  course?: string;
  type?: ResourceType | '';
  category?: Category | '';
  /** '' = all, 'yes' = published only, 'no' = unpublished only. */
  published?: '' | 'yes' | 'no';
  /** 1-based. */
  page?: number;
}

/** Public URL of a file in the pdfs bucket. */
export function pdfUrl(path: string): string {
  return db().storage.from(PDF_BUCKET).getPublicUrl(path).data.publicUrl;
}

function toAdminResource(row: ResourceRow): AdminResource {
  return { ...toResource(row, pdfUrl), filePath: row.file_path };
}

/** One page of resources, newest first, with the total that match the filters. */
export async function listResources(
  query: AdminResourceQuery,
): Promise<{ rows: AdminResource[]; total: number }> {
  const page = Math.max(1, query.page ?? 1);
  const from = (page - 1) * RESOURCES_PAGE_SIZE;
  let request = db().from('resources').select(RESOURCE_COLUMNS, { count: 'exact' });
  if (query.course === 'general') request = request.is('course_id', null);
  else if (query.course && isUuid(query.course)) request = request.eq('course_id', query.course);
  if (query.type) request = request.eq('type', query.type);
  if (query.category) request = request.eq('category', query.category);
  if (query.published) request = request.eq('is_published', query.published === 'yes');
  const pattern = toLikePattern(query.q ?? '');
  if (pattern)
    request = request.or(
      `title.ilike.${pattern},source.ilike.${pattern},description.ilike.${pattern},url.ilike.${pattern}`,
    );
  const { data, error, count } = await request
    .order('created_at', { ascending: false })
    .order('id')
    .range(from, from + RESOURCES_PAGE_SIZE - 1);
  if (error) throw adminError(error);
  return { rows: (data as unknown as ResourceRow[]).map(toAdminResource), total: count ?? 0 };
}

function toResourceRow(input: ResourceInput) {
  const orNull = (s: string) => (s.trim() ? s.trim() : null);
  return {
    course_id: input.courseId,
    title: input.title.trim(),
    url: input.filePath ? null : input.url.trim(),
    file_path: input.filePath,
    type: input.filePath ? 'pdf' : input.type,
    category: input.category,
    language: input.language,
    tags: input.tags,
    source: orNull(input.source),
    description: orNull(input.description),
    is_published: input.isPublished,
  };
}

export async function createResource(input: ResourceInput): Promise<string> {
  const { data, error } = await db()
    .from('resources')
    .insert(toResourceRow(input))
    .select('id')
    .single();
  if (error) throw adminError(error);
  return (data as { id: string }).id;
}

export async function updateResource(id: string, input: ResourceInput): Promise<void> {
  const { data, error } = await db()
    .from('resources')
    .update(toResourceRow(input))
    .eq('id', id)
    .select('id');
  if (error) throw adminError(error);
  if (!data.length) throw notChanged('resource');
}

export async function setResourcePublished(id: string, isPublished: boolean): Promise<void> {
  const { data, error } = await db()
    .from('resources')
    .update({ is_published: isPublished })
    .eq('id', id)
    .select('id');
  if (error) throw adminError(error);
  if (!data.length) throw notChanged('resource');
}

/** Removes uploaded files; a file that is already gone is not an error. */
export async function removePdfs(paths: string[]): Promise<void> {
  if (!paths.length) return;
  const { error } = await db().storage.from(PDF_BUCKET).remove(paths);
  if (error) throw adminError(error);
}

/**
 * Deletes a resource, then its uploaded file. Resolves to false when the row is gone but the
 * file could not be removed (it then only takes up space; nothing links to it).
 */
export async function deleteResource(resource: AdminResource): Promise<boolean> {
  const { data, error } = await db().from('resources').delete().eq('id', resource.id).select('id');
  if (error) throw adminError(error);
  if (!data.length) throw notChanged('resource');
  if (!resource.filePath) return true;
  try {
    await removePdfs([resource.filePath]);
    return true;
  } catch {
    return false;
  }
}

export interface Upload {
  promise: Promise<void>;
  cancel: () => void;
}

/**
 * Uploads a PDF to `path` in the pdfs bucket, reporting progress from 0 to 1. Uses Storage's
 * REST endpoint directly because supabase-js has no upload progress.
 */
export function uploadPdf(file: File, path: string, onProgress: (share: number) => void): Upload {
  const xhr = new XMLHttpRequest();
  const promise = (async () => {
    const { data } = await db().auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw notChanged('file');
    await new Promise<void>((resolve, reject) => {
      xhr.open('POST', `${SUPABASE_URL}/storage/v1/object/${PDF_BUCKET}/${path}`);
      xhr.setRequestHeader('authorization', `Bearer ${token}`);
      xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
      xhr.setRequestHeader('content-type', 'application/pdf');
      xhr.setRequestHeader('cache-control', 'max-age=3600');
      xhr.setRequestHeader('x-upsert', 'false');
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress(e.loaded / e.total);
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress(1);
          resolve();
          return;
        }
        let message = `Upload failed (${xhr.status}).`;
        try {
          const body = JSON.parse(xhr.responseText) as { message?: string; error?: string };
          message = `Upload failed: ${body.message ?? body.error ?? xhr.status}.`;
        } catch {
          // keep the status-only message
        }
        reject(new ApiError('errors.generic', message));
      };
      xhr.onerror = () =>
        reject(new ApiError('errors.network', 'Upload failed: could not reach the server.'));
      xhr.onabort = () => reject(new ApiError('errors.generic', 'Upload cancelled.'));
      xhr.send(file);
    });
  })();
  return { promise, cancel: () => xhr.abort() };
}

/** Title and channel of a YouTube video or playlist, or null when YouTube does not say. */
export async function fetchYouTubeInfo(
  url: string,
): Promise<{ title: string; source: string } | null> {
  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
    );
    if (!response.ok) return null;
    return parseOEmbed(await response.json());
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Bulk import and suggestions (D2-08)
// ---------------------------------------------------------------------------

/** The links among `urls` that a resource already uses (compared without case). */
export async function findExistingUrls(urls: string[]): Promise<Set<string>> {
  const found = new Set<string>();
  const unique = [...new Set(urls.filter(Boolean))];
  for (let i = 0; i < unique.length; i += 100) {
    const { data, error } = await db()
      .from('resources')
      .select('url')
      .in('url', unique.slice(i, i + 100));
    if (error) throw adminError(error);
    for (const row of data as { url: string | null }[])
      if (row.url) found.add(row.url.toLowerCase());
  }
  return found;
}

/** Inserts many resources, 100 per request. Returns how many were added. */
export async function createResources(inputs: ResourceInput[]): Promise<number> {
  let added = 0;
  for (let i = 0; i < inputs.length; i += 100) {
    const { data, error } = await db()
      .from('resources')
      .insert(inputs.slice(i, i + 100).map(toResourceRow))
      .select('id');
    if (error) {
      const message = added ? ` ${added} were added before the error.` : '';
      throw new ApiError('errors.generic', `${adminError(error).message}${message}`);
    }
    added += data.length;
  }
  return added;
}

export type SuggestionStatus = 'new' | 'added' | 'rejected';
export const SUGGESTION_STATUSES: SuggestionStatus[] = ['new', 'added', 'rejected'];
export const SUGGESTIONS_PAGE_SIZE = 20;

export interface InboxSuggestion {
  id: string;
  name: string | null;
  courseId: string | null;
  courseTitle: string | null;
  courseText: string | null;
  title: string;
  url: string;
  note: string | null;
  status: SuggestionStatus;
  createdAt: string;
}

interface SuggestionRow {
  id: string;
  name: string | null;
  course_id: string | null;
  course_text: string | null;
  title: string;
  url: string;
  note: string | null;
  status: SuggestionStatus;
  created_at: string;
  course: { title: string } | null;
}

/** Suggestions newest first; `status` '' means every status. */
export async function listSuggestions(
  status: SuggestionStatus | '',
  page: number,
): Promise<{ items: InboxSuggestion[]; total: number }> {
  const from = (page - 1) * SUGGESTIONS_PAGE_SIZE;
  let query = db()
    .from('suggestions')
    .select(
      'id, name, course_id, course_text, title, url, note, status, created_at, course:courses(title)',
      { count: 'exact' },
    )
    .order('created_at', { ascending: false })
    .order('id')
    .range(from, from + SUGGESTIONS_PAGE_SIZE - 1);
  if (status) query = query.eq('status', status);
  const { data, error, count } = await query;
  if (error) throw adminError(error);
  return {
    total: count ?? 0,
    items: (data as unknown as SuggestionRow[]).map((s) => ({
      id: s.id,
      name: s.name,
      courseId: s.course_id,
      courseTitle: s.course?.title ?? null,
      courseText: s.course_text,
      title: s.title,
      url: s.url,
      note: s.note,
      status: s.status,
      createdAt: s.created_at,
    })),
  };
}

export async function setSuggestionStatus(id: string, status: SuggestionStatus): Promise<void> {
  const { data, error } = await db()
    .from('suggestions')
    .update({ status })
    .eq('id', id)
    .select('id');
  if (error) throw adminError(error);
  if (!data.length) throw notChanged('suggestion');
}
