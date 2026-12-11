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
      'bg-[#F6CFD4]/85 text-[#7E2937] border-[#EBBBC1] dark:bg-[#3A2228] dark:text-[#FDA4AF] dark:border-[#5D353E]',
    icon: 'text-[#9F2D40] dark:text-[#FDA4AF]',
  },
  pdf: {
    wrapper:
      'bg-[#FBE0BC]/90 text-[#7D4A11] border-[#EFCE9F] dark:bg-[#3A2B1C] dark:text-[#FCD34D] dark:border-[#5D442B]',
    icon: 'text-[#8F5512] dark:text-[#FCD34D]',
  },
  link: {
    wrapper:
      'bg-[#C7F2E2]/90 text-[#145B43] border-[#ADE6D0] dark:bg-[#1B332B] dark:text-[#6EE7B7] dark:border-[#2E5749]',
    icon: 'text-[#145B43] dark:text-[#6EE7B7]',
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
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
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
