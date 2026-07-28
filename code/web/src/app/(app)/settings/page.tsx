'use client';

import { useAuth } from '@/lib/auth';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { db } from '@/lib/db';
import { tiktok, getTikTokUser, setTikTokUser, setTikTokToken, clearTikTokToken, hasTikTokToken } from '@/lib/tiktok';

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]"><div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>}>
      <SettingsContent />
    </Suspense>
  );
}

function SettingsContent() {
  const { user, loading, authProvider } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [apiKey, setApiKey] = useState('••••••••••••••••••••••••••••');
  const [autoPublish, setAutoPublish] = useState(true);
  const [aiSuggestions, setAiSuggestions] = useState(true);
  const [defaultVisibility, setDefaultVisibility] = useState('unlisted');
  const [videoCount, setVideoCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [mounted, setMounted] = useState(false);
  const [tikTokUser, setTikTokUserState] = useState<{ id: string; name: string; avatar: string } | null>(null);
  const [tikTokConnected, setTikTokConnected] = useState(false);
  const [tikTokStatus, setTikTokStatus] = useState<'idle' | 'connecting' | 'success' | 'error'>('idle');
  const [tikTokStatusMsg, setTikTokStatusMsg] = useState('');
  const [googleError, setGoogleError] = useState<string | null>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.tiktok === 'success') {
        setTikTokToken(data.accessToken, data.refreshToken || undefined);
        setTikTokUser({ id: data.userId || 'tiktok-user', name: data.userName || 'TikTok User', avatar: data.userAvatar || '' });
        setTikTokUserState({ id: data.userId || 'tiktok-user', name: data.userName || 'TikTok User', avatar: data.userAvatar || '' });
        setTikTokConnected(true);
        setTikTokStatus('success');
        setTikTokStatusMsg('Conta TikTok conectada com sucesso!');
      } else if (data.tiktok === 'error') {
        setTikTokStatus('error');
        setTikTokStatusMsg(data.reason || 'Erro ao conectar TikTok.');
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    if (authProvider === 'tiktok' && hasTikTokToken()) {
      setTikTokConnected(true);
      const stored = getTikTokUser();
      if (stored) {
        setTikTokUserState(stored);
      } else {
        // TikTok logged in but no tiktok-specific user stored — fall back to auth user
        setTikTokUserState({ id: user?.id || '', name: user?.name || 'TikTok User', avatar: user?.picture || '' });
      }
    } else if (hasTikTokToken()) {
      setTikTokConnected(true);
      const stored = getTikTokUser();
      if (stored) setTikTokUserState(stored);
    }
  }, [authProvider, user]);

  useEffect(() => {
    if (!mounted || !user) return;
    setDisplayName(user.name || '');
    setEmail(user.email || '');

    db.videos.count().then(setVideoCount);
    db.apiKeys.toArray().then(keys => {
      if (keys.length > 0) {
        setApiKey(keys[0].key);
      }
    });
  }, [user, mounted]);

  async function handleSave() {
    setSaving(true);
    setSaveStatus('saving');
    await new Promise(r => setTimeout(r, 800));
    setSaveStatus('saved');
    setTimeout(() => { setSaveStatus('idle'); setSaving(false); }, 2000);
  }

  if (loading || !user || !mounted) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <header className="mb-6">
        <h2 className="font-heading text-3xl text-text-primary mb-1">Configurações</h2>
        <p className="text-on-surface-variant text-sm">
          Gerencie sua engine de automação, chaves de API e preferências do canal.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Account & Subscription */}
        <section className="bg-surface-card border border-border-subtle rounded-xl p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-tertiary-container/10 flex items-center justify-center text-tertiary">
              <span className="material-symbols-outlined">person</span>
            </div>
            <h3 className="font-heading text-xl">Conta &amp; Assinatura</h3>
          </div>
          <div className="space-y-4 flex-1">
            <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low">
              <div>
                <p className="text-xs text-text-muted">Plano Atual</p>
                <p className="text-sm font-bold text-tertiary">Enterprise</p>
              </div>
              <button className="text-primary text-xs hover:underline">Fazer Upgrade</button>
            </div>
            <div className="space-y-2">
              <label className="text-xs text-text-muted">Nome de Exibição</label>
              <input
                className="w-full bg-surface-dim border border-border-subtle rounded-lg px-3 py-2 text-sm focus:border-primary outline-none transition-all"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-text-muted">Email</label>
              <input
                className="w-full bg-surface-dim border border-border-subtle rounded-lg px-3 py-2 text-sm focus:border-primary outline-none transition-all"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-border-subtle">
            <button className="w-full py-2 bg-surface-container-high hover:bg-surface-bright text-on-surface rounded-lg text-sm transition-all">
              Gerenciar Cobrança
            </button>
          </div>
        </section>

        {/* API & Credentials */}
        <section className="bg-surface-card border border-border-subtle rounded-xl p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary-container/10 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined">vpn_key</span>
            </div>
            <h3 className="font-heading text-xl">API &amp; Credenciais</h3>
          </div>
          <div className="space-y-6 flex-1">
            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-xs text-text-muted">Chave da API do YouTube (BYOK)</label>
                <span className="text-success flex items-center gap-1 text-[11px] font-mono">
                  <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: '"FILL" 1' }}>check_circle</span>
                  Validada
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  className="flex-1 bg-surface-dim border border-border-subtle rounded-lg px-3 py-2 text-xs font-mono text-text-muted"
                  type="password"
                  readOnly
                  value={apiKey}
                />
                <button className="px-3 bg-surface-container-high hover:bg-surface-bright rounded-lg transition-colors">
                  <span className="material-symbols-outlined text-lg">edit</span>
                </button>
              </div>
            </div>
          </div>
          <div className="mt-6">
            <button className="w-full py-2 border border-primary text-primary hover:bg-primary/10 rounded-lg text-sm font-bold transition-all">
              Validar Conexão
            </button>
          </div>
        </section>

        {/* TikTok Connection */}
        <section className="bg-surface-card border border-border-subtle rounded-xl p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-[#ff0050]/10 flex items-center justify-center text-[#ff0050]">
              <span className="material-symbols-outlined">music_note</span>
            </div>
            <h3 className="font-heading text-xl">TikTok</h3>
          </div>
          <div className="space-y-5 flex-1">
            {tikTokConnected && tikTokUser ? (
              <div className="flex items-center gap-4 p-4 rounded-lg bg-surface-container-low">
                <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden">
                  {tikTokUser.avatar ? (
                    <img src={tikTokUser.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-slate-400">person</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-on-surface">{tikTokUser.name}</p>
                  <p className="text-xs text-text-muted">Conta conectada</p>
                </div>
                <span className="flex items-center gap-1 text-success text-xs">
                  <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: '"FILL" 1' }}>check_circle</span>
                  Conectado
                </span>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-surface-container-low">
                <p className="text-sm text-text-muted mb-1">Conecte sua conta TikTok para publicar vídeos diretamente do RocketTube.</p>
                <p className="text-xs text-text-muted/60">Escopos: perfil, upload e publicação de vídeos.</p>
              </div>
            )}

            {tikTokStatus === 'error' && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-error-container/10 text-error text-xs">
                <span className="material-symbols-outlined text-sm">error</span>
                {tikTokStatusMsg}
              </div>
            )}

            {tikTokStatus === 'success' && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-success/10 text-success text-xs">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: '"FILL" 1' }}>check_circle</span>
                {tikTokStatusMsg}
              </div>
            )}
          </div>
          <div className="mt-6">
            {tikTokConnected ? (
              <button
                onClick={() => {
                  clearTikTokToken();
                  setTikTokConnected(false);
                  setTikTokUserState(null);
                  setTikTokStatus('idle');
                  setTikTokStatusMsg('');
                }}
                className="w-full py-2 border border-error/50 text-error hover:bg-error/10 rounded-lg text-sm font-bold transition-all"
              >
                Desconectar TikTok
              </button>
            ) : (
              <button
                onClick={async () => {
                  setTikTokStatus('connecting');
                  try {
                    const url = await tiktok.getRedirectUrl();
                    const popup = window.open(url, 'tiktok-auth', 'width=600,height=700,popup=1');
                    if (!popup) {
                      setTikTokStatus('error');
                      setTikTokStatusMsg('Popup bloqueado. Permita popups para este site.');
                    }
                  } catch {
                    setTikTokStatus('error');
                    setTikTokStatusMsg('TIKTOK_CLIENT_KEY não configurado nas variáveis de ambiente.');
                  }
                }}
                disabled={tikTokStatus === 'connecting'}
                className="w-full py-2 bg-[#ff0050] hover:bg-[#ff0050]/90 text-white rounded-lg text-sm font-bold transition-all disabled:opacity-50"
              >
                {tikTokStatus === 'connecting' ? 'Conectando...' : 'Conectar TikTok'}
              </button>
            )}
          </div>
        </section>

        {/* Google / YouTube Account */}
        <section className="bg-surface-card border border-border-subtle rounded-xl p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary-container/10 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined">youtube_activity</span>
            </div>
            <h3 className="font-heading text-xl">Google &amp; YouTube</h3>
          </div>
          <div className="space-y-5 flex-1">
            {authProvider === 'google' ? (
              <div className="flex items-center gap-4 p-4 rounded-lg bg-surface-container-low">
                <div className="w-12 h-12 rounded-full bg-surface-dim flex items-center justify-center overflow-hidden">
                  {user?.picture ? (
                    <img src={user.picture} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-text-muted">person</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-on-surface">{user?.name || 'Usuário Google'}</p>
                  <p className="text-xs text-text-muted">{user?.email || 'Conta Google conectada'}</p>
                </div>
                <span className="flex items-center gap-1 text-success text-xs">
                  <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: '"FILL" 1' }}>check_circle</span>
                  Conectado
                </span>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-surface-container-low">
                <p className="text-sm text-text-muted mb-1">
                  Conecte sua conta Google para publicar vídeos no YouTube diretamente do RocketTube.
                </p>
                <p className="text-xs text-text-muted/60">Escopos: perfil, YouTube Data API, upload e gerenciamento de vídeos.</p>
              </div>
            )}

            {authProvider === 'google' && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-success/10 text-success text-xs">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: '"FILL" 1' }}>check_circle</span>
                YouTube API conectada via login Google
              </div>
            )}
          </div>
          <div className="mt-6">
            {authProvider === 'google' ? (
              <button
                disabled
                className="w-full py-2 bg-surface-container-high text-text-muted rounded-lg text-sm cursor-not-allowed"
              >
                Conta usada para login
              </button>
            ) : (
              <>
                <button
                  onClick={async () => {
                    setGoogleError(null);
                    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
                    if (!clientId) {
                      setGoogleError('GOOGLE_CLIENT_ID não configurado');
                      return;
                    }
                    try {
                      const script = document.createElement('script');
                      script.src = 'https://accounts.google.com/gsi/client';
                      script.async = true;
                      script.defer = true;
                      script.onload = () => {
                        const client = (window as any).google!.accounts.oauth2.initCodeClient({
                          client_id: clientId,
                          scope: 'openid email profile https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly',
                          ux_mode: 'popup',
                          callback: async (response: { code?: string; error?: string }) => {
                            if (response.code) {
                              try {
                                const res = await fetch('/api/auth/google-code', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ code: response.code }),
                                });
                                if (!res.ok) throw new Error();
                                const data = await res.json();
                                localStorage.setItem('rocket-tube-google-token', data.accessToken);
                                if (data.refreshToken) {
                                  localStorage.setItem('rocket-tube-google-refresh', data.refreshToken);
                                }
                                // Update user with Google info, keep TikTok as provider
                                const existingUser = localStorage.getItem('rocket-tube-user');
                                const parsed = existingUser ? JSON.parse(existingUser) : {};
                                const updatedUser = { ...parsed, ...data.user, provider: 'tiktok' as const };
                                localStorage.setItem('rocket-tube-user', JSON.stringify(updatedUser));
                                window.location.reload();
                              } catch {
                                setGoogleError('Falha ao conectar conta Google.');
                              }
                            }
                          },
                        });
                        client.requestCode();
                      };
                      document.head.appendChild(script);
                    } catch {
                      setGoogleError('Erro ao iniciar OAuth do Google.');
                    }
                  }}
                  className="w-full py-2 bg-surface-container hover:bg-surface-container-high border border-border-subtle text-on-surface rounded-lg text-sm font-bold transition-all"
                >
                  Conectar Google / YouTube
                </button>
                {googleError && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-error-container/10 text-error text-xs">
                    <span className="material-symbols-outlined text-sm">error</span>
                    {googleError}
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Automation Prefs */}
        <section className="bg-surface-card border border-border-subtle rounded-xl p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-secondary-container/10 flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined">auto_mode</span>
            </div>
            <h3 className="font-heading text-xl">Preferências de Automação</h3>
          </div>
          <div className="space-y-5 flex-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Publicar Automaticamente</p>
                <p className="text-xs text-text-muted">Enviar automaticamente quando a exportação terminar</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={autoPublish} onChange={e => setAutoPublish(e.target.checked)} />
                <div className="w-11 h-6 bg-surface-dim peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
              </label>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Sugestões de Metadados por IA</p>
                <p className="text-xs text-text-muted">Gerar títulos e tags via GPT-4</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={aiSuggestions} onChange={e => setAiSuggestions(e.target.checked)} />
                <div className="w-11 h-6 bg-surface-dim peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
              </label>
            </div>
            <div className="space-y-2">
              <label className="text-xs text-text-muted">Visibilidade Padrão</label>
              <select
                className="w-full bg-surface-dim border border-border-subtle rounded-lg px-3 py-2 text-sm focus:border-primary outline-none appearance-none"
                value={defaultVisibility}
                onChange={e => setDefaultVisibility(e.target.value)}
              >
                <option value="private">Privado</option>
                <option value="unlisted">Não listado</option>
                <option value="public">Público</option>
              </select>
            </div>
          </div>
        </section>

        {/* Storage & Purge */}
        <section className="bg-surface-card border border-border-subtle rounded-xl p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center text-warning">
              <span className="material-symbols-outlined">database</span>
            </div>
            <h3 className="font-heading text-xl">Armazenamento &amp; Limpeza</h3>
          </div>
          <div className="space-y-6 flex-1">
            <div className="p-4 rounded-lg bg-surface-container-low">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-info text-lg">cloud</span>
                  <p className="text-sm font-bold">Armazenamento Local</p>
                </div>
                <span className="text-xs font-mono text-text-muted">— / —</span>
              </div>
              <div className="w-full bg-surface-dim h-2 rounded-full overflow-hidden">
                <div className="bg-info h-full" style={{ width: '0%' }} />
              </div>
            </div>
            <div className="flex gap-4 p-4 rounded-lg bg-error-container/10 border border-error-container/30">
              <span className="material-symbols-outlined text-error">info</span>
              <div>
                <p className="text-sm font-bold text-on-surface">Política de Limpeza Automática</p>
                <p className="text-xs text-text-muted">
                  Vídeos em estado de rascunho ou falha são removidos do armazenamento local após 30 dias.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-6">
            <button className="w-full py-2 bg-surface-container-high hover:bg-surface-bright rounded-lg text-sm transition-all">
              Solicitar Mais Armazenamento
            </button>
          </div>
        </section>
      </div>

      {/* Danger Zone */}
      <section className="bg-surface-card border border-error/30 rounded-xl p-6 border-dashed">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-error/10 flex items-center justify-center text-error">
            <span className="material-symbols-outlined">gpp_maybe</span>
          </div>
          <h3 className="font-heading text-xl text-error">Zona de Perigo</h3>
        </div>
        <div className="space-y-4 max-w-lg">
          <p className="text-sm text-text-muted">
            Essas ações são irreversíveis. Proceda com extrema cautela.
          </p>
          <div className="pt-2">
            <button className="py-2 px-6 text-error border border-error/50 hover:bg-error/10 rounded-lg text-sm font-bold transition-all">
              Limpar Histórico de Missões
            </button>
          </div>
          <div>
            <button className="py-2 px-6 text-white bg-error hover:bg-error/90 rounded-lg text-sm font-bold transition-all">
              Desativar Conta
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="flex justify-end items-center gap-4 py-6 border-t border-border-subtle">
        <button className="px-6 py-2 text-text-muted hover:text-on-surface transition-colors text-sm">
          Descartar Alterações
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`px-8 py-2 rounded-lg text-sm font-bold shadow-lg transition-all active:scale-95 ${
            saveStatus === 'saved'
              ? 'bg-success text-white'
              : 'bg-primary text-black hover:bg-rocket-red-hover hover:text-white shadow-primary/20'
          }`}
        >
          {saveStatus === 'saving' ? 'Salvando...' : saveStatus === 'saved' ? 'Salvo!' : 'Salvar Configurações'}
        </button>
      </footer>
    </div>
  );
}
