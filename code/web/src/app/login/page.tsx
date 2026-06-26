'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const { login, isLoggedIn } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (isLoggedIn) {
    router.replace('/dashboard');
    return null;
  }

  const handleGoogleLogin = () => {
    setError(null);
    setLoading(true);

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
      if (!clientId) {
        setError('GOOGLE_CLIENT_ID não configurado.');
        setLoading(false);
        return;
      }
      try {
        const client = (window as any).google!.accounts.oauth2.initCodeClient({
          client_id: clientId,
          scope: 'openid email profile https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly',
          ux_mode: 'popup',
          callback: async (response: { code?: string; error?: string }) => {
            if (response.code) {
              try {
                await login(response.code);
                router.replace('/dashboard');
              } catch {
                setError('Falha ao autenticar. Tente novamente.');
                setLoading(false);
              }
            } else {
              setError(response.error ?? 'Autenticação cancelada.');
              setLoading(false);
            }
          },
        });
        client.requestCode();
      } catch {
        setError('Erro ao iniciar OAuth.');
        setLoading(false);
      }
    };
    script.onerror = () => {
      setError('Falha ao carregar Google Identity Services.');
      setLoading(false);
    };
    document.head.appendChild(script);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-[15%] -left-[15%] w-[50%] h-[50%] bg-primary-container/10 blur-[140px] rounded-full" />
        <div className="absolute -bottom-[15%] -right-[15%] w-[50%] h-[50%] bg-tertiary-container/5 blur-[140px] rounded-full" />
      </div>

      <main className="relative z-10 w-full max-w-md px-4">
        <div className="bg-surface-card border border-border-subtle rounded-2xl p-10 shadow-2xl text-center space-y-8">
          <div className="space-y-2">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary-container to-tertiary-container rounded-2xl flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-4xl" style={{ fontVariationSettings: '"FILL" 1' }}>rocket_launch</span>
            </div>
            <h1 className="font-heading text-3xl font-bold text-primary">RocketTube</h1>
            <p className="text-text-muted text-sm">Automação Inteligente para Criadores</p>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-surface-container hover:bg-surface-container-high border border-border-subtle rounded-xl py-4 px-6 transition-all active:scale-95 disabled:opacity-60"
          >
            <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span className="text-on-surface font-medium text-sm">
              {loading ? 'Conectando...' : 'Entrar com Google'}
            </span>
          </button>

          {error && (
            <p className="text-error text-sm flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-sm">error</span>
              {error}
            </p>
          )}

          <p className="text-text-muted text-xs">
            Ao entrar, você concorda com nossos{' '}
            <a className="text-primary hover:underline" href="/terms">Termos de Uso</a>.
          </p>
        </div>
      </main>
    </div>
  );
}
