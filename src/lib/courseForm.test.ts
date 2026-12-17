import { describe, expect, it } from 'vitest';
import { emptyCourse, slugify, validateCourse } from './courseForm';

describe('slugify', () => {
  it('makes a URL name from a title', () => {
    expect(slugify('Data Structures')).toBe('data-structures');
    expect(slugify('  Data Structures & Algorithms II ')).toBe('data-structures-algorithms-ii');
    expect(slugify('Object-Oriented Programming (C++)')).toBe('object-oriented-programming-c');
  });

  it('drops accents and gives nothing for non-Latin titles', () => {
    expect(slugify('Théorie des réseaux')).toBe('theorie-des-reseaux');
    expect(slugify('بنکەی زانیاری')).toBe('');
  });

  it('stays within 80 characters without a trailing dash', () => {
    const slug = slugify('word '.repeat(40));
    expect(slug.length).toBeLessThanOrEqual(80);
    expect(slug.endsWith('-')).toBe(false);
  });
});

describe('validateCourse', () => {
  const valid = { ...emptyCourse(2, 1), title: 'Data Structures', slug: 'data-structures' };

  it('accepts a valid course', () => {
    expect(validateCourse(valid)).toEqual({});
  });

  it('checks title and slug', () => {
    expect(validateCourse({ ...valid, title: ' x ' }).title).toBeDefined();
    expect(validateCourse({ ...valid, slug: '' }).slug).toBeDefined();
    expect(validateCourse({ ...valid, slug: 'Data Structures' }).slug).toBeDefined();
    expect(validateCourse({ ...valid, slug: 'data--structures' }).slug).toBeDefined();
  });

  it('checks the pre-final share', () => {
    expect(validateCourse({ ...valid, prefinal: '' })).toEqual({});
    expect(validateCourse({ ...valid, prefinal: '50' })).toEqual({});
    expect(validateCourse({ ...valid, prefinal: '0' })).toEqual({});
    expect(validateCourse({ ...valid, prefinal: '100' })).toEqual({});
    expect(validateCourse({ ...valid, prefinal: '101' }).prefinal).toBeDefined();
    expect(validateCourse({ ...valid, prefinal: '-5' }).prefinal).toBeDefined();
    expect(validateCourse({ ...valid, prefinal: '50.5' }).prefinal).toBeDefined();
  });

  it('checks the lengths the database allows', () => {
    expect(validateCourse({ ...valid, code: 'x'.repeat(31) }).code).toBeDefined();
    expect(validateCourse({ ...valid, instructor: 'x'.repeat(101) }).instructor).toBeDefined();
    expect(validateCourse({ ...valid, description: 'x'.repeat(2001) }).description).toBeDefined();
  });
});
