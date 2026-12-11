import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  FileCheck,
  FileText,
  FlaskConical,
  Link2,
  PlayCircle,
} from 'lucide-react';
import { COURSE_COLORS, DEPARTMENT, STAGES, UNIVERSITY } from '../config';
import { t } from '../i18n';
import { ApiError, getCourses, getRecentResources, getStats } from '../lib/api';
import type { Course, Resource, Stats } from '../types';
import { Layout } from '../components/layout';
import {
  fireTrackOpen,
  ResourceCard,
  ResourceCardSkeleton,
  ResourceViewerModal,
} from '../components/resource';
import { Button, Card, EmptyState, SearchInput, Skeleton } from '../components/ui';

interface AsyncBlock<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

function formatError(err: unknown): string {
  if (err instanceof ApiError) return t(err.key);
  return t('errors.generic');
}

function BlockError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400"
          aria-hidden="true"
        />
        <p className="text-sm text-slate-700 dark:text-slate-300">{message}</p>
      </div>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        {t('common.retry')}
      </Button>
    </Card>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [openedResource, setOpenedResource] = useState<Resource | null>(null);

  const [coursesAttempt, setCoursesAttempt] = useState(0);
  const [recentAttempt, setRecentAttempt] = useState(0);
  const [statsAttempt, setStatsAttempt] = useState(0);

  const [coursesState, setCoursesState] = useState<AsyncBlock<Course[]>>({
    data: null,
    loading: true,
    error: null,
  });
  const [recentState, setRecentState] = useState<AsyncBlock<Resource[]>>({
    data: null,
    loading: true,
    error: null,
  });
  const [statsState, setStatsState] = useState<AsyncBlock<Stats>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;
    getCourses()
      .then((courses) => {
        if (active) setCoursesState({ data: courses, loading: false, error: null });
      })
      .catch((err) => {
        if (active) setCoursesState({ data: null, loading: false, error: formatError(err) });
      });
    return () => {
      active = false;
    };
  }, [coursesAttempt]);

  useEffect(() => {
    let active = true;
    getRecentResources(8)
      .then((resources) => {
        if (active) setRecentState({ data: resources, loading: false, error: null });
      })
      .catch((err) => {
        if (active) setRecentState({ data: null, loading: false, error: formatError(err) });
      });
    return () => {
      active = false;
    };
  }, [recentAttempt]);

  useEffect(() => {
    let active = true;
    getStats()
      .then((stats) => {
        if (active) setStatsState({ data: stats, loading: false, error: null });
      })
      .catch((err) => {
        if (active) setStatsState({ data: null, loading: false, error: formatError(err) });
      });
    return () => {
      active = false;
    };
  }, [statsAttempt]);

  const retryCourses = () => {
    setCoursesState((prev) => ({ ...prev, loading: true, error: null }));
    setCoursesAttempt((n) => n + 1);
  };

  const retryRecent = () => {
    setRecentState((prev) => ({ ...prev, loading: true, error: null }));
    setRecentAttempt((n) => n + 1);
  };

  const retryStats = () => {
    setStatsState((prev) => ({ ...prev, loading: true, error: null }));
    setStatsAttempt((n) => n + 1);
  };

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  const quickLinks: { to: string; label: string; icon: ReactNode }[] = [
    {
      to: '/search?type=video',
      label: t('home.quick.videos'),
      icon: <PlayCircle className="h-4 w-4 text-red-600 dark:text-red-400" />,
    },
    {
      to: '/search?type=pdf',
      label: t('home.quick.pdfs'),
      icon: <FileText className="h-4 w-4 text-amber-600 dark:text-amber-400" />,
    },
    {
      to: '/search?category=exam',
      label: t('home.quick.exams'),
      icon: <FileCheck className="h-4 w-4 text-blue-700 dark:text-blue-400" />,
    },
    {
      to: '/search?category=lab',
      label: t('home.quick.labs'),
      icon: <FlaskConical className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />,
    },
  ];

  const statItems: { key: keyof Stats; label: string; icon: ReactNode }[] = [
    {
      key: 'courses',
      label: t('home.stats.courses'),
      icon: <BookOpen className="h-4 w-4 text-blue-700 dark:text-blue-400" />,
    },
    {
      key: 'video',
      label: t('home.stats.videos'),
      icon: <PlayCircle className="h-4 w-4 text-red-600 dark:text-red-400" />,
    },
    {
      key: 'pdf',
      label: t('home.stats.pdfs'),
      icon: <FileText className="h-4 w-4 text-amber-600 dark:text-amber-400" />,
    },
    {
      key: 'link',
      label: t('home.stats.links'),
      icon: <Link2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />,
    },
  ];

  return (
    <Layout title={t('home.pageTitle')}>
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:py-12">
        {/* 1. Opening Section */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            {UNIVERSITY} · {DEPARTMENT}
          </p>
          <h1 className="mt-2 max-w-2xl text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
            {t('home.heroTitle')}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            {t('home.heroSubtitle')}
          </p>

          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="mt-6 flex max-w-2xl flex-col gap-2.5 sm:flex-row"
          >
            <div className="flex-1">
              <SearchInput value={query} onValueChange={setQuery} />
            </div>
            <Button type="submit" variant="primary" size="md">
              {t('common.search')}
            </Button>
          </form>

          <nav aria-label={t('home.quickLinksLabel')} className="mt-5 flex flex-wrap gap-2">
            {quickLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-900"
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </section>

        {/* 2. Four Stage Cards */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {t('home.stagesHeading')}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t('home.stagesSubheading')}
            </p>
          </div>

          {coursesState.loading && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STAGES.map((stage) => (
                <Card key={stage.value} className="space-y-3">
                  <Skeleton className="h-5 w-24 rounded" />
                  <Skeleton className="h-4 w-32 rounded" />
                </Card>
              ))}
            </div>
          )}

          {!coursesState.loading && coursesState.error && (
            <BlockError message={coursesState.error} onRetry={retryCourses} />
          )}

          {!coursesState.loading && !coursesState.error && coursesState.data && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STAGES.map((stage, idx) => {
                const stageCourses = coursesState.data!.filter((c) => c.stage === stage.value);
                const courseCount = stageCourses.length;
                const resourceCount = stageCourses.reduce(
                  (sum, c) => sum + c.counts.video + c.counts.pdf + c.counts.link,
                  0,
                );
                const accent = COURSE_COLORS[idx % COURSE_COLORS.length];

                return (
                  <Link
                    key={stage.value}
                    to={`/stage/${stage.value}`}
                    className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950"
                  >
                    <Card
                      interactive
                      accent={accent}
                      className="flex h-full flex-col justify-between gap-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-semibold text-slate-900 transition-colors group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400">
                          {t(`stages.${stage.value}`)}
                        </h3>
                        <ArrowRight
                          className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-700 dark:group-hover:text-blue-400 rtl:rotate-180"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="flex items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
                        <span>
                          {courseCount === 1
                            ? t('home.courseCountOne')
                            : t('home.courseCount', { count: courseCount })}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {resourceCount === 1
                            ? t('home.resourceCountOne')
                            : t('home.resourceCount', { count: resourceCount })}
                        </span>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. Recently Added */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {t('home.recentHeading')}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t('home.recentSubheading')}
              </p>
            </div>

            <Link
              to="/search"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400"
            >
              <span>{t('home.viewAllSearch')}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          {recentState.loading && (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 8 }).map((_, idx) => (
                <ResourceCardSkeleton key={idx} />
              ))}
            </div>
          )}

          {!recentState.loading && recentState.error && (
            <BlockError message={recentState.error} onRetry={retryRecent} />
          )}

          {!recentState.loading && !recentState.error && recentState.data?.length === 0 && (
            <EmptyState
              title={t('home.recentEmptyTitle')}
              description={t('home.recentEmptyDescription')}
            />
          )}

          {!recentState.loading &&
            !recentState.error &&
            recentState.data &&
            recentState.data.length > 0 && (
              <div className="grid gap-4 md:grid-cols-2">
                {recentState.data.map((resource) => (
                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                    onOpen={(res) => {
                      fireTrackOpen(res.id);
                      setOpenedResource(res);
                    }}
                  />
                ))}
              </div>
            )}
        </section>

        {/* 4. Site Stats */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {t('home.statsHeading')}
          </h2>

          {statsState.loading && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {statItems.map((item) => (
                <Card key={item.key} padding="sm" className="space-y-2.5">
                  <Skeleton className="h-4 w-20 rounded" />
                  <Skeleton className="h-7 w-12 rounded" />
                </Card>
              ))}
            </div>
          )}

          {!statsState.loading && statsState.error && (
            <BlockError message={statsState.error} onRetry={retryStats} />
          )}

          {!statsState.loading && !statsState.error && statsState.data && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {statItems.map((item) => (
                <Card key={item.key} padding="sm" className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                    <span aria-hidden="true">{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                  <p className="text-2xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
                    {statsState.data![item.key]}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>

      <ResourceViewerModal resource={openedResource} onClose={() => setOpenedResource(null)} />
    </Layout>
  );
}
