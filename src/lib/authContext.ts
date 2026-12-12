// Who is signed in to the admin area. The provider is in ./auth.tsx (admin routes only).
import { createContext, useContext } from 'react';
import type { User } from '@supabase/supabase-js';

export interface AuthState {
  /** False when the Supabase keys are missing from .env: nobody can sign in. */
  configured: boolean;
  /** True until the saved session (and the admin check) is known. */
  loading: boolean;
  user: User | null;
  /** The signed-in user is in the admins table. */
  isAdmin: boolean;
  /** Resolves with an error message for the form, or null when signed in. */
  signIn: (username: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>');
  return auth;
}
