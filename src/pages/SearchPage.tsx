import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { AlertCircle, FileText, Link2, PlayCircle, Plus, Search, X } from 'lucide-react';
import { CATEGORIES, RESOURCE_TYPES, STAGES } from '../config';
import { t } from '../i18n';
import { ApiError, getCourses, getResources, search as searchApi } from '../lib/api';
import type { Category, Resource, ResourceType, SearchResult, Stage } from '../types';
import { CourseCard, CourseCardSkeleton } from '../components/course';
import { Layout } from '../components/layout';
import {
  fireTrackOpen,
  ResourceCard,
  ResourceCardSkeleton,
  ResourceViewerModal,
} from '../components/resource';
import { Badge, Button, Card, Chip, EmptyState, SearchInput } from '../components/ui';

interface SearchLoadState {
  data: SearchResult;
  loading: boolean;
  error: string | null;
}

function formatError(err: unknown): string {
  if (err instanceof ApiError) return t(err.key);
  return t('errors.generic');
}

function SearchTips({ className = '' }: { className?: string }) {
  return (
    <div
      className={`space-y-1.5 text-start text-xs text-[#6C6560] dark:text-[#A8A099] ${className}`.trim()}
    >
      <p className="font-semibold text-[#111111] dark:text-[#F7F4F1]">
        {t('searchPage.tipsHeading')}
      </p>
      <ul className="list-disc space-y-1 ps-5">
        <li>{t('searchPage.tip1')}</li>
        <li>{t('searchPage.tip2')}</li>
        <li>{t('searchPage.tip3')}</li>
      </ul>
    </div>
  );
}

