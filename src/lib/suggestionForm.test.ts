import { describe, expect, it } from 'vitest';
import { OTHER_COURSE, emptySuggestion, validateSuggestion } from './suggestionForm';

describe('validateSuggestion', () => {
  const valid = { ...emptySuggestion(), title: 'Calculus notes', url: 'https://example.com/notes' };

  it('accepts a title and a link, everything else optional', () => {
    expect(validateSuggestion(valid)).toEqual({});
  });

  it('checks the title length', () => {
    expect(validateSuggestion({ ...valid, title: 'ab' }).title).toBe('suggest.errorTitle');
    expect(validateSuggestion({ ...valid, title: 'x'.repeat(151) }).title).toBe(
      'suggest.errorTitle',
    );
  });

  it('needs a real http(s) link', () => {
    expect(validateSuggestion({ ...valid, url: '' }).url).toBe('suggest.errorUrlMissing');
    expect(validateSuggestion({ ...valid, url: 'example.com' }).url).toBe('suggest.errorUrl');
    expect(validateSuggestion({ ...valid, url: 'ftp://example.com' }).url).toBe('suggest.errorUrl');
    expect(validateSuggestion({ ...valid, url: 'https://localhost' }).url).toBe('suggest.errorUrl');
  });

  it('limits the note, name and other course', () => {
    expect(validateSuggestion({ ...valid, note: 'x'.repeat(501) }).note).toBe('suggest.errorNote');
    expect(validateSuggestion({ ...valid, name: 'x'.repeat(81) }).name).toBe('suggest.errorName');
    expect(
      validateSuggestion({ ...valid, course: OTHER_COURSE, courseText: 'x'.repeat(151) })
        .courseText,
    ).toBe('suggest.errorCourseText');
  });
});
