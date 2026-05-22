'use client';

import { useState, useEffect, useCallback } from 'react';
import { youtube, type YouTubeChannelStats, type YouTubeVideo } from '@/lib/youtube';
import { db, type Video } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<YouTubeChannelStats | null>(null);
  const [recentVideos, setRecentVideos] = useState<YouTubeVideo[]>([]);
  const [localEntries, setLocalEntries] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isLoggedIn) return;

    setLoading(true);
    try {
      const [channelStats, ytVideos, all] = await Promise.all([
        youtube.getChannelStats(),
        youtube.listVideos(10),
        db.videos.toArray(),
      ]);
      setStats(channelStats);
      setRecentVideos(ytVideos);
      setLocalEntries(all);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar YouTube');
    }
    setLoading(false);
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) { router.replace('/login'); return; }
    load();
  }, [isLoggedIn, router, load]);

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Remover "${title}" do RocketTube?`)) return;
    const v = localEntries.find(v => v.id === id);
    if (v?.youtubeId) {
      if (!confirm(`"${title}" já está publicado no YouTube. Remover apenas do RocketTube? O vídeo original não será afetado.`)) return;
    }
    await db.videos.delete(id);
    await load();
  };

  const formatNum = (n: string) => {
    const v = parseInt(n);
    if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
    return v.toString();
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-4">
          <span className="material-symbols-outlined text-5xl text-error">error</span>
          <p className="text-text-muted">{error}</p>
          <button onClick={() => window.location.reload()} className="bg-primary-container text-white px-6 py-2 rounded-lg font-bold">Tentar novamente</button>
        </div>
      </div>
    );
  }

  const alerts: { type: 'warning' | 'error'; message: string }[] = [];
  const now = new Date();
  const atrasados = localEntries.filter(v => v.status === 'uploaded' && v.scheduledAt && new Date(v.scheduledAt) < now);
  const falhos = localEntries.filter(v => v.status === 'failed');
  const draftCount = localEntries.filter(v => v.status === 'draft' || v.status === 'ready').length;
  const publishedHere = localEntries.filter(v => v.youtubeId).length;
  if (atrasados.length > 0) alerts.push({ type: 'warning', message: `${atrasados.length} vídeo(s) com agendamento vencido — marque como "Público" se já estão visíveis.` });

  const statusLabel: Record<string, string> = {
    draft: 'Rascunho', ready: 'Pronto para Envio', uploaded: 'Enviado', public: 'Público',
    queued: 'Em Fila', quota_waiting: 'Aguardando Cota', failed: 'Falhou',
  };

  return (
    <div className="p-6 flex-1 space-y-6">
      {/* Alertas */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((a, i) => (
            <div key={i} className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${a.type === 'warning' ? 'bg-warning/10 border-warning/30 text-warning' : 'bg-error/10 border-error/30 text-error'}`}>
              <span className="material-symbols-outlined">{a.type === 'warning' ? 'warning' : 'error'}</span>
              <span className="text-sm font-medium">{a.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Welcome */}
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-heading text-3xl text-text-primary">Performance Hub</h2>
          <p className="text-text-muted">Dados em tempo real do seu canal do YouTube.</p>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Inscritos', value: formatNum(stats.subscriberCount), icon: 'group', color: 'text-primary' },
            { label: 'Visualizações', value: formatNum(stats.viewCount), icon: 'visibility', color: 'text-info' },
            { label: 'Vídeos', value: formatNum(stats.videoCount), icon: 'video_library', color: 'text-success' },
            { label: 'Rascunhos', value: draftCount.toString(), icon: 'edit_note', color: 'text-text-muted' },
          ].map((s, i) => (
            <div key={i} className="bg-surface-card/70 backdrop-blur-sm p-5 rounded-xl border border-border-subtle/50">
              <div className="flex items-center gap-3 mb-2">
                <span className={`material-symbols-outlined ${s.color}`}>{s.icon}</span>
                <span className="text-xs font-mono text-text-muted uppercase tracking-wider">{s.label}</span>
              </div>
              <p className="font-heading text-3xl font-bold">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Videos Recentes do YouTube */}
      <div className="bg-surface-card/70 backdrop-blur-sm rounded-xl p-6 border border-border-subtle/50">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-heading text-2xl text-text-primary">Vídeos Publicados no YouTube</h3>
          <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer"
            className="text-primary text-sm font-bold hover:underline flex items-center gap-1">
            Abrir YouTube
            <span className="material-symbols-outlined text-sm">open_in_new</span>
          </a>
        </div>

        {recentVideos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-text-muted gap-3">
            <span className="material-symbols-outlined text-5xl">video_library</span>
            <p>Nenhum vídeo publicado no YouTube ainda.</p>
          </div>
        ) : (
          <div className="space-y-1">
            {recentVideos.map((video) => {
              const local = localEntries.find(v => v.youtubeId === video.id);
              return (
                <div key={video.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-surface-container-high/20 border border-transparent hover:border-border-subtle transition-all group">
                  <div className="w-20 h-12 rounded bg-surface-container-highest overflow-hidden shrink-0">
                    {video.snippet.thumbnails?.default?.url ? (
                      <img src={video.snippet.thumbnails.default.url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-text-muted">movie</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold truncate">{video.snippet.title}</h4>
                    <p className="text-xs text-text-muted">
                      {video.statistics && `${formatNum(video.statistics.viewCount)} visualizações  · `}
                      {new Date(video.snippet.publishedAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-text-muted">
                    {video.statistics && (
                      <>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">thumb_up</span>
                          {formatNum(video.statistics.likeCount || '0')}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">chat</span>
                          {formatNum(video.statistics.commentCount || '0')}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer"
                      className="p-1.5 text-text-muted hover:text-primary rounded transition-colors" title="Abrir no YouTube">
                      <span className="material-symbols-outlined text-lg">open_in_new</span>
                    </a>
                    {local && (
                      <button onClick={() => handleDelete(local.id!, local.title)}
                        className="p-1.5 text-text-muted hover:text-error rounded transition-colors" title="Remover do RocketTube">
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Videos Locais (RocketTube) */}
      {localEntries.length > 0 && (
        <div className="bg-surface-card/70 backdrop-blur-sm rounded-xl p-6 border border-border-subtle/50">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-heading text-2xl text-text-primary">
              Vídeos no RocketTube
              <span className="text-sm font-mono text-text-muted ml-3">{localEntries.length} entrada(s)</span>
            </h3>
            <a href="/editor" className="text-primary text-sm font-bold hover:underline flex items-center gap-1">
              Ir para Editor
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </a>
          </div>

          <div className="space-y-1">
            {localEntries.map((v) => (
              <div key={v.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-surface-container-high/20 border border-transparent hover:border-border-subtle transition-all group">
                <div className="w-20 h-12 rounded bg-surface-container-highest overflow-hidden shrink-0 flex items-center justify-center">
                  {v.thumbnailUrl ? (
                    <img src={v.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-text-muted">movie</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold truncate">{v.title}</h4>
                  <p className="text-xs text-text-muted flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                       v.status === 'failed' ? 'bg-error/10 text-error' :
                       v.status === 'draft' ? 'bg-surface-container-high text-text-muted' :
                       v.status === 'uploaded' ? 'bg-info/10 text-info' :
                       v.status === 'ready' || v.status === 'public' ? 'bg-success/10 text-success' :
                       v.status === 'quota_waiting' ? 'bg-warning/10 text-warning' :
                       'bg-info/10 text-info'
                     }`}>{statusLabel[v.status] || v.status}</span>
                    {v.scheduledAt && new Date(v.scheduledAt).toLocaleDateString('pt-BR')}
                    {v.fileSize && ` · ${(v.fileSize / 1e6).toFixed(1)} MB`}
                  </p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {v.youtubeUrl && (
                    <a href={v.youtubeUrl} target="_blank" rel="noopener noreferrer"
                      className="p-1.5 text-text-muted hover:text-primary rounded transition-colors" title="Abrir no YouTube">
                      <span className="material-symbols-outlined text-lg">open_in_new</span>
                    </a>
                  )}
                  <a href="/editor" className="p-1.5 text-text-muted hover:text-info rounded transition-colors" title="Editar">
                    <span className="material-symbols-outlined text-lg">edit</span>
                  </a>
                  <button onClick={() => handleDelete(v.id!, v.title)}
                    className="p-1.5 text-text-muted hover:text-error rounded transition-colors" title="Remover">
                    <span className="material-symbols-outlined text-lg">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
