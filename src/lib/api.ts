// The only data functions the public UI may call. See BIBLE.md section 5.
// Owned by Dev 2. Until D2-03 every function reads the fake data in ./mock.ts.
import type {
  Course,
  NewSuggestion,
  Resource,
  ResourceFilter,
  SearchResult,
  Stage,
  Stats,
} from '../types';
import { mockCourses, mockResources } from './mock';

/** Thrown by every api function; `key` is an i18n key such as `errors.network`. */
export class ApiError extends Error {
  key: string;
  constructor(key: string, message?: string) {
    super(message ?? key);
    this.name = 'ApiError';
    this.key = key;
  }
}

// Mock-only: a short delay so loading states are visible while building the UI.
const delay = <T>(value: T, ms = 150) => new Promise<T>((r) => setTimeout(() => r(value), ms));

const byOrder = <T extends { sortOrder: number }>(a: T, b: T) => a.sortOrder - b.sortOrder;
const newestFirst = (a: Resource, b: Resource) => b.createdAt.localeCompare(a.createdAt);

function matches(text: (string | null | undefined)[], q: string): boolean {
  const needle = q.trim().toLowerCase();
  return text.some((t) => t?.toLowerCase().includes(needle));
}

function filterResources(filter: ResourceFilter): Resource[] {
  const stageOf = new Map(mockCourses.map((c) => [c.id, c.stage]));
  let list = mockResources.filter((r) => r.isPublished);
  if (filter.courseId !== undefined) list = list.filter((r) => r.courseId === filter.courseId);
  if (filter.type) list = list.filter((r) => r.type === filter.type);
  if (filter.category) list = list.filter((r) => r.category === filter.category);
  if (filter.stage)
    list = list.filter((r) => r.courseId && stageOf.get(r.courseId) === filter.stage);
  if (filter.q) {
    const q = filter.q;
    list = list.filter((r) =>
      matches([r.title, r.description, r.source, r.courseTitle, ...r.tags], q),
    );
  }
  list = [...list].sort((a, b) => byOrder(a, b) || newestFirst(a, b));
  return filter.limit ? list.slice(0, filter.limit) : list;
}

export async function getCourses(stage?: Stage): Promise<Course[]> {
  const list = mockCourses.filter((c) => c.isPublished && (!stage || c.stage === stage));
  return delay([...list].sort(byOrder));
}

export async function getCourse(slug: string): Promise<Course | null> {
  return delay(mockCourses.find((c) => c.slug === slug && c.isPublished) ?? null);
}

export async function getResources(filter: ResourceFilter): Promise<Resource[]> {
  return delay(filterResources(filter));
}

export async function getResource(id: string): Promise<Resource | null> {
  return delay(mockResources.find((r) => r.id === id && r.isPublished) ?? null);
}

export async function getRecentResources(limit = 8): Promise<Resource[]> {
  const list = mockResources.filter((r) => r.isPublished).sort(newestFirst);
  return delay(list.slice(0, limit));
}

export async function getPopularResources(limit = 8): Promise<Resource[]> {
  const list = mockResources.filter((r) => r.isPublished).sort((a, b) => b.openCount - a.openCount);
  return delay(list.slice(0, limit));
}

export async function search(q: string, filter: ResourceFilter = {}): Promise<SearchResult> {
  if (q.trim().length < 2) return delay({ courses: [], resources: [] });
  const courses = mockCourses.filter(
    (c) =>
      c.isPublished &&
      (!filter.stage || c.stage === filter.stage) &&
      matches([c.title, c.code, c.description, c.instructor], q),
  );
  const resources = filterResources({ ...filter, q });
  return delay({ courses, resources });
}

export async function getStats(): Promise<Stats> {
  const live = mockResources.filter((r) => r.isPublished);
  return delay({
    courses: mockCourses.filter((c) => c.isPublished).length,
    video: live.filter((r) => r.type === 'video').length,
    pdf: live.filter((r) => r.type === 'pdf').length,
    link: live.filter((r) => r.type === 'link').length,
  });
}

export async function submitSuggestion(s: NewSuggestion): Promise<void> {
  if (s.website) return delay(undefined); // honeypot filled: pretend it worked
  if (!s.title.trim() || !/^https?:\/\//i.test(s.url)) throw new ApiError('errors.invalid');
  return delay(undefined);
}

export async function trackOpen(resourceId: string): Promise<void> {
  void resourceId; // real counter arrives in D2-10
}
