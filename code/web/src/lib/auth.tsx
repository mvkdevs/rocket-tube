'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import { setTikTokUser } from './tiktok';

interface User {
  id: string;
  email: string;
  name: string;
  picture: string;
  provider: 'google' | 'tiktok';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  loginGoogle: (code: string) => Promise<void>;
  loginTikTok: (data: {
    accessToken: string;
    refreshToken?: string;
    userId: string;
    userName: string;
    userAvatar: string;
  }) => Promise<void>;
  logout: () => void;
  isLoggedIn: boolean;
  authProvider: 'google' | 'tiktok' | null;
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

  console.log('[AUTH] AuthProvider render, user:', user?.name, 'loading:', loading);

  useEffect(() => {
    console.log('[AUTH] AuthProvider useEffect init');
    const stored = getStoredUser();
    const hasGoogleToken = !!localStorage.getItem('rocket-tube-google-token');
    const hasTikTokToken = !!localStorage.getItem('rocket-tube-tiktok-token');
    
    console.log('[AUTH] stored:', stored?.name, 'provider:', stored?.provider);
    console.log('[AUTH] hasGoogleToken:', hasGoogleToken, 'hasTikTokToken:', hasTikTokToken);

    if (stored?.provider === 'google') {
      if (!hasGoogleToken) {
        console.log('[AUTH] Google token ausente, limpando sessão');
        localStorage.removeItem('rocket-tube-google-token');
        localStorage.removeItem('rocket-tube-google-refresh');
        localStorage.removeItem('rocket-tube-user');
        setUser(null);
      } else {
        console.log('[AUTH] Sessão Google válida');
      }
    } else if (stored?.provider === 'tiktok') {
      if (!hasTikTokToken) {
        console.log('[AUTH] TikTok token ausente, limpando sessão');
        localStorage.removeItem('rocket-tube-tiktok-token');
        localStorage.removeItem('rocket-tube-tiktok-refresh');
        localStorage.removeItem('rocket-tube-tiktok-user');
        localStorage.removeItem('rocket-tube-user');
        setUser(null);
      } else {
        console.log('[AUTH] Sessão TikTok válida');
      }
    } else if (stored) {
      // Legacy: user stored before multi-provider update
      if (hasGoogleToken) {
        console.log('[AUTH] Migrando usuário legado Google');
        const migrated: User = { ...stored, provider: 'google' };
        localStorage.setItem('rocket-tube-user', JSON.stringify(migrated));
        setUser(migrated);
      } else {
        console.log('[AUTH] Usuário legado sem tokens, limpando');
        // No token found for any provider — clean up
        localStorage.clear();
        setUser(null);
      }
    } else {
      console.log('[AUTH] Nenhum usuário armazenado');
    }
    setLoading(false);
    console.log('[AUTH] AuthProvider init completo, loading=false');
  }, []);

  const loginGoogle = useCallback(async (code: string) => {
    console.log('[AUTH] loginGoogle chamado, code length:', code.length);
    const res = await fetch('/api/auth/google-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });

    console.log('[AUTH] google-code response status:', res.status);
    if (!res.ok) {
      const err = await res.json();
      console.error('[AUTH] google-code error:', err);
      throw new Error(err.error || 'Falha na autenticação');
    }

    const data = await res.json();
    console.log('[AUTH] google-code success, user:', data.user?.name, 'token length:', data.accessToken?.length);
    localStorage.setItem('rocket-tube-google-token', data.accessToken);
    if (data.refreshToken) {
      localStorage.setItem('rocket-tube-google-refresh', data.refreshToken);
    }
    const userWithProvider: User = { ...data.user, provider: 'google' };
    localStorage.setItem('rocket-tube-user', JSON.stringify(userWithProvider));
    setUser(userWithProvider);
    // Aguarda React processar o estado antes de navegar
    await new Promise(resolve => setTimeout(resolve, 10));
    console.log('[AUTH] loginGoogle concluído');
  }, []);

  const loginTikTok = useCallback(async (data: {
    accessToken: string;
    refreshToken?: string;
    userId: string;
    userName: string;
    userAvatar: string;
  }) => {
    console.log('[AUTH] loginTikTok chamado, user:', data.userName, 'token length:', data.accessToken?.length);
    localStorage.setItem('rocket-tube-tiktok-token', data.accessToken);
    if (data.refreshToken) {
      localStorage.setItem('rocket-tube-tiktok-refresh', data.refreshToken);
    }
    const user: User = {
      id: data.userId,
      email: '',
      name: data.userName,
      picture: data.userAvatar,
      provider: 'tiktok',
    };
    localStorage.setItem('rocket-tube-user', JSON.stringify(user));
    setTikTokUser({
      id: data.userId,
      name: data.userName,
      avatar: data.userAvatar,
    });
    setUser(user);
    // Aguarda React processar o estado antes de navegar
    await new Promise(resolve => setTimeout(resolve, 10));
    console.log('[AUTH] loginTikTok concluído');
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('rocket-tube-google-token');
    localStorage.removeItem('rocket-tube-google-refresh');
    localStorage.removeItem('rocket-tube-tiktok-token');
    localStorage.removeItem('rocket-tube-tiktok-refresh');
    localStorage.removeItem('rocket-tube-tiktok-user');
    localStorage.removeItem('rocket-tube-user');
    setUser(null);
    window.location.replace('/login');
  }, []);

  const authProvider = user?.provider ?? null;

  return (
    <AuthContext.Provider value={{ user, loading, loginGoogle, loginTikTok, logout, isLoggedIn: !!user, authProvider }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
