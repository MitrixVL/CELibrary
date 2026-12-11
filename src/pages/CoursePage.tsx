import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import {
  AlertCircle,
  BookOpen,
  ChevronRight,
  FileText,
  FilterX,
  Link2,
  PlayCircle,
  Plus,
  User,
} from 'lucide-react';
import { CATEGORIES, COURSE_COLORS, RESOURCE_TYPES, type CourseColor } from '../config';
import { t } from '../i18n';
import { ApiError, getCourse, getResources } from '../lib/api';
import type { Category, Course, Resource, ResourceType } from '../types';
import { Layout } from '../components/layout';
import {
  fireTrackOpen,
  ResourceCard,
  ResourceCardSkeleton,
  ResourceViewerModal,
} from '../components/resource';
import { Badge, Button, Card, Chip, EmptyState, Skeleton } from '../components/ui';
import NotFoundPage from './NotFoundPage';

interface CourseLoadState {
  data: Course | null;
  loading: boolean;
  notFound: boolean;
  error: string | null;
}

interface ResourcesLoadState {
  data: Resource[] | null;
  loading: boolean;
  error: string | null;
}

function formatError(err: unknown): string {
  if (err instanceof ApiError) return t(err.key);
  return t('errors.generic');
}

function resolveCourseColor(color: string): CourseColor {
  return (COURSE_COLORS as readonly string[]).includes(color) ? (color as CourseColor) : 'blue';
}

