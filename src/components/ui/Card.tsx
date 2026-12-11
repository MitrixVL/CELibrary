import type { HTMLAttributes, ReactNode } from 'react';
import type { CourseColor } from '../../config';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  padding?: CardPadding;
  accent?: CourseColor;
  children: ReactNode;
}

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

const PASTEL_SURFACE_CLASSES: Record<CourseColor, string> = {
  rose: 'bg-[#F6CFD4] border-[#EBBBC1] text-[#111111] dark:bg-[#362126] dark:border-[#56343C] dark:text-[#F7F4F1]',
  amber:
    'bg-[#FBE0BC] border-[#EFCE9F] text-[#111111] dark:bg-[#362A1D] dark:border-[#59442D] dark:text-[#F7F4F1]',
  violet:
    'bg-[#DCD8FF] border-[#C9C3FA] text-[#111111] dark:bg-[#27243B] dark:border-[#433E66] dark:text-[#F7F4F1]',
  teal: 'bg-[#C7F2E2] border-[#ADE6D0] text-[#111111] dark:bg-[#1A312A] dark:border-[#2D5448] dark:text-[#F7F4F1]',
  blue: 'bg-[#D4E8FF] border-[#BBD9FA] text-[#111111] dark:bg-[#1D2B3D] dark:border-[#314A68] dark:text-[#F7F4F1]',
  slate:
    'bg-[#F5EFEA] border-[#E7DDD5] text-[#111111] dark:bg-[#252321] dark:border-[#3B3734] dark:text-[#F7F4F1]',
};

export function Card({
  interactive = false,
  padding = 'md',
  accent,
  className = '',
  children,
  ...rest
}: CardProps) {
  const surfaceClasses = accent
    ? PASTEL_SURFACE_CLASSES[accent]
    : 'border-[#ECE4DD] bg-white text-[#111111] dark:border-[#2E2A27] dark:bg-[#1E1C1A] dark:text-[#F7F4F1]';

  return (
    <div
      className={[
        'rounded-[24px] border',
        surfaceClasses,
        interactive
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(17,17,17,0.08)] dark:hover:shadow-[0_14px_30px_rgba(0,0,0,0.35)]'
          : '',
        PADDING_CLASSES[padding],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
}
