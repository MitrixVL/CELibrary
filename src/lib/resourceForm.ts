// Rules for the admin resource form, matching the checks in supabase/migrations/001_init.sql.
import { CATEGORIES, MAX_PDF_MB, RESOURCE_TYPES } from '../config';
import type { Category, Lang, ResourceType } from '../types';

export interface ResourceInput {
  /** null = General library. */
  courseId: string | null;
  title: string;
  /** Either a link... */
  url: string;
  /** ...or a path in the pdfs bucket (an uploaded PDF). */
  filePath: string | null;
  type: ResourceType;
  category: Category;
  language: Lang;
  tags: string[];
  source: string;
  description: string;
  isPublished: boolean;
}

export type ResourceErrors = Partial<Record<keyof ResourceInput, string>>;

export const LANGUAGES: { value: Lang; name: string }[] = [
  { value: 'en', name: 'English' },
  { value: 'ku', name: 'Kurdish' },
  { value: 'ar', name: 'Arabic' },
];

export const MAX_TAGS = 15;
export const MAX_TAG_LENGTH = 40;

export function emptyResource(
  courseId: string | null = null,
  category: Category = 'other',
): ResourceInput {
  return {
    courseId,
    title: '',
    url: '',
    filePath: null,
    type: 'link',
    category,
    language: 'en',
    tags: [],
    source: '',
    description: '',
    isPublished: true,
  };
}

/** "  Data  Structures " -> "data structures"; empty when nothing is left. */
export function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, MAX_TAG_LENGTH).trim();
}

/** Adds the tags in `text` (split on commas) that are new, up to MAX_TAGS. */
export function addTags(tags: string[], text: string): string[] {
  const next = [...tags];
  for (const part of text.split(',')) {
    const tag = normalizeTag(part);
    if (tag && !next.includes(tag) && next.length < MAX_TAGS) next.push(tag);
  }
  return next;
}

function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Field errors in plain English (the admin area is English only); empty when valid. */
export function validateResource(input: ResourceInput): ResourceErrors {
  const errors: ResourceErrors = {};
  const title = input.title.trim();
  const url = input.url.trim();
  if (title.length < 2 || title.length > 200) errors.title = 'Use 2 to 200 characters.';
  if (input.filePath) {
    if (input.type !== 'pdf') errors.type = 'An uploaded file is always a PDF.';
  } else if (!url) {
    errors.url = 'Paste a link, or upload a PDF instead.';
  } else if (!isHttpUrl(url) || url.length > 2000) {
    errors.url = 'Use a full link that starts with http:// or https://.';
  }
  if (!RESOURCE_TYPES.includes(input.type)) errors.type = 'Choose a type.';
  if (!CATEGORIES.includes(input.category)) errors.category = 'Choose a category.';
  if (!LANGUAGES.some((l) => l.value === input.language)) errors.language = 'Choose a language.';
  if (input.source.trim().length > 150) errors.source = 'Up to 150 characters.';
  if (input.description.trim().length > 2000) errors.description = 'Up to 2000 characters.';
  if (input.tags.length > MAX_TAGS) errors.tags = `Up to ${MAX_TAGS} tags.`;
  return errors;
}

/** An error message for a file that cannot be uploaded, or null when it is fine. */
export function checkPdfFile(file: { name: string; type: string; size: number }): string | null {
  const looksPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!looksPdf) return 'Only PDF files can be uploaded.';
  if (file.size > MAX_PDF_MB * 1024 * 1024) return `The file is larger than ${MAX_PDF_MB} MB.`;
  if (file.size === 0) return 'The file is empty.';
  return null;
}

/** "Lecture 3 – Trees (final).PDF" -> "lecture-3-trees-final.pdf". */
export function safeFileName(name: string): string {
  const base = name
    .replace(/\.pdf$/i, '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');
  return `${base || 'file'}.pdf`;
}

/** Where an upload goes in the pdfs bucket: <course-slug>/<uuid>-<safe-name>.pdf. */
export function pdfPath(courseSlug: string | null, id: string, fileName: string): string {
  return `${courseSlug ?? 'general'}/${id}-${safeFileName(fileName)}`;
}

/** Title and channel from a YouTube oEmbed reply; null when the reply is not usable. */
export function parseOEmbed(json: unknown): { title: string; source: string } | null {
  if (!json || typeof json !== 'object') return null;
  const { title, author_name: author } = json as Record<string, unknown>;
  if (typeof title !== 'string' || !title.trim()) return null;
  return {
    title: title.trim().slice(0, 200),
    source: typeof author === 'string' ? author.trim().slice(0, 150) : '',
  };
}

/** "1.5 MB", "820 KB". */
export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** English labels for the admin area (the public site uses i18n). */
export const TYPE_LABELS: Record<ResourceType, string> = {
  video: 'Video',
  pdf: 'PDF',
  link: 'Link',
};

export const CATEGORY_LABELS: Record<Category, string> = {
  book: 'Book',
  lecture: 'Lecture',
  lab: 'Lab',
  exam: 'Past exam',
  tutorial: 'Tutorial',
  tool: 'Tool',
  other: 'Other',
};

/** "lecture_03-trees.pdf" -> "lecture 03 trees", a starting title for an uploaded file. */
export function titleFromFileName(name: string): string {
  return name
    .replace(/\.pdf$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
}

/** The original file name part of a storage path: "calculus-1/<uuid>-notes.pdf" -> "notes.pdf". */
export function fileNameFromPath(path: string): string {
  const last = path.split('/').pop() ?? path;
  return last.replace(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i, '');
}