function CourseContent({ slug }: { slug: string }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [courseAttempt, setCourseAttempt] = useState(0);
  const [resourcesAttempt, setResourcesAttempt] = useState(0);
  const [loadedSlug, setLoadedSlug] = useState(slug);
  const lastTrackedRef = useRef<string | null>(null);

  const [courseState, setCourseState] = useState<CourseLoadState>({
    data: null,
    loading: true,
    notFound: false,
    error: null,
  });
  const [resourcesState, setResourcesState] = useState<ResourcesLoadState>({
    data: null,
    loading: true,
    error: null,
  });

  if (loadedSlug !== slug) {
    setLoadedSlug(slug);
    setCourseState({ data: null, loading: true, notFound: false, error: null });
    setResourcesState({ data: null, loading: true, error: null });
  }

  useEffect(() => {
    let active = true;
    getCourse(slug)
      .then((course) => {
        if (!active) return;
        if (!course) {
          setCourseState({ data: null, loading: false, notFound: true, error: null });
        } else {
          setCourseState({ data: course, loading: false, notFound: false, error: null });
        }
      })
      .catch((err) => {
        if (active) {
          setCourseState({ data: null, loading: false, notFound: false, error: formatError(err) });
        }
      });
    return () => {
      active = false;
    };
  }, [slug, courseAttempt]);

  const courseId = courseState.data?.id ?? null;

  useEffect(() => {
    if (!courseId) return;
    let active = true;
    getResources({ courseId })
      .then((resources) => {
        if (active) setResourcesState({ data: resources, loading: false, error: null });
      })
      .catch((err) => {
        if (active) setResourcesState({ data: null, loading: false, error: formatError(err) });
      });
    return () => {
      active = false;
    };
  }, [courseId, resourcesAttempt]);

  const course = courseState.data;
  const allResources = resourcesState.data ?? [];

  const openId = searchParams.get('open');
  const openedResource = openId ? (allResources.find((r) => r.id === openId) ?? null) : null;

  useEffect(() => {
    if (!openedResource) {
      lastTrackedRef.current = null;
      return;
    }
    if (lastTrackedRef.current !== openedResource.id) {
      lastTrackedRef.current = openedResource.id;
      fireTrackOpen(openedResource.id);
    }
  }, [openedResource]);

  if (courseState.notFound) {
    return <NotFoundPage />;
  }

  const handleOpenResource = (resource: Resource) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('open', resource.id);
    setSearchParams(nextParams, { replace: true });
  };

  const handleCloseModal = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('open');
    setSearchParams(nextParams, { replace: true });
  };

  const rawType = searchParams.get('type');
  const activeType: ResourceType | 'all' = (RESOURCE_TYPES as readonly string[]).includes(
    rawType ?? '',
  )
    ? (rawType as ResourceType)
    : 'all';

  const rawCategory = searchParams.get('category');
  const activeCategory: Category | 'all' = (CATEGORIES as readonly string[]).includes(
    rawCategory ?? '',
  )
    ? (rawCategory as Category)
    : 'all';

  const setTypeFilter = (next: ResourceType | 'all') => {
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'all') {
      nextParams.delete('type');
    } else {
      nextParams.set('type', next);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const setCategoryFilter = (next: Category | 'all') => {
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'all') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', next);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const clearFilters = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('type');
    nextParams.delete('category');
    setSearchParams(nextParams, { replace: true });
  };

  const retryCourse = () => {
    setCourseState({ data: null, loading: true, notFound: false, error: null });
    setCourseAttempt((n) => n + 1);
  };

  const retryResources = () => {
    setResourcesState({ data: null, loading: true, error: null });
    setResourcesAttempt((n) => n + 1);
  };

  const availableCategories = CATEGORIES.filter((category) =>
    allResources.some((r) => r.category === category),
  );

  const typeCounts: Record<ResourceType, number> = {
    video: allResources.filter((r) => r.type === 'video').length,
    pdf: allResources.filter((r) => r.type === 'pdf').length,
    link: allResources.filter((r) => r.type === 'link').length,
  };

  const typeIcons: Record<ResourceType, ReactNode> = {
    video: <PlayCircle className="h-4 w-4 text-[#9F2D40] dark:text-[#FDA4AF]" />,
    pdf: <FileText className="h-4 w-4 text-[#8F5512] dark:text-[#FCD34D]" />,
    link: <Link2 className="h-4 w-4 text-[#145B43] dark:text-[#6EE7B7]" />,
  };

  const filteredResources = allResources.filter((resource) => {
    if (activeType !== 'all' && resource.type !== activeType) return false;
    if (activeCategory !== 'all' && resource.category !== activeCategory) return false;
    return true;
  });

  const groupedResources = CATEGORIES.map((category) => {
    const items = filteredResources
      .filter((r) => r.category === category)
      .sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt));
    return { category, items };
  }).filter((group) => group.items.length > 0);

  return (
    <Layout title={course?.title}>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:py-10">
        {courseState.loading && (
          <div className="space-y-6">
            <Skeleton className="h-4 w-56 rounded" />
            <Card className="space-y-4">
              <div className="flex gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-8 w-2/3 rounded" />
              <Skeleton variant="text" lines={2} />
            </Card>
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <ResourceCardSkeleton key={idx} />
              ))}
            </div>
          </div>
        )}

        {!courseState.loading && courseState.error && (
          <Card className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#9F2D40] dark:text-[#FDA4AF]"
                aria-hidden="true"
              />
              <p className="text-sm text-[#1D1B1A] dark:text-[#D6CFC8]">{courseState.error}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={retryCourse}>
              {t('common.retry')}
            </Button>
          </Card>
        )}

        {!courseState.loading && !courseState.error && course && (
          <>
            {/* Breadcrumb */}
            <nav
              aria-label={t('stage.breadcrumbLabel')}
              className="flex flex-wrap items-center gap-1.5 text-sm text-[#6C6560] dark:text-[#A8A099]"
            >
              <Link
                to="/"
                className="inline-flex min-h-11 items-center rounded-full px-1.5 font-medium transition-colors hover:text-[#111111] dark:hover:text-[#F7F4F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA]"
              >
                {t('nav.home')}
              </Link>
              <ChevronRight className="h-4 w-4 text-[#9D958E] rtl:rotate-180" aria-hidden="true" />
              <Link
                to={`/stage/${course.stage}`}
                className="inline-flex min-h-11 items-center rounded-full px-1.5 font-medium transition-colors hover:text-[#111111] dark:hover:text-[#F7F4F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA]"
              >
                {t(`stages.${course.stage}`)}
              </Link>
              <ChevronRight className="h-4 w-4 text-[#9D958E] rtl:rotate-180" aria-hidden="true" />
              <span
                aria-current="page"
                className="font-semibold text-[#111111] dark:text-[#F7F4F1]"
              >
                {course.title}
              </span>
            </nav>

            {/* Course Header */}
            {(() => {
              const accentColor = resolveCourseColor(course.color);
              return (
                <Card accent={accentColor} padding="lg" className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">{t(`stages.${course.stage}`)}</Badge>
                    <Badge tone="neutral">{t(`semesters.${course.semester}`)}</Badge>
                    {course.code && (
                      <Badge tone="neutral" className="font-mono">
                        {course.code}
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h1 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl dark:text-[#F7F4F1]">
                      {course.title}
                    </h1>

                    {course.instructor && (
                      <p className="flex items-center gap-1.5 text-sm font-medium text-[#1D1B1A]/85 dark:text-[#D6CFC8]">
                        <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{course.instructor}</span>
                      </p>
                    )}

                    {course.description && (
                      <p className="max-w-3xl text-sm leading-relaxed text-[#1D1B1A]/80 dark:text-[#C4BCB5]">
                        {course.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-5 border-t border-black/10 pt-3 text-sm font-semibold tabular-nums text-[#111111]/85 dark:border-white/10 dark:text-[#E5DFD9]">
                    <span className="inline-flex items-center gap-1.5">
                      <PlayCircle
                        className="h-4 w-4 text-[#9F2D40] dark:text-[#FDA4AF]"
                        aria-hidden="true"
                      />
                      <span>{t('course.videosCount', { count: course.counts.video })}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <FileText
                        className="h-4 w-4 text-[#8F5512] dark:text-[#FCD34D]"
                        aria-hidden="true"
                      />
                      <span>{t('course.pdfsCount', { count: course.counts.pdf })}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Link2
                        className="h-4 w-4 text-[#145B43] dark:text-[#6EE7B7]"
                        aria-hidden="true"
                      />
                      <span>{t('course.linksCount', { count: course.counts.link })}</span>
                    </span>
                  </div>
                </Card>
              );
            })()}

            {/* Resources Loading / Error / Filters & Groups */}
            {resourcesState.loading && (
              <div className="grid gap-4 md:grid-cols-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <ResourceCardSkeleton key={idx} />
                ))}
              </div>
            )}

            {!resourcesState.loading && resourcesState.error && (
              <Card className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#9F2D40] dark:text-[#FDA4AF]"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-[#1D1B1A] dark:text-[#D6CFC8]">
                    {resourcesState.error}
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={retryResources}>
                  {t('common.retry')}
                </Button>
              </Card>
            )}

            {!resourcesState.loading && !resourcesState.error && allResources.length === 0 && (
              <EmptyState
                icon={<BookOpen className="h-5 w-5" />}
                title={t('coursePage.emptyTitle')}
                description={t('coursePage.emptyDescription')}
                action={
                  <Button
                    variant="primary"
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={() => navigate('/suggest')}
                  >
                    {t('coursePage.emptySuggestCta')}
                  </Button>
                }
              />
            )}

            {!resourcesState.loading && !resourcesState.error && allResources.length > 0 && (
              <div className="space-y-8">
                {/* URL-synced Filter Chips */}
                <div className="space-y-3">
                  <div
                    role="group"
                    aria-label={t('coursePage.typeFiltersLabel')}
                    className="flex flex-wrap gap-2"
                  >
                    <Chip
                      selected={activeType === 'all'}
                      count={allResources.length}
                      onClick={() => setTypeFilter('all')}
                    >
                      {t('coursePage.filterAll')}
                    </Chip>
                    {RESOURCE_TYPES.map((type) => (
                      <Chip
                        key={type}
                        selected={activeType === type}
                        count={typeCounts[type]}
                        icon={typeIcons[type]}
                        onClick={() => setTypeFilter(activeType === type ? 'all' : type)}
                      >
                        {t(`coursePage.typePlural.${type}`)}
                      </Chip>
                    ))}
                  </div>

                  {availableCategories.length > 0 && (
                    <div
                      role="group"
                      aria-label={t('coursePage.categoryFiltersLabel')}
                      className="flex flex-wrap gap-2"
                    >
                      {availableCategories.map((category) => {
                        const countInCategory = allResources.filter(
                          (r) =>
                            r.category === category &&
                            (activeType === 'all' || r.type === activeType),
                        ).length;
                        const isSelected = activeCategory === category;

                        return (
                          <Chip
                            key={category}
                            selected={isSelected}
                            count={countInCategory}
                            onClick={() => setCategoryFilter(isSelected ? 'all' : category)}
                          >
                            {t(`coursePage.categoryPlural.${category}`)}
                          </Chip>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Grouped Resource Sections */}
                {groupedResources.length === 0 ? (
                  <EmptyState
                    icon={<FilterX className="h-5 w-5" />}
                    title={t('coursePage.filteredEmptyTitle')}
                    description={t('coursePage.filteredEmptyDescription')}
                    action={
                      <Button variant="secondary" onClick={clearFilters}>
                        {t('coursePage.clearFilters')}
                      </Button>
                    }
                  />
                ) : (
                  <div className="space-y-8">
                    {groupedResources.map(({ category, items }) => (
                      <section key={category} className="space-y-3">
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg font-semibold text-[#111111] dark:text-[#F7F4F1]">
                            {t(`coursePage.categoryPlural.${category}`)}
                          </h2>
                          <Badge tone="slate">{items.length}</Badge>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          {items.map((resource) => (
                            <ResourceCard
                              key={resource.id}
                              resource={resource}
                              showCourse={false}
                              onOpen={handleOpenResource}
                            />
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <ResourceViewerModal resource={openedResource} onClose={handleCloseModal} />
    </Layout>
  );
}

export default function CoursePage() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) {
    return <NotFoundPage />;
  }

  return <CourseContent slug={slug} />;
}
