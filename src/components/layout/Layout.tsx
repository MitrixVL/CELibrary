import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { t } from '../../i18n';
import { ToastProvider } from '../ui';
import { Footer } from './Footer';
import { Header } from './Header';
import { usePageTitle } from './usePageTitle';

export interface LayoutProps {
  title?: string;
  /** The page's description meta tag; defaults to the home page subtitle. */
  description?: string;
  children: ReactNode;
}

export function Layout({ title, description, children }: LayoutProps) {
  const { pathname } = useLocation();
  usePageTitle(title, description);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col bg-white text-[#111111] dark:bg-[#141312] dark:text-[#F7F4F1]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#111111] focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white focus:outline-none dark:focus:bg-[#F5EFEA] dark:focus:text-[#111111]"
        >
          {t('nav.skipToContent')}
        </a>

        <Header />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <Footer />
      </div>
    </ToastProvider>
  );
}
