// Admin-only pieces that src/components/ui does not have (select, textarea, checkbox, course
// picker), styled exactly like its Input (BIBLE.md section 7). Everything else in the admin area
// uses src/components/ui directly.
import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { SEMESTERS, STAGES } from '../../config';
import type { AdminCourse } from '../../lib/admin';
import { Card } from '../ui';
import { FIELD_CLASSES, INK, MUTED, borderFor, describedBy } from './adminStyles';

export function FieldFrame({
  id,
  label,
  error,
  hint,
  required,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="w-full space-y-1.5">
      <label htmlFor={id} className={`block text-sm font-medium ${INK}`}>
        {label}
        {required && (
          <span className="ms-1 text-rose-600 dark:text-rose-400" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-rose-700 dark:text-rose-400"
        >
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-[#6C6560] dark:text-[#A8A099]">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  hint?: string;
};

export function AdminSelect({ label, error, hint, id, required, children, ...rest }: SelectProps) {
  const generated = useId();
  const selectId = id ?? generated;
  return (
    <FieldFrame id={selectId} label={label} error={error} hint={hint} required={required}>
      <select
        id={selectId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(selectId, error, hint)}
        className={`${FIELD_CLASSES} ${borderFor(error)} cursor-pointer`}
        {...rest}
      >
        {children}
      </select>
    </FieldFrame>
  );
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  hint?: string;
};

export function AdminTextarea({ label, error, hint, id, required, ...rest }: TextareaProps) {
  const generated = useId();
  const areaId = id ?? generated;
  return (
    <FieldFrame id={areaId} label={label} error={error} hint={hint} required={required}>
      <textarea
        id={areaId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(areaId, error, hint)}
        className={`${FIELD_CLASSES} ${borderFor(error)} min-h-24`}
        {...rest}
      />
    </FieldFrame>
  );
}

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: string;
  hint?: string;
};

export function AdminCheckbox({ label, hint, id, ...rest }: CheckboxProps) {
  const generated = useId();
  const boxId = id ?? generated;
  return (
    <div className="flex min-h-11 items-start gap-3">
      <input
        id={boxId}
        type="checkbox"
        aria-describedby={hint ? `${boxId}-hint` : undefined}
        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-[#111111] dark:accent-[#F5EFEA]"
        {...rest}
      />
      <div>
        <label htmlFor={boxId} className={`cursor-pointer text-sm font-medium ${INK}`}>
          {label}
        </label>
        {hint && (
          <p id={`${boxId}-hint`} className={`text-xs ${MUTED}`}>
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

/** <option>s for every course, grouped by stage and semester (unpublished ones marked). */
export function CourseOptions({ courses }: { courses: AdminCourse[] }) {
  return (
    <>
      {STAGES.flatMap((stage) =>
        SEMESTERS.map((semester) => {
          const group = courses.filter((c) => c.stage === stage.value && c.semester === semester);
          if (!group.length) return null;
          return (
            <optgroup
              key={`${stage.value}-${semester}`}
              label={`${stage.name} · Semester ${semester}`}
            >
              {group.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                  {c.isPublished ? '' : ' (unpublished)'}
                </option>
              ))}
            </optgroup>
          );
        }),
      )}
    </>
  );
}

/** A small centred card for the login page and sign-in messages. */
export function AdminMessage({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card padding="lg" className="w-full max-w-sm space-y-4 text-center">
        {children}
      </Card>
    </main>
  );
}

/** Page title with optional actions on the right. */
export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className={`text-xl font-semibold ${INK}`}>{title}</h1>
        {description && <p className={`mt-1 text-sm ${MUTED}`}>{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
