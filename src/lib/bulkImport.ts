// Bulk import (/admin/resources/bulk): turns pasted "Title | URL" lines or a CSV file into rows
// to preview, check and insert. Messages are plain English (the admin area is English only).
import { CATEGORIES, RESOURCE_TYPES } from '../config';
import type { Category, Lang, ResourceType } from '../types';
import { detectResourceType } from './media';
import { LANGUAGES, addTags, validateResource, type ResourceInput } from './resourceForm';

export const BULK_MAX_ROWS = 500;
export const CSV_COLUMNS = ['title', 'url', 'type', 'category', 'language', 'tags'] as const;

export interface BulkDefaults {
  courseId: string | null;
  category: Category;
  language: Lang;
  isPublished: boolean;
}

/** One line of the input, before checking. Empty strings mean "not given". */
export interface RawRow {
  line: number;
  title: string;
  url: string;
  type?: string;
  category?: string;
  language?: string;
  tags?: string;
}

export interface BulkRow {
  line: number;
  input: ResourceInput;
  /** What is wrong with the row; empty when it can be imported. */
  errors: string[];
  /** A bare YouTube link whose title still has to be fetched. */
  needsTitle: boolean;
}

const looksLikeUrl = (s: string) => /^https?:\/\/\S+$/i.test(s.trim());

/** "Title | URL" per line, or a bare URL. Blank lines and lines starting with # are skipped. */
export function parsePasted(text: string): RawRow[] {
  const rows: RawRow[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const bar = line.lastIndexOf('|');
    if (bar === -1) {
      rows.push({ line: i + 1, title: '', url: line });
      return;
    }
    let title = line.slice(0, bar).trim();
    let url = line.slice(bar + 1).trim();
    // Accept "URL | Title" too.
    if (!looksLikeUrl(url) && looksLikeUrl(title)) [title, url] = [url, title];
    rows.push({ line: i + 1, title, url });
  });
  return rows;
}

/** Splits CSV text into records (RFC 4180: quoted fields, "" inside quotes, CRLF or LF). */
export function splitCsv(text: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [];
  let field = '';
  let quoted = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      record.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      record.push(field);
      records.push(record);
      record = [];
      field = '';
    } else field += c;
  }
  if (field || record.length) {
    record.push(field);
    records.push(record);
  }
  return records.filter((r) => r.some((f) => f.trim()));
}

/** A CSV with a header row naming its columns (any order; title and url are required). */
export function parseCsv(text: string): { rows: RawRow[]; error: string | null } {
  const records = splitCsv(text);
  if (!records.length) return { rows: [], error: 'The file is empty.' };
  const header = records[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => header.indexOf(name);
  if (col('url') === -1 || col('title') === -1) {
    return {
      rows: [],
      error: `The first row must name the columns: ${CSV_COLUMNS.join(',')} (title and url are required).`,
    };
  }
  const cell = (r: string[], name: string) => (col(name) === -1 ? '' : (r[col(name)] ?? '').trim());
  const rows = records.slice(1).map((r, i) => ({
    line: i + 2,
    title: cell(r, 'title'),
    url: cell(r, 'url'),
    type: cell(r, 'type'),
    category: cell(r, 'category'),
    language: cell(r, 'language'),
    tags: cell(r, 'tags'),
  }));
  return { rows, error: null };
}

/** Builds the resource for each row and lists its problems, including repeated links. */
export function buildRows(raw: RawRow[], defaults: BulkDefaults): BulkRow[] {
  const seen = new Map<string, number>();
  return raw.map((r) => {
    const errors: string[] = [];
    const url = r.url.trim();
    const type = (r.type ?? '').toLowerCase();
    const category = (r.category ?? '').toLowerCase();
    const language = (r.language ?? '').toLowerCase();

    if (type && !(RESOURCE_TYPES as readonly string[]).includes(type))
      errors.push(`Unknown type “${r.type}” (use ${RESOURCE_TYPES.join(', ')}).`);
    if (category && !(CATEGORIES as readonly string[]).includes(category))
      errors.push(`Unknown category “${r.category}” (use ${CATEGORIES.join(', ')}).`);
    if (language && !LANGUAGES.some((l) => l.value === language))
      errors.push(`Unknown language “${r.language}” (use en, ku or ar).`);

    const input: ResourceInput = {
      courseId: defaults.courseId,
      title: r.title.trim(),
      url,
      filePath: null,
      type: (RESOURCE_TYPES as readonly string[]).includes(type)
        ? (type as ResourceType)
        : detectResourceType(url),
      category: (CATEGORIES as readonly string[]).includes(category)
        ? (category as Category)
        : defaults.category,
      language: LANGUAGES.some((l) => l.value === language)
        ? (language as Lang)
        : defaults.language,
      tags: addTags([], (r.tags ?? '').replace(/;/g, ',')),
      source: '',
      description: '',
      isPublished: defaults.isPublished,
    };

    // Any YouTube link (a video or a playlist) can have its title fetched.
    const needsTitle = !input.title && detectResourceType(url) === 'video';
    const found = validateResource(input);
    if (found.url) errors.push(found.url);
    if (found.title && !needsTitle)
      errors.push(input.title ? `Title: ${found.title}` : 'No title: write it as “Title | URL”.');

    const key = url.toLowerCase();
    if (url && seen.has(key)) errors.push(`Same link as line ${seen.get(key)}.`);
    else if (url) seen.set(key, r.line);

    return { line: r.line, input, errors, needsTitle };
  });
}

/** Re-checks one row after its title was edited or fetched. */
export function recheckRow(row: BulkRow, others: BulkRow[]): BulkRow {
  const rebuilt = buildRows(
    [
      {
        line: row.line,
        title: row.input.title,
        url: row.input.url,
        type: row.input.type,
        category: row.input.category,
        language: row.input.language,
        tags: row.input.tags.join(','),
      },
    ],
    {
      courseId: row.input.courseId,
      category: row.input.category,
      language: row.input.language,
      isPublished: row.input.isPublished,
    },
  )[0];
  const repeated = others.find(
    (o) => o.line < row.line && o.input.url.toLowerCase() === row.input.url.toLowerCase(),
  );
  const errors = [
    ...rebuilt.errors,
    ...row.errors.filter((e) => e.startsWith('Already in the library')),
  ];
  if (repeated) errors.push(`Same link as line ${repeated.line}.`);
  return { ...rebuilt, input: { ...rebuilt.input, source: row.input.source }, errors };
}

function csvField(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** The "Download CSV template" file: the header and two example rows. */
export function csvTemplate(): string {
  const rows = [
    [...CSV_COLUMNS],
    [
      'Calculus 1 (full course)',
      'https://www.youtube.com/playlist?list=PLF797E961509B4EB5',
      'video',
      'lecture',
      'en',
      'calculus;limits',
    ],
    ['Past exam 2024', 'https://example.com/exam-2024.pdf', 'pdf', 'exam', 'en', ''],
  ];
  return rows.map((r) => r.map(csvField).join(',')).join('\r\n') + '\r\n';
}
