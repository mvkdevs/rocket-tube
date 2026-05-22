'use client';

import { useState, useEffect } from 'react';
import { youtube, type YouTubeChannelStats, type YouTubeVideo } from '@/lib/youtube';
import { db } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<YouTubeChannelStats | null>(null);
  const [recentVideos, setRecentVideos] = useState<YouTubeVideo[]>([]);
  const [localVideos, setLocalVideos] = useState<{ atrasados: number; falhos: number }>({ atrasados: 0, falhos: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoggedIn) { router.replace('/login'); return; }

    (async () => {
      try {
        const [channelStats, ytVideos] = await Promise.all([
          youtube.getChannelStats(),
          youtube.listVideos(10),
        ]);
        setStats(channelStats);
        setRecentVideos(ytVideos);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao carregar YouTube');
      }

      try {
        const all = await db.videos.toArray();
        const now = new Date();
        const atrasados = all.filter(v =>
          v.status === 'scheduled' && v.scheduledAt && new Date(v.scheduledAt) < now
        ).length;
        const falhos = all.filter(v => v.status === 'failed').length;
        setLocalVideos({ atrasados, falhos });
      } catch { /* local db silent */ }

      setLoading(false);
    })();
  }, [isLoggedIn, router]);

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
  if (localVideos.atrasados > 0) alerts.push({ type: 'warning', message: `${localVideos.atrasados} vídeo(s) atrasado(s) — agendamento passou da data.` });
  if (localVideos.falhos > 0) alerts.push({ type: 'error', message: `${localVideos.falhos} vídeo(s) com falha na publicação.` });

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
            { label: 'Na Fila', value: localVideos.atrasados + localVideos.falhos || '0', icon: 'pending', color: 'text-warning' },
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

      {/* Videos Recentes */}
      <div className="bg-surface-card/70 backdrop-blur-sm rounded-xl p-6 border border-border-subtle/50">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-heading text-2xl text-text-primary">Vídeos Publicados</h3>
          <a className="text-primary text-sm font-bold hover:underline" href="#">Ver Todos</a>
        </div>

        {recentVideos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-text-muted gap-3">
            <span className="material-symbols-outlined text-5xl">video_library</span>
            <p>Nenhum vídeo publicado no YouTube ainda.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentVideos.map((video) => (
              <div key={video.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-surface-container-high/20 border border-transparent hover:border-border-subtle transition-all cursor-pointer group">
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
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
