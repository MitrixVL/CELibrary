import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ChevronDown, Menu, Moon, Search, Sun } from 'lucide-react';
import { STAGES } from '../../config';
import { t } from '../../i18n';
import { useTheme } from '../../styles/theme';
import { HeaderSearch } from './HeaderSearch';
import { LanguageButton } from './LanguageSwitch';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';

export function Header() {
  const { pathname } = useLocation();
  const { resolvedTheme, toggleTheme } = useTheme();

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

  const navLinkClass = (active: boolean) =>
    [
      'inline-flex min-h-11 items-center gap-1 rounded-full px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
      'dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312]',
      active
        ? 'bg-[#111111] text-white dark:bg-[#F5EFEA] dark:text-[#111111]'
        : 'text-[#57514C] hover:bg-[#F5EFEA] hover:text-[#111111] dark:text-[#B5AEA8] dark:hover:bg-[#262320] dark:hover:text-[#F7F4F1]',
    ].join(' ');

  const isStageActive = pathname.startsWith('/stage/');

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#EFE8E2] bg-white/95 backdrop-blur-xs dark:border-[#2A2623] dark:bg-[#141312]/95">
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
                    className="absolute start-0 top-full mt-2 w-48 rounded-[22px] border border-[#EAE2DC] bg-white p-1.5 shadow-[0_18px_40px_rgba(17,17,17,0.1)] dark:border-[#332F2C] dark:bg-[#1E1C1A]"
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
                            'flex min-h-11 items-center rounded-2xl px-3.5 py-2 text-sm font-medium transition-colors',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA]',
                            active
                              ? 'bg-[#111111] text-white dark:bg-[#F5EFEA] dark:text-[#111111]'
                              : 'text-[#57514C] hover:bg-[#F5EFEA] hover:text-[#111111] dark:text-[#D6CFC8] dark:hover:bg-[#262320] dark:hover:text-[#F7F4F1]',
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
            <HeaderSearch />

            {/* 768 to 1023 px: no room for the search box next to the nav, so an icon opens Search. */}
            <Link
              to="/search"
              aria-label={t('search.label')}
              className="hidden h-11 w-11 items-center justify-center rounded-full bg-[#F5EFEA] text-[#111111] transition-colors hover:bg-[#ECE3DB] md:flex lg:hidden dark:bg-[#262320] dark:text-[#F7F4F1] dark:hover:bg-[#322E2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312]"
            >
              <Search className="h-4.5 w-4.5" aria-hidden="true" />
            </Link>

            <LanguageButton />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                resolvedTheme === 'dark' ? t('theme.switchToLight') : t('theme.switchToDark')
              }
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5EFEA] text-[#111111] transition-colors hover:bg-[#ECE3DB] dark:bg-[#262320] dark:text-[#F7F4F1] dark:hover:bg-[#322E2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312] cursor-pointer"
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
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5EFEA] text-[#111111] transition-colors hover:bg-[#ECE3DB] md:hidden dark:bg-[#262320] dark:text-[#F7F4F1] dark:hover:bg-[#322E2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312] cursor-pointer"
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
