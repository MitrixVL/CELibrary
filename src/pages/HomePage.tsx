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
import { STAGES, type CourseColor } from '../config';
import { t } from '../i18n';
import {
  ApiError,
  getCourses,
  getPopularResources,
  getRecentResources,
  getStats,
} from '../lib/api';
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

const STAGE_PASTEL_THEMES: CourseColor[] = ['rose', 'amber', 'violet', 'teal'];

function formatError(err: unknown): string {
  if (err instanceof ApiError) return t(err.key);
  return t('errors.generic');
}

function BlockError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-[#9F2D40] dark:text-[#FDA4AF]"
          aria-hidden="true"
        />
        <p className="text-sm text-[#1D1B1A] dark:text-[#D6CFC8]">{message}</p>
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
  // Only resources someone has opened; the row stays hidden until there are any.
  const [popular, setPopular] = useState<Resource[]>([]);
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
    getPopularResources(8)
      .then((resources) => {
        if (active) setPopular(resources.filter((r) => r.openCount > 0));
      })
      .catch(() => {
        // A secondary row: on an error it simply stays hidden.
      });
    return () => {
      active = false;
    };
  }, []);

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

  const quickLinks: { to: string; label: string; icon: ReactNode; iconBg: string }[] = [
    {
      to: '/search?type=video',
      label: t('home.quick.videos'),
      icon: <PlayCircle className="h-4 w-4 text-[#9F2D40] dark:text-[#FDA4AF]" />,
      iconBg: 'bg-[#F6CFD4] dark:bg-[#3A2228]',
    },
    {
      to: '/search?type=pdf',
      label: t('home.quick.pdfs'),
      icon: <FileText className="h-4 w-4 text-[#8F5512] dark:text-[#FCD34D]" />,
      iconBg: 'bg-[#FBE0BC] dark:bg-[#3A2B1C]',
    },
    {
      to: '/search?category=exam',
      label: t('home.quick.exams'),
      icon: <FileCheck className="h-4 w-4 text-[#372A85] dark:text-[#C4B5FD]" />,
      iconBg: 'bg-[#DCD8FF] dark:bg-[#27243B]',
    },
    {
      to: '/search?category=lab',
      label: t('home.quick.labs'),
      icon: <FlaskConical className="h-4 w-4 text-[#145B43] dark:text-[#6EE7B7]" />,
      iconBg: 'bg-[#C7F2E2] dark:bg-[#1B332B]',
    },
  ];

  const statItems: { key: keyof Stats; label: string; icon: ReactNode }[] = [
    {
      key: 'courses',
      label: t('home.stats.courses'),
      icon: <BookOpen className="h-4 w-4 text-[#111111] dark:text-[#F5EFEA]" />,
    },
    {
      key: 'video',
      label: t('home.stats.videos'),
      icon: <PlayCircle className="h-4 w-4 text-[#9F2D40] dark:text-[#FDA4AF]" />,
    },
    {
      key: 'pdf',
      label: t('home.stats.pdfs'),
      icon: <FileText className="h-4 w-4 text-[#8F5512] dark:text-[#FCD34D]" />,
    },
    {
      key: 'link',
      label: t('home.stats.links'),
      icon: <Link2 className="h-4 w-4 text-[#145B43] dark:text-[#6EE7B7]" />,
    },
  ];

  return (
    <Layout title={t('home.pageTitle')}>
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:py-12">
        {/* 1. Opening Section */}
        <section className="rounded-[28px] border border-[#EAE2DC] bg-[#F5EFEA] p-6 sm:p-8 dark:border-[#2E2A27] dark:bg-[#1E1C1A]">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#C7F2E2] px-3 py-1 text-xs font-semibold text-[#145B43] dark:bg-[#1A312A] dark:text-[#6EE7B7]">
            {t('site.affiliation')}
          </p>
          <h1 className="mt-3 max-w-2xl text-3xl font-bold tracking-[-0.03em] text-[#111111] sm:text-4xl dark:text-[#F7F4F1]">
            {t('home.heroTitle')}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#57514C] sm:text-base dark:text-[#B5AEA8]">
            {t('home.heroSubtitle')}
          </p>

          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="mt-6 flex max-w-2xl flex-col gap-2.5 sm:flex-row"
          >
            <div className="flex-1">
              <SearchInput
                value={query}
                onValueChange={setQuery}
                className="bg-white dark:bg-[#141312]"
              />
            </div>
            <Button type="submit" variant="primary" size="md">
              {t('common.search')}
            </Button>
          </form>

          <nav aria-label={t('home.quickLinksLabel')} className="mt-5 flex flex-wrap gap-2.5">
            {quickLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[#E7DDD5] bg-white ps-1.5 pe-4 py-1.5 text-sm font-medium text-[#111111] transition-colors hover:bg-[#ECE3DB] dark:border-[#38332F] dark:bg-[#262320] dark:text-[#F7F4F1] dark:hover:bg-[#322E2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFEA] dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#1E1C1A]"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${item.iconBg}`}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </section>

        {/* 2. Four Stage Cards */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#111111] dark:text-[#F7F4F1]">
              {t('home.stagesHeading')}
            </h2>
            <p className="mt-1 text-sm text-[#6C6560] dark:text-[#A8A099]">
              {t('home.stagesSubheading')}
            </p>
          </div>

          {coursesState.loading && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STAGES.map((stage, idx) => {
                const stageCourses = coursesState.data!.filter((c) => c.stage === stage.value);
                const courseCount = stageCourses.length;
                const resourceCount = stageCourses.reduce(
                  (sum, c) => sum + c.counts.video + c.counts.pdf + c.counts.link,
                  0,
                );
                const accent = STAGE_PASTEL_THEMES[idx % STAGE_PASTEL_THEMES.length];

                return (
                  <Link
                    key={stage.value}
                    to={`/stage/${stage.value}`}
                    className="group block rounded-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312]"
                  >
                    <Card
                      interactive
                      accent={accent}
                      className="flex h-full flex-col justify-between gap-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-semibold text-[#111111] dark:text-[#F7F4F1]">
                          {t(`stages.${stage.value}`)}
                        </h3>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/90 text-[#111111] shadow-[0_1px_4px_rgba(0,0,0,0.06)] transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 dark:bg-[#141312]/80 dark:text-[#F7F4F1]">
                          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 text-xs font-semibold text-[#111111]/80 dark:text-[#E5DFD9]">
                        <span className="rounded-full bg-white/80 px-2.5 py-0.5 dark:bg-[#141312]/70">
                          {courseCount === 1
                            ? t('home.courseCountOne')
                            : t('home.courseCount', { count: courseCount })}
                        </span>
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
              <h2 className="text-xl font-semibold tracking-tight text-[#111111] dark:text-[#F7F4F1]">
                {t('home.recentHeading')}
              </h2>
              <p className="mt-1 text-sm text-[#6C6560] dark:text-[#A8A099]">
                {t('home.recentSubheading')}
              </p>
            </div>

            <Link
              to="/search"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#F5EFEA] px-4 py-2 text-sm font-medium text-[#111111] transition-colors hover:bg-[#ECE3DB] dark:bg-[#262320] dark:text-[#F7F4F1] dark:hover:bg-[#322E2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA]"
            >
              <span>{t('home.viewAllSearch')}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>

          {recentState.loading && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

        {/* 4. Most opened */}
        {popular.length > 0 && (
          <section className="space-y-4" aria-labelledby="home-popular-heading">
            <div>
              <h2
                id="home-popular-heading"
                className="text-xl font-semibold tracking-tight text-[#111111] dark:text-[#F7F4F1]"
              >
                {t('home.popularHeading')}
              </h2>
              <p className="mt-1 text-sm text-[#6C6560] dark:text-[#B5AEA8]">
                {t('home.popularSubheading')}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {popular.map((resource) => (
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
          </section>
        )}

        {/* 5. Site Stats */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-[#111111] dark:text-[#F7F4F1]">
            {t('home.statsHeading')}
          </h2>

          {statsState.loading && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {statItems.map((item) => (
                <Card key={item.key} padding="sm" accent="slate" className="space-y-2.5">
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
                <Card key={item.key} padding="sm" accent="slate" className="space-y-3">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-[#57514C] dark:text-[#B5AEA8]">
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.05)] dark:bg-[#141312]"
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  <p className="text-2xl font-bold tabular-nums tracking-tight text-[#111111] dark:text-[#F7F4F1]">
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
