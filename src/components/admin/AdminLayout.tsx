// The frame around every admin page: a sidebar on wide screens, a menu on phones.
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
  X,
} from 'lucide-react';
import { SITE_NAME } from '../../config';
import { useAuth } from '../../lib/authContext';
import { AdminButton } from './AdminUi';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen, end: false },
  { to: '/admin/resources', label: 'Resources', icon: FileText, end: false },
  { to: '/admin/suggestions', label: 'Suggestions', icon: MessageSquare, end: false },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-slate-900 ${
    isActive ? 'bg-slate-200 text-slate-900' : 'text-slate-700 hover:bg-slate-100'
  }`;

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Admin" className="space-y-1">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={linkClass} onClick={onNavigate}>
          <Icon size={18} aria-hidden />
          {label}
        </NavLink>
      ))}
      <a href="/" target="_blank" rel="noreferrer" className={linkClass({ isActive: false })}>
        <ExternalLink size={18} aria-hidden />
        View site
      </a>
    </nav>
  );
}

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-slate-200 bg-white px-3 md:px-4">
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-md hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-slate-900 md:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="admin-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        </button>
        <span className="font-semibold">{SITE_NAME} admin</span>
        <span className="ms-auto hidden truncate text-sm text-slate-600 sm:block">
          {user?.email}
        </span>
        <AdminButton
          variant="plain"
          onClick={() => void signOut()}
          className="ms-auto px-3 sm:ms-0"
        >
          <LogOut size={16} aria-hidden />
          Sign out
        </AdminButton>
      </header>

      {menuOpen && (
        <div id="admin-menu" className="border-b border-slate-200 bg-white p-3 md:hidden">
          <p className="mb-2 truncate px-3 text-sm text-slate-600 sm:hidden">{user?.email}</p>
          <Nav onNavigate={() => setMenuOpen(false)} />
        </div>
      )}

      <div className="mx-auto flex max-w-7xl">
        <aside className="hidden w-56 shrink-0 border-e border-slate-200 bg-white p-3 md:block md:min-h-[calc(100vh-3.5rem)]">
          <Nav />
        </aside>
        <main className="min-w-0 flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
