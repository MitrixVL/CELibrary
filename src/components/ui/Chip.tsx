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
        'inline-flex min-h-11 items-center gap-2 rounded-full border py-1.5 text-sm font-medium transition-all cursor-pointer',
        icon ? 'ps-1.5 pe-4' : 'px-4',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
        'dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312]',
        'disabled:opacity-50 disabled:pointer-events-none',
        selected
          ? 'border-[#111111] bg-[#111111] text-white shadow-[0_6px_16px_rgba(17,17,17,0.14)] hover:bg-[#2a2725] dark:border-[#F5EFEA] dark:bg-[#F5EFEA] dark:text-[#111111] dark:hover:bg-white'
          : 'border-transparent bg-[#F5EFEA] text-[#111111] hover:bg-[#ECE3DB] dark:bg-[#262320] dark:text-[#F7F4F1] dark:hover:bg-[#322E2A]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {icon && (
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.06)] dark:bg-[#141312] dark:text-[#F7F4F1]"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <span>{children}</span>
      {count !== undefined && (
        <span
          className={[
            'rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
            selected
              ? 'bg-white/20 text-white dark:bg-[#111111]/15 dark:text-[#111111]'
              : 'bg-white text-[#111111] dark:bg-[#141312] dark:text-[#F7F4F1]',
          ].join(' ')}
        >
          {count}
        </span>
      )}
    </button>
  );
}
