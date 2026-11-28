import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User } from './types';
import { api, ApiError } from './api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshCsrf: () => Promise<string>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load current user on mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await api<{ user: User }>('/auth/me');
        setUser(res.user);
        setError(null);
      } catch (err) {
        // Not logged in or session expired
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ user: User }>('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      setUser(res.user);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Lỗi đăng nhập';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ user: User }>('/auth/register', {
        method: 'POST',
        body: { name, email, password },
      });
      setUser(res.user);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Lỗi đăng ký';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
      setUser(null);
      setError(null);
    } catch (err) {
      // Logout anyway
      setUser(null);
    }
  };

  const refreshCsrf = async () => {
    const res = await api<{ csrfToken: string }>('/auth/refresh-csrf', {
      method: 'POST',
    });
    return res.csrfToken;
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, refreshCsrf }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
