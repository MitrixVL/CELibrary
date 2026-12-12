// Admin sign-in with a username (or email) and password through Supabase Auth. Wraps the admin routes only, so the public
// site never loads it. Read the state with useAuth() from ./authContext.
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { toLoginEmail } from './adminLogin';
import { AuthContext, type AuthState } from './authContext';
import { supabase } from './supabase';

type AdminCheck = { userId: string; isAdmin: boolean };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [sessionKnown, setSessionKnown] = useState(!supabase);
  const [adminCheck, setAdminCheck] = useState<AdminCheck | null>(null);

  // Restore the saved session, then follow sign-in, sign-out and token refreshes.
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setUser(data.session?.user ?? null);
      setSessionKnown(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setSessionKnown(true);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  // Is this user an admin? Row Level Security lets a user read only their own admins row.
  const userId = user?.id;
  useEffect(() => {
    if (!supabase || !userId) return;
    let active = true;
    supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (active) setAdminCheck({ userId, isAdmin: !error && !!data });
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const signIn = useCallback(async (username: string, password: string) => {
    if (!supabase) return 'Supabase is not configured: add the keys to .env.';
    const { error } = await supabase.auth.signInWithPassword({
      email: toLoginEmail(username),
      password,
    });
    if (!error) return null;
    if (/invalid login credentials/i.test(error.message)) return 'Wrong username or password.';
    if (/fetch|network/i.test(error.message))
      return 'Could not reach the server. Check your connection.';
    return error.message;
  }, []);

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut();
  }, []);

  const checked = !!user && adminCheck?.userId === user.id;
  const value = useMemo<AuthState>(
    () => ({
      configured: !!supabase,
      loading: !sessionKnown || (!!user && !checked),
      user,
      isAdmin: checked && !!adminCheck?.isAdmin,
      signIn,
      signOut,
    }),
    [sessionKnown, user, checked, adminCheck, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
