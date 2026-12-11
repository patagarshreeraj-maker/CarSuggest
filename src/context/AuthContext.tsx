import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getBrowserSupabase } from '../lib/supabaseBrowser';
import { friendlyAuthError } from '../lib/authValidation';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  avatarUrl?: string | null;
  createdAt?: string;
}

interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
}

export interface AuthResult {
  error: string | null;
  needsConfirmation?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string, fullName?: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<AuthResult>;
  completeOAuthSignIn: () => Promise<AuthResult>;
  sendPhoneOtp: (phone: string) => Promise<AuthResult>;
  verifyPhoneOtp: (phone: string, token: string) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  resetPassword: (accessToken: string, password: string) => Promise<AuthResult>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'driveai_access_token';
const REFRESH_KEY = 'driveai_refresh_token';

const GOOGLE_NOT_CONFIGURED =
  'Google sign-in is not configured yet. Add SUPABASE_ANON_KEY to .env.local and restart the server.';

function storeSession(session: AuthSession) {
  localStorage.setItem(TOKEN_KEY, session.access_token);
  if (session.refresh_token) {
    localStorage.setItem(REFRESH_KEY, session.refresh_token);
  }
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function getStoredRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

/** Attach the Bearer token to any fetch call to a protected backend route */
export function authHeaders(): Record<string, string> {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Renews the stored session once. Access tokens last about an hour, so a page
 * that stays open can hold a dead token. Returns true when a new token is saved.
 */
export async function refreshSession(): Promise<boolean> {
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return false;
  try {
    const res = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (!data?.session?.access_token) return false;
    storeSession(data.session);
    return true;
  } catch {
    return false;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount, check if we have a stored token and validate it
  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          return;
        }

        // Token expired. Renew it once.
        if (await refreshSession()) {
          const renewed = getStoredToken();
          const meRes = renewed
            ? await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${renewed}` } })
            : null;
          if (meRes?.ok) {
            const data = await meRes.json();
            setUser(data.user);
            return;
          }
        }

        // Another tab may have renewed the session while we were trying.
        // Supabase rotates the refresh token, so only one tab can win.
        const latest = getStoredToken();
        if (latest && latest !== token) {
          const retry = await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${latest}` } });
          if (retry.ok) {
            const data = await retry.json();
            setUser(data.user);
            return;
          }
        }

        clearSession();
      })
      .catch(() => {
        clearSession();
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) return { error: friendlyAuthError(data.error) };

      storeSession(data.session);
      setUser(data.user);
      return { error: null };
    } catch {
      return { error: 'Network error. Check your connection and try again.' };
    }
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, fullName?: string): Promise<AuthResult> => {
      try {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, fullName })
        });
        const data = await res.json();
        if (!res.ok) return { error: friendlyAuthError(data.error) };

        if (data.session) {
          storeSession(data.session);
          setUser(data.user);
        }
        return { error: null, needsConfirmation: data.needsConfirmation };
      } catch {
        return { error: 'Network error. Check your connection and try again.' };
      }
    },
    []
  );

  const signOut = useCallback(async () => {
    const token = getStoredToken();
    if (token) {
      fetch('/api/auth/signout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => {});
    }
    clearSession();
    setUser(null);
  }, []);

  /**
   * Google OAuth leaves the app for accounts.google.com. We keep the PKCE
   * verifier in this browser and finish on /auth/callback.
   */
  const signInWithGoogle = useCallback(async (): Promise<AuthResult> => {
    const client = await getBrowserSupabase();
    if (!client) return { error: GOOGLE_NOT_CONFIGURED };

    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { prompt: 'select_account' },
      },
    });

    return { error: error ? friendlyAuthError(error.message) : null };
  }, []);

  /** Called on /auth/callback once Supabase has parsed the OAuth response. */
  const completeOAuthSignIn = useCallback(async (): Promise<AuthResult> => {
    const client = await getBrowserSupabase();
    if (!client) return { error: GOOGLE_NOT_CONFIGURED };

    const { data, error } = await client.auth.getSession();
    if (error) return { error: friendlyAuthError(error.message) };
    if (!data.session) {
      return { error: 'We could not complete Google sign-in. Please try again.' };
    }

    try {
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        }),
      });
      const payload = await res.json();
      if (!res.ok) return { error: friendlyAuthError(payload.error) };

      storeSession(payload.session);
      setUser(payload.user);
      // The app keeps its own tokens; drop the duplicate browser session.
      await client.auth.signOut({ scope: 'local' }).catch(() => {});
      return { error: null };
    } catch {
      return { error: 'Network error. Check your connection and try again.' };
    }
  }, []);

  const sendPhoneOtp = useCallback(async (phone: string): Promise<AuthResult> => {
    try {
      const res = await fetch('/api/auth/phone/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      return { error: res.ok ? null : friendlyAuthError(data.error) };
    } catch {
      return { error: 'Network error. Check your connection and try again.' };
    }
  }, []);

  const verifyPhoneOtp = useCallback(async (phone: string, token: string): Promise<AuthResult> => {
    try {
      const res = await fetch('/api/auth/phone/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, token }),
      });
      const data = await res.json();
      if (!res.ok) return { error: friendlyAuthError(data.error) };

      storeSession(data.session);
      setUser(data.user);
      return { error: null };
    } catch {
      return { error: 'Network error. Check your connection and try again.' };
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      return { error: res.ok ? null : friendlyAuthError(data.error) };
    } catch {
      return { error: 'Network error. Check your connection and try again.' };
    }
  }, []);

  const resetPassword = useCallback(
    async (accessToken: string, password: string): Promise<AuthResult> => {
      try {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ access_token: accessToken, password }),
        });
        const data = await res.json();
        return { error: res.ok ? null : friendlyAuthError(data.error) };
      } catch {
        return { error: 'Network error. Check your connection and try again.' };
      }
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        signOut,
        signInWithGoogle,
        completeOAuthSignIn,
        sendPhoneOtp,
        verifyPhoneOtp,
        requestPasswordReset,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
