import { Loader2 } from 'lucide-react';
import { t } from '../../i18n';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps {
  size?: SpinnerSize;
  label?: string;
  className?: string;
}

const SIZE_CLASSES: Record<SpinnerSize, string> = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

export function Spinner({ size = 'md', label, className = '' }: SpinnerProps) {
  const resolvedLabel = label ?? t('common.loading');

  return (
    <span
      role="status"
      className={['inline-flex items-center justify-center', className].filter(Boolean).join(' ')}
    >
      <Loader2
        className={`animate-spin text-[#111111] dark:text-[#F5EFEA] ${SIZE_CLASSES[size]}`}
        aria-hidden="true"
      />
      <span className="sr-only">{resolvedLabel}</span>
    </span>
  );
}
