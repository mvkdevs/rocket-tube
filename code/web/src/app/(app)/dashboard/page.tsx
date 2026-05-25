'use client';

import { useState, useEffect, useCallback } from 'react';
import { youtube, type YouTubeChannelStats, type YouTubeVideo } from '@/lib/youtube';
import { db, type Video } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

type SortKey = 'date_desc' | 'date_asc' | 'views_desc' | 'views_asc' | 'likes_desc' | 'likes_asc' | 'comments_desc' | 'comments_asc';

function SimpleChart({ data, color }: { data: { label: string; value: number }[]; color: string }) {
  const max = Math.max(...data.map(d => d.value), 1);
  const w = 600;
  const h = 180;
  const pad = { top: 10, right: 10, bottom: 30, left: 10 };
  const cw = w - pad.left - pad.right;
  const ch = h - pad.top - pad.bottom;
  const step = cw / Math.max(data.length - 1, 1);
  const points = data.map((d, i) => `${pad.left + i * step},${pad.top + ch - (d.value / max) * ch}`);
  const line = points.join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-48">
      <polyline points={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {data.map((d, i) => (
        <circle key={i} cx={pad.left + i * step} cy={pad.top + ch - (d.value / max) * ch} r="2.5" fill={color}>
          <title>{d.label}: {d.value.toLocaleString('pt-BR')}</title>
        </circle>
      ))}
    </svg>
  );
}

