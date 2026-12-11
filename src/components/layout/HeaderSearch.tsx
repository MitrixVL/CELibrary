import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ArrowRight, BookOpen } from 'lucide-react';
import { t } from '../../i18n';
import { search as searchApi } from '../../lib/api';
import type { Course, Resource } from '../../types';
import { fireTrackOpen, getResourceHref, getResourcePath } from '../resource';
import { HighlightText } from '../search';
import { Badge, SearchInput, Spinner, TypeBadge } from '../ui';

type QuickMatch =
  | { kind: 'course'; id: string; course: Course }
  | { kind: 'resource'; id: string; resource: Resource };

function buildTopMatches(courses: Course[], resources: Resource[], max = 5): QuickMatch[] {
  const topCourses = courses.slice(0, 2);
  const topResources = resources.slice(0, max - topCourses.length);
  const usedIds = new Set(topCourses.map((c) => c.id));
  const extraCourses =
    topCourses.length + topResources.length < max
      ? courses
          .filter((c) => !usedIds.has(c.id))
          .slice(0, max - topCourses.length - topResources.length)
      : [];

  return [
    ...topCourses.map((course) => ({ kind: 'course' as const, id: `c-${course.id}`, course })),
    ...extraCourses.map((course) => ({ kind: 'course' as const, id: `c-${course.id}`, course })),
    ...topResources.map((resource) => ({
      kind: 'resource' as const,
      id: `r-${resource.id}`,
      resource,
    })),
  ];
}

