// The frame around every admin page: a sidebar on wide screens, a menu on phones.
// Colours, light/dark mode and components follow Dev 1's design (BIBLE.md section 7).
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import {
  BookOpen,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { SITE_NAME } from '../../config';
import { useAuth } from '../../lib/authContext';
import { useTheme } from '../../styles/theme';
import { Button } from '../ui';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen, end: false },
  { to: '/admin/resources', label: 'Resources', icon: FileText, end: false },
  { to: '/admin/suggestions', label: 'Suggestions', icon: MessageSquare, end: false },
];

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${FOCUS} ${
    isActive
      ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
  }`;

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Admin" className="space-y-1">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={linkClass} onClick={onNavigate}>
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
      <a href="/" target="_blank" rel="noreferrer" className={linkClass({ isActive: false })}>
        <ExternalLink className="h-[18px] w-[18px]" aria-hidden="true" />
        View site
      </a>
    </nav>
  );
}

const iconButton = `inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer ${FOCUS}`;

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-slate-200 bg-white px-3 md:px-4 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          className={`${iconButton} md:hidden`}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="admin-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
        <span className="whitespace-nowrap font-semibold text-slate-900 dark:text-slate-100">
          {SITE_NAME} admin
        </span>
        <span className="ms-auto hidden truncate text-sm text-slate-600 sm:block dark:text-slate-400">
          {user?.email}
        </span>
        <button
          type="button"
          className={`${iconButton} ms-auto sm:ms-0`}
          aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={toggleTheme}
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Moon className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
        <Button
          variant="secondary"
          onClick={() => void signOut()}
          leftIcon={<LogOut className="h-4 w-4" />}
        >
          <span className="sr-only sm:not-sr-only">Sign out</span>
        </Button>
      </header>

      {menuOpen && (
        <div
          id="admin-menu"
          className="border-b border-slate-200 bg-white p-3 md:hidden dark:border-slate-800 dark:bg-slate-900"
        >
          <p className="mb-2 truncate px-3 text-sm text-slate-600 sm:hidden dark:text-slate-400">
            {user?.email}
          </p>
          <Nav onNavigate={() => setMenuOpen(false)} />
        </div>
      )}

      <div className="mx-auto flex max-w-7xl">
        <aside className="hidden w-56 shrink-0 border-e border-slate-200 bg-white p-3 md:block md:min-h-[calc(100vh-4rem)] dark:border-slate-800 dark:bg-slate-900">
          <Nav />
        </aside>
        <main className="min-w-0 flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
