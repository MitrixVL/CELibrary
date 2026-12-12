// The frame around every admin page: a sidebar on wide screens, a menu on phones.
// Colours, light/dark mode and components follow the site's design (BIBLE.md section 7).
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
import { toAdminName } from '../../lib/adminLogin';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen, end: false },
  { to: '/admin/resources', label: 'Resources', icon: FileText, end: false },
  { to: '/admin/suggestions', label: 'Suggestions', icon: MessageSquare, end: false },
];

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA]';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-11 items-center gap-3 rounded-full px-4 text-sm font-medium transition-colors ${FOCUS} ${
    isActive
      ? 'bg-[#111111] text-white dark:bg-[#F5EFEA] dark:text-[#111111]'
      : 'text-[#57514C] hover:bg-[#F5EFEA] hover:text-[#111111] dark:text-[#B5AEA8] dark:hover:bg-[#262320] dark:hover:text-[#F7F4F1]'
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

const iconButton = `inline-flex h-11 w-11 items-center justify-center rounded-full text-[#111111] hover:bg-[#F5EFEA] dark:text-[#F7F4F1] dark:hover:bg-[#262320] cursor-pointer ${FOCUS}`;

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-[#ECE4DD] bg-white/95 px-3 backdrop-blur md:px-4 dark:border-[#2E2A27] dark:bg-[#141312]/95">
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
        <span className="whitespace-nowrap font-semibold text-[#111111] dark:text-[#F7F4F1]">
          {SITE_NAME} admin
        </span>
        <span className="ms-auto hidden truncate text-sm text-[#6C6560] sm:block dark:text-[#B5AEA8]">
          {toAdminName(user?.email)}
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
          className="border-b border-[#ECE4DD] bg-white p-3 md:hidden dark:border-[#2E2A27] dark:bg-[#141312]"
        >
          <p className="mb-2 truncate px-3 text-sm text-[#6C6560] sm:hidden dark:text-[#B5AEA8]">
            {toAdminName(user?.email)}
          </p>
          <Nav onNavigate={() => setMenuOpen(false)} />
        </div>
      )}

      <div className="mx-auto flex max-w-7xl">
        <aside className="hidden w-56 shrink-0 border-e border-[#ECE4DD] bg-white p-3 md:block md:min-h-[calc(100vh-4rem)] dark:border-[#2E2A27] dark:bg-[#141312]">
          <Nav />
        </aside>
        <main className="min-w-0 flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
