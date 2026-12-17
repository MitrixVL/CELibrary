import { Link } from 'react-router';
import { FileText, Link2, PlayCircle, User } from 'lucide-react';
import { COURSE_COLORS, type CourseColor } from '../../config';
import { t } from '../../i18n';
import type { Course } from '../../types';
import { Badge, Card } from '../ui';
import { HighlightText } from '../search';
import { GradeSplit } from './GradeSplit';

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
      className="group block h-full rounded-[24px] text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312]"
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
              <Badge tone="neutral" className="font-mono">
                <HighlightText text={course.code} query={highlightQuery} />
              </Badge>
            )}
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base font-semibold leading-snug text-[#111111] transition-opacity group-hover:opacity-80 dark:text-[#F7F4F1]">
              <HighlightText text={course.title} query={highlightQuery} />
            </h3>

            {course.instructor && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#1D1B1A]/80 dark:text-[#D6CFC8]">
                <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  <HighlightText text={course.instructor} query={highlightQuery} />
                </span>
              </p>
            )}

            <GradeSplit prefinalWeight={course.prefinalWeight} size="sm" />

            {course.description && (
              <p dir="auto" className="line-clamp-2 text-sm text-[#1D1B1A]/75 dark:text-[#C4BCB5]">
                <HighlightText text={course.description} query={highlightQuery} />
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-black/10 pt-3 text-xs font-semibold tabular-nums text-[#111111]/85 dark:border-white/10 dark:text-[#E5DFD9]">
          <span
            className="inline-flex items-center gap-1.5"
            aria-label={t('course.videosCount', { count: course.counts.video })}
          >
            <PlayCircle
              className="h-3.5 w-3.5 text-[#9F2D40] dark:text-[#FDA4AF]"
              aria-hidden="true"
            />
            <span>{course.counts.video}</span>
            <span>{t('types.video')}</span>
          </span>

          <span
            className="inline-flex items-center gap-1.5"
            aria-label={t('course.pdfsCount', { count: course.counts.pdf })}
          >
            <FileText
              className="h-3.5 w-3.5 text-[#8F5512] dark:text-[#FCD34D]"
              aria-hidden="true"
            />
            <span>{course.counts.pdf}</span>
            <span>{t('types.pdf')}</span>
          </span>

          <span
            className="inline-flex items-center gap-1.5"
            aria-label={t('course.linksCount', { count: course.counts.link })}
          >
            <Link2 className="h-3.5 w-3.5 text-[#145B43] dark:text-[#6EE7B7]" aria-hidden="true" />
            <span>{course.counts.link}</span>
            <span>{t('types.link')}</span>
          </span>
        </div>
      </Card>
    </Link>
  );
}
