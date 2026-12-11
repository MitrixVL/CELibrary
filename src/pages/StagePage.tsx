import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { AlertCircle, BookOpen, ChevronRight, Plus } from 'lucide-react';
import { SEMESTERS, STAGES } from '../config';
import { t } from '../i18n';
import { ApiError, getCourses } from '../lib/api';
import type { Course, Stage } from '../types';
import { CourseCard, CourseCardSkeleton } from '../components/course';
import { Layout } from '../components/layout';
import { Button, Card, EmptyState, Tabs } from '../components/ui';
import NotFoundPage from './NotFoundPage';

interface AsyncCoursesState {
  data: Course[] | null;
  loading: boolean;
  error: string | null;
}

function formatError(err: unknown): string {
  if (err instanceof ApiError) return t(err.key);
  return t('errors.generic');
}

function StageContent({ stage }: { stage: Stage }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [attempt, setAttempt] = useState(0);
  const [loadedStage, setLoadedStage] = useState<Stage>(stage);
  const [coursesState, setCoursesState] = useState<AsyncCoursesState>({
    data: null,
    loading: true,
    error: null,
  });

  if (loadedStage !== stage) {
    setLoadedStage(stage);
    setCoursesState({ data: null, loading: true, error: null });
  }

  useEffect(() => {
    let active = true;
    getCourses(stage)
      .then((courses) => {
        if (active) setCoursesState({ data: courses, loading: false, error: null });
      })
      .catch((err) => {
        if (active) setCoursesState({ data: null, loading: false, error: formatError(err) });
      });
    return () => {
      active = false;
    };
  }, [stage, attempt]);

  const rawSemester = searchParams.get('semester');
  const activeTab = SEMESTERS.some((s) => String(s) === rawSemester) ? rawSemester! : 'all';

  const handleTabChange = (nextTab: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextTab === 'all') {
      nextParams.delete('semester');
    } else {
      nextParams.set('semester', nextTab);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const retry = () => {
    setCoursesState((prev) => ({ ...prev, loading: true, error: null }));
    setAttempt((n) => n + 1);
  };

  const allCourses = coursesState.data ?? [];
  const filteredCourses =
    activeTab === 'all'
      ? allCourses
      : allCourses.filter((course) => String(course.semester) === activeTab);

  const tabItems = [
    {
      id: 'all',
      label: t('stage.tabAll'),
      count: coursesState.loading || coursesState.error ? undefined : allCourses.length,
    },
    ...SEMESTERS.map((semester) => ({
      id: String(semester),
      label: t(`semesters.${semester}`),
      count:
        coursesState.loading || coursesState.error
          ? undefined
          : allCourses.filter((c) => c.semester === semester).length,
    })),
  ];

  const stageLabel = t(`stages.${stage}`);

  return (
    <Layout title={stageLabel}>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:py-10">
        {/* Breadcrumb */}
        <nav
          aria-label={t('stage.breadcrumbLabel')}
          className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400"
        >
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded px-1 font-medium transition-colors hover:text-blue-700 dark:hover:text-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400"
          >
            {t('nav.home')}
          </Link>
          <ChevronRight className="h-4 w-4 text-slate-400 rtl:rotate-180" aria-hidden="true" />
          <span aria-current="page" className="font-medium text-slate-900 dark:text-slate-100">
            {stageLabel}
          </span>
        </nav>

        {/* Title */}
        <header className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            {stageLabel}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t('stage.subtitle', { stage: stageLabel })}
          </p>
        </header>

        {/* Semester Tabs */}
        <Tabs
          items={tabItems}
          value={activeTab}
          onChange={handleTabChange}
          ariaLabel={t('stage.tabsAriaLabel')}
        />

        {/* Courses Content */}
        {coursesState.loading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <CourseCardSkeleton key={idx} />
            ))}
          </div>
        )}

        {!coursesState.loading && coursesState.error && (
          <Card className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400"
                aria-hidden="true"
              />
              <p className="text-sm text-slate-700 dark:text-slate-300">{coursesState.error}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={retry}>
              {t('common.retry')}
            </Button>
          </Card>
        )}

        {!coursesState.loading && !coursesState.error && filteredCourses.length === 0 && (
          <EmptyState
            icon={<BookOpen className="h-5 w-5" />}
            title={t('stage.emptyTitle')}
            description={t('stage.emptyDescription')}
            action={
              <Button
                variant="primary"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => navigate('/suggest')}
              >
                {t('stage.emptySuggestCta')}
              </Button>
            }
          />
        )}

        {!coursesState.loading && !coursesState.error && filteredCourses.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default function StagePage() {
  const { n } = useParams<{ n: string }>();
  const validStage = STAGES.find((s) => String(s.value) === n)?.value;

  if (!validStage) {
    return <NotFoundPage />;
  }

  return <StageContent stage={validStage} />;
}
