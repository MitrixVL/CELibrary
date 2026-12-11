import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router';
import { Monitor, Moon, Sun, X } from 'lucide-react';
import { STAGES } from '../../config';
import { t } from '../../i18n';
import { useTheme, type ThemeMode } from '../../styles/theme';
import { Chip, SearchInput } from '../ui';
import { Logo } from './Logo';

export interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { mode, setMode } = useTheme();
  const [query, setQuery] = useState('');

  const drawerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const drawer = drawerRef.current;
    if (drawer) {
      const focusables = Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      (focusables[0] ?? drawer).focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusables.length === 0) {
          event.preventDefault();
          drawerRef.current.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey) {
          if (
            document.activeElement === first ||
            !drawerRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !drawerRef.current.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
    onClose();
  };

  const navLinkClass = (active: boolean) =>
    [
      'flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400',
      active
        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100',
    ].join(' ');

  const themeOptions: { id: ThemeMode; label: string; icon: ReactNode }[] = [
    { id: 'light', label: t('theme.light'), icon: <Sun className="h-4 w-4" /> },
    { id: 'dark', label: t('theme.dark'), icon: <Moon className="h-4 w-4" /> },
    { id: 'system', label: t('theme.system'), icon: <Monitor className="h-4 w-4" /> },
  ];

  return createPortal(
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
      />

      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('nav.mobileMenuLabel')}
        tabIndex={-1}
        className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-e border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 focus:outline-none"
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
          <Logo onClick={onClose} />
          <button
            type="button"
            onClick={onClose}
            aria-label={t('nav.closeMenu')}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
          <form onSubmit={handleSearchSubmit} role="search">
            <SearchInput value={query} onValueChange={setQuery} />
          </form>

          <nav aria-label={t('nav.primaryLabel')} className="space-y-1">
            <Link to="/" onClick={onClose} className={navLinkClass(pathname === '/')}>
              {t('nav.home')}
            </Link>

            <div className="pt-3 pb-1">
              <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('nav.stages')}
              </p>
            </div>
            {STAGES.map((stage) => {
              const target = `/stage/${stage.value}`;
              return (
                <Link
                  key={stage.value}
                  to={target}
                  onClick={onClose}
                  className={navLinkClass(pathname === target)}
                >
                  {t(`stages.${stage.value}`)}
                </Link>
              );
            })}

            <div className="my-2 border-t border-slate-200 dark:border-slate-800" />

            <Link to="/general" onClick={onClose} className={navLinkClass(pathname === '/general')}>
              {t('nav.general')}
            </Link>
            <Link to="/suggest" onClick={onClose} className={navLinkClass(pathname === '/suggest')}>
              {t('nav.suggest')}
            </Link>
            <Link to="/about" onClick={onClose} className={navLinkClass(pathname === '/about')}>
              {t('nav.about')}
            </Link>
          </nav>
        </div>

        <div className="border-t border-slate-200 p-4 space-y-2.5 dark:border-slate-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t('theme.label')}
          </p>
          <div className="flex flex-wrap gap-2">
            {themeOptions.map((option) => (
              <Chip
                key={option.id}
                selected={mode === option.id}
                icon={option.icon}
                onClick={() => setMode(option.id)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
