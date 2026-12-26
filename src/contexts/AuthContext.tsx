import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { logWebsiteEvent } from '../lib/activityLogger';

const ADMIN_SESSION_STORAGE_KEY = 'porto_haekal_admin_session_v1';

// Username excluded from website_logs recording & display
const EXCLUDED_LOG_USERNAME = 'admin';

export type AuthProviderType = 'local' | 'supabase';

export interface AdminSessionUser {
  id?: string;
  username: string;
  email: string;
  authProvider: AuthProviderType;
  loggedInAt: string;
}

interface AuthContextValue {
  user: AdminSessionUser | null;
  loading: boolean;
  isSupabaseAuthAvailable: boolean;
  signIn: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signInWithSupabase: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapSupabaseUserToSession(sbUser: User): AdminSessionUser {
  const email = sbUser.email || 'supabase-user';
  const usernameFromMeta =
    typeof sbUser.user_metadata?.username === 'string' && sbUser.user_metadata.username.trim()
      ? sbUser.user_metadata.username.trim()
      : typeof sbUser.user_metadata?.full_name === 'string' && sbUser.user_metadata.full_name.trim()
        ? sbUser.user_metadata.full_name.trim()
        : email.split('@')[0];

  return {
    id: sbUser.id,
    username: usernameFromMeta,
    email,
    authProvider: 'supabase',
    loggedInAt: sbUser.last_sign_in_at || new Date().toISOString(),
  };
}

function readLocalAdminSession(): AdminSessionUser | null {
  try {
    const saved = window.localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as Partial<AdminSessionUser>;
    if (parsed && typeof parsed.username === 'string' && parsed.username.trim()) {
      return {
        username: parsed.username.trim(),
        email: parsed.email || parsed.username.trim(),
        authProvider: 'local',
        loggedInAt: parsed.loggedInAt || new Date().toISOString(),
      };
    }
  } catch {
    window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
  }
  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminSessionUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    const init = async () => {
      const localUser = readLocalAdminSession();
      if (localUser) {
        if (active) {
          setUser(localUser);
          setLoading(false);
        }
        return;
      }

      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase.auth.getSession();
          if (active && data.session?.user) {
            setUser(mapSupabaseUserToSession(data.session.user));
          }
        } catch {
          // Ignore session lookup errors and fall back to logged-out state
        }
      }

      if (active) {
        setLoading(false);
      }
    };

    init();

    if (!isSupabaseConfigured) {
      return () => {
        active = false;
      };
    }

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        setUser(mapSupabaseUserToSession(session.user));
      } else {
        const localUser = readLocalAdminSession();
        setUser(localUser);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(
    async (username: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const cleanUser = username.trim();
      if (!cleanUser || !password) {
        return { ok: false, error: 'Masukkan username dan password admin.' };
      }

      try {
        const res = await fetch('/api/admin-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanUser, password }),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
          user?: { username?: string; loggedInAt?: string };
        };

        if (!res.ok || !payload.ok) {
          if (cleanUser.toLowerCase() !== EXCLUDED_LOG_USERNAME) {
            void logWebsiteEvent({
              eventType: 'login_failed',
              severity: 'warning',
              path: '/login',
              pageTitle: 'Login Admin',
              summary: `Percobaan login lokal gagal (username: ${cleanUser})`,
              metadata: { provider: 'local', attempted_user: cleanUser },
            });
          }
          return {
            ok: false,
            error:
              payload.error ||
              'Username atau password salah. Periksa kembali kredensial admin Anda.',
          };
        }

        const sessionUser: AdminSessionUser = {
          username: payload.user?.username || cleanUser,
          email: payload.user?.username || cleanUser,
          authProvider: 'local',
          loggedInAt: payload.user?.loggedInAt || new Date().toISOString(),
        };
        try {
          window.localStorage.setItem(
            ADMIN_SESSION_STORAGE_KEY,
            JSON.stringify(sessionUser)
          );
        } catch {
          // Ignore localStorage quota issues
        }
        setUser(sessionUser);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error:
            'Tidak dapat terhubung ke endpoint /api/admin-login. Saat lokal, jalankan dengan `vercel dev` atau gunakan tab Supabase Auth.',
        };
      }
    },
    []
  );

  const signInWithSupabase = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (!isSupabaseConfigured) {
        return {
          ok: false,
          error:
            'Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di file .env terlebih dahulu.',
        };
      }

      const cleanEmail = email.trim();
      if (!cleanEmail || !password) {
        return {
          ok: false,
          error: 'Masukkan email dan password akun Supabase Anda.',
        };
      }

      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) {
          const message =
            error.message === 'Invalid login credentials'
              ? 'Email atau password Supabase salah.'
              : error.message;
          void logWebsiteEvent({
            eventType: 'login_failed',
            severity: 'warning',
            path: '/login',
            pageTitle: 'Login Admin',
            summary: `Percobaan login Supabase gagal (${cleanEmail})`,
            metadata: { provider: 'supabase', attempted_email: cleanEmail },
          });
          return { ok: false, error: message };
        }

        if (!data.user) {
          return { ok: false, error: 'Gagal memverifikasi akun Supabase.' };
        }

        try {
          window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
        } catch {
          // Ignore storage issues
        }

        setUser(mapSupabaseUserToSession(data.user));
        void logWebsiteEvent({
          eventType: 'login_success',
          severity: 'info',
          path: '/login',
          pageTitle: 'Login Admin',
          summary: `Login Supabase berhasil (${cleanEmail})`,
          metadata: { provider: 'supabase' },
        });
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error:
            err instanceof Error
              ? err.message
              : 'Terjadi kesalahan saat menghubungi Supabase Auth.',
        };
      }
    },
    []
  );

  const signOut = useCallback(async () => {
    if (user && user.username.toLowerCase() !== EXCLUDED_LOG_USERNAME) {
      void logWebsiteEvent({
        eventType: 'logout',
        severity: 'info',
        path: '/admin',
        pageTitle: 'Admin CMS',
        summary: `Admin keluar dari dashboard (${user.email || user.username})`,
        metadata: { provider: user.authProvider },
      });
    }
    try {
      window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage issues
    }
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore Supabase signOut errors if only local session was active
      }
    }
    setUser(null);
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isSupabaseAuthAvailable: isSupabaseConfigured,
        signIn,
        signInWithSupabase,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}
