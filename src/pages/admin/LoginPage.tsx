// /admin/login: email and password. Accounts are created in the Supabase dashboard only.
import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router';
import { SITE_NAME } from '../../config';
import { AdminButton, AdminField, AdminMessage } from '../../components/admin/AdminUi';
import { useAuth } from '../../lib/authContext';

export default function LoginPage() {
  const { configured, loading, user, signIn } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const from = (location.state as { from?: string } | null)?.from;
  const target = from?.startsWith('/admin') && from !== '/admin/login' ? from : '/admin';

  // Signed in already (or just now): go on. A non-admin is told so by the guard there.
  if (!loading && user) return <Navigate to={target} replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(await signIn(email, password));
    setBusy(false);
  }

  return (
    <AdminMessage>
      <h1 className="text-lg font-semibold text-slate-900">{SITE_NAME} admin</h1>
      {!configured ? (
        <p className="text-sm text-slate-600">
          VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are missing from .env.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4 text-start">
          <AdminField
            id="admin-email"
            label="Email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <AdminField
            id="admin-password"
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <p role="alert" className="text-sm font-medium text-red-700">
              {error}
            </p>
          )}
          <AdminButton type="submit" className="w-full" disabled={busy || loading}>
            {busy ? 'Signing in…' : 'Sign in'}
          </AdminButton>
        </form>
      )}
    </AdminMessage>
  );
}
