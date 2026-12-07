import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { t } from '../../i18n';
import { ToastContext, type ToastItem, type ToastVariant } from './toastContext';

export interface ToastProps {
  message: string;
  variant?: ToastVariant;
  onDismiss?: () => void;
  className?: string;
}

const VARIANT_CLASSES: Record<ToastVariant, { container: string; icon: string }> = {
  info: {
    container:
      'border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100',
    icon: 'text-blue-700 dark:text-blue-400',
  },
  success: {
    container:
      'border-emerald-200 bg-white text-slate-900 dark:border-emerald-900 dark:bg-slate-900 dark:text-slate-100',
    icon: 'text-emerald-600 dark:text-emerald-400',
  },
  error: {
    container:
      'border-red-200 bg-white text-slate-900 dark:border-red-900 dark:bg-slate-900 dark:text-slate-100',
    icon: 'text-red-600 dark:text-red-400',
  },
};

function ToastIcon({ variant, className }: { variant: ToastVariant; className: string }) {
  switch (variant) {
    case 'success':
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case 'error':
      return <AlertCircle className={className} aria-hidden="true" />;
    case 'info':
      return <Info className={className} aria-hidden="true" />;
  }
}

export function Toast({ message, variant = 'info', onDismiss, className = '' }: ToastProps) {
  const styles = VARIANT_CLASSES[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={[
        'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm',
        styles.container,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <ToastIcon variant={variant} className={`h-4 w-4 shrink-0 ${styles.icon}`} />
      <p className="flex-1 text-sm font-medium">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t('toast.dismissLabel')}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'info', durationMs = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);

      if (durationMs > 0) {
        const timer = window.setTimeout(() => {
          dismissToast(id);
        }, durationMs);
        timersRef.current.set(id, timer);
      }
    },
    [dismissToast],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:inset-x-auto sm:end-4 sm:w-96"
      >
        {toasts.map((item) => (
          <div key={item.id} className="pointer-events-auto">
            <Toast
              message={item.message}
              variant={item.variant}
              onDismiss={() => dismissToast(item.id)}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
