import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  count?: number;
  icon?: ReactNode;
}

export function Chip({
  selected = false,
  count,
  icon,
  className = '',
  children,
  type = 'button',
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={[
        'inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
        'dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950',
        'disabled:opacity-50 disabled:pointer-events-none',
        selected
          ? 'border-blue-700 bg-blue-700 text-white hover:bg-blue-800 dark:border-blue-400 dark:bg-blue-400 dark:text-slate-950 dark:hover:bg-blue-300'
          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {icon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
      {count !== undefined && (
        <span
          className={[
            'rounded px-1.5 py-0.5 text-xs tabular-nums',
            selected
              ? 'bg-blue-800/80 text-white dark:bg-slate-950/20 dark:text-slate-950'
              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
          ].join(' ')}
        >
          {count}
        </span>
      )}
    </button>
  );
}
