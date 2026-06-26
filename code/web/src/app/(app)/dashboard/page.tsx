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

  /* Preview modal */
  const [previewVideo, setPreviewVideo] = useState<Video | any | null>(null);
  const [objectUrls, setObjectUrls] = useState<Record<number, string>>({});

  /* Pagination */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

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

      const urls: Record<number, string> = {};
      all.forEach(v => {
        if (v.id && v.file) urls[v.id] = URL.createObjectURL(v.file);
      });
      setObjectUrls(urls);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar YouTube');
    }
    setLoading(false);
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) { router.replace('/login'); return; }
    load();
  }, [isLoggedIn, router, load]);

  useEffect(() => { setCurrentPage(1); }, [sortKey]);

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
      <div className="h-full flex items-center justify-center bg-surface-dim">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin shadow-lg shadow-rose-500/20" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center bg-surface-dim">
        <div className="text-center space-y-6 glass-card p-12 rounded-[2rem]">
          <span className="material-symbols-outlined text-6xl text-rose-500">error</span>
          <p className="text-slate-400 text-lg">{error}</p>
          <button onClick={() => window.location.reload()} className="bg-gradient-to-br from-rose-600 to-orange-500 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-rose-500/30 active:scale-95 transition-all">Tentar novamente</button>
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

  const totalPages = Math.ceil(sorted.length / itemsPerPage);
  const paginatedVideos = sorted.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="flex-1 space-y-8">
      {/* Alertas */}
      {alerts.length > 0 && (
        <div className="space-y-3">
          {alerts.map((a, i) => (
            <div key={i} className={`flex items-center gap-4 px-6 py-4 rounded-2xl border backdrop-blur-xl ${a.type === 'warning' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
              <span className="material-symbols-outlined">{a.type === 'warning' ? 'warning' : 'error'}</span>
              <span className="text-sm font-bold tracking-tight">{a.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Welcome */}
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-heading text-4xl text-white font-extrabold tracking-tight">Performance <span className="text-gradient">Hub</span></h2>
          <p className="text-slate-400 font-light mt-1">Dados estruturados em tempo real do seu canal.</p>
        </div>
        <button onClick={() => load(true)} className="bg-gradient-to-br from-rose-600 to-orange-500 text-white px-6 py-2.5 rounded-full text-xs font-bold shadow-lg shadow-rose-500/30 active:scale-95 transition-all flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">refresh</span>Recarregar
        </button>
      </div>

      {/* KPIs */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Inscritos', value: formatNum(stats.subscriberCount), icon: 'group', color: 'text-rose-500', glow: 'shadow-rose-500/10' },
            { label: 'Visualizações', value: formatNum(stats.viewCount), icon: 'visibility', color: 'text-orange-500', glow: 'shadow-orange-500/10' },
            { label: 'Vídeos', value: formatNum(stats.videoCount), icon: 'video_library', color: 'text-indigo-500', glow: 'shadow-indigo-500/10' },
            { label: 'Rascunhos', value: draftCount.toString(), icon: 'edit_note', color: 'text-slate-500', glow: 'shadow-slate-500/10' },
          ].map((s, i) => (
            <div key={i} className={`glass-card p-8 rounded-[2.5rem] border border-white/5 transition-transform hover:-translate-y-1 duration-300 relative overflow-hidden group`}>
              <div className={`absolute -bottom-10 -right-10 w-24 h-24 rounded-full blur-3xl opacity-10 ${s.color.replace('text-', 'bg-')}`} />
              <div className="flex items-center gap-3 mb-4">
                <span className={`material-symbols-outlined ${s.color} text-2xl group-hover:scale-110 transition-transform`}>{s.icon}</span>
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-[0.2em]">{s.label}</span>
              </div>
              <p className="font-heading text-4xl font-black text-white tracking-tighter">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card rounded-[2.5rem] p-10 border border-white/5">
          <h3 className="font-heading text-lg font-bold text-white mb-8 tracking-tight flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            Visualizações (últimos 90 dias)
          </h3>
          {analyticsErr ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-4">
              <span className="material-symbols-outlined text-5xl opacity-30">bar_chart</span>
              <p className="text-sm text-center max-w-xs">{analyticsErr}</p>
            </div>
          ) : dailyViews.length === 0 ? (
            <div className="flex items-center justify-center py-20 text-slate-600">
              <span className="material-symbols-outlined animate-spin mr-3">sync</span>
              <span className="text-sm font-mono uppercase tracking-widest">Calculando...</span>
            </div>
          ) : (
            <SimpleChart data={dailyViews.map(d => ({ label: d.date.slice(5), value: d.views }))} color="#e11d48" />
          )}
        </div>
        <div className="glass-card rounded-[2.5rem] p-10 border border-white/5">
          <h3 className="font-heading text-lg font-bold text-white mb-8 tracking-tight flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            Crescimento de Inscritos
          </h3>
          {analyticsErr ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-4">
              <span className="material-symbols-outlined text-5xl opacity-30">trending_up</span>
              <p className="text-sm text-center max-w-xs">{analyticsErr}</p>
            </div>
          ) : subGrowth.length === 0 ? (
            <div className="flex items-center justify-center py-20 text-slate-600">
              <span className="material-symbols-outlined animate-spin mr-3">sync</span>
              <span className="text-sm font-mono uppercase tracking-widest">Calculando...</span>
            </div>
          ) : (
            <SimpleChart data={subGrowth.map(d => ({ label: d.date.slice(5), value: d.gained - d.lost }))} color="#f97316" />
          )}
        </div>
      </div>

      {/* Mini KPIs */}
      <div className="grid grid-cols-3 gap-6">
        {[
          { label: 'Total Views (últ. 50)', value: formatNum(totalViews.toString()), icon: 'visibility', color: 'text-rose-400' },
          { label: 'Total Likes', value: formatNum(totalLikes.toString()), icon: 'thumb_up', color: 'text-orange-400' },
          { label: 'Total Comentários', value: formatNum(totalComments.toString()), icon: 'chat', color: 'text-indigo-400' },
        ].map((s, i) => (
          <div key={i} className="glass-card p-6 rounded-[2rem] border border-white/5">
            <div className="flex items-center gap-3 mb-2">
              <span className={`material-symbols-outlined text-lg ${s.color}`}>{s.icon}</span>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em]">{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Videos do YouTube */}
      <div className="glass-card rounded-[2.5rem] p-10 border border-white/5 overflow-hidden relative">
        <div className="flex flex-wrap items-center justify-between gap-6 mb-10">
          <div>
            <h3 className="font-heading text-2xl font-bold text-white tracking-tight">Conteúdo Publicado</h3>
            <p className="text-slate-500 text-sm mt-1">Sincronizado diretamente do seu canal.</p>
          </div>
          <div className="flex items-center gap-3 bg-white/5 p-1 rounded-full border border-white/10">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest ml-4">Ordenar</span>
            <select value={sortKey} onChange={e => setSortKey(e.target.value as SortKey)}
              className="bg-slate-800 border-none rounded-full px-4 py-2 text-xs font-bold focus:ring-0 outline-none text-white appearance-none cursor-pointer">
              <option value="date_desc">Novos</option>
              <option value="views_desc">Vistos</option>
              <option value="likes_desc">Curtidas</option>
            </select>
          </div>
        </div>

        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-600 gap-6">
            <span className="material-symbols-outlined text-6xl opacity-20">video_library</span>
            <p className="text-sm font-medium tracking-wide">Sem vídeos detectados no YouTube.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {paginatedVideos.map((video) => {
              const views = parseInt(video.statistics?.viewCount || '0');
              const likes = parseInt(video.statistics?.likeCount || '0');
              const visibility = video.status?.privacyStatus?.toLowerCase() || 'public';
              const visIcon = visibility === 'public' ? 'public' : visibility === 'private' ? 'visibility_off' : visibility === 'unlisted' ? 'link_off' : 'edit_note';
              const retention = retentionMap[video.id]?.percentage
                ? retentionMap[video.id]!.percentage.toFixed(1)
                : likes > 0 && views > 0
                  ? ((likes / views) * 100).toFixed(1)
                  : '—';
              return (
                <div key={video.id}
                  className="flex items-center gap-6 p-4 rounded-2xl hover:bg-white/[0.03] transition-all group border border-transparent hover:border-white/5">
                  <div className="w-40 aspect-video rounded-xl bg-slate-800 overflow-hidden shrink-0 border border-white/5 relative">
                    {video.snippet.thumbnails?.medium?.url ? (
                      <img src={video.snippet.thumbnails.medium.url} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-slate-600">movie</span>
                      </div>
                    )}
                    <div className="absolute bottom-2 right-2 bg-black/80 px-1.5 py-0.5 rounded text-[10px] font-bold text-white backdrop-blur-md">
                       HD
                    </div>
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <h4 className="text-base font-bold text-white truncate group-hover:text-rose-400 transition-colors">{video.snippet.title}</h4>
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-xs text-slate-500">visibility</span>
                        <span className="text-xs font-mono font-bold text-slate-300">{formatNum(video.statistics?.viewCount || '0')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-xs text-slate-500">thumb_up</span>
                        <span className="text-xs font-mono font-bold text-slate-300">{formatNum(video.statistics?.likeCount || '0')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-xs text-slate-500">analytics</span>
                        <span className="text-xs font-mono font-bold text-rose-500">{retention}%</span>
                      </div>
                      <div className="flex items-center gap-3 ml-auto">
                        <span className="material-symbols-outlined text-xs text-slate-500">{visIcon}</span>
                        <span className="text-[10px] font-mono text-slate-600 uppercase tracking-widest">{new Date(video.snippet.publishedAt).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setPreviewVideo({ ...video, youtubeId: video.id, status: 'public', visibility: 'public' })}
                      className="w-10 h-10 flex items-center justify-center bg-rose-500/10 hover:bg-rose-500/20 rounded-full text-rose-500 transition-all">
                      <span className="material-symbols-outlined text-xl">play_circle</span>
                    </button>
                    <button onClick={() => openEdit(video)}
                      className="w-10 h-10 flex items-center justify-center bg-rose-500/10 hover:bg-rose-500/20 rounded-full text-rose-500 transition-all">
                      <span className="material-symbols-outlined text-xl">edit</span>
                    </button>
                    <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer"
                      className="w-10 h-10 flex items-center justify-center bg-rose-500/10 hover:bg-rose-500/20 rounded-full text-rose-500 transition-all">
                      <span className="material-symbols-outlined text-xl">open_in_new</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
              className="w-10 h-10 flex items-center justify-center rounded-xl text-rose-500 hover:bg-rose-500/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed">
              <span className="material-symbols-outlined text-sm">chevron_left</span>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setCurrentPage(p)}
                className={`w-10 h-10 rounded-xl text-xs font-black transition-all ${currentPage === p ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'text-rose-500 hover:bg-rose-500/10'}`}>
                {p}
              </button>
            ))}
            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
              className="w-10 h-10 flex items-center justify-center rounded-xl text-rose-500 hover:bg-rose-500/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed">
              <span className="material-symbols-outlined text-sm">chevron_right</span>
            </button>
          </div>
        )}
      </div>

      {/* Videos Locais */}
      {localEntries.length > 0 && (
        <div className="glass-card rounded-[2.5rem] p-10 border border-white/5">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="font-heading text-2xl font-bold text-white tracking-tight">Rockets em Preparação</h3>
              <p className="text-slate-500 text-sm mt-1">{localEntries.length} vídeos no fluxo de automação.</p>
            </div>
            <a href="/editor" className="bg-gradient-to-br from-rose-600 to-orange-500 text-white text-xs font-black px-6 py-3 rounded-full shadow-lg shadow-rose-500/20 active:scale-95 transition-all flex items-center gap-2 uppercase tracking-widest">
              Abrir Editor Completo
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {localEntries.map((v) => (
              <div key={v.id} className="flex items-center gap-5 p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-rose-500/20 transition-all group">
                <div className="w-32 aspect-video rounded-xl bg-slate-900 overflow-hidden shrink-0 flex items-center justify-center relative">
                  {v.thumbnailUrl ? (
                    <img src={v.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-slate-600 text-3xl">movie</span>
                  )}
                  <div className={`absolute top-2 left-2 w-2 h-2 rounded-full ${v.status === 'uploaded' ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-white truncate">{v.title}</h4>
                  <div className="mt-2 flex items-center gap-3">
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${
                       v.status === 'failed' ? 'bg-rose-500/20 text-rose-400' :
                       v.status === 'draft' ? 'bg-slate-800 text-slate-500' :
                       v.status === 'uploaded' ? 'bg-emerald-500/20 text-emerald-400' :
                       'bg-indigo-500/20 text-indigo-400'
                     }`}>{statusLabel[v.status] || v.status}</span>
                    {v.scheduledAt && <span className="text-[10px] font-mono text-slate-500">{new Date(v.scheduledAt).toLocaleDateString('pt-BR')}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPreviewVideo(v)}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-all">
                    <span className="material-symbols-outlined text-xl">play_circle</span>
                  </button>
                  <button onClick={() => handleDelete(v.id!, v.title)}
                    className="w-10 h-10 flex items-center justify-center rounded-full text-slate-600 hover:text-rose-500 hover:bg-rose-500/10 transition-all opacity-0 group-hover:opacity-100">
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6" onClick={closeEdit}>
          <div className="absolute inset-0 bg-slate-950/95" />
          <div className="bg-slate-900 rounded-[3rem] w-full max-w-2xl relative overflow-hidden border border-white/10 shadow-2xl" onClick={e => e.stopPropagation()}>
             <div className="absolute top-0 right-0 p-8">
               <button onClick={closeEdit} className="w-12 h-12 flex items-center justify-center bg-white/5 rounded-full text-white hover:bg-white/10 transition-all">
                  <span className="material-symbols-outlined">close</span>
               </button>
             </div>
             <div className="p-12 space-y-10">
               <div>
                 <h3 className="font-heading text-3xl font-extrabold text-white">Editar Metadados</h3>
                 <p className="text-slate-400 mt-2">Alterações serão enviadas diretamente ao YouTube.</p>
               </div>

               <div className="flex gap-8 items-start">
                 <div className="w-48 aspect-video rounded-2xl bg-slate-800 overflow-hidden border border-white/5 shrink-0">
                    <img src={editVideo.snippet.thumbnails?.medium?.url} className="w-full h-full object-cover" alt="" />
                 </div>
                 <div className="flex-1 space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest ml-1">Título do Vídeo</label>
                       <input value={editTitle} onChange={e => setEditTitle(e.target.value)}
                         className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-4 text-white focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all font-bold" />
                    </div>
                 </div>
               </div>

               <div className="space-y-2">
                  <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest ml-1">Descrição</label>
                  <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} rows={4}
                    className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-4 text-white focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all resize-none text-sm leading-relaxed" />
               </div>

               <div className="flex justify-end gap-4 pt-4">
                  <button onClick={closeEdit} className="px-8 py-4 text-slate-400 font-bold hover:text-white transition-colors">Cancelar</button>
                  <button onClick={saveEdit} disabled={savingEdit}
                    className="bg-gradient-to-br from-rose-600 to-orange-500 text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-rose-500/30 flex items-center gap-3 active:scale-95 transition-all disabled:opacity-50">
                    {savingEdit && <span className="material-symbols-outlined animate-spin text-sm">sync</span>}
                    Salvar no YouTube
                  </button>
               </div>
             </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewVideo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/95 animate-in fade-in duration-300" onClick={() => setPreviewVideo(null)}>
          <div className="bg-slate-900 rounded-[3rem] border border-white/10 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-8 border-b border-white/5">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500">Pré-visualização do Asset</span>
                <h3 className="font-heading text-2xl font-black text-white truncate max-w-2xl">{previewVideo.title || (previewVideo as any).snippet?.title}</h3>
              </div>
              <button onClick={() => setPreviewVideo(null)} className="w-12 h-12 flex items-center justify-center bg-white/5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-8 flex flex-col md:flex-row gap-8 overflow-auto no-scrollbar">
              <div className="flex-[3] space-y-6">
                <div className="aspect-video rounded-3xl overflow-hidden bg-slate-900 border border-white/5 shadow-2xl">
                  {objectUrls[previewVideo.id] ? (
                    <video key={objectUrls[previewVideo.id]} controls className="w-full h-full object-contain">
                      <source src={objectUrls[previewVideo.id]} />
                    </video>
                  ) : (previewVideo as any).id?.videoId || (previewVideo as any).id || (previewVideo as any).youtubeId ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${(previewVideo as any).youtubeId || (previewVideo as any).id?.videoId || (previewVideo as any).id}`}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-slate-700">
                      <span className="material-symbols-outlined text-6xl">videocam_off</span>
                      <p className="text-xs font-bold uppercase tracking-widest">Mídia não disponível</p>
                    </div>
                  )}
                </div>
                <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">Conteúdo dos Metadados</h4>
                  <p className="text-sm text-slate-300 leading-relaxed font-light max-h-40 overflow-auto">
                    {previewVideo.description || (previewVideo as any).snippet?.description || <span className="italic opacity-30">Nenhuma descrição fornecida...</span>}
                  </p>
                </div>
              </div>

              <div className="flex-1 space-y-4">
                <div className="glass-card p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-6">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2">Ponto de Sincronização</label>
                    <div className="flex items-center gap-3">
                      <span className={`w-3 h-3 rounded-full ${(previewVideo.visibility || previewVideo.status) === 'public' ? 'bg-emerald-500' : 'bg-rose-500'} shadow-lg`} />
                      <span className="text-xs font-black text-white uppercase tracking-wider">{previewVideo.visibility === 'public' ? 'Público' : previewVideo.visibility === 'private' ? 'Privado' : previewVideo.visibility === 'unlisted' ? 'Não listado' : previewVideo.visibility === 'scheduled' ? 'Agendado' : previewVideo.status === 'draft' ? 'Rascunho' : 'Publicado'}</span>
                    </div>
                  </div>
                  {(previewVideo.scheduledAt || (previewVideo as any).snippet?.publishedAt) && (
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2">Data de Publicação</label>
                      <p className="text-sm font-mono font-bold text-white">
                        {new Date(previewVideo.scheduledAt || (previewVideo as any).snippet?.publishedAt).toLocaleString('pt-BR')}
                      </p>
                    </div>
                  )}
                  {(previewVideo as any).tags && (
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-3">Tags de Indexação</label>
                      <div className="flex flex-wrap gap-2">
                        {(previewVideo as any).tags.map((t: string) => (
                          <span key={t} className="px-3 py-1 bg-white/5 border border-white/5 rounded-lg text-[10px] font-bold text-slate-400 capitalize">{t}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {((previewVideo as any).youtubeUrl || (previewVideo as any).id?.videoId || (previewVideo as any).id) && (
                  <a href={(previewVideo as any).youtubeUrl || `https://www.youtube.com/watch?v=${(previewVideo as any).id?.videoId || (previewVideo as any).id}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 w-full py-4 bg-gradient-to-br from-rose-600 to-orange-500 rounded-2xl text-xs font-black text-white uppercase tracking-widest shadow-xl shadow-rose-500/20 hover:scale-[1.02] transition-all">
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                    Ver no YouTube
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
