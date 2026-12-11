import type { HTMLAttributes, ReactNode } from 'react';
import type { CourseColor } from '../../config';

export type BadgeTone = 'neutral' | CourseColor | 'red' | 'emerald';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children: ReactNode;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    'bg-white/90 text-[#111111] border-[#E7DDD5] dark:bg-[#141312]/80 dark:text-[#F7F4F1] dark:border-[#38332F]',
  blue: 'bg-[#D4E8FF] text-[#173B66] border-[#BBD9FA] dark:bg-[#1D2B3D] dark:text-[#93C5FD] dark:border-[#314A68]',
  teal: 'bg-[#C7F2E2] text-[#145B43] border-[#ADE6D0] dark:bg-[#1A312A] dark:text-[#6EE7B7] dark:border-[#2D5448]',
  violet:
    'bg-[#DCD8FF] text-[#372A85] border-[#C9C3FA] dark:bg-[#27243B] dark:text-[#C4B5FD] dark:border-[#433E66]',
  amber:
    'bg-[#FBE0BC] text-[#7D4A11] border-[#EFCE9F] dark:bg-[#362A1D] dark:text-[#FCD34D] dark:border-[#59442D]',
  rose: 'bg-[#F6CFD4] text-[#7E2937] border-[#EBBBC1] dark:bg-[#362126] dark:text-[#FDA4AF] dark:border-[#56343C]',
  slate:
    'bg-[#F5EFEA] text-[#4B4540] border-[#E2D6CC] dark:bg-[#262320] dark:text-[#D6CFC8] dark:border-[#38332F]',
  red: 'bg-[#F6CFD4] text-[#7E2937] border-[#EBBBC1] dark:bg-[#3A2228] dark:text-[#FDA4AF] dark:border-[#5D353E]',
  emerald:
    'bg-[#C7F2E2] text-[#145B43] border-[#ADE6D0] dark:bg-[#1B332B] dark:text-[#6EE7B7] dark:border-[#2E5749]',
};

export function Badge({ tone = 'neutral', className = '', children, ...rest }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        TONE_CLASSES[tone],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </span>
  );
}
