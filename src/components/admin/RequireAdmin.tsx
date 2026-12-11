// Lets only signed-in admins through. Visitors go to /admin/login (and come back after).
import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { useAuth } from '../../lib/authContext';
import { AdminButton, AdminMessage } from './AdminUi';

export default function RequireAdmin({ children }: { children: ReactNode }) {
  const { configured, loading, user, isAdmin, signOut } = useAuth();
  const location = useLocation();

  if (!configured) {
    return (
      <AdminMessage>
        <h1 className="text-lg font-semibold text-slate-900">Admin is not set up</h1>
        <p className="text-sm text-slate-600">
          VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are missing from .env.
        </p>
      </AdminMessage>
    );
  }

  if (loading) {
    return (
      <AdminMessage>
        <p className="text-sm text-slate-600" role="status">
          Checking your sign-in…
        </p>
      </AdminMessage>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  if (!isAdmin) {
    return (
      <AdminMessage>
        <h1 className="text-lg font-semibold text-slate-900">Not an admin</h1>
        <p className="text-sm text-slate-600">
          {user.email} is signed in but is not in the admins list.
        </p>
        <div className="flex justify-center gap-2">
          <AdminButton variant="plain" onClick={() => void signOut()}>
            Sign out
          </AdminButton>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center px-4 text-sm font-medium text-slate-800 underline"
          >
            Go to the site
          </Link>
        </div>
      </AdminMessage>
    );
  }

  return children;
}