export function HeaderSearch() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const listboxId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const urlQuery = pathname === '/search' ? (new URLSearchParams(search).get('q') ?? '') : '';
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [query, setQuery] = useState(urlQuery);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<QuickMatch[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setQuery(urlQuery);
    setDropdownOpen(false);
    setActiveIndex(-1);
  }

  // Global "/" shortcut to focus the desktop search input
  useEffect(() => {
    const handleGlobalKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      const input = inputRef.current;
      if (input && input.offsetParent !== null) {
        event.preventDefault();
        input.focus();
        input.select();
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Close on outside click
  useEffect(() => {
    if (!dropdownOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  // Debounced 250ms live search
  useEffect(() => {
    const trimmed = query.trim();
    if (!dropdownOpen || trimmed.length < 2) return;

    let active = true;
    const timer = window.setTimeout(() => {
      searchApi(trimmed, { limit: 5 })
        .then((res) => {
          if (!active) return;
          setMatches(buildTopMatches(res.courses, res.resources, 5));
          setLoading(false);
        })
        .catch(() => {
          if (!active) return;
          setMatches([]);
          setLoading(false);
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [dropdownOpen, query]);

  const trimmed = query.trim();
  const showPanel = dropdownOpen && trimmed.length >= 2;
  const totalOptions = matches.length + 1; // matches + "See all results"

  const goToAllResults = () => {
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
    setDropdownOpen(false);
    setActiveIndex(-1);
  };

  const activateMatch = (item: QuickMatch) => {
    setDropdownOpen(false);
    setActiveIndex(-1);

    if (item.kind === 'course') {
      navigate(`/course/${item.course.slug}`);
      return;
    }

    const href = getResourceHref(item.resource);
    if (item.resource.type === 'link' && href) {
      fireTrackOpen(item.resource.id);
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }

    navigate(getResourcePath(item.resource));
  };

  const handleValueChange = (nextValue: string) => {
    setQuery(nextValue);
    setActiveIndex(-1);
    if (nextValue.trim().length >= 2) {
      setDropdownOpen(true);
      setLoading(true);
    } else {
      setDropdownOpen(false);
      setLoading(false);
      setMatches([]);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (showPanel && activeIndex >= 0 && activeIndex < matches.length) {
      activateMatch(matches[activeIndex]);
      return;
    }
    goToAllResults();
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      if (dropdownOpen) {
        e.preventDefault();
        setDropdownOpen(false);
        setActiveIndex(-1);
      }
      return;
    }

    if (!showPanel) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % totalOptions);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? totalOptions - 1 : prev - 1));
    }
  };

  const activeDescendantId =
    showPanel && activeIndex >= 0
      ? activeIndex < matches.length
        ? `${listboxId}-opt-${activeIndex}`
        : `${listboxId}-see-all`
      : undefined;

  return (
    <div ref={wrapperRef} className="relative hidden md:block md:w-56 lg:w-72">
      <form onSubmit={handleSubmit} role="search">
        <SearchInput
          inputRef={inputRef}
          value={query}
          onValueChange={handleValueChange}
          onFocus={() => {
            if (trimmed.length >= 2) {
              setDropdownOpen(true);
              if (matches.length === 0) setLoading(true);
            }
          }}
          onClear={() => {
            setDropdownOpen(false);
            setMatches([]);
            setActiveIndex(-1);
          }}
          onKeyDown={handleInputKeyDown}
          shortcutHint="/"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listboxId}
          aria-activedescendant={activeDescendantId}
          aria-autocomplete="list"
          title={t('searchDropdown.shortcutHint')}
        />
      </form>

      {showPanel && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={t('searchDropdown.listboxLabel')}
          className="absolute end-0 top-full z-50 mt-2 w-80 sm:w-96 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md dark:border-slate-800 dark:bg-slate-900"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-slate-600 dark:text-slate-400">
              <Spinner size="sm" />
              <span>{t('common.loading')}</span>
            </div>
          ) : matches.length === 0 ? (
            <div className="px-4 py-4 text-sm text-slate-600 dark:text-slate-400">
              {t('searchDropdown.noMatches')}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {matches.map((item, idx) => {
                const isSelected = idx === activeIndex;
                const optionClass = [
                  'flex w-full items-start justify-between gap-3 px-3.5 py-2.5 text-start transition-colors cursor-pointer',
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-950/60'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/70',
                ].join(' ');

                if (item.kind === 'course') {
                  return (
                    <li
                      key={item.id}
                      id={`${listboxId}-opt-${idx}`}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <Link
                        to={`/course/${item.course.slug}`}
                        onClick={() => {
                          setDropdownOpen(false);
                          setActiveIndex(-1);
                        }}
                        className={optionClass}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <BookOpen
                              className="h-3.5 w-3.5 shrink-0 text-blue-700 dark:text-blue-400"
                              aria-hidden="true"
                            />
                            <span className="text-xs font-medium text-blue-700 dark:text-blue-400">
                              {t('searchDropdown.courseLabel')}
                            </span>
                            {item.course.code && (
                              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                                {item.course.code}
                              </span>
                            )}
                          </div>
                          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                            <HighlightText text={item.course.title} query={trimmed} />
                          </p>
                        </div>
                        <Badge tone="neutral" className="shrink-0">
                          {t(`stages.${item.course.stage}`)}
                        </Badge>
                      </Link>
                    </li>
                  );
                }

                const href = getResourceHref(item.resource);
                const isExternalLink = item.resource.type === 'link' && Boolean(href);
                const inner = (
                  <>
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        <HighlightText text={item.resource.title} query={trimmed} />
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {item.resource.courseTitle ?? t('resource.generalLibrary')}
                      </p>
                    </div>
                    <TypeBadge type={item.resource.type} className="shrink-0" />
                  </>
                );

                return (
                  <li
                    key={item.id}
                    id={`${listboxId}-opt-${idx}`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    {isExternalLink ? (
                      <a
                        href={href!}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          fireTrackOpen(item.resource.id);
                          setDropdownOpen(false);
                          setActiveIndex(-1);
                        }}
                        className={optionClass}
                      >
                        {inner}
                      </a>
                    ) : (
                      <Link
                        to={getResourcePath(item.resource)}
                        onClick={() => {
                          setDropdownOpen(false);
                          setActiveIndex(-1);
                        }}
                        className={optionClass}
                      >
                        {inner}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <div
            id={`${listboxId}-see-all`}
            role="option"
            aria-selected={activeIndex === matches.length}
            className="border-t border-slate-200 dark:border-slate-800"
          >
            <button
              type="button"
              onClick={goToAllResults}
              className={[
                'flex min-h-11 w-full items-center justify-between gap-2 px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer',
                activeIndex === matches.length
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400'
                  : 'text-blue-700 hover:bg-slate-50 dark:text-blue-400 dark:hover:bg-slate-800/70',
              ].join(' ')}
            >
              <span className="truncate">{t('searchDropdown.seeAll', { query: trimmed })}</span>
              <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
