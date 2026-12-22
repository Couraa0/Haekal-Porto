import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ADMIN_SESSION_STORAGE_KEY = 'porto_haekal_admin_session_v1';

// Temporary hardcoded admin credentials
const HARDCODED_ADMIN_USERNAME = 'admin';
const HARDCODED_ADMIN_PASSWORD = 'supermimin05';

export interface AdminSessionUser {
  username: string;
  email: string;
  loggedInAt: string;
}

interface AuthContextValue {
  user: AdminSessionUser | null;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminSessionUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AdminSessionUser;
        if (parsed && parsed.username === HARDCODED_ADMIN_USERNAME) {
          setUser(parsed);
        }
      }
    } catch {
      window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const signIn = useCallback(
    async (username: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const cleanUser = username.trim();
      if (
        cleanUser === HARDCODED_ADMIN_USERNAME &&
        password === HARDCODED_ADMIN_PASSWORD
      ) {
        const sessionUser: AdminSessionUser = {
          username: HARDCODED_ADMIN_USERNAME,
          email: HARDCODED_ADMIN_USERNAME,
          loggedInAt: new Date().toISOString(),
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
      }

      return {
        ok: false,
        error: 'Username atau password salah. Periksa kembali kredensial admin Anda.',
      };
    },
    []
  );

  const signOut = useCallback(async () => {
    try {
      window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage issues
    }
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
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
