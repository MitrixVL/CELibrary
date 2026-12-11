import { useContext, useState } from 'react';
import { Check, Copy, Download, ExternalLink, FileText, ListVideo, Play } from 'lucide-react';
import { t } from '../../i18n';
import { getYouTubeEmbedUrl, getYouTubeThumbnail } from '../../lib/media';
import type { Resource } from '../../types';
import { Badge, Modal, TypeBadge } from '../ui';
import { ToastContext } from '../ui/toastContext';
import {
  buildAutoplayYouTubeUrl,
  copyResourceLink,
  getPdfEmbedUrl,
  getResourceHref,
} from './resourceHelpers';

export interface ResourceViewerModalProps {
  resource: Resource | null;
  onClose: () => void;
}

function CopyLinkButton({ resource }: { resource: Resource }) {
  const toast = useContext(ToastContext);
  const [copied, setCopied] = useState(false);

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

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-700 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400 cursor-pointer"
    >
      {copied ? (
        <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4" aria-hidden="true" />
      )}
      <span>{copied ? t('resource.copied') : t('resource.copyLink')}</span>
    </button>
  );
}

function VideoViewerBody({ resource }: { resource: Resource }) {
  const [playing, setPlaying] = useState(false);
  const rawUrl = resource.url ?? '';
  const embedUrl = rawUrl ? getYouTubeEmbedUrl(rawUrl) : null;
  const thumbnail = rawUrl ? getYouTubeThumbnail(rawUrl) : null;

  return (
    <div className="space-y-4">
      {embedUrl ? (
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
          {playing ? (
            <iframe
              src={buildAutoplayYouTubeUrl(embedUrl)}
              title={resource.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={t('viewer.playVideo')}
              className="group relative flex h-full w-full items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-inset dark:focus-visible:ring-blue-400"
            >
              {thumbnail ? (
                <img
                  src={thumbnail}
                  alt={resource.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-slate-900 px-6 text-center text-slate-200">
                  <ListVideo className="h-10 w-10 text-slate-400" aria-hidden="true" />
                  <p className="max-w-md text-sm text-slate-300">{t('viewer.playlistReady')}</p>
                </div>
              )}
              <span className="absolute inset-0 bg-slate-950/30 transition-colors group-hover:bg-slate-950/40" />
              <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-blue-700 text-white shadow-md transition-transform group-hover:scale-105 dark:bg-blue-400 dark:text-slate-950">
                <Play className="ms-0.5 h-7 w-7 fill-current" aria-hidden="true" />
              </span>
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          {t('viewer.cannotEmbedVideo')}
        </div>
      )}

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={resource.type} />
          <Badge tone="neutral">{t(`categories.${resource.category}`)}</Badge>
          <Badge tone="slate">{t(`languages.${resource.language}`)}</Badge>
          {resource.source && (
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {resource.source}
            </span>
          )}
        </div>

        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {resource.title}
        </h3>

        {resource.description && (
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {resource.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <CopyLinkButton resource={resource} />
          {rawUrl && (
            <a
              href={rawUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 dark:bg-blue-400 dark:text-slate-950 dark:hover:bg-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400"
            >
              <span>{t('viewer.openOnYouTube')}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function PdfViewerBody({ resource }: { resource: Resource }) {
  const embedUrl = getPdfEmbedUrl(resource);
  const rawHref = getResourceHref(resource);

  return (
    <div className="space-y-4">
      {embedUrl ? (
        <iframe
          src={embedUrl}
          title={resource.title}
          className="h-[62vh] w-full rounded-xl border border-slate-200 bg-slate-50 sm:h-[68vh] dark:border-slate-800 dark:bg-slate-950"
        />
      ) : (
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <FileText
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
          <p>{t('viewer.cannotEmbedPdf')}</p>
        </div>
      )}

      {resource.description && (
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {resource.description}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={resource.type} />
          <Badge tone="neutral">{t(`categories.${resource.category}`)}</Badge>
          <Badge tone="slate">{t(`languages.${resource.language}`)}</Badge>
          {resource.source && (
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {resource.source}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyLinkButton resource={resource} />
          {rawHref && (
            <>
              <a
                href={rawHref}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-700 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{t('viewer.downloadPdf')}</span>
              </a>
              <a
                href={rawHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 dark:bg-blue-400 dark:text-slate-950 dark:hover:bg-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400"
              >
                <span>{t('viewer.openNewTab')}</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function LinkViewerBody({ resource }: { resource: Resource }) {
  const rawHref = getResourceHref(resource);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <TypeBadge type={resource.type} />
        <Badge tone="neutral">{t(`categories.${resource.category}`)}</Badge>
        <Badge tone="slate">{t(`languages.${resource.language}`)}</Badge>
        {resource.source && (
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {resource.source}
          </span>
        )}
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-400">
        {resource.description ?? t('viewer.linkReady')}
      </p>

      <div className="flex flex-wrap items-center gap-2.5">
        <CopyLinkButton resource={resource} />
        {rawHref && (
          <a
            href={rawHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 dark:bg-blue-400 dark:text-slate-950 dark:hover:bg-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400"
          >
            <span>{t('viewer.openNewTab')}</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}

export function ResourceViewerModal({ resource, onClose }: ResourceViewerModalProps) {
  return (
    <Modal
      open={Boolean(resource)}
      onClose={onClose}
      title={resource?.title ?? ''}
      description={resource?.courseTitle ?? t('resource.generalLibrary')}
      size="xl"
    >
      {resource && (
        <div key={resource.id}>
          {resource.type === 'video' && <VideoViewerBody resource={resource} />}
          {resource.type === 'pdf' && <PdfViewerBody resource={resource} />}
          {resource.type === 'link' && <LinkViewerBody resource={resource} />}
        </div>
      )}
    </Modal>
  );
}
