// Shared contract between Dev 1 (UI) and Dev 2 (data). See BIBLE.md section 5.
// Change only after agreeing with your partner, in its own small pull request.

export type ResourceType = 'video' | 'pdf' | 'link';
export type Category = 'book' | 'lecture' | 'lab' | 'exam' | 'tutorial' | 'tool' | 'other';
export type Lang = 'en' | 'ku' | 'ar';
export type Stage = 1 | 2 | 3 | 4;

export interface Course {
  id: string;
  slug: string;
  code: string | null;
  title: string;
  stage: Stage;
  semester: 1 | 2;
  description: string;
  instructor: string | null;
  /** Share of the grade from the pre-final, 0 to 100; the final exam is the rest. Null = unknown. */
  prefinalWeight: number | null;
  color: string;
  sortOrder: number;
  isPublished: boolean;
  counts: { video: number; pdf: number; link: number };
}

export interface Resource {
  id: string;
  courseId: string | null;
  courseSlug: string | null;
  courseTitle: string | null;
  type: ResourceType;
  category: Category;
  title: string;
  description: string | null;
  url: string | null;
  fileUrl: string | null; // public URL of an uploaded PDF
  language: Lang;
  tags: string[];
  source: string | null;
  sortOrder: number;
  isPublished: boolean;
  openCount: number;
  createdAt: string;
}

export interface ResourceFilter {
  courseId?: string | null; // null = General library
  courseSlug?: string; // lets the course page load its resources alongside the course
  type?: ResourceType;
  category?: Category;
  stage?: Stage;
  q?: string;
  limit?: number;
}

export interface NewSuggestion {
  name?: string;
  courseId?: string;
  courseText?: string;
  title: string;
  url: string;
  note?: string;
  website?: string; // honeypot: must stay empty
}

export interface Stats {
  courses: number;
  video: number;
  pdf: number;
  link: number;
}

export interface SearchResult {
  courses: Course[];
  resources: Resource[];
}
