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
        'flex flex-col items-center justify-center rounded-[24px] border border-[#EAE2DC] bg-[#F5EFEA]/70 px-6 py-10 text-center',
        'dark:border-[#2E2A27] dark:bg-[#1E1C1A]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#111111] shadow-[0_2px_8px_rgba(17,17,17,0.04)] dark:bg-[#262320] dark:text-[#F7F4F1]"
        aria-hidden="true"
      >
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="text-base font-semibold text-[#111111] dark:text-[#F7F4F1]">
        {resolvedTitle}
      </h3>
      {resolvedDescription && (
        <p className="mt-1 max-w-md text-sm text-[#6C6560] dark:text-[#A8A099]">
          {resolvedDescription}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
