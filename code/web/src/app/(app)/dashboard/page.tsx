'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { hasGoogleAccount } from '@/lib/youtube';
import { hasTikTokToken } from '@/lib/tiktok';
import YouTubeDashboard from './youtube-dashboard';
import TikTokDashboard from './tiktok-dashboard';

type Tab = 'youtube' | 'tiktok';

export default function DashboardPage() {
  const { isLoggedIn, loading, user } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('youtube');
  const [connectingGoogle, setConnectingGoogle] = useState(false);
  const [connectingTikTok, setConnectingTikTok] = useState(false);

  // Auto-select tab based on auth provider
  useEffect(() => {
    if (user?.provider === 'tiktok') {
      setActiveTab('tiktok');
    } else {
      setActiveTab('youtube');
    }
  }, [user]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoggedIn && !loading) {
      router.replace('/login');
    }
  }, [isLoggedIn, loading, router]);

  const handleConnectGoogle = () => {
    setConnectingGoogle(true);

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;

    script.onload = () => {
      const win = window as any;
      if (!win.google?.accounts?.oauth2) {
        setConnectingGoogle(false);
        return;
      }

      try {
        const client = win.google.accounts.oauth2.initCodeClient({
          client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
          scope:
            'openid email profile https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly',
          ux_mode: 'popup',
          callback: async (response: { code?: string; error?: string }) => {
            if (response.code) {
              try {
                const res = await fetch('/api/auth/google-code', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ code: response.code }),
                });
                const data = await res.json();
                if (data.accessToken) {
                  localStorage.setItem('rocket-tube-google-token', data.accessToken);
                  if (data.refreshToken) {
                    localStorage.setItem('rocket-tube-google-refresh', data.refreshToken);
                  }
                }
              } catch (err) {
                console.error('Erro ao trocar código Google por token:', err);
              }
            }
            setConnectingGoogle(false);
            window.location.reload();
          },
        });
        client.requestCode();
      } catch (err) {
        console.error('Erro ao iniciar Google OAuth:', err);
        setConnectingGoogle(false);
      }
    };

    script.onerror = () => {
      setConnectingGoogle(false);
      alert('Erro ao carregar o Google Sign-In. Verifique sua conexão.');
    };

    document.body.appendChild(script);
  };

  const handleConnectTikTok = async () => {
    setConnectingTikTok(true);
    try {
      const { tiktok } = await import('@/lib/tiktok');
      const url = await tiktok.getRedirectUrl();
      window.open(url, 'tiktok-auth', 'width=600,height=700,popup=1');
    } catch (err) {
      console.error('Erro ao conectar TikTok:', err);
    }
    setConnectingTikTok(false);
  };

  // ── Loading state ──────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-surface-dim">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin shadow-lg shadow-rose-500/20" />
      </div>
    );
  }

  // Will redirect — render nothing to avoid flash
  if (!isLoggedIn) {
    return null;
  }

  const hasYouTube = hasGoogleAccount();
  const hasTikTok = hasTikTokToken();

  return (
    <div className="flex-1 space-y-8">
      {/* ── Tab Navigation Bar ────────────────────────────────────── */}
      <div className="glass-card rounded-[2rem] p-1.5 border border-white/5 flex justify-center items-center gap-1">
        {/* YouTube Tab */}
        <button
          onClick={() => setActiveTab('youtube')}
          className={`
            flex items-center gap-3 px-6 py-3.5 rounded-[1.5rem] font-bold text-sm
            tracking-tight transition-all duration-200 relative
            ${activeTab === 'youtube'
              ? 'bg-gradient-to-r from-rose-600/20 to-rose-600/5 text-rose-400 shadow-lg shadow-rose-500/10'
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.04]'
            }
          `}
        >
          {activeTab === 'youtube' && (
            <span className="absolute inset-0 rounded-[1.5rem] border border-rose-500/20" />
          )}
          <span className="material-symbols-outlined text-xl relative z-10">smart_display</span>
          <span className="relative z-10">YouTube</span>
          {activeTab === 'youtube' && (
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse relative z-10" />
          )}
        </button>

        {/* TikTok Tab */}
        <button
          onClick={() => setActiveTab('tiktok')}
          className={`
            flex items-center gap-3 px-6 py-3.5 rounded-[1.5rem] font-bold text-sm
            tracking-tight transition-all duration-200 relative
            ${activeTab === 'tiktok'
              ? 'bg-gradient-to-r from-[#25F4EE]/15 to-[#FE2C55]/5 text-[#25F4EE] shadow-lg shadow-[#25F4EE]/10'
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.04]'
            }
          `}
        >
          {activeTab === 'tiktok' && (
            <span className="absolute inset-0 rounded-[1.5rem] border border-[#25F4EE]/20" />
          )}
          <span className="material-symbols-outlined text-xl relative z-10">music_video</span>
          <span className="relative z-10">TikTok</span>
          {activeTab === 'tiktok' && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#25F4EE] animate-pulse relative z-10" />
          )}
        </button>
      </div>

      {/* ── YouTube Content ─────────────────────────────────────── */}
      {activeTab === 'youtube' && (
        <>
          {hasYouTube ? (
            <YouTubeDashboard />
          ) : (
            /* Banner "Conectar YouTube" */
            <div className="glass-card rounded-[2.5rem] p-14 md:p-20 border border-white/5 flex flex-col items-center justify-center text-center">
              <div className="w-28 h-28 rounded-full bg-rose-500/10 flex items-center justify-center mb-8 border border-rose-500/20 shadow-lg shadow-rose-500/10">
                <span className="material-symbols-outlined text-7xl text-rose-500">smart_display</span>
              </div>
              <h3 className="font-heading text-3xl font-black text-white mb-3 tracking-tight">YouTube não conectado</h3>
              <p className="text-slate-400 text-sm max-w-lg leading-relaxed mb-10">
                Conecte sua conta Google para ver métricas do YouTube, gerenciar seus vídeos e
                acompanhar o desempenho do seu canal em tempo real.
              </p>
              <button
                onClick={handleConnectGoogle}
                disabled={connectingGoogle}
                className="bg-gradient-to-br from-rose-600 to-orange-500 text-white px-10 py-4 rounded-full font-black shadow-xl shadow-rose-500/30 active:scale-95 transition-all flex items-center gap-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-2xl hover:shadow-rose-500/40"
              >
                {connectingGoogle ? (
                  <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                ) : (
                  <span className="material-symbols-outlined text-lg">add</span>
                )}
                Conectar Google / YouTube
              </button>
            </div>
          )}
        </>
      )}

      {/* ── TikTok Content ──────────────────────────────────────── */}
      {activeTab === 'tiktok' && (
        <>
          {hasTikTok ? (
            <TikTokDashboard />
          ) : (
            /* Banner "Conectar TikTok" */
            <div className="glass-card rounded-[2.5rem] p-14 md:p-20 border border-white/5 flex flex-col items-center justify-center text-center">
              <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#25F4EE]/10 to-[#FE2C55]/10 flex items-center justify-center mb-8 border border-[#25F4EE]/20 shadow-lg shadow-[#25F4EE]/10">
                <span className="material-symbols-outlined text-7xl text-[#25F4EE]">music_video</span>
              </div>
              <h3 className="font-heading text-3xl font-black text-white mb-3 tracking-tight">TikTok não conectado</h3>
              <p className="text-slate-400 text-sm max-w-lg leading-relaxed mb-10">
                Conecte sua conta TikTok para ver métricas, gerenciar seu perfil e publicar
                vídeos diretamente do RocketTube.
              </p>
              <button
                onClick={handleConnectTikTok}
                disabled={connectingTikTok}
                className="bg-gradient-to-br from-[#25F4EE] to-[#FE2C55] text-white px-10 py-4 rounded-full font-black shadow-xl shadow-[#FE2C55]/30 active:scale-95 transition-all flex items-center gap-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-2xl hover:shadow-[#FE2C55]/40"
              >
                {connectingTikTok ? (
                  <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                ) : (
                  <span className="material-symbols-outlined text-lg">add</span>
                )}
                Conectar TikTok
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
