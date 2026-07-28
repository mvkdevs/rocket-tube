'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { tiktok } from '@/lib/tiktok';

export default function LoginPage() {
  const { loginGoogle, loginTikTok, isLoggedIn } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (isLoggedIn) {
    console.log('[LOGIN] Usuário já logado, redirecionando para /dashboard');
    router.replace('/dashboard');
    return null;
  }

  useEffect(() => {
    console.log('[LOGIN] Página carregada, origin:', window.location.origin);
  }, []);

  const handleTikTokLogin = async () => {
    console.log('[LOGIN] handleTikTokLogin CLICADO');
    setError(null);
    setLoading(true);
    try {
      console.log('[LOGIN] Gerando URL de redirecionamento TikTok...');
      const url = await tiktok.getRedirectUrl();
      console.log('[LOGIN] TikTok redirect URL:', url);
      const popup = window.open(url, 'tiktok-auth', 'width=600,height=700,popup=1');
      console.log('[LOGIN] Popup aberto:', !!popup);
      if (!popup) {
        console.error('[LOGIN] Popup bloqueado!');
        setError('Popup bloqueado. Permita popups para este site.');
        setLoading(false);
      }
    } catch (err) {
      console.error('[LOGIN] Erro TikTok login:', err);
      setError('TIKTOK_CLIENT_KEY não configurado nas variáveis de ambiente.');
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('[LOGIN] useEffect message listener montado');
    const handleMessage = async (event: MessageEvent) => {
      console.log('[LOGIN] postMessage recebido, origin:', event.origin, 'expected:', window.location.origin, 'match:', event.origin === window.location.origin);
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      console.log('[LOGIN] postMessage data:', data);
      if (!data || typeof data !== 'object') return;

      if (data.tiktok === 'success') {
        console.log('[LOGIN] TikTok login success:', data);
        setLoading(true);
        try {
          await loginTikTok(data);
          console.log('[LOGIN] loginTikTok concluído, user está logado, redirecionando');
          // Use replace para evitar voltar ao login com history.back
          window.location.href = '/dashboard';
        } catch (err) {
          console.error('[LOGIN] loginTikTok erro:', err);
          setError('Falha ao autenticar com TikTok.');
          setLoading(false);
        }
      } else if (data.tiktok === 'error') {
        console.log('[LOGIN] TikTok login error:', data.reason);
        setError(data.reason || 'Autenticação com TikTok cancelada.');
        setLoading(false);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => {
      console.log('[LOGIN] useEffect message listener desmontado');
      window.removeEventListener('message', handleMessage);
    };
  }, [loginTikTok, router]);

  const handleGoogleLogin = () => {
    console.log('[LOGIN] handleGoogleLogin CLICADO');
    setError(null);
    setLoading(true);

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      console.log('[LOGIN] Google GSI script loaded');
      const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
      console.log('[LOGIN] NEXT_PUBLIC_GOOGLE_CLIENT_ID:', clientId ? 'configurado' : 'FALTANDO');
      if (!clientId) {
        setError('GOOGLE_CLIENT_ID não configurado.');
        setLoading(false);
        return;
      }
      try {
        console.log('[LOGIN] Iniciando initCodeClient...');
        console.log('[LOGIN] window.google disponivel:', !!(window as any).google);
        console.log('[LOGIN] window.google.accounts.oauth2 disponivel:', !!((window as any).google?.accounts?.oauth2));
        const client = (window as any).google!.accounts.oauth2.initCodeClient({
          client_id: clientId,
          scope: 'openid email profile https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly',
          ux_mode: 'popup',
          callback: async (response: { code?: string; error?: string }) => {
            console.log('[LOGIN] Google callback response:', response);
            if (response.code) {
              try {
                await loginGoogle(response.code);
                router.replace('/dashboard');
              } catch (err) {
                console.error('[LOGIN] loginGoogle erro:', err);
                setError('Falha ao autenticar. Tente novamente.');
                setLoading(false);
              }
            } else {
              console.log('[LOGIN] Google OAuth error:', response.error);
              setError(response.error ?? 'Autenticação cancelada.');
              setLoading(false);
            }
          },
        });
        console.log('[LOGIN] client criado, chamando requestCode()');
        client.requestCode();
        console.log('[LOGIN] requestCode() chamado');
      } catch (err) {
        console.error('[LOGIN] Erro initCodeClient:', err);
        setError('Erro ao iniciar OAuth.');
        setLoading(false);
      }
    };
    script.onerror = (err) => {
      console.error('[LOGIN] Erro ao carregar Google GSI script:', err);
      setError('Falha ao carregar Google Identity Services.');
      setLoading(false);
    };
    document.head.appendChild(script);
    console.log('[LOGIN] Script GSI adicionado ao head');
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

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border-subtle" />
            <span className="text-xs text-text-muted">ou</span>
            <div className="flex-1 h-px bg-border-subtle" />
          </div>

          <button
            onClick={handleTikTokLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-[#ff0050] hover:bg-[#ff0050]/90 rounded-xl py-4 px-6 transition-all active:scale-95 disabled:opacity-60 text-white"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
            </svg>
            <span className="font-medium text-sm">
              {loading ? 'Conectando...' : 'Entrar com TikTok'}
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
