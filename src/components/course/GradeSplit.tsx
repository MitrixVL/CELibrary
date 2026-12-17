// How a course's grade is split: "Pre-final 50% · Final 50%", from the department's
// curriculum sheet. Renders nothing when the split is not known.
import { ClipboardCheck } from 'lucide-react';
import { t } from '../../i18n';

interface GradeSplitProps {
  prefinalWeight: number | null;
  size?: 'sm' | 'md';
}

export function GradeSplit({ prefinalWeight, size = 'md' }: GradeSplitProps) {
  if (prefinalWeight === null) return null;
  const small = size === 'sm';
  return (
    <p
      className={`flex items-center gap-1.5 font-medium text-[#1D1B1A]/85 dark:text-[#D6CFC8] ${
        small ? 'text-xs' : 'text-sm'
      }`}
    >
      <ClipboardCheck
        className={`${small ? 'h-3.5 w-3.5' : 'h-4 w-4'} shrink-0`}
        aria-hidden="true"
      />
      <span>
        <span className="sr-only">{t('course.gradingLabel')}: </span>
        {t('course.prefinal', { percent: prefinalWeight })}
        <span aria-hidden="true"> · </span>
        <span className="sr-only">, </span>
        {t('course.final', { percent: 100 - prefinalWeight })}
      </span>
    </p>
  );
}
