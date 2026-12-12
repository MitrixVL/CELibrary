// /general: resources that belong to no course, with the same filters and cards as a course page.
import { useEffect, useState } from 'react';
import { AlertCircle, FileText, Library, Link2, PlayCircle } from 'lucide-react';
import { t } from '../i18n';
import { ApiError, getResources } from '../lib/api';
import type { Resource } from '../types';
import { Breadcrumb, Layout } from '../components/layout';
import { ResourceBrowser, ResourceCardSkeleton } from '../components/resource';
import { Button, Card } from '../components/ui';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; resources: Resource[] };

export default function GeneralPage() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getResources({ courseId: null })
      .then((resources) => active && setState({ status: 'ready', resources }))
      .catch(
        (err) =>
          active &&
          setState({
            status: 'error',
            message: t(err instanceof ApiError ? err.key : 'errors.generic'),
          }),
      );
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = () => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  };

  const resources = state.status === 'ready' ? state.resources : [];
  const count = (type: Resource['type']) => resources.filter((r) => r.type === type).length;

  return (
    <Layout title={t('general.pageTitle')} description={t('general.subtitle')}>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:py-10">
        <Breadcrumb items={[{ label: t('nav.home'), to: '/' }, { label: t('general.title') }]} />

        <Card padding="lg" className="space-y-4">
          <div className="flex items-start gap-4">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F5EFEA] text-[#111111] dark:bg-[#262320] dark:text-[#F7F4F1]"
              aria-hidden="true"
            >
              <Library className="h-6 w-6" />
            </span>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl dark:text-[#F7F4F1]">
                {t('general.title')}
              </h1>
              <p className="max-w-3xl text-sm leading-relaxed text-[#6C6560] dark:text-[#B5AEA8]">
                {t('general.subtitle')}
              </p>
            </div>
          </div>
          {state.status === 'ready' && resources.length > 0 && (
            <div className="flex flex-wrap items-center gap-5 border-t border-[#ECE4DD] pt-3 text-sm font-semibold tabular-nums text-[#111111]/85 dark:border-[#2E2A27] dark:text-[#E5DFD9]">
              <span className="inline-flex items-center gap-1.5">
                <PlayCircle
                  className="h-4 w-4 text-[#9F2D40] dark:text-[#FDA4AF]"
                  aria-hidden="true"
                />
                {t('course.videosCount', { count: count('video') })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText
                  className="h-4 w-4 text-[#8F5512] dark:text-[#FCD34D]"
                  aria-hidden="true"
                />
                {t('course.pdfsCount', { count: count('pdf') })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Link2 className="h-4 w-4 text-[#145B43] dark:text-[#6EE7B7]" aria-hidden="true" />
                {t('course.linksCount', { count: count('link') })}
              </span>
            </div>
          )}
        </Card>

        {state.status === 'loading' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <ResourceCardSkeleton key={idx} />
            ))}
          </div>
        )}

        {state.status === 'error' && (
          <Card className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#9F2D40] dark:text-[#FDA4AF]"
                aria-hidden="true"
              />
              <p className="text-sm text-[#1D1B1A] dark:text-[#D6CFC8]">{state.message}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={retry}>
              {t('common.retry')}
            </Button>
          </Card>
        )}

        {state.status === 'ready' && (
          <ResourceBrowser
            resources={resources}
            emptyTitle={t('general.emptyTitle')}
            emptyDescription={t('general.emptyDescription')}
          />
        )}
      </div>
    </Layout>
  );
}
