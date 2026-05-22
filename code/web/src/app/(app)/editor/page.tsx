'use client';

import { useState, useEffect, useCallback } from 'react';
import { db, type Video } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

export default function EditorPage() {
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<number[]>([]);
  const [modified, setModified] = useState<Set<number>>(new Set());
  const [saving, setSaving] = useState(false);
  const [alerts, setAlerts] = useState<string[]>([]);

  const loadVideos = useCallback(async () => {
    try {
      const all = await db.videos.toArray();
      setVideos(all);
      const now = new Date();
      const atrasados = all.filter(v => v.status === 'scheduled' && v.scheduledAt && new Date(v.scheduledAt) < now);
      const falhos = all.filter(v => v.status === 'failed');
      const msgs: string[] = [];
      if (atrasados.length) msgs.push(`${atrasados.length} vídeo(s) atrasado(s) — agendamento passou da data.`);
      if (falhos.length) msgs.push(`${falhos.length} vídeo(s) com falha na publicação.`);
      setAlerts(msgs);
    } catch { setVideos([]); }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoggedIn) { router.replace('/login'); return; }
    loadVideos();
  }, [isLoggedIn, router, loadVideos]);

  const toggleSelect = (id: number) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const selectAll = () => {
    if (selected.length === videos.length) setSelected([]);
    else setSelected(videos.map(v => v.id!));
  };

  const markModified = (id: number) => {
    setModified(prev => new Set(prev).add(id));
  };

  const handleSave = async () => {
    setSaving(true);
    for (const id of modified) {
      const el = document.querySelector(`[data-video-id="${id}"]`);
      if (!el) continue;
      const title = (el.querySelector('[data-field="title"]') as HTMLInputElement)?.value;
      const tagsRaw = (el.querySelector('[data-field="tags"]') as HTMLInputElement)?.value;
      const desc = (el.querySelector('[data-field="description"]') as HTMLInputElement)?.value;
      const category = (el.querySelector('[data-field="category"]') as HTMLSelectElement)?.value;
      const scheduledRaw = (el.querySelector('[data-field="scheduled"]') as HTMLInputElement)?.value;
      await db.videos.update(id, {
        ...(title !== undefined && { title }),
        ...(tagsRaw !== undefined && { tags: tagsRaw.split(',').map(t => t.trim()).filter(Boolean) }),
        ...(desc !== undefined && { description: desc }),
        ...(category !== undefined && { category }),
        ...(scheduledRaw ? { scheduledAt: new Date(scheduledRaw), status: scheduledRaw ? 'scheduled' : undefined } : {}),
        updatedAt: new Date(),
      });
    }
    setModified(new Set());
    setSaving(false);
    await loadVideos();
  };

  const handleDelete = async (id: number) => {
    await db.videos.delete(id);
    setSelected(prev => prev.filter(s => s !== id));
    await loadVideos();
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      ready: 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20',
      completed: 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20',
      scheduled: 'bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20',
      draft: 'bg-[#e5bdbe]/10 text-[#CBD5E1] border border-[#CBD5E1]/20',
      queued: 'bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20',
      uploading: 'bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20',
      failed: 'bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20',
    };
    return styles[status] || styles.draft;
  };

  const statusLabel: Record<string, string> = {
    draft: 'Rascunho', queued: 'Na Fila', uploading: 'Enviando', ready: 'Pronto',
    scheduled: 'Agendado', completed: 'Publicado', failed: 'Falhou',
  };

  const formatScheduled = (d: Date | undefined | null) => {
    if (!d) return '';
    const date = new Date(d);
    if (isNaN(date.getTime())) return '';
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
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
      {/* Alertas */}
      {alerts.length > 0 && (
        <div className="px-6 pt-4 space-y-2">
          {alerts.map((msg, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-lg bg-warning/10 border border-warning/30 text-warning text-sm">
              <span className="material-symbols-outlined">warning</span>
              {msg}
            </div>
          ))}
        </div>
      )}

      {/* Bulk Action Bar */}
      <div className="p-6 bg-surface-container-low border-b border-border-subtle">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="font-heading text-2xl text-primary mr-4">Grade de Edição em Massa</h2>
            <div className="h-8 w-[1px] bg-border-subtle mx-2" />
            <button className="flex items-center gap-2 px-3 py-1.5 bg-surface-card border border-border-subtle rounded text-sm hover:border-primary transition-colors">
              <span className="material-symbols-outlined text-sm">filter_alt</span>Filtros
            </button>
            <button className="flex items-center gap-2 px-3 py-1.5 bg-surface-card border border-border-subtle rounded text-sm hover:border-primary transition-colors">
              <span className="material-symbols-outlined text-sm">sort</span>Ordenar
            </button>
          </div>
          <div className="flex items-center gap-2 bg-surface-container p-1 rounded-lg border border-border-subtle shadow-lg">
            <button className="px-4 py-1.5 text-sm font-medium hover:bg-surface-container-highest rounded transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">find_replace</span>Localizar &amp; Substituir
            </button>
            <button className="px-4 py-1.5 text-sm font-medium hover:bg-surface-container-highest rounded transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">category</span>Definir Categoria
            </button>
            <button className="px-4 py-1.5 text-sm font-medium hover:bg-surface-container-highest rounded transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">calendar_month</span>Agendar Todos
            </button>
            <div className="w-[1px] h-6 bg-border-subtle mx-1" />
            <button onClick={() => handleSave()} disabled={modified.size === 0} className="px-4 py-1.5 text-sm font-bold bg-primary text-on-primary rounded hover:bg-rocket-red-hover transition-all flex items-center gap-2 disabled:opacity-50">
              <span className="material-symbols-outlined text-sm">check_circle</span>Aplicar aos Selecionados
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
          <div className="flex-1 overflow-auto">
            <div className="min-w-[1400px]">
              <div className="grid grid-cols-[48px_2fr_1.5fr_2fr_1fr_1fr_1.2fr_80px] sticky top-0 z-30 bg-surface-container-high border-b border-border-subtle">
                <div className="p-3 flex justify-center">
                  <input type="checkbox" className="rounded border-border-subtle bg-surface-dim text-primary focus:ring-primary"
                    checked={videos.length > 0 && selected.length === videos.length} onChange={selectAll} />
                </div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Miniatura &amp; Título</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Tags</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Descrição</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Categoria</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Status</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Torna Público Em:</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider text-center">Ações</div>
              </div>

              <div className="divide-y divide-border-subtle" data-video-list>
                {videos.map((video) => {
                  const isSelected = selected.includes(video.id!);
                  return (
                    <div key={video.id}
                      data-video-id={video.id}
                      className={`grid grid-cols-[48px_2fr_1.5fr_2fr_1fr_1fr_1.2fr_80px] hover:bg-surface-container/50 transition-colors group ${isSelected ? 'bg-primary/5' : ''}`}
                    >
                      <div className={`p-3 flex justify-center items-center border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <input type="checkbox" className="rounded border-border-subtle bg-surface-dim text-primary focus:ring-primary"
                          checked={isSelected} onChange={() => toggleSelect(video.id!)} />
                      </div>
                      <div className={`p-3 flex gap-3 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <div className="w-20 h-12 rounded bg-surface-container-highest flex items-center justify-center shrink-0 border border-border-subtle">
                          <span className="material-symbols-outlined text-text-muted">movie</span>
                        </div>
                        <input data-field="title" className="flex-1 bg-transparent border-none text-sm font-bold focus:ring-1 focus:ring-primary/30 rounded p-1"
                          defaultValue={video.title} onChange={() => markModified(video.id!)} />
                      </div>
                      <div className={`p-3 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <input data-field="tags" className="w-full bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1"
                          defaultValue={video.tags?.join(', ') || ''} onChange={() => markModified(video.id!)} placeholder="tag1, tag2, tag3" />
                      </div>
                      <div className={`p-3 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <input data-field="description" className="w-full bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1"
                          defaultValue={video.description} onChange={() => markModified(video.id!)} placeholder="Descrição do vídeo..." />
                      </div>
                      <div className={`p-3 border-r border-border-subtle flex items-center ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <select data-field="category" className="w-full bg-surface-dim border-border-subtle rounded text-xs py-1 focus:ring-primary"
                          defaultValue={video.category || ''} onChange={() => markModified(video.id!)}>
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
                          {statusLabel[video.status] || video.status}
                        </span>
                      </div>
                      <div className={`p-3 border-r border-border-subtle flex items-center ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <input data-field="scheduled" type="datetime-local" className="w-full bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1 font-mono"
                          defaultValue={formatScheduled(video.scheduledAt)} onChange={() => markModified(video.id!)} />
                      </div>
                      <div className={`p-3 flex items-center justify-center gap-2 ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <button className="text-text-muted hover:text-primary transition-colors">
                          <span className="material-symbols-outlined text-lg">visibility</span>
                        </button>
                        <button onClick={() => handleDelete(video.id!)} className="text-text-muted hover:text-error transition-colors">
                          <span className="material-symbols-outlined text-lg">delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <footer className="h-14 bg-surface-container border-t border-border-subtle px-6 flex items-center justify-between">
            <div className="flex items-center gap-4 text-xs font-mono text-text-muted">
              <span>Exibindo {videos.length} vídeos</span>
              <span className="w-[1px] h-4 bg-border-subtle" />
              <span className="text-primary">{selected.length} selecionados</span>
              {modified.size > 0 && (
                <><span className="w-[1px] h-4 bg-border-subtle" /><span className="text-warning">{modified.size} modificados</span></>
              )}
            </div>
          </footer>
        </>
      )}

      {modified.size > 0 && (
        <div className="fixed bottom-8 right-8 z-50">
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-3 bg-primary text-on-primary font-bold px-6 py-4 rounded-full shadow-2xl hover:bg-rocket-red-hover active:scale-95 transition-all disabled:opacity-50">
            <span className="material-symbols-outlined">{saving ? 'sync' : 'save'}</span>
            <span>{saving ? 'Salvando...' : 'Salvar Alterações'}</span>
            <span className="bg-white/20 text-[10px] px-2 py-0.5 rounded-full">{modified.size}</span>
          </button>
        </div>
      )}
    </div>
  );
}
