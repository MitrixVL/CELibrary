import { Link } from 'react-router';
import { FileText, Link2, PlayCircle, User } from 'lucide-react';
import { COURSE_COLORS, type CourseColor } from '../../config';
import { t } from '../../i18n';
import type { Course } from '../../types';
import { Badge, Card } from '../ui';
import { HighlightText } from '../search';

export interface CourseCardProps {
  course: Course;
  highlightQuery?: string;
  className?: string;
}

function resolveCourseColor(color: string): CourseColor {
  return (COURSE_COLORS as readonly string[]).includes(color) ? (color as CourseColor) : 'blue';
}

export function CourseCard({ course, highlightQuery, className = '' }: CourseCardProps) {
  const accentColor = resolveCourseColor(course.color);

  return (
    <Link
      to={`/course/${course.slug}`}
      className="group block h-full rounded-xl text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950"
    >
      <Card
        interactive
        accent={accentColor}
        className={`flex h-full flex-col justify-between gap-4 ${className}`.trim()}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="neutral">{t(`semesters.${course.semester}`)}</Badge>
            {course.code && (
              <Badge tone={accentColor} className="font-mono">
                <HighlightText text={course.code} query={highlightQuery} />
              </Badge>
            )}
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400">
              <HighlightText text={course.title} query={highlightQuery} />
            </h3>

            {course.instructor && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  <HighlightText text={course.instructor} query={highlightQuery} />
                </span>
              </p>
            )}

            {course.description && (
              <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                <HighlightText text={course.description} query={highlightQuery} />
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs font-medium tabular-nums text-slate-600 dark:border-slate-800/80 dark:text-slate-400">
          <span
            className="inline-flex items-center gap-1.5"
            aria-label={t('course.videosCount', { count: course.counts.video })}
          >
            <PlayCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" aria-hidden="true" />
            <span>{course.counts.video}</span>
            <span>{t('types.video')}</span>
          </span>

          <span
            className="inline-flex items-center gap-1.5"
            aria-label={t('course.pdfsCount', { count: course.counts.pdf })}
          >
            <FileText
              className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            <span>{course.counts.pdf}</span>
            <span>{t('types.pdf')}</span>
          </span>

          <span
            className="inline-flex items-center gap-1.5"
            aria-label={t('course.linksCount', { count: course.counts.link })}
          >
            <Link2
              className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>{course.counts.link}</span>
            <span>{t('types.link')}</span>
          </span>
        </div>
      </Card>
    </Link>
  );
}
