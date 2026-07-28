'use client';

import { useState, useEffect } from 'react';
import { getTikTokUser, hasTikTokToken, type TikTokUser } from '@/lib/tiktok';
import { db, type Video } from '@/lib/db';

export default function TikTokDashboard() {
  const [user, setUser] = useState<TikTokUser | null>(null);
  const [connected, setConnected] = useState(false);
  const [tiktokVideos, setTiktokVideos] = useState<Video[]>([]);
  const [tiktokObjectUrls, setTiktokObjectUrls] = useState<Record<number, string>>({});

  useEffect(() => {
    setConnected(hasTikTokToken());
    if (hasTikTokToken()) {
      setUser(getTikTokUser());
    }
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const all = await db.videos.toArray();
        const published = all.filter(v => v.tiktokId || v.tiktokUrl);
        setTiktokVideos(published);

        const urls: Record<number, string> = {};
        published.forEach(v => {
          if (v.id && v.file) {
            urls[v.id] = URL.createObjectURL(v.file);
          }
        });
        setTiktokObjectUrls(urls);
      } catch {}
    }
    load();
  }, []);

  if (!connected) {
    return null; // Page handles the "connect" banner
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-heading text-4xl text-white font-extrabold tracking-tight">
            <span className="text-[#25F4EE]">TikTok</span> <span className="text-gradient">Hub</span>
          </h2>
          <p className="text-slate-400 font-light mt-1">Visão geral da sua conta conectada.</p>
        </div>
      </div>

      {/* Perfil TikTok */}
      <div className="glass-card rounded-[2.5rem] p-10 border border-white/5">
        <div className="flex items-center gap-8">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-full bg-slate-800 overflow-hidden border-2 border-[#25F4EE]/30 shadow-lg shadow-[#25F4EE]/10 shrink-0">
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="material-symbols-outlined text-4xl text-slate-600">person</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            <h3 className="font-heading text-3xl font-black text-white">
              {user?.name || 'TikTok User'}
            </h3>
            <div className="flex items-center gap-3 mt-2">
              <span className="flex items-center gap-1.5 text-sm text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Conectado
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-sm text-slate-400">
                ID: {user?.id ? user.id.slice(0, 12) + '...' : '—'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* TikTok Metrics — Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card rounded-[2.5rem] p-10 border border-white/5 flex flex-col items-center justify-center py-20">
          <span className="material-symbols-outlined text-6xl text-[#25F4EE]/30 mb-6">bar_chart</span>
          <h3 className="font-heading text-lg font-bold text-white mb-2 tracking-tight">
            Analytics TikTok
          </h3>
          <p className="text-slate-500 text-sm text-center max-w-sm leading-relaxed">
            Métricas detalhadas do TikTok estarão disponíveis em breve. 
            Por enquanto, gerencie seus vídeos e agende publicações.
          </p>
        </div>

        <div className="glass-card rounded-[2.5rem] p-10 border border-white/5 flex flex-col items-center justify-center py-20">
          <span className="material-symbols-outlined text-6xl text-[#25F4EE]/30 mb-6">trending_up</span>
          <h3 className="font-heading text-lg font-bold text-white mb-2 tracking-tight">
            Crescimento
          </h3>
          <p className="text-slate-500 text-sm text-center max-w-sm leading-relaxed">
            Dados de engajamento e crescimento serão exibidos quando a 
            integração com a TikTok Business API estiver completa.
          </p>
        </div>
      </div>

      {/* Mini KPIs */}
      <div className="grid grid-cols-3 gap-6">
        {[
          { label: 'Vídeos Publicados', value: tiktokVideos.length.toString(), icon: 'video_library', color: 'text-[#25F4EE]' },
          { label: 'Visualizações', value: '—', icon: 'visibility', color: 'text-[#FE2C55]' },
          { label: 'Seguidores', value: user?.name ? '—' : '—', icon: 'group', color: 'text-[#25F4EE]' },
        ].map((s, i) => (
          <div key={i} className="glass-card p-6 rounded-[2rem] border border-white/5">
            <div className="flex items-center gap-3 mb-2">
              <span className={`material-symbols-outlined text-lg ${s.color}`}>{s.icon}</span>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em]">{s.label}</span>
            </div>
            <p className="font-heading text-3xl font-black text-white tracking-tighter">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Vídeos do TikTok */}
      <div className="glass-card rounded-[2.5rem] p-10 border border-white/5 overflow-hidden relative">
        <div className="flex flex-wrap items-center justify-between gap-6 mb-10">
          <div>
            <h3 className="font-heading text-2xl font-bold text-white tracking-tight">Conteúdo TikTok</h3>
            <p className="text-slate-500 text-sm mt-1">Vídeos publicados via RocketTube no TikTok.</p>
          </div>
          <a href="/upload" className="bg-gradient-to-br from-[#25F4EE] to-[#FE2C55] text-white px-6 py-2.5 rounded-full text-xs font-bold shadow-lg shadow-[#FE2C55]/30 active:scale-95 transition-all flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">add</span>
            Publicar Vídeo
          </a>
        </div>

        {tiktokVideos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-600 gap-6">
            <span className="material-symbols-outlined text-6xl opacity-20">music_video</span>
            <p className="text-sm font-medium tracking-wide">Nenhum vídeo publicado no TikTok ainda.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tiktokVideos.map((video) => {
              const statusText = video.status === 'public' ? 'Público' : video.status === 'uploaded' ? 'Enviado' : video.status === 'failed' ? 'Falhou' : 'Rascunho';
              return (
                <div key={video.id}
                  className="flex items-center gap-6 p-4 rounded-2xl hover:bg-white/[0.03] transition-all group border border-transparent hover:border-white/5">
                  <div className="w-40 aspect-video rounded-xl bg-slate-800 overflow-hidden shrink-0 border border-white/5 relative">
                    {video.thumbnailUrl ? (
                      <img src={video.thumbnailUrl} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-slate-600">movie</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <h4 className="text-base font-bold text-white truncate group-hover:text-[#25F4EE] transition-colors">{video.title}</h4>
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#25F4EE] animate-pulse" />
                        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                          {video.tiktokId ? 'Publicado' : statusText}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-xs text-slate-500">schedule</span>
                        <span className="text-[10px] font-mono text-slate-600 uppercase tracking-widest">
                          {video.completedAt
                            ? new Date(video.completedAt).toLocaleDateString('pt-BR')
                            : video.scheduledAt
                              ? new Date(video.scheduledAt).toLocaleDateString('pt-BR')
                              : new Date(video.createdAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {tiktokObjectUrls[video.id!] && (
                      <button
                        onClick={() => {
                          const a = document.createElement('a');
                          a.href = tiktokObjectUrls[video.id!];
                          a.download = video.fileName || 'video.mp4';
                          a.click();
                        }}
                        className="w-10 h-10 flex items-center justify-center bg-[#25F4EE]/10 hover:bg-[#25F4EE]/20 rounded-full text-[#25F4EE] transition-all"
                      >
                        <span className="material-symbols-outlined text-xl">download</span>
                      </button>
                    )}
                    {video.tiktokUrl && (
                      <a href={video.tiktokUrl} target="_blank" rel="noopener noreferrer"
                        className="w-10 h-10 flex items-center justify-center bg-[#FE2C55]/10 hover:bg-[#FE2C55]/20 rounded-full text-[#FE2C55] transition-all">
                        <span className="material-symbols-outlined text-xl">open_in_new</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
