import { describe, expect, it } from 'vitest';
import {
  isUuid,
  isVisible,
  orderByIds,
  toCourse,
  toLikePattern,
  toResource,
  type CourseRow,
  type ResourceRow,
} from './mappers';

const courseRow: CourseRow = {
  id: '6f1c2a54-1b2c-4d3e-8f90-123456789abc',
  slug: 'data-structures',
  code: null,
  title: 'Data Structures',
  stage: 2,
  semester: 1,
  description: 'Lists and trees.',
  instructor: null,
  color: 'violet',
  sort_order: 1,
  is_published: true,
  resources: [
    { type: 'video', is_published: true },
    { type: 'video', is_published: true },
    { type: 'pdf', is_published: true },
    { type: 'link', is_published: false },
  ],
};

const resourceRow: ResourceRow = {
  id: '0b6a4c1e-2f3d-4e5f-9a0b-abcdefabcdef',
  course_id: courseRow.id,
  type: 'pdf',
  category: 'exam',
  title: 'Final exam 2024',
  description: null,
  url: null,
  file_path: 'data-structures/abc-final.pdf',
  language: 'ku',
  tags: ['exam'],
  source: null,
  sort_order: 2,
  is_published: true,
  open_count: 5,
  created_at: '2026-12-01T10:00:00+00:00',
  course: { slug: 'data-structures', title: 'Data Structures', stage: 2, is_published: true },
};

const publicUrl = (path: string) => `https://x.supabase.co/storage/v1/object/public/pdfs/${path}`;

describe('toCourse', () => {
  it('maps columns to camelCase', () => {
    const c = toCourse(courseRow);
    expect(c).toMatchObject({
      id: courseRow.id,
      slug: 'data-structures',
      stage: 2,
      semester: 1,
      color: 'violet',
      sortOrder: 1,
      isPublished: true,
    });
  });

  it('counts only published resources, by type', () => {
    expect(toCourse(courseRow).counts).toEqual({ video: 2, pdf: 1, link: 0 });
  });

  it('gives zero counts when the course has no resources', () => {
    expect(toCourse({ ...courseRow, resources: undefined }).counts).toEqual({
      video: 0,
      pdf: 0,
      link: 0,
    });
  });
});

describe('toResource', () => {
  it('maps columns and the course', () => {
    const r = toResource(resourceRow, publicUrl);
    expect(r).toMatchObject({
      courseId: courseRow.id,
      courseSlug: 'data-structures',
      courseTitle: 'Data Structures',
      type: 'pdf',
      category: 'exam',
      language: 'ku',
      sortOrder: 2,
      openCount: 5,
      createdAt: '2026-12-01T10:00:00+00:00',
    });
  });

  it('turns file_path into the public file URL', () => {
    expect(toResource(resourceRow, publicUrl).fileUrl).toBe(
      'https://x.supabase.co/storage/v1/object/public/pdfs/data-structures/abc-final.pdf',
    );
    expect(toResource({ ...resourceRow, file_path: null }, publicUrl).fileUrl).toBeNull();
  });

  it('handles General resources and missing tags', () => {
    const r = toResource({ ...resourceRow, course_id: null, course: null, tags: null }, publicUrl);
    expect(r.courseId).toBeNull();
    expect(r.courseSlug).toBeNull();
    expect(r.courseTitle).toBeNull();
    expect(r.tags).toEqual([]);
  });
});

describe('isVisible', () => {
  it('needs the resource and its course to be published', () => {
    expect(isVisible(resourceRow)).toBe(true);
    expect(isVisible({ ...resourceRow, is_published: false })).toBe(false);
    expect(
      isVisible({ ...resourceRow, course: { ...resourceRow.course!, is_published: false } }),
    ).toBe(false);
    expect(isVisible({ ...resourceRow, course: null })).toBe(true);
  });
});

describe('isUuid', () => {
  it('accepts uuids only', () => {
    expect(isUuid(courseRow.id)).toBe(true);
    expect(isUuid('res-1-1')).toBe(false);
    expect(isUuid('')).toBe(false);
  });
});

describe('toLikePattern', () => {
  it('wraps the words in wildcards', () => {
    expect(toLikePattern('  linked   lists ')).toBe('%linked lists%');
  });

  it('drops wildcards and filter separators', () => {
    expect(toLikePattern('a,b(c)%_*"d\\')).toBe('%a b c d%');
  });

  it('keeps Kurdish text and dots', () => {
    expect(toLikePattern('بنکەی زانیاری')).toBe('%بنکەی زانیاری%');
    expect(toLikePattern('node.js')).toBe('%node.js%');
  });

  it('is empty when nothing is left', () => {
    expect(toLikePattern(' %, ')).toBe('');
  });
});

describe('orderByIds', () => {
  it('follows the order of the ids and drops the rest', () => {
    const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    expect(orderByIds(items, ['c', 'x', 'a'])).toEqual([{ id: 'c' }, { id: 'a' }]);
    expect(orderByIds(items, [])).toEqual([]);
  });
});
