import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ChevronDown, Menu, Moon, Sun } from 'lucide-react';
import { STAGES } from '../../config';
import { t } from '../../i18n';
import { useTheme } from '../../styles/theme';
import { SearchInput } from '../ui';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';

export function Header() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme, toggleTheme } = useTheme();

  const urlQuery = pathname === '/search' ? (new URLSearchParams(search).get('q') ?? '') : '';
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [query, setQuery] = useState(urlQuery);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setQuery(urlQuery);
  }

  const [stagesOpen, setStagesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const stagesWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!stagesOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (stagesWrapperRef.current && !stagesWrapperRef.current.contains(event.target as Node)) {
        setStagesOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setStagesOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [stagesOpen]);

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  const navLinkClass = (active: boolean) =>
    [
      'inline-flex min-h-11 items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
      'dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950',
      active
        ? 'text-blue-700 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/60'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100',
    ].join(' ');

  const isStageActive = pathname.startsWith('/stage/');

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-4 lg:gap-6">
            <Logo onClick={() => setStagesOpen(false)} />

            <nav aria-label={t('nav.primaryLabel')} className="hidden md:flex items-center gap-1">
              <div ref={stagesWrapperRef} className="relative">
                <button
                  type="button"
                  aria-expanded={stagesOpen}
                  aria-haspopup="menu"
                  onClick={() => setStagesOpen((prev) => !prev)}
                  className={`${navLinkClass(isStageActive)} cursor-pointer`}
                >
                  <span>{t('nav.stages')}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${stagesOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {stagesOpen && (
                  <div
                    role="menu"
                    aria-label={t('nav.stagesMenuLabel')}
                    className="absolute start-0 top-full mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-md dark:border-slate-800 dark:bg-slate-900"
                  >
                    {STAGES.map((stage) => {
                      const target = `/stage/${stage.value}`;
                      const active = pathname === target;
                      return (
                        <Link
                          key={stage.value}
                          role="menuitem"
                          to={target}
                          onClick={() => setStagesOpen(false)}
                          className={[
                            'flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400',
                            active
                              ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400'
                              : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100',
                          ].join(' ')}
                        >
                          {t(`stages.${stage.value}`)}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <Link
                to="/general"
                onClick={() => setStagesOpen(false)}
                className={navLinkClass(pathname === '/general')}
              >
                {t('nav.general')}
              </Link>
              <Link
                to="/suggest"
                onClick={() => setStagesOpen(false)}
                className={navLinkClass(pathname === '/suggest')}
              >
                {t('nav.suggest')}
              </Link>
              <Link
                to="/about"
                onClick={() => setStagesOpen(false)}
                className={navLinkClass(pathname === '/about')}
              >
                {t('nav.about')}
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="hidden md:block md:w-52 lg:w-64"
            >
              <SearchInput value={query} onValueChange={setQuery} />
            </form>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                resolvedTheme === 'dark' ? t('theme.switchToLight') : t('theme.switchToDark')
              }
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950 cursor-pointer"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Moon className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t('nav.openMenu')}
              aria-expanded={mobileOpen}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 md:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950 cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
