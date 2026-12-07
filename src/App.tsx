// Shared file: every route of the site (BIBLE.md section 6). Agree with your partner before editing.
// Public pages belong to Dev 1; everything under /admin is routed inside src/pages/admin (Dev 2).
import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import HomePage from './pages/HomePage';
import StagePage from './pages/StagePage';
import CoursePage from './pages/CoursePage';
import GeneralPage from './pages/GeneralPage';
import SearchPage from './pages/SearchPage';
import SuggestPage from './pages/SuggestPage';
import AboutPage from './pages/AboutPage';
import StyleguidePage from './pages/StyleguidePage';
import NotFoundPage from './pages/NotFoundPage';

// Loaded only when someone opens /admin, so students never download the admin code.
const AdminRoutes = lazy(() => import('./pages/admin'));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/stage/:n" element={<StagePage />} />
        <Route path="/course/:slug" element={<CoursePage />} />
        <Route path="/general" element={<GeneralPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/suggest" element={<SuggestPage />} />
        <Route path="/about" element={<AboutPage />} />
        {import.meta.env.DEV && <Route path="/styleguide" element={<StyleguidePage />} />}
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={null}>
              <AdminRoutes />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
