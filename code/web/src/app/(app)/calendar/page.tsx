'use client';

import { useState, useEffect, useMemo } from 'react';
import { db, type Video } from '@/lib/db';
import { youtube, type YouTubeVideo } from '@/lib/youtube';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths 
} from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function CalendarPage() {
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewVideo, setPreviewVideo] = useState<Video | null>(null);
  const [objectUrls, setObjectUrls] = useState<Record<number, string>>({});

  /* Filters */
  const [filterType, setFilterType] = useState<'all' | 'video' | 'short' | 'live'>('all');
  const [filterVisibility, setFilterVisibility] = useState<'all' | 'public' | 'private' | 'unlisted' | 'draft'>('all');
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());

  function toggleDayExpand(key: string) {
    setExpandedDays(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  function visibilityIcon(status: string): string {
    if (status === 'public') return 'public';
    if (status === 'private') return 'visibility_off';
    if (status === 'unlisted') return 'link_off';
    return 'edit_note'; // draft / outros
  }

  useEffect(() => {
    if (!isLoggedIn) { router.replace('/login'); return; }
    loadAllVideos(currentDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, router, currentDate]);

  async function loadAllVideos(date: Date) {
    setLoading(true);
    try {
      const year  = date.getFullYear();
      const month = date.getMonth(); // 0-indexed

      const [all, ytVideos] = await Promise.all([
        db.videos.toArray(),
        youtube.listVideosByMonth(year, month).catch(() => [] as YouTubeVideo[]),
      ]);

      // Vídeos locais com scheduledAt
      const localMap = new Map<string, Video>();
      all.forEach(v => {
        if (v.scheduledAt) localMap.set(v.youtubeId || `local-${v.id}`, v);
      });

      // Vídeos do YouTube publicados (evita duplicatas)
      ytVideos.forEach(yt => {
        if (!localMap.has(yt.id)) {
          localMap.set(yt.id, {
            title: yt.snippet.title,
            description: yt.snippet.description,
            scheduledAt: new Date(yt.snippet.publishedAt),
            visibility: yt.status?.privacyStatus || 'public',
            youtubeId: yt.id,
            thumbnailUrl: yt.snippet.thumbnails?.medium?.url,
            tags: yt.snippet.tags || [],
            createdAt: new Date(yt.snippet.publishedAt),
            updatedAt: new Date(),
          } as Video);
        }
      });

      setVideos(Array.from(localMap.values()));

      // Object URLs para arquivos locais
      const urls: Record<number, string> = {};
      all.forEach((v: Video) => { if (v.id && v.file) urls[v.id] = URL.createObjectURL(v.file); });
      setObjectUrls(urls);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = useMemo(() => {
    const d = eachDayOfInterval({ start: startDate, end: endDate });
    return d.map(day => {
      const dayVideos = videos.filter(v => {
        if (!v.scheduledAt || !isSameDay(v.scheduledAt, day)) return false;

        // Apply filters
        const visibility = v.visibility || (v.status === 'public' ? 'public' : 'draft');
        const type = v.type || 'video';

        if (filterType !== 'all' && type !== filterType) return false;
        if (filterVisibility !== 'all' && visibility !== filterVisibility) return false;
        
        return true;
      });
      return { day, dayVideos };
    });
  }, [startDate, endDate, videos, filterType, filterVisibility]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-surface-dim">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-3xl text-white">Calendário de Conteúdo</h2>
          <p className="text-text-muted">Visualize e gerencie seu cronograma de postagens.</p>
        </div>
        <div className="flex items-center gap-4 bg-surface-card p-1 rounded-xl border border-border-subtle">
          <button 
            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors text-text-muted hover:text-white"
          >
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          <span className="text-sm font-bold min-w-[140px] text-center uppercase tracking-widest text-white">
            {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
          </span>
          <button 
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors text-text-muted hover:text-white"
          >
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
          
          <div className="w-[1px] h-6 bg-white/10 mx-2" />
          
          <button 
            onClick={() => setCurrentDate(new Date())}
            className="px-4 py-2 hover:bg-white/5 rounded-lg transition-colors text-[10px] font-black uppercase text-slate-400 hover:text-white"
          >
            Hoje
          </button>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/5">
            {(['all', 'video', 'short', 'live'] as const).map(t => (
              <button key={t} onClick={() => setFilterType(t)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filterType === t ? 'bg-gradient-to-br from-rose-600 to-orange-500 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}>
                {t === 'all' ? 'Tudo' : t === 'video' ? 'Vídeos' : t === 'short' ? 'Shorts' : 'Lives'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/5">
             {(['all', 'public', 'private', 'unlisted', 'draft'] as const).map(v => (
              <button key={v} onClick={() => setFilterVisibility(v)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filterVisibility === v ? 'bg-rose-500 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}>
                {v === 'all' ? 'Visibilidade' : v === 'public' ? 'Público' : v === 'private' ? 'Privado' : v === 'unlisted' ? 'Não listado' : 'Rascunho'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 glass-card rounded-[2rem] overflow-hidden flex flex-col border border-white/5">
        <div className="grid grid-cols-7 border-b border-white/5 bg-white/5">
          {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => (
            <div key={day} className="py-4 text-center text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-slate-500">
              {day}
            </div>
          ))}
        </div>
        
        <div className="flex-1 grid grid-cols-7 auto-rows-fr h-full">
          {days.map(({ day, dayVideos }, i: number) => {
            const key = format(day, 'yyyy-MM-dd');
            const isToday = isSameDay(day, new Date());
            const isCurrentMonth = isSameMonth(day, monthStart);

            return (
              <div 
                key={key} 
                className={`
                  min-h-[120px] p-2 border-r border-b border-white/5 flex flex-col gap-2 transition-colors
                  ${!isCurrentMonth ? 'opacity-20 bg-white/[0.01]' : 'hover:bg-white/[0.02]'}
                  ${i % 7 === 6 ? 'border-r-0' : ''}
                `}
              >
                <div className="flex justify-between items-center px-1">
                  <span className={`
                    text-xs font-mono font-bold
                    ${isToday ? 'w-6 h-6 rounded-full bg-gradient-to-br from-rose-600 to-orange-500 flex items-center justify-center text-white scale-110' : isCurrentMonth ? 'text-slate-400' : 'text-slate-600'}
                  `}>
                    {format(day, 'd')}
                  </span>
                  {dayVideos.length > 0 && (
                    <span className="text-[10px] text-rose-500 font-bold bg-rose-500/10 px-1.5 rounded-full">
                      {dayVideos.length}
                    </span>
                  )}
                </div>
                
              <div className="flex-1 space-y-1 overflow-hidden">
                  {(expandedDays.has(key) ? dayVideos : dayVideos.slice(0, 2)).map((v: Video) => (
                    <div 
                      key={v.youtubeId || v.id} 
                      className={`
                        p-1.5 rounded-lg text-[10px] font-medium border truncate transition-all cursor-pointer group
                        ${v.status === 'public' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 
                          v.status === 'failed' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
                          'bg-indigo-500/10 border-indigo-500/20 text-indigo-400 hover:border-indigo-500/40'}
                      `}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewVideo(v);
                      }}
                    >
                      <div className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[12px] opacity-70">
                          {visibilityIcon(v.status || 'draft')}
                        </span>
                        <span className="truncate">{v.title}</span>
                      </div>
                    </div>
                  ))}
                  {dayVideos.length > 2 && (
                    <button onClick={(e) => { e.stopPropagation(); toggleDayExpand(key); }}
                      className="w-full text-center text-[9px] font-black uppercase tracking-wider text-slate-600 hover:text-rose-400 py-1 transition-colors">
                      {expandedDays.has(key) ? '▲ menos' : `+${dayVideos.length - 2} mais`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Preview Modal */}
      {previewVideo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/95 animate-in fade-in duration-300" onClick={() => setPreviewVideo(null)}>
          <div className="bg-slate-900 rounded-[3rem] border border-white/10 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-8 border-b border-white/5">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500">Detalhes do Vídeo</span>
                <h3 className="font-heading text-2xl font-black text-white truncate max-w-2xl">{previewVideo.title}</h3>
              </div>
              <button onClick={() => setPreviewVideo(null)} className="w-12 h-12 flex items-center justify-center bg-white/5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-8 flex flex-col md:flex-row gap-8 overflow-auto no-scrollbar">
              <div className="flex-[3] space-y-6">
                <div className="aspect-video rounded-3xl overflow-hidden bg-slate-900 border border-white/5 shadow-2xl">
                  {objectUrls[previewVideo.id!] ? (
                    <video key={objectUrls[previewVideo.id!]} controls className="w-full h-full object-contain">
                      <source src={objectUrls[previewVideo.id!]} />
                    </video>
                  ) : previewVideo.youtubeId ? (
                    <iframe src={`https://www.youtube-nocookie.com/embed/${previewVideo.youtubeId}`} className="w-full h-full" allowFullScreen />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-slate-700">
                      <span className="material-symbols-outlined text-6xl">videocam_off</span>
                      <p className="text-xs font-bold uppercase tracking-widest">Mídia não disponível</p>
                    </div>
                  )}
                </div>
                <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">Descrição</h4>
                  <p className="text-sm text-slate-300 leading-relaxed font-light max-h-40 overflow-auto">
                    {previewVideo.description || <span className="italic opacity-30">Nenhuma descrição fornecida.</span>}
                  </p>
                </div>
              </div>
              
              <div className="flex-1 space-y-4">
                <div className="bg-white/5 p-6 rounded-3xl border border-white/5 space-y-6">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2">Visibilidade</label>
                    <div className="flex items-center gap-3">
                      <span className={`w-3 h-3 rounded-full ${(previewVideo.visibility || previewVideo.status) === 'public' ? 'bg-emerald-500' : 'bg-rose-500'} shadow-lg`} />
                      <span className="text-xs font-black text-white uppercase tracking-wider">
                        {previewVideo.visibility === 'public' ? 'Público' : previewVideo.visibility === 'private' ? 'Privado' : previewVideo.visibility === 'unlisted' ? 'Não listado' : previewVideo.visibility === 'scheduled' ? 'Agendado' : 'Rascunho'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2">Data de Publicação</label>
                    <p className="text-sm font-mono font-bold text-white">
                      {previewVideo.scheduledAt ? previewVideo.scheduledAt.toLocaleString('pt-BR') : 'Imediato'}
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2">
                  {previewVideo.id && (
                    <button onClick={() => { setPreviewVideo(null); router.push(`/editor?id=${previewVideo.id}`); }}
                      className="flex items-center justify-center gap-3 w-full py-4 bg-rose-500/10 hover:bg-rose-500/20 rounded-2xl text-xs font-black text-rose-500 uppercase tracking-widest transition-all">
                      <span className="material-symbols-outlined text-sm">edit</span>
                      Abrir no Editor
                    </button>
                  )}
                  {(previewVideo.youtubeUrl || previewVideo.youtubeId) && (
                    <a href={previewVideo.youtubeUrl || `https://www.youtube.com/watch?v=${previewVideo.youtubeId}`} target="_blank" rel="noopener noreferrer" 
                      className="flex items-center justify-center gap-3 w-full py-4 bg-gradient-to-br from-rose-600 to-orange-500 rounded-2xl text-xs font-black text-white uppercase tracking-widest shadow-xl shadow-rose-500/20 hover:scale-[1.02] transition-all">
                      <span className="material-symbols-outlined text-sm">open_in_new</span>
                      Ver no YouTube
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
