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
  sm: 'p-3.5',
  md: 'p-5',
  lg: 'p-6',
};

const ACCENT_BORDER_CLASSES: Record<CourseColor, string> = {
  blue: 'border-l-4 border-l-blue-700 dark:border-l-blue-400',
  teal: 'border-l-4 border-l-teal-600 dark:border-l-teal-400',
  violet: 'border-l-4 border-l-violet-600 dark:border-l-violet-400',
  amber: 'border-l-4 border-l-amber-600 dark:border-l-amber-400',
  rose: 'border-l-4 border-l-rose-600 dark:border-l-rose-400',
  slate: 'border-l-4 border-l-slate-600 dark:border-l-slate-400',
};

export function Card({
  interactive = false,
  padding = 'md',
  accent,
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={[
        'rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900',
        interactive
          ? 'transition-shadow hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700'
          : '',
        accent ? ACCENT_BORDER_CLASSES[accent] : '',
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
