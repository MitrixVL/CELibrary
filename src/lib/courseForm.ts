// Rules for the admin course form, matching the checks in supabase/migrations/001_init.sql.
import { COURSE_COLORS, type CourseColor } from '../config';
import type { Stage } from '../types';

export interface CourseInput {
  title: string;
  slug: string;
  code: string;
  stage: Stage;
  semester: 1 | 2;
  description: string;
  instructor: string;
  /** Pre-final share of the grade as typed, "0" to "100"; empty = not known. */
  prefinal: string;
  color: CourseColor;
  isPublished: boolean;
}

export type CourseErrors = Partial<Record<keyof CourseInput, string>>;

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** "Data Structures & Algorithms II" -> "data-structures-algorithms-ii". Empty for non-Latin titles. */
export function slugify(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');
}

export function emptyCourse(stage: Stage = 1, semester: 1 | 2 = 1): CourseInput {
  return {
    title: '',
    slug: '',
    code: '',
    stage,
    semester,
    description: '',
    instructor: '',
    prefinal: '',
    color: COURSE_COLORS[0],
    isPublished: true,
  };
}

/** Field errors in plain English (the admin area is English only); empty when valid. */
export function validateCourse(input: CourseInput): CourseErrors {
  const errors: CourseErrors = {};
  const title = input.title.trim();
  if (title.length < 2 || title.length > 150) errors.title = 'Use 2 to 150 characters.';
  if (!input.slug) errors.slug = 'Required. Use lowercase letters, numbers and dashes.';
  else if (!SLUG_PATTERN.test(input.slug) || input.slug.length > 80)
    errors.slug = 'Only lowercase letters, numbers and single dashes, up to 80 characters.';
  if (input.code.trim().length > 30) errors.code = 'Up to 30 characters.';
  if (input.instructor.trim().length > 100) errors.instructor = 'Up to 100 characters.';
  if (input.description.trim().length > 2000) errors.description = 'Up to 2000 characters.';
  const prefinal = input.prefinal.trim();
  if (prefinal && !(/^\d{1,3}$/.test(prefinal) && Number(prefinal) <= 100))
    errors.prefinal = 'A whole number from 0 to 100, or leave it empty.';
  if (![1, 2, 3, 4].includes(input.stage)) errors.stage = 'Choose a stage.';
  if (![1, 2].includes(input.semester)) errors.semester = 'Choose a semester.';
  if (!COURSE_COLORS.includes(input.color)) errors.color = 'Choose a colour.';
  return errors;
}
