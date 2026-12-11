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
        <Badge tone="neutral">{t(`languages.${resource.language}`)}</Badge>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-[#111111] transition-opacity group-hover:opacity-75 dark:text-[#F7F4F1]">
            <HighlightText text={resource.title} query={highlightQuery} />
          </h3>
          {isExternalLink && (
            <ExternalLink
              className="mt-1 h-4 w-4 shrink-0 text-[#6C6560] group-hover:text-[#111111] dark:text-[#A8A099] dark:group-hover:text-[#F7F4F1]"
              aria-hidden="true"
            />
          )}
        </div>

        {showCourse && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-[#57514C] dark:text-[#B5AEA8]">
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
    'group block w-full rounded-2xl text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFEA] dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#1E1C1A]';

  return (
    <Card
      interactive
      className={`flex h-full flex-col justify-between gap-4 border-[#EAE2DC] bg-[#F5EFEA]/75 hover:bg-[#F5EFEA] dark:border-[#2E2A27] dark:bg-[#1E1C1A] dark:hover:bg-[#262320] ${className}`.trim()}
    >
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

      <div className="flex items-center justify-between gap-2 border-t border-black/8 pt-2.5 text-xs text-[#6C6560] dark:border-white/10 dark:text-[#A8A099]">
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
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#E7DDD5] bg-white px-3 py-1 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#ECE3DB] dark:border-[#38332F] dark:bg-[#262320] dark:text-[#F7F4F1] dark:hover:bg-[#322E2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA] cursor-pointer"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#145B43] dark:text-[#6EE7B7]" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{copied ? t('resource.copied') : t('resource.copyLink')}</span>
        </button>
      </div>
    </Card>
  );
}
