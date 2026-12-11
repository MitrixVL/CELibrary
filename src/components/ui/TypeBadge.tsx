import { FileText, Link2, PlayCircle } from 'lucide-react';
import type { ResourceType } from '../../types';
import { t } from '../../i18n';

export interface TypeBadgeProps {
  type: ResourceType;
  showLabel?: boolean;
  className?: string;
}

const TYPE_STYLES: Record<ResourceType, { wrapper: string; icon: string }> = {
  video: {
    wrapper:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900',
    icon: 'text-red-600 dark:text-red-400',
  },
  pdf: {
    wrapper:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900',
    icon: 'text-amber-600 dark:text-amber-400',
  },
  link: {
    wrapper:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900',
    icon: 'text-emerald-600 dark:text-emerald-400',
  },
};

function TypeIcon({ type, className }: { type: ResourceType; className: string }) {
  switch (type) {
    case 'video':
      return <PlayCircle className={className} aria-hidden="true" />;
    case 'pdf':
      return <FileText className={className} aria-hidden="true" />;
    case 'link':
      return <Link2 className={className} aria-hidden="true" />;
  }
}

export function TypeBadge({ type, showLabel = true, className = '' }: TypeBadgeProps) {
  const styles = TYPE_STYLES[type];
  const label = t(`types.${type}`);

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-medium',
        styles.wrapper,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={showLabel ? undefined : label}
    >
      <TypeIcon type={type} className={`h-3.5 w-3.5 shrink-0 ${styles.icon}`} />
      {showLabel && <span>{label}</span>}
    </span>
  );
}
