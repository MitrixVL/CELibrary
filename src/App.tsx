// Every route of the site (BIBLE.md section 6). Everything under /admin is routed inside
// src/pages/admin. LocaleRoot applies the visitor's language (the admin stays English).
import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { LocaleRoot } from './i18n/LocaleRoot';
import HomePage from './pages/HomePage';

// The home page is in the main bundle; the other pages load on demand, so a phone downloads
// less before the first page shows. They are fetched in the background once the page is idle,
// so moving between pages stays instant.
const loadStage = () => import('./pages/StagePage');
const loadCourse = () => import('./pages/CoursePage');
const loadGeneral = () => import('./pages/GeneralPage');
const loadSearch = () => import('./pages/SearchPage');
const loadSuggest = () => import('./pages/SuggestPage');
const loadAbout = () => import('./pages/AboutPage');
const loadNotFound = () => import('./pages/NotFoundPage');

const StagePage = lazy(loadStage);
const CoursePage = lazy(loadCourse);
const GeneralPage = lazy(loadGeneral);
const SearchPage = lazy(loadSearch);
const SuggestPage = lazy(loadSuggest);
const AboutPage = lazy(loadAbout);
const NotFoundPage = lazy(loadNotFound);
const StyleguidePage = lazy(() => import('./pages/StyleguidePage'));

// Loaded only when someone opens /admin, so students never download the admin code.
const AdminRoutes = lazy(() => import('./pages/admin'));

function usePrefetchPages() {
  useEffect(() => {
    const prefetch = () => {
      for (const load of [
        loadStage,
        loadCourse,
        loadSearch,
        loadGeneral,
        loadSuggest,
        loadAbout,
        loadNotFound,
      ]) {
        void load().catch(() => {
          // offline or a new deploy: the page loads normally when it is opened
        });
      }
    };
    // Safari has no requestIdleCallback; a short timer does the same job there.
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(prefetch, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = globalThis.setTimeout(prefetch, 2000);
    return () => globalThis.clearTimeout(id);
  }, []);
}

export default function App() {
  usePrefetchPages();
  return (
    <BrowserRouter>
      <LocaleRoot>
        {/* A blank page-height block while a page's code arrives (usually instant). */}
        <Suspense fallback={<div className="min-h-screen" />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/stage/:n" element={<StagePage />} />
            <Route path="/course/:slug" element={<CoursePage />} />
            <Route path="/general" element={<GeneralPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/suggest" element={<SuggestPage />} />
            <Route path="/about" element={<AboutPage />} />
            {import.meta.env.DEV && <Route path="/styleguide" element={<StyleguidePage />} />}
            <Route path="/admin/*" element={<AdminRoutes />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </LocaleRoot>
    </BrowserRouter>
  );
}
