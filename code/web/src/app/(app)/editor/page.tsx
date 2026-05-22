'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';

interface Video {
  id: string;
  title: string;
  description: string;
  tags: string[];
  status: string;
  scheduledAt: string | null;
  createdAt: string;
}

export default function EditorPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [modified, setModified] = useState<Set<string>>(new Set());

  const fetchVideos = useCallback(async () => {
    try {
      const data = await api.videos.list();
      setVideos(data as Video[]);
    } catch {
      setVideos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const toggleSelect = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const selectAll = () => {
    if (selected.length === videos.length) {
      setSelected([]);
    } else {
      setSelected(videos.map(v => v.id));
    }
  };

  const markModified = (id: string) => {
    setModified(prev => new Set(prev).add(id));
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      uploaded: 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20',
      ready: 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20',
      scheduled: 'bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20',
      draft: 'bg-[#e5bdbe]/10 text-[#CBD5E1] border border-[#CBD5E1]/20',
      queued: 'bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20',
      failed: 'bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20',
    };
    return styles[status] || styles.draft;
  };

  const formatScheduled = (iso: string | null) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-surface-dim">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-surface-dim">
      {/* Bulk Action Bar */}
      <div className="p-6 bg-surface-container-low border-b border-border-subtle">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="font-heading text-2xl text-primary mr-4">Grade de Edição em Massa</h2>
            <div className="h-8 w-[1px] bg-border-subtle mx-2" />
            <button className="flex items-center gap-2 px-3 py-1.5 bg-surface-card border border-border-subtle rounded text-sm hover:border-primary transition-colors">
              <span className="material-symbols-outlined text-sm">filter_alt</span>
              Filtros
            </button>
            <button className="flex items-center gap-2 px-3 py-1.5 bg-surface-card border border-border-subtle rounded text-sm hover:border-primary transition-colors">
              <span className="material-symbols-outlined text-sm">sort</span>
              Ordenar
            </button>
          </div>
          <div className="flex items-center gap-2 bg-surface-container p-1 rounded-lg border border-border-subtle shadow-lg">
            <button className="px-4 py-1.5 text-sm font-medium hover:bg-surface-container-highest rounded transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">find_replace</span>
              Localizar &amp; Substituir
            </button>
            <button className="px-4 py-1.5 text-sm font-medium hover:bg-surface-container-highest rounded transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">category</span>
              Definir Categoria
            </button>
            <button className="px-4 py-1.5 text-sm font-medium hover:bg-surface-container-highest rounded transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">calendar_month</span>
              Agendar Todos
            </button>
            <div className="w-[1px] h-6 bg-border-subtle mx-1" />
            <button className="px-4 py-1.5 text-sm font-bold bg-primary text-on-primary rounded hover:bg-rocket-red-hover transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">check_circle</span>
              Aplicar aos Selecionados
            </button>
          </div>
        </div>
      </div>

      {videos.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-text-muted">
          <span className="material-symbols-outlined text-6xl">video_library</span>
          <p className="text-lg">Nenhum vídeo encontrado</p>
          <p className="text-sm">Faça upload de vídeos para começar a editar.</p>
        </div>
      ) : (
        <>
          {/* Grid */}
          <div className="flex-1 overflow-auto">
            <div className="min-w-[1400px]">
              {/* Header */}
              <div className="grid grid-cols-[48px_2fr_1.5fr_2fr_1fr_1fr_1.2fr_80px] sticky top-0 z-30 bg-surface-container-high border-b border-border-subtle">
                <div className="p-3 flex justify-center">
                  <input
                    type="checkbox"
                    className="rounded border-border-subtle bg-surface-dim text-primary focus:ring-primary"
                    checked={videos.length > 0 && selected.length === videos.length}
                    onChange={selectAll}
                  />
                </div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Miniatura &amp; Título</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Tags</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Descrição</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Categoria</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Status</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Torna Público Em:</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider text-center">Ações</div>
              </div>

              {/* Rows */}
              <div className="divide-y divide-border-subtle">
                {videos.map((video) => {
                  const isSelected = selected.includes(video.id);
                  return (
                    <div
                      key={video.id}
                      className={`grid grid-cols-[48px_2fr_1.5fr_2fr_1fr_1fr_1.2fr_80px] hover:bg-surface-container/50 transition-colors group ${isSelected ? 'bg-primary/5' : ''}`}
                    >
                      <div className={`p-3 flex justify-center items-center border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <input
                          type="checkbox"
                          className="rounded border-border-subtle bg-surface-dim text-primary focus:ring-primary"
                          checked={isSelected}
                          onChange={() => toggleSelect(video.id)}
                        />
                      </div>
                      <div className={`p-3 flex gap-3 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <div className="w-20 h-12 rounded bg-surface-container-highest flex items-center justify-center shrink-0 border border-border-subtle">
                          <span className="material-symbols-outlined text-text-muted">movie</span>
                        </div>
                        <input
                          className="flex-1 bg-transparent border-none text-sm font-bold focus:ring-1 focus:ring-primary/30 rounded p-1"
                          defaultValue={video.title}
                          onChange={() => markModified(video.id)}
                        />
                      </div>
                      <div className={`p-3 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <input
                          className="w-full bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1"
                          defaultValue={video.tags?.join(', ') || ''}
                          onChange={() => markModified(video.id)}
                          placeholder="tag1, tag2, tag3"
                        />
                      </div>
                      <div className={`p-3 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <input
                          className="w-full bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1"
                          defaultValue={video.description}
                          onChange={() => markModified(video.id)}
                          placeholder="Descrição do vídeo..."
                        />
                      </div>
                      <div className={`p-3 border-r border-border-subtle flex items-center ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <select
                          className="w-full bg-surface-dim border-border-subtle rounded text-xs py-1 focus:ring-primary"
                          defaultValue=""
                          onChange={() => markModified(video.id)}
                        >
                          <option value="">Sem categoria</option>
                          <option value="gaming">Games</option>
                          <option value="technology">Tecnologia</option>
                          <option value="entertainment">Entretenimento</option>
                          <option value="education">Educação</option>
                          <option value="music">Música</option>
                        </select>
                      </div>
                      <div className={`p-3 border-r border-border-subtle flex items-center ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase tracking-wider ${statusBadge(video.status)}`}>
                          {video.status === 'draft' ? 'Rascunho' : video.status === 'queued' ? 'Na Fila' : video.status === 'uploaded' || video.status === 'ready' ? 'Pronto' : video.status === 'scheduled' ? 'Agendado' : video.status === 'failed' ? 'Falhou' : video.status}
                        </span>
                      </div>
                      <div className={`p-3 border-r border-border-subtle flex items-center ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <input
                          type="datetime-local"
                          className="w-full bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1 font-mono"
                          defaultValue={formatScheduled(video.scheduledAt)}
                          onChange={() => markModified(video.id)}
                        />
                      </div>
                      <div className={`p-3 flex items-center justify-center gap-2 ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <button className="text-text-muted hover:text-primary transition-colors">
                          <span className="material-symbols-outlined text-lg">visibility</span>
                        </button>
                        <button className="text-text-muted hover:text-error transition-colors">
                          <span className="material-symbols-outlined text-lg">delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="h-14 bg-surface-container border-t border-border-subtle px-6 flex items-center justify-between">
            <div className="flex items-center gap-4 text-xs font-mono text-text-muted">
              <span>Exibindo {videos.length} de {videos.length} vídeos</span>
              <span className="w-[1px] h-4 bg-border-subtle" />
              <span className="text-primary">{selected.length} selecionados</span>
              {modified.size > 0 && (
                <>
                  <span className="w-[1px] h-4 bg-border-subtle" />
                  <span className="text-warning">{modified.size} modificados</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <button className="p-1 hover:bg-surface-container-highest rounded disabled:opacity-30" disabled>
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                <button className="w-8 h-8 flex items-center justify-center bg-primary text-on-primary rounded font-bold text-xs">1</button>
                <button className="p-1 hover:bg-surface-container-highest rounded disabled">
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* Floating Save */}
      {modified.size > 0 && (
        <div className="fixed bottom-8 right-8 z-50">
          <button className="group flex items-center gap-3 bg-primary text-on-primary font-bold px-6 py-4 rounded-full shadow-2xl hover:bg-rocket-red-hover active:scale-95 transition-all">
            <span className="material-symbols-outlined">save</span>
            <span>Salvar Alterações</span>
            <span className="bg-white/20 text-[10px] px-2 py-0.5 rounded-full">{modified.size}</span>
          </button>
        </div>
      )}
    </div>
  );
}
