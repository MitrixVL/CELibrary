import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { t } from '../../i18n';

export interface EmptyStateProps {
  icon?: ReactNode;
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className = '' }: EmptyStateProps) {
  const resolvedTitle = title ?? t('empty.defaultTitle');
  const resolvedDescription = description ?? t('empty.defaultDescription');

  return (
    <div
      className={[
        'flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-10 text-center',
        'dark:border-slate-800 dark:bg-slate-900',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
        aria-hidden="true"
      >
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        {resolvedTitle}
      </h3>
      {resolvedDescription && (
        <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
          {resolvedDescription}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
