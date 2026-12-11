// Data functions for the admin area only (signed-in admins see every row, published or not).
// The public site uses ./api.ts instead.
import type { ResourceType } from '../types';
import { ApiError } from './errors';
import { supabase } from './supabase';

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