export default function DashboardPage() {
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<YouTubeChannelStats | null>(null);
  const [recentVideos, setRecentVideos] = useState<YouTubeVideo[]>([]);
  const [localEntries, setLocalEntries] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('date_desc');
  const [dailyViews, setDailyViews] = useState<{ date: string; views: number }[]>([]);
  const [subGrowth, setSubGrowth] = useState<{ date: string; gained: number; lost: number }[]>([]);
  const [retentionMap, setRetentionMap] = useState<Record<string, { duration: number; percentage: number } | null>>({});
  const [analyticsErr, setAnalyticsErr] = useState<string | null>(null);

  /* Edit modal */
  const [editVideo, setEditVideo] = useState<YouTubeVideo | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editVisibility, setEditVisibility] = useState('private');
  const [savingEdit, setSavingEdit] = useState(false);

  const load = useCallback(async (force?: boolean) => {
    if (!isLoggedIn) return;
    setLoading(true);
    setAnalyticsErr(null);
    try {
      const [channelStats, ytVideos, all] = await Promise.all([
        youtube.getChannelStats(force),
        youtube.listVideos(50, force),
        db.videos.toArray(),
      ]);
      setStats(channelStats);
      setRecentVideos(ytVideos);
      setLocalEntries(all);

      const [views, growth] = await Promise.all([
        youtube.getDailyViews(force).catch(() => []),
        youtube.getSubscriberGrowth(force).catch(() => []),
      ]);
      setDailyViews(views);
      setSubGrowth(growth);
      if (!views.length && !growth.length) {
        setAnalyticsErr('YouTube Analytics API não disponível. Ative a API no Google Cloud Console.');
      }

      const retention: Record<string, { duration: number; percentage: number } | null> = {};
      for (const v of ytVideos.slice(0, 10)) {
        retention[v.id] = await youtube.getVideoRetention(v.id, force).catch(() => null);
      }
      setRetentionMap(retention);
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

  const openEdit = (video: YouTubeVideo) => {
    setEditVideo(video);
    setEditTitle(video.snippet.title);
    setEditDesc(video.snippet.description);
    setEditTags((video.snippet.tags || []).join(', '));
    setEditVisibility('private');
  };

  const closeEdit = () => {
    setEditVideo(null);
    setSavingEdit(false);
  };

  const saveEdit = async () => {
    if (!editVideo) return;
    setSavingEdit(true);
    try {
      await youtube.updateVideo(editVideo.id, {
        title: editTitle,
        description: editDesc,
        tags: editTags.split(',').map(t => t.trim()).filter(Boolean),
      });
      closeEdit();
      await load();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao atualizar');
    }
    setSavingEdit(false);
  };

  const formatNum = (n: string) => {
    const v = parseInt(n);
    if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
    return v.toString();
  };

  const sorted = [...recentVideos].sort((a, b) => {
    const aViews = parseInt(a.statistics?.viewCount || '0');
    const bViews = parseInt(b.statistics?.viewCount || '0');
    const aLikes = parseInt(a.statistics?.likeCount || '0');
    const bLikes = parseInt(b.statistics?.likeCount || '0');
    const aComments = parseInt(a.statistics?.commentCount || '0');
    const bComments = parseInt(b.statistics?.commentCount || '0');
    const aDate = new Date(a.snippet.publishedAt).getTime();
    const bDate = new Date(b.snippet.publishedAt).getTime();
    switch (sortKey) {
      case 'date_asc': return aDate - bDate;
      case 'views_desc': return bViews - aViews;
      case 'views_asc': return aViews - bViews;
      case 'likes_desc': return bLikes - aLikes;
      case 'likes_asc': return aLikes - bLikes;
      case 'comments_desc': return bComments - aComments;
      case 'comments_asc': return aComments - bComments;
      default: return bDate - aDate;
    }
  });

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
  if (falhos.length > 0) alerts.push({ type: 'error', message: `${falhos.length} vídeo(s) com falha na publicação.` });

  const totalViews = recentVideos.reduce((s, v) => s + parseInt(v.statistics?.viewCount || '0'), 0);
  const totalLikes = recentVideos.reduce((s, v) => s + parseInt(v.statistics?.likeCount || '0'), 0);
  const totalComments = recentVideos.reduce((s, v) => s + parseInt(v.statistics?.commentCount || '0'), 0);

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
        <button onClick={() => load(true)} className="flex items-center gap-2 px-3 py-1.5 text-sm border border-border-subtle rounded-lg hover:border-primary transition-colors">
          <span className="material-symbols-outlined text-sm">refresh</span>Recarregar
        </button>
      </div>

      {/* KPIs */}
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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-surface-card/70 backdrop-blur-sm rounded-xl p-6 border border-border-subtle/50">
          <h3 className="font-heading text-lg text-text-primary mb-4">Visualizações (últimos 90 dias)</h3>
          {analyticsErr ? (
            <div className="flex flex-col items-center justify-center py-12 text-text-muted gap-3">
              <span className="material-symbols-outlined text-4xl">bar_chart</span>
              <p className="text-sm text-center">{analyticsErr}</p>
              <p className="text-xs text-center">Ative a YouTube Analytics API no Google Cloud Console e autorize o escopo nas Configurações.</p>
            </div>
          ) : dailyViews.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-text-muted">
              <span className="material-symbols-outlined animate-spin text-lg mr-2">sync</span>
              <span className="text-sm">Carregando...</span>
            </div>
          ) : (
            <SimpleChart data={dailyViews.map(d => ({ label: d.date.slice(5), value: d.views }))} color="#3B82F6" />
          )}
        </div>
        <div className="bg-surface-card/70 backdrop-blur-sm rounded-xl p-6 border border-border-subtle/50">
          <h3 className="font-heading text-lg text-text-primary mb-4">Crescimento de Inscritos</h3>
          {analyticsErr ? (
            <div className="flex flex-col items-center justify-center py-12 text-text-muted gap-3">
              <span className="material-symbols-outlined text-4xl">trending_up</span>
              <p className="text-sm text-center">{analyticsErr}</p>
              <p className="text-xs text-center">Ative a YouTube Analytics API no Google Cloud Console para acompanhar a evolução.</p>
            </div>
          ) : subGrowth.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-text-muted">
              <span className="material-symbols-outlined animate-spin text-lg mr-2">sync</span>
              <span className="text-sm">Carregando...</span>
            </div>
          ) : (
            <SimpleChart data={subGrowth.map(d => ({ label: d.date.slice(5), value: d.gained - d.lost }))} color="#22C55E" />
          )}
        </div>
      </div>

      {/* Mini KPIs */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Views (últ. 50)', value: formatNum(totalViews.toString()), icon: 'visibility', color: 'text-info' },
          { label: 'Total Likes', value: formatNum(totalLikes.toString()), icon: 'thumb_up', color: 'text-primary' },
          { label: 'Total Comentários', value: formatNum(totalComments.toString()), icon: 'chat', color: 'text-success' },
        ].map((s, i) => (
          <div key={i} className="bg-surface-card/70 backdrop-blur-sm p-4 rounded-xl border border-border-subtle/50">
            <div className="flex items-center gap-2 mb-1">
              <span className={`material-symbols-outlined text-sm ${s.color}`}>{s.icon}</span>
              <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider">{s.label}</span>
            </div>
            <p className="font-heading text-2xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Videos Publicados */}
      <div className="bg-surface-card/70 backdrop-blur-sm rounded-xl p-6 border border-border-subtle/50">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h3 className="font-heading text-2xl text-text-primary">Vídeos Publicados no YouTube</h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-muted">Ordenar:</span>
            <select value={sortKey} onChange={e => setSortKey(e.target.value as SortKey)}
              className="bg-surface-dim border border-border-subtle rounded-lg px-2 py-1 text-xs focus:border-primary outline-none">
              <option value="date_desc">Mais recentes</option>
              <option value="date_asc">Mais antigos</option>
              <option value="views_desc">Mais vistos</option>
              <option value="views_asc">Menos vistos</option>
              <option value="likes_desc">Mais curtidas</option>
              <option value="likes_asc">Menos curtidas</option>
              <option value="comments_desc">Mais comentários</option>
              <option value="comments_asc">Menos comentários</option>
            </select>
          </div>
        </div>

        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-text-muted gap-3">
            <span className="material-symbols-outlined text-5xl">video_library</span>
            <p>Nenhum vídeo publicado no YouTube ainda.</p>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="grid grid-cols-[auto_1fr_auto_auto_auto_auto_auto] gap-4 px-3 py-2 text-[10px] font-mono text-text-muted uppercase tracking-wider border-b border-border-subtle">
              <span className="w-20">Thumb</span>
              <span>Título</span>
              <span className="w-16 text-right">Views</span>
              <span className="w-12 text-right">Curt.</span>
              <span className="w-12 text-right">Coment.</span>
              <span className="w-14 text-right">Retenção</span>
              <span className="w-24 text-right">Data</span>
            </div>
            {sorted.map((video) => {
              const views = parseInt(video.statistics?.viewCount || '0');
              const likes = parseInt(video.statistics?.likeCount || '0');
              const comments = parseInt(video.statistics?.commentCount || '0');
              const retention = retentionMap[video.id]?.percentage
                ? retentionMap[video.id]!.percentage.toFixed(1)
                : likes > 0 && views > 0
                  ? ((likes / views) * 100).toFixed(1)
                  : '—';
              return (
                <div key={video.id}
                  className="grid grid-cols-[auto_1fr_auto_auto_auto_auto_auto] gap-4 items-center p-3 rounded-lg hover:bg-surface-container-high/20 border border-transparent hover:border-border-subtle transition-all group">
                  <div className="w-20 h-12 rounded bg-surface-container-highest overflow-hidden shrink-0">
                    {video.snippet.thumbnails?.default?.url ? (
                      <img src={video.snippet.thumbnails.default.url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-text-muted">movie</span>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold truncate">{video.snippet.title}</h4>
                  </div>
                  <span className="text-xs text-text-muted text-right font-mono w-16">{formatNum(video.statistics?.viewCount || '0')}</span>
                  <span className="text-xs text-text-muted text-right font-mono w-12">{formatNum(video.statistics?.likeCount || '0')}</span>
                  <span className="text-xs text-text-muted text-right font-mono w-12">{formatNum(video.statistics?.commentCount || '0')}</span>
                  <span className="text-xs text-text-muted text-right font-mono w-14">{retention}%</span>
                  <span className="text-xs text-text-muted font-mono w-24 text-right">{new Date(video.snippet.publishedAt).toLocaleDateString('pt-BR')}</span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(video)}
                      className="p-1.5 text-text-muted hover:text-primary rounded transition-colors" title="Editar no RocketTube">
                      <span className="material-symbols-outlined text-lg">edit</span>
                    </button>
                    <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer"
                      className="p-1.5 text-text-muted hover:text-primary rounded transition-colors" title="Abrir no YouTube">
                      <span className="material-symbols-outlined text-lg">open_in_new</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Videos Locais */}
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

      {/* Edit Modal */}
      {editVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={closeEdit}>
          <div className="bg-surface-card rounded-2xl border border-border-subtle shadow-2xl w-full max-w-lg mx-4 overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-border-subtle">
              <h3 className="font-heading text-xl text-text-primary">Editar Vídeo</h3>
              <button onClick={closeEdit} className="text-text-muted hover:text-on-surface transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-24 h-14 rounded-lg bg-surface-container-highest overflow-hidden shrink-0 flex items-center justify-center">
                  {editVideo.snippet.thumbnails?.default?.url ? (
                    <img src={editVideo.snippet.thumbnails.default.url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-text-muted">movie</span>
                  )}
                </div>
                <div className="text-sm text-text-muted">
                  <p className="font-bold text-text-primary truncate">{editVideo.snippet.title}</p>
                  <p className="text-xs">ID: {editVideo.id}</p>
                </div>
              </div>
              <div>
                <label className="text-xs font-mono text-text-muted uppercase tracking-wider block mb-1">Título</label>
                <input value={editTitle} onChange={e => setEditTitle(e.target.value)}
                  className="w-full bg-surface-dim border border-border-subtle rounded-lg px-3 py-2 text-sm focus:border-primary outline-none" />
              </div>
              <div>
                <label className="text-xs font-mono text-text-muted uppercase tracking-wider block mb-1">Descrição</label>
                <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} rows={3}
                  className="w-full bg-surface-dim border border-border-subtle rounded-lg px-3 py-2 text-sm focus:border-primary outline-none resize-none" />
              </div>
              <div>
                <label className="text-xs font-mono text-text-muted uppercase tracking-wider block mb-1">Tags (separadas por vírgula)</label>
                <input value={editTags} onChange={e => setEditTags(e.target.value)}
                  className="w-full bg-surface-dim border border-border-subtle rounded-lg px-3 py-2 text-sm focus:border-primary outline-none" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-border-subtle bg-surface-container-low">
              <button onClick={closeEdit} className="px-4 py-2 text-sm text-text-muted hover:text-on-surface transition-colors">Cancelar</button>
              <button onClick={saveEdit} disabled={savingEdit || !editTitle.trim()}
                className="px-6 py-2 text-sm font-bold bg-primary text-on-primary rounded-lg hover:bg-rocket-red-hover transition-all disabled:opacity-50 flex items-center gap-2">
                {savingEdit && <span className="material-symbols-outlined animate-spin text-sm">sync</span>}
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
