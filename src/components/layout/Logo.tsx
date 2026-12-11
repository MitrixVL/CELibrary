import { Link } from 'react-router';
import { SITE_NAME } from '../../config';

export interface LogoProps {
  onClick?: () => void;
  className?: string;
}

export function Logo({ onClick, className = '' }: LogoProps) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className={[
        'inline-flex min-h-11 items-center gap-2.5 rounded-lg px-1.5 py-1 text-slate-900 transition-colors',
        'hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
        'dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white dark:bg-blue-400 dark:text-slate-950"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-none stroke-current" strokeWidth="2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.5 6.5A2.5 2.5 0 0 1 7 4h11.5v14.5H7a2.5 2.5 0 0 0-2.5 2.5V6.5Z"
          />
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 8.5h6M8.5 12h4.5" />
          <circle cx="15" cy="12" r="1" className="fill-current stroke-none" />
        </svg>
      </span>
      <span className="text-base font-bold tracking-tight whitespace-nowrap">{SITE_NAME}</span>
    </Link>
  );
}
