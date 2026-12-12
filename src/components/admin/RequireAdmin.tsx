// Lets only signed-in admins through. Visitors go to /admin/login (and come back after).
import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { useAuth } from '../../lib/authContext';
import { Button, Spinner } from '../ui';
import { AdminMessage } from './AdminUi';
import { toAdminName } from '../../lib/adminLogin';

export default function RequireAdmin({ children }: { children: ReactNode }) {
  const { configured, loading, user, isAdmin, signOut } = useAuth();
  const location = useLocation();

  if (!configured) {
    return (
      <AdminMessage>
        <h1 className="text-lg font-semibold">Admin is not set up</h1>
        <p className="text-sm text-[#6C6560] dark:text-[#B5AEA8]">
          VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are missing from .env.
        </p>
      </AdminMessage>
    );
  }

  if (loading) {
    return (
      <AdminMessage>
        <Spinner label="Checking your sign-in" />
      </AdminMessage>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  if (!isAdmin) {
    return (
      <AdminMessage>
        <h1 className="text-lg font-semibold">Not an admin</h1>
        <p className="text-sm text-[#6C6560] dark:text-[#B5AEA8]">
          {toAdminName(user.email)} is signed in but is not in the admins list.
        </p>
        <div className="flex justify-center gap-2">
          <Button variant="secondary" onClick={() => void signOut()}>
            Sign out
          </Button>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-[#111111] underline-offset-4 hover:underline dark:text-[#F7F4F1]"
          >
            Go to the site
          </Link>
        </div>
      </AdminMessage>
    );
  }

  return children;
}
