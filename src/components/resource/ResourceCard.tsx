import { Link } from 'react-router';
import { BookOpen, Calendar } from 'lucide-react';
import type { Resource } from '../../types';
import { t } from '../../i18n';
import { Badge, Card, TypeBadge } from '../ui';

export interface ResourceCardProps {
  resource: Resource;
  showCourse?: boolean;
  onOpen?: (resource: Resource) => void;
  className?: string;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function ResourceCard({
  resource,
  showCourse = true,
  onOpen,
  className = '',
}: ResourceCardProps) {
  const target = resource.courseSlug
    ? `/course/${resource.courseSlug}?open=${resource.id}`
    : `/general?open=${resource.id}`;

  const formattedDate = formatDate(resource.createdAt);

  const cardBody = (
    <Card interactive className={`flex h-full flex-col justify-between gap-4 ${className}`.trim()}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <TypeBadge type={resource.type} />
          <Badge tone="neutral">{t(`categories.${resource.category}`)}</Badge>
          <Badge tone="slate">{t(`languages.${resource.language}`)}</Badge>
        </div>

        <div className="space-y-1.5">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400">
            {resource.title}
          </h3>

          {showCourse && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {resource.courseTitle ?? t('resource.generalLibrary')}
              </span>
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        <span className="truncate">{resource.source ?? ''}</span>
        {formattedDate && (
          <time dateTime={resource.createdAt} className="inline-flex shrink-0 items-center gap-1">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{formattedDate}</span>
          </time>
        )}
      </div>
    </Card>
  );

  const wrapperClass =
    'group block h-full rounded-xl text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950';

  if (onOpen) {
    return (
      <button
        type="button"
        onClick={() => onOpen(resource)}
        className={`${wrapperClass} w-full cursor-pointer`}
      >
        {cardBody}
      </button>
    );
  }

  return (
    <Link to={target} className={wrapperClass}>
      {cardBody}
    </Link>
  );
}
