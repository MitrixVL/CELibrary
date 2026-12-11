import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router';
import { Monitor, Moon, Sun, X } from 'lucide-react';
import { STAGES } from '../../config';
import { t } from '../../i18n';
import { useTheme, type ThemeMode } from '../../styles/theme';
import { Chip, SearchInput } from '../ui';
import { LanguageChips } from './LanguageSwitch';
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
      'flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-medium transition-colors',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA]',
      active
        ? 'bg-[#111111] text-white dark:bg-[#F5EFEA] dark:text-[#111111]'
        : 'text-[#111111] hover:bg-white dark:text-[#D6CFC8] dark:hover:bg-[#262320]',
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
        className="fixed inset-0 bg-[#111111]/45 backdrop-blur-[2px]"
      />

      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('nav.mobileMenuLabel')}
        tabIndex={-1}
        className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-e border-[#EAE2DC] bg-[#F5EFEA] text-[#111111] dark:border-[#2E2A27] dark:bg-[#1E1C1A] dark:text-[#F7F4F1] focus:outline-none"
      >
        <div className="flex h-16 items-center justify-between border-b border-[#EAE2DC] px-4 dark:border-[#2E2A27]">
          <Logo onClick={onClose} />
          <button
            type="button"
            onClick={onClose}
            aria-label={t('nav.closeMenu')}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#111111] shadow-[0_2px_8px_rgba(17,17,17,0.05)] hover:bg-[#ECE3DB] dark:bg-[#262320] dark:text-[#F7F4F1] dark:hover:bg-[#322E2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-4 py-4">
          <form onSubmit={handleSearchSubmit} role="search">
            <SearchInput
              value={query}
              onValueChange={setQuery}
              className="bg-white dark:bg-[#141312]"
            />
          </form>

          <nav aria-label={t('nav.primaryLabel')} className="space-y-1">
            <Link to="/" onClick={onClose} className={navLinkClass(pathname === '/')}>
              {t('nav.home')}
            </Link>

            <div className="pt-3 pb-1">
              <p className="px-4 text-xs font-semibold uppercase tracking-wider text-[#6C6560] dark:text-[#A8A099]">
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

            <div className="my-2 border-t border-[#EAE2DC] dark:border-[#2E2A27]" />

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

        <div className="border-t border-[#EAE2DC] p-4 dark:border-[#2E2A27]">
          <LanguageChips />
        </div>

        <div className="space-y-2.5 border-t border-[#EAE2DC] p-4 dark:border-[#2E2A27]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6C6560] dark:text-[#A8A099]">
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
