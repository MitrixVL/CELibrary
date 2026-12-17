import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { AlertCircle, FileText, Link2, PlayCircle, User } from 'lucide-react';
import { COURSE_COLORS, type CourseColor } from '../config';
import { t } from '../i18n';
import { ApiError, getCourse, getResources } from '../lib/api';
import type { Course, Resource } from '../types';
import { Breadcrumb, Layout } from '../components/layout';
import { ResourceBrowser, ResourceCardSkeleton } from '../components/resource';
import { Badge, Button, Card, Skeleton } from '../components/ui';
import { GradeSplit } from '../components/course';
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
  const [courseAttempt, setCourseAttempt] = useState(0);
  const [resourcesAttempt, setResourcesAttempt] = useState(0);
  const [loadedSlug, setLoadedSlug] = useState(slug);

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

  // Loaded by slug at the same time as the course, not after it: one round trip less on phones.
  useEffect(() => {
    let active = true;
    getResources({ courseSlug: slug })
      .then((resources) => {
        if (active) setResourcesState({ data: resources, loading: false, error: null });
      })
      .catch((err) => {
        if (active) setResourcesState({ data: null, loading: false, error: formatError(err) });
      });
    return () => {
      active = false;
    };
  }, [slug, resourcesAttempt]);

  const course = courseState.data;
  const allResources = resourcesState.data ?? [];

  if (courseState.notFound) {
    return <NotFoundPage />;
  }

  const retryCourse = () => {
    setCourseState({ data: null, loading: true, notFound: false, error: null });
    setCourseAttempt((n) => n + 1);
  };

  const retryResources = () => {
    setResourcesState({ data: null, loading: true, error: null });
    setResourcesAttempt((n) => n + 1);
  };

  return (
    <Layout title={course?.title} description={course?.description ?? undefined}>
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
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
            <Breadcrumb
              items={[
                { label: t('nav.home'), to: '/' },
                { label: t(`stages.${course.stage}`), to: `/stage/${course.stage}` },
                { label: course.title },
              ]}
            />

            {/* Course Header */}
            {(() => {
              const accentColor = resolveCourseColor(course.color);
              return (
                <Card accent={accentColor} padding="lg" className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">{t(`stages.${course.stage}`)}</Badge>
                    <Badge tone="neutral">{t(`semesters.${course.semester}`)}</Badge>
                    {course.code && (
                      <Badge tone="neutral" className="font-mono" dir="ltr">
                        {course.code}
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h1 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl dark:text-[#F7F4F1]">
                      <bdi>{course.title}</bdi>
                    </h1>

                    {course.instructor && (
                      <p className="flex items-center gap-1.5 text-sm font-medium text-[#1D1B1A]/85 dark:text-[#D6CFC8]">
                        <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <bdi>{course.instructor}</bdi>
                      </p>
                    )}

                    <GradeSplit prefinalWeight={course.prefinalWeight} />

                    {course.description && (
                      <p
                        dir="auto"
                        className="max-w-3xl text-sm leading-relaxed text-[#1D1B1A]/80 dark:text-[#C4BCB5]"
                      >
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
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

            {!resourcesState.loading && !resourcesState.error && (
              <ResourceBrowser
                resources={allResources}
                emptyTitle={t('coursePage.emptyTitle')}
                emptyDescription={t('coursePage.emptyDescription')}
                suggestHref={`/suggest?course=${encodeURIComponent(course.slug)}`}
              />
            )}
          </>
        )}
      </div>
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
