'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  picture: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (code: string) => Promise<void>;
  logout: () => void;
  isLoggedIn: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('rocket-tube-user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(getStoredUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const hasToken = !!localStorage.getItem('rocket-tube-google-token');
    const stored = getStoredUser();
    if (!hasToken || !stored) {
      localStorage.removeItem('rocket-tube-google-token');
      localStorage.removeItem('rocket-tube-user');
      setUser(null);
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (code: string) => {
    const res = await fetch('/api/auth/google-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Falha na autenticação');
    }

    const data = await res.json();
    localStorage.setItem('rocket-tube-google-token', data.accessToken);
    if (data.refreshToken) {
      localStorage.setItem('rocket-tube-google-refresh', data.refreshToken);
    }
    localStorage.setItem('rocket-tube-user', JSON.stringify(data.user));
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('rocket-tube-google-token');
    localStorage.removeItem('rocket-tube-google-refresh');
    localStorage.removeItem('rocket-tube-user');
    setUser(null);
    window.location.replace('/login');
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
