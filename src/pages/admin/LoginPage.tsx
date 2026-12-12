// /admin/login: username and password. Accounts are created in the Supabase dashboard only
// (see supabase/README.md); a full email also works.
import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router';
import { SITE_NAME } from '../../config';
import { AdminMessage } from '../../components/admin/AdminUi';
import { Button, Input } from '../../components/ui';
import { useAuth } from '../../lib/authContext';

export default function LoginPage() {
  const { configured, loading, user, signIn } = useAuth();
  const location = useLocation();
  const [username, setUsername] = useState('');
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
    setError(await signIn(username, password));
    setBusy(false);
  }

  return (
    <AdminMessage>
      <h1 className="text-lg font-semibold">{SITE_NAME} admin</h1>
      {!configured ? (
        <p className="text-sm text-[#6C6560] dark:text-[#B5AEA8]">
          VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are missing from .env.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4 text-start">
          <Input
            id="admin-username"
            label="Username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <Input
            id="admin-password"
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <p role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-400">
              {error}
            </p>
          )}
          <Button type="submit" fullWidth loading={busy} disabled={loading}>
            Sign in
          </Button>
        </form>
      )}
    </AdminMessage>
  );
}
