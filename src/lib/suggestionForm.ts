// Rules for the public "Suggest a resource" form, matching the suggestions table checks in
// supabase/migrations/001_init.sql. Errors are i18n keys so the page can translate them.
import type { TranslationKey } from '../i18n';

export interface SuggestionInput {
  name: string;
  /** A course id, OTHER_COURSE, or '' when not chosen. */
  course: string;
  courseText: string;
  title: string;
  url: string;
  note: string;
}

export const OTHER_COURSE = 'other';
export const SUGGESTION_LIMITS = { name: 80, courseText: 150, title: 150, url: 2000, note: 500 };

export type SuggestionErrors = Partial<Record<keyof SuggestionInput, TranslationKey>>;

export function emptySuggestion(course = ''): SuggestionInput {
  return { name: '', course, courseText: '', title: '', url: '', note: '' };
}

function isHttpUrl(value: string): boolean {
  if (!/^https?:\/\/\S+$/i.test(value)) return false;
  try {
    const u = new URL(value);
    return !!u.hostname && u.hostname.includes('.');
  } catch {
    return false;
  }
}

export function validateSuggestion(input: SuggestionInput): SuggestionErrors {
  const errors: SuggestionErrors = {};
  const title = input.title.trim();
  const url = input.url.trim();
  if (title.length < 3 || title.length > SUGGESTION_LIMITS.title)
    errors.title = 'suggest.errorTitle';
  if (!url) errors.url = 'suggest.errorUrlMissing';
  else if (!isHttpUrl(url) || url.length > SUGGESTION_LIMITS.url) errors.url = 'suggest.errorUrl';
  if (input.note.trim().length > SUGGESTION_LIMITS.note) errors.note = 'suggest.errorNote';
  if (input.name.trim().length > SUGGESTION_LIMITS.name) errors.name = 'suggest.errorName';
  if (
    input.course === OTHER_COURSE &&
    input.courseText.trim().length > SUGGESTION_LIMITS.courseText
  )
    errors.courseText = 'suggest.errorCourseText';
  return errors;
}
