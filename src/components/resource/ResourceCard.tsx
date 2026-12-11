import { useContext, useState } from 'react';
import { Link } from 'react-router';
import { BookOpen, Calendar, Check, Copy, ExternalLink } from 'lucide-react';
import { t } from '../../i18n';
import type { Resource } from '../../types';
import { Badge, Card, TypeBadge } from '../ui';
import { ToastContext } from '../ui/toastContext';
import { HighlightText } from '../search';
import {
  copyResourceLink,
  fireTrackOpen,
  getResourceHref,
  getResourcePath,
} from './resourceHelpers';

export interface ResourceCardProps {
  resource: Resource;
  showCourse?: boolean;
  highlightQuery?: string;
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
  highlightQuery,
  onOpen,
  className = '',
}: ResourceCardProps) {
  const toast = useContext(ToastContext);
  const [copied, setCopied] = useState(false);

  const formattedDate = formatDate(resource.createdAt);
  const externalHref = getResourceHref(resource);
  const isExternalLink = resource.type === 'link' && Boolean(externalHref);

  const handleCopy = async () => {
    const ok = await copyResourceLink(resource);
    if (ok) {
      setCopied(true);
      toast?.showToast(t('resource.linkCopied'), 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      toast?.showToast(t('resource.copyFailed'), 'error');
    }
  };

  const mainContent = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <TypeBadge type={resource.type} />
        <Badge tone="neutral">{t(`categories.${resource.category}`)}</Badge>
        <Badge tone="slate">{t(`languages.${resource.language}`)}</Badge>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400">
            <HighlightText text={resource.title} query={highlightQuery} />
          </h3>
          {isExternalLink && (
            <ExternalLink
              className="mt-1 h-4 w-4 shrink-0 text-slate-400 group-hover:text-blue-700 dark:group-hover:text-blue-400"
              aria-hidden="true"
            />
          )}
        </div>

        {showCourse && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
            <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              <HighlightText
                text={resource.courseTitle ?? t('resource.generalLibrary')}
                query={highlightQuery}
              />
            </span>
          </p>
        )}
      </div>
    </div>
  );

  const interactiveClass =
    'group block w-full rounded-lg text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-900';

  return (
    <Card interactive className={`flex h-full flex-col justify-between gap-4 ${className}`.trim()}>
      {isExternalLink ? (
        <a
          href={externalHref!}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => fireTrackOpen(resource.id)}
          className={interactiveClass}
        >
          {mainContent}
        </a>
      ) : onOpen ? (
        <button
          type="button"
          onClick={() => onOpen(resource)}
          className={`${interactiveClass} cursor-pointer`}
        >
          {mainContent}
        </button>
      ) : (
        <Link to={getResourcePath(resource)} className={interactiveClass}>
          {mainContent}
        </Link>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        <div className="flex min-w-0 items-center gap-2.5">
          {resource.source && (
            <span className="truncate">
              <HighlightText text={resource.source} query={highlightQuery} />
            </span>
          )}
          {formattedDate && (
            <time dateTime={resource.createdAt} className="inline-flex shrink-0 items-center gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{formattedDate}</span>
            </time>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={`${t('resource.copyLink')}: ${resource.title}`}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400 cursor-pointer"
        >
          {copied ? (
            <Check
              className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{copied ? t('resource.copied') : t('resource.copyLink')}</span>
        </button>
      </div>
    </Card>
  );
}
