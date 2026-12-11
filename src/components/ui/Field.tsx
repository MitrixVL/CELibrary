// Select and Textarea with the same label, hint, error and look as Input.
import {
  useId,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';

const CONTROL_CLASSES = [
  'w-full min-h-11 rounded-2xl border bg-[#F5EFEA] px-4 py-2 text-sm text-[#111111]',
  'placeholder:text-[#847C76] transition-colors',
  'dark:bg-[#262320] dark:text-[#F7F4F1] dark:placeholder:text-[#8E867F]',
  'focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
  'dark:focus-visible:bg-[#1E1C1A] dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312]',
  'disabled:cursor-not-allowed disabled:opacity-60',
].join(' ');

const borderClasses = (error?: string) =>
  error
    ? 'border-rose-600 dark:border-rose-400'
    : 'border-transparent hover:border-[#DED3CA] dark:hover:border-[#3D3733]';

interface FrameProps {
  id: string;
  label?: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  /** Shown at the end of the label row, e.g. a character count. */
  aside?: ReactNode;
  children: ReactNode;
}

function Frame({ id, label, hint, error, required, aside, children }: FrameProps) {
  return (
    <div className="w-full space-y-1.5">
      {(label || aside) && (
        <div className="flex items-baseline justify-between gap-3">
          {label && (
            <label
              htmlFor={id}
              className="block text-sm font-medium text-[#111111] dark:text-[#F7F4F1]"
            >
              {label}
              {required && (
                <span className="ms-1 text-rose-600 dark:text-rose-400" aria-hidden="true">
                  *
                </span>
              )}
            </label>
          )}
          {aside}
        </div>
      )}
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-rose-700 dark:text-rose-400"
        >
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${id}-hint`} className="text-xs text-[#6C6560] dark:text-[#A8A099]">
          {hint}
        </p>
      )}
    </div>
  );
}

const describedBy = (id: string, error?: string, hint?: ReactNode) =>
  [error ? `${id}-error` : null, !error && hint ? `${id}-hint` : null].filter(Boolean).join(' ') ||
  undefined;

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: ReactNode;
  error?: string;
}

export function Select({
  label,
  hint,
  error,
  id,
  required,
  className = '',
  children,
  ...rest
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  return (
    <Frame id={selectId} label={label} hint={hint} error={error} required={required}>
      <select
        id={selectId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(selectId, error, hint)}
        className={`${CONTROL_CLASSES} ${borderClasses(error)} cursor-pointer ${className}`}
        {...rest}
      >
        {children}
      </select>
    </Frame>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: ReactNode;
  error?: string;
  aside?: ReactNode;
}

export function Textarea({
  label,
  hint,
  error,
  aside,
  id,
  required,
  className = '',
  ...rest
}: TextareaProps) {
  const generatedId = useId();
  const areaId = id ?? generatedId;
  return (
    <Frame id={areaId} label={label} hint={hint} error={error} required={required} aside={aside}>
      <textarea
        id={areaId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(areaId, error, hint)}
        className={`${CONTROL_CLASSES} ${borderClasses(error)} min-h-28 ${className}`}
        {...rest}
      />
    </Frame>
  );
}
