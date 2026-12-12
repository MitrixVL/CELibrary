// Shared site configuration. See BIBLE.md sections 4, 5 and 7.
// Labels shown to students go through i18n (src/i18n); these are keys and fixed values.
import type { Category, ResourceType, Stage } from './types';

export const SITE_NAME = 'CE Library';
export const UNIVERSITY = 'University of Sulaimani';
export const DEPARTMENT = 'Computer Engineering';

// Admins sign in with a username. Supabase needs an email, so the username becomes
// <username>@ADMIN_LOGIN_DOMAIN behind the scenes; that address never receives mail.
export const ADMIN_LOGIN_DOMAIN = 'uosce.admin';

/** Shown on the About page. A placeholder: replace it with the library's real address. */
export const CONTACT_EMAIL = 'celibrary@example.com';

export const STAGES: { value: Stage; name: string }[] = [
  { value: 1, name: 'Stage 1' },
  { value: 2, name: 'Stage 2' },
  { value: 3, name: 'Stage 3' },
  { value: 4, name: 'Stage 4' },
];

export const SEMESTERS = [1, 2] as const;

export const RESOURCE_TYPES: ResourceType[] = ['video', 'pdf', 'link'];

export const CATEGORIES: Category[] = [
  'book',
  'lecture',
  'lab',
  'exam',
  'tutorial',
  'tool',
  'other',
];

export const COURSE_COLORS = ['blue', 'teal', 'violet', 'amber', 'rose', 'slate'] as const;
export type CourseColor = (typeof COURSE_COLORS)[number];

export const MAX_PDF_MB = 50;
