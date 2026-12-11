// Admin-only form pieces that Dev 1's src/components/ui does not have (select, textarea,
// checkbox), styled exactly like Dev 1's Input (BIBLE.md section 7). Everything else in the
// admin area uses src/components/ui directly.
import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { Card } from '../ui';

const FIELD_CLASSES = [
  'w-full min-h-11 rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 transition-colors',
  'dark:bg-slate-900 dark:text-slate-100',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
  'dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950',
].join(' ');

const borderFor = (error?: string) =>
  error
    ? 'border-red-600 dark:border-red-400'
    : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700';

function FieldFrame({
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
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="w-full space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-900 dark:text-slate-100">
        {label}
        {required && (
          <span className="ms-1 text-red-600 dark:text-red-400" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-slate-600 dark:text-slate-400">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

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
        className={`${FIELD_CLASSES} ${borderFor(error)} min-h-24 placeholder:text-slate-400 dark:placeholder:text-slate-500`}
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
        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-blue-700 dark:accent-blue-400"
        {...rest}
      />
      <div>
        <label
          htmlFor={boxId}
          className="cursor-pointer text-sm font-medium text-slate-900 dark:text-slate-100"
        >
          {label}
        </label>
        {hint && (
          <p id={`${boxId}-hint`} className="text-xs text-slate-600 dark:text-slate-400">
            {hint}
          </p>
        )}
      </div>
    </div>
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
export function AdminPageHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{title}</h1>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
