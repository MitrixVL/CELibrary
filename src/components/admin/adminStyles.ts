// Class names shared by the admin components, matching the site's design (BIBLE.md section 7).
import type { ReactNode } from 'react';

/** Secondary text (BIBLE.md section 7: muted ink). */
export const MUTED = 'text-[#6C6560] dark:text-[#B5AEA8]';
/** Main text. */
export const INK = 'text-[#111111] dark:text-[#F7F4F1]';
/** Keyboard focus ring used across the site. */
export const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA]';

/** The look of Input, for the admin's own fields. */
export const FIELD_CLASSES = [
  'w-full min-h-11 rounded-2xl border bg-[#F5EFEA] px-4 py-2 text-sm text-[#111111] transition-colors',
  'placeholder:text-[#847C76] dark:bg-[#262320] dark:text-[#F7F4F1] dark:placeholder:text-[#8E867F]',
  'focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
  'dark:focus-visible:bg-[#1E1C1A] dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312]',
  'disabled:cursor-not-allowed disabled:opacity-60',
].join(' ');

export const borderFor = (error?: string) =>
  error
    ? 'border-rose-600 dark:border-rose-400'
    : 'border-transparent hover:border-[#DED3CA] dark:hover:border-[#3D3733]';

export const describedBy = (id: string, error?: string, hint?: ReactNode) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;