export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') ?? '';
  const rawType = searchParams.get('type');
  const activeType: ResourceType | undefined = (RESOURCE_TYPES as readonly string[]).includes(
    rawType ?? '',
  )
    ? (rawType as ResourceType)
    : undefined;

  const rawStage = searchParams.get('stage');
  const activeStage: Stage | undefined = STAGES.find((s) => String(s.value) === rawStage)?.value;

  const rawCategory = searchParams.get('category');
  const activeCategory: Category | undefined = (CATEGORIES as readonly string[]).includes(
    rawCategory ?? '',
  )
    ? (rawCategory as Category)
    : undefined;

  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [inputQuery, setInputQuery] = useState(urlQuery);
  const [openedResource, setOpenedResource] = useState<Resource | null>(null);
  const [attempt, setAttempt] = useState(0);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setInputQuery(urlQuery);
  }

  const trimmedQuery = urlQuery.trim();
  const hasQuery = trimmedQuery.length >= 2;
  const hasFilters = Boolean(activeType || activeStage || activeCategory);
  const shouldFetch = hasQuery || hasFilters;

  const requestKey = `${trimmedQuery}|${activeType ?? ''}|${activeStage ?? ''}|${activeCategory ?? ''}|${attempt}`;
  const [prevRequestKey, setPrevRequestKey] = useState(requestKey);

  const [state, setState] = useState<SearchLoadState>({
    data: { courses: [], resources: [] },
    loading: shouldFetch,
    error: null,
  });

  if (requestKey !== prevRequestKey) {
    setPrevRequestKey(requestKey);
    setState({
      data: { courses: [], resources: [] },
      loading: shouldFetch,
      error: null,
    });
  }

  useEffect(() => {
    if (!shouldFetch) return;

    let active = true;

    const run = async (): Promise<SearchResult> => {
      if (hasQuery) {
        return searchApi(trimmedQuery, {
          type: activeType,
          stage: activeStage,
          category: activeCategory,
        });
      }

      const [courses, resources] = await Promise.all([
        activeStage && !activeType && !activeCategory
          ? getCourses(activeStage)
          : Promise.resolve([]),
        getResources({
          type: activeType,
          stage: activeStage,
          category: activeCategory,
          limit: 50,
        }),
      ]);
      return { courses, resources };
    };

    run()
      .then((res) => {
        if (active) setState({ data: res, loading: false, error: null });
      })
      .catch((err) => {
        if (active) {
          setState({
            data: { courses: [], resources: [] },
            loading: false,
            error: formatError(err),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [shouldFetch, hasQuery, trimmedQuery, activeType, activeStage, activeCategory, attempt]);

  const updateParams = (mutate: (params: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams);
    mutate(next);
    setSearchParams(next);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = inputQuery.trim();
    updateParams((next) => {
      if (cleaned) next.set('q', cleaned);
      else next.delete('q');
    });
  };

  const setTypeFilter = (nextType?: ResourceType) => {
    updateParams((next) => {
      if (nextType) next.set('type', nextType);
      else next.delete('type');
    });
  };

  const setStageFilter = (nextStage?: Stage) => {
    updateParams((next) => {
      if (nextStage) next.set('stage', String(nextStage));
      else next.delete('stage');
    });
  };

  const clearCategoryFilter = () => {
    updateParams((next) => {
      next.delete('category');
    });
  };

  const clearAllFilters = () => {
    updateParams((next) => {
      next.delete('type');
      next.delete('stage');
      next.delete('category');
    });
  };

  const typeIcons: Record<ResourceType, ReactNode> = {
    video: <PlayCircle className="h-4 w-4 text-[#9F2D40] dark:text-[#FDA4AF]" />,
    pdf: <FileText className="h-4 w-4 text-[#8F5512] dark:text-[#FCD34D]" />,
    link: <Link2 className="h-4 w-4 text-[#145B43] dark:text-[#6EE7B7]" />,
  };

  const { courses, resources } = state.data;
  const pageTitle = trimmedQuery
    ? `${t('searchPage.pageTitle')}: ${trimmedQuery}`
    : t('searchPage.pageTitle');

  return (
    <Layout title={pageTitle} description={t('searchPage.subtitle')}>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:py-10">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl dark:text-[#F7F4F1]">
            {t('searchPage.title')}
          </h1>
          <p className="text-sm text-[#6C6560] dark:text-[#A8A099]">{t('searchPage.subtitle')}</p>
        </header>

        {/* Search form + Filter Chips */}
        <section className="space-y-4">
          <form
            onSubmit={handleSubmit}
            role="search"
            className="flex max-w-2xl flex-col gap-2.5 sm:flex-row"
          >
            <div className="flex-1">
              <SearchInput
                value={inputQuery}
                onValueChange={setInputQuery}
                onClear={() => {
                  updateParams((next) => {
                    next.delete('q');
                  });
                }}
              />
            </div>
            <Button type="submit" variant="primary">
              {t('common.search')}
            </Button>
          </form>

          <div className="space-y-2.5">
            <div
              role="group"
              aria-label={t('searchPage.typeFilterLabel')}
              className="flex flex-wrap gap-2"
            >
              <Chip selected={!activeType} onClick={() => setTypeFilter(undefined)}>
                {t('coursePage.filterAll')}
              </Chip>
              {RESOURCE_TYPES.map((type) => (
                <Chip
                  key={type}
                  selected={activeType === type}
                  icon={typeIcons[type]}
                  onClick={() => setTypeFilter(activeType === type ? undefined : type)}
                >
                  {t(`coursePage.typePlural.${type}`)}
                </Chip>
              ))}
            </div>

            <div
              role="group"
              aria-label={t('searchPage.stageFilterLabel')}
              className="flex flex-wrap gap-2"
            >
              <Chip selected={!activeStage} onClick={() => setStageFilter(undefined)}>
                {t('searchPage.allStages')}
              </Chip>
              {STAGES.map((stage) => (
                <Chip
                  key={stage.value}
                  selected={activeStage === stage.value}
                  onClick={() =>
                    setStageFilter(activeStage === stage.value ? undefined : stage.value)
                  }
                >
                  {t(`stages.${stage.value}`)}
                </Chip>
              ))}

              {activeCategory && (
                <Chip selected icon={<X className="h-3.5 w-3.5" />} onClick={clearCategoryFilter}>
                  {t(`coursePage.categoryPlural.${activeCategory}`)}
                </Chip>
              )}
            </div>
          </div>
        </section>

        {/* Initial / Start State */}
        {!shouldFetch && (
          <EmptyState
            icon={<Search className="h-5 w-5" />}
            title={t('searchPage.startTitle')}
            description={t('searchPage.startDescription')}
            action={
              <SearchTips className="mx-auto max-w-md rounded-2xl border border-[#EAE2DC] bg-white p-4 dark:border-[#2E2A27] dark:bg-[#141312]" />
            }
          />
        )}

        {/* Loading State */}
        {shouldFetch && state.loading && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <CourseCardSkeleton key={idx} />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <ResourceCardSkeleton key={idx} />
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {shouldFetch && !state.loading && state.error && (
          <Card className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#9F2D40] dark:text-[#FDA4AF]"
                aria-hidden="true"
              />
              <p className="text-sm text-[#1D1B1A] dark:text-[#D6CFC8]">{state.error}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setAttempt((n) => n + 1)}>
              {t('common.retry')}
            </Button>
          </Card>
        )}

        {/* Empty Results State */}
        {shouldFetch &&
          !state.loading &&
          !state.error &&
          courses.length === 0 &&
          resources.length === 0 && (
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title={t('searchPage.emptyTitle')}
              description={t('searchPage.emptyDescription')}
              action={
                <div className="space-y-4">
                  <SearchTips className="mx-auto max-w-md rounded-2xl border border-[#EAE2DC] bg-white p-4 dark:border-[#2E2A27] dark:bg-[#141312]" />
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    {hasFilters && (
                      <Button variant="secondary" onClick={clearAllFilters}>
                        {t('searchPage.clearFilters')}
                      </Button>
                    )}
                    <Button
                      variant="primary"
                      leftIcon={<Plus className="h-4 w-4" />}
                      onClick={() => navigate('/suggest')}
                    >
                      {t('stage.emptySuggestCta')}
                    </Button>
                  </div>
                </div>
              }
            />
          )}

        {/* Grouped Results */}
        {shouldFetch &&
          !state.loading &&
          !state.error &&
          (courses.length > 0 || resources.length > 0) && (
            <div className="space-y-8">
              <p className="text-sm font-medium text-[#6C6560] dark:text-[#A8A099]">
                {t('searchPage.summary', {
                  courses: courses.length,
                  resources: resources.length,
                })}
              </p>

              {courses.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-[#111111] dark:text-[#F7F4F1]">
                      {t('searchPage.coursesHeading')}
                    </h2>
                    <Badge tone="slate">{courses.length}</Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {courses.map((course) => (
                      <CourseCard key={course.id} course={course} highlightQuery={trimmedQuery} />
                    ))}
                  </div>
                </section>
              )}

              {resources.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-[#111111] dark:text-[#F7F4F1]">
                      {t('searchPage.resourcesHeading')}
                    </h2>
                    <Badge tone="slate">{resources.length}</Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {resources.map((resource) => (
                      <ResourceCard
                        key={resource.id}
                        resource={resource}
                        highlightQuery={trimmedQuery}
                        onOpen={(res) => {
                          fireTrackOpen(res.id);
                          setOpenedResource(res);
                        }}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
      </div>

      <ResourceViewerModal resource={openedResource} onClose={() => setOpenedResource(null)} />
    </Layout>
  );
}
