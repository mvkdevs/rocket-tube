'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { db, type Video } from '@/lib/db';
import { youtube } from '@/lib/youtube';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { SmartScheduleDialog } from '@/components/smart-schedule-dialog';
import type { SmartSlot } from '@/lib/utils';

async function generateVideoThumbnail(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.playsInline = true;
    video.muted = true;

    const url = URL.createObjectURL(file);
    video.src = url;

    video.addEventListener('loadedmetadata', () => {
      video.currentTime = Math.min(1, video.duration / 2);
    });

    video.addEventListener('seeked', () => {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 180;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas not available'));
        return;
      }
      ctx.drawImage(video, 0, 0, 320, 180);
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(url);
        if (blob) resolve(blob);
        else reject(new Error('Failed to generate thumbnail'));
      }, 'image/jpeg', 0.8);
    });

    video.addEventListener('error', () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load video for thumbnail'));
    });
  });
}

const CATEGORY_IDS: Record<string, string> = {
  gaming: '20',
  technology: '28',
  entertainment: '24',
  education: '27',
  music: '10',
};

export default function EditorPage() {
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<number[]>([]);
  const [modified, setModified] = useState<Set<number>>(new Set());
  const [saving, setSaving] = useState(false);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [publishing, setPublishing] = useState<number | null>(null);
  const [publishProgress, setPublishProgress] = useState<Record<number, number>>({});
  const [objectUrls, setObjectUrls] = useState<Record<number, string>>({});
  const [thumbUrls, setThumbUrls] = useState<Record<number, string>>({});
  const [previewVideo, setPreviewVideo] = useState<Video | null>(null);
  const objectUrlsRef = useRef<Record<number, string>>({});
  const thumbUrlsRef = useRef<Record<number, string>>({});
  const [bulkAction, setBulkAction] = useState<'tags' | 'category' | 'schedule' | null>(null);
  const [showSmartDialog, setShowSmartDialog] = useState(false);
  const [bulkTagValue, setBulkTagValue] = useState('');
  const [bulkCategoryValue, setBulkCategoryValue] = useState('');
  const [bulkDateValue, setBulkDateValue] = useState('');
  const [gridKey, setGridKey] = useState(0);
  const [thumbErrors, setThumbErrors] = useState<Record<number, number>>({});

  const applyBulkAction = async () => {
    if (!selected.length) return;

    const updates: Partial<Video> & { updatedAt: Date } = { updatedAt: new Date() };

    if (bulkAction === 'tags') {
      const tags = bulkTagValue.split(',').map(t => t.trim()).filter(Boolean);
      updates.tags = tags;
    } else if (bulkAction === 'category') {
      updates.category = bulkCategoryValue;
    } else if (bulkAction === 'schedule') {
      if (!bulkDateValue) return;
      updates.scheduledAt = new Date(bulkDateValue);
    } else return;

    for (const id of selected) {
      await db.videos.update(id, updates);
    }

    setModified(prev => {
      const next = new Set(prev);
      selected.forEach(id => next.delete(id));
      return next;
    });
    setBulkAction(null);
    setBulkTagValue('');
    setBulkCategoryValue('');
    setBulkDateValue('');
    setAlerts(prev => [...prev, `${selected.length} vídeo(s) atualizado(s) em massa.`]);
    await loadVideos();
  };

  const loadVideos = useCallback(async () => {
    try {
      const all = await db.videos.toArray();
      setVideos(all);
      setThumbErrors({});

      console.log('=== VÍDEOS CARREGADOS NO GRID ===');
      console.table(all.map(v => ({
        id: v.id,
        title: v.title,
        youtubeId: v.youtubeId,
        youtubeUrl: v.youtubeUrl,
        thumbnailUrl: v.thumbnailUrl,
        thumbnailFile: v.thumbnailFile ? `File(${v.thumbnailFile.name})` : null,
        file: v.file ? `File(${v.file.name}, ${(v.file.size / 1e6).toFixed(1)}MB)` : null,
        fileSize: v.fileSize,
        status: v.status,
        errorMessage: v.errorMessage,
        createdAt: v.createdAt?.toISOString?.() || v.createdAt,
        updatedAt: v.updatedAt?.toISOString?.() || v.updatedAt,
        uploadedAt: v.uploadedAt?.toISOString?.() || v.uploadedAt,
        scheduledAt: v.scheduledAt?.toISOString?.() || v.scheduledAt,
      })));
      const now = new Date();
      const atrasados = all.filter(v => v.status === 'uploaded' && v.scheduledAt && new Date(v.scheduledAt) < now);
      const falhos = all.filter(v => v.status === 'failed');
      const msgs: string[] = [];
      if (atrasados.length) msgs.push(`${atrasados.length} vídeo(s) com agendamento vencido — marque como "Público" se já estão visíveis no YouTube.`);
      if (falhos.length) msgs.push(`${falhos.length} vídeo(s) com falha na publicação.`);
      setAlerts(msgs);

      Object.values(objectUrlsRef.current).forEach(URL.revokeObjectURL);
      Object.values(thumbUrlsRef.current).forEach(URL.revokeObjectURL);

      const urls: Record<number, string> = {};
      const thumbs: Record<number, string> = {};
      for (const v of all) {
        if (v.id !== undefined) {
          if (v.file) urls[v.id] = URL.createObjectURL(v.file);
          if (v.thumbnailFile) thumbs[v.id] = URL.createObjectURL(v.thumbnailFile);
        }
      }
      objectUrlsRef.current = urls;
      thumbUrlsRef.current = thumbs;
      setObjectUrls(urls);
      setThumbUrls(thumbs);

      for (const v of all) {
        if (v.id !== undefined && v.file && !v.thumbnailUrl && !v.thumbnailFile) {
          generateVideoThumbnail(v.file)
            .then(async (blob) => {
              const thumbFile = new File([blob], 'thumbnail.jpg', { type: 'image/jpeg' });
              await db.videos.update(v.id!, { thumbnailFile: thumbFile, updatedAt: new Date() });
              const thumbUrl = URL.createObjectURL(thumbFile);
              thumbUrlsRef.current[v.id!] = thumbUrl;
              setThumbUrls(prev => ({ ...prev, [v.id!]: thumbUrl }));
            })
            .catch(() => {});
        }
      }
    } catch { setVideos([]); }
    setLoading(false);
    setGridKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    if (!isLoggedIn) { router.replace('/login'); return; }
    loadVideos();
    return () => {
      Object.values(objectUrlsRef.current).forEach(URL.revokeObjectURL);
      Object.values(thumbUrlsRef.current).forEach(URL.revokeObjectURL);
    };
  }, [isLoggedIn, router]);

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
      const desc = (el.querySelector('[data-field="description"]') as HTMLTextAreaElement)?.value;
      const category = (el.querySelector('[data-field="category"]') as HTMLSelectElement)?.value;
      const scheduledRaw = (el.querySelector('[data-field="scheduled"]') as HTMLInputElement)?.value;
      await db.videos.update(id, {
        ...(title !== undefined && { title }),
        ...(desc !== undefined && { description: desc }),
        ...(category !== undefined && { category }),
        ...(scheduledRaw ? { scheduledAt: new Date(scheduledRaw) } : {}),
        updatedAt: new Date(),
      });
    }
    setModified(new Set());
    setSaving(false);
    await loadVideos();
  };

  const handleDelete = async (id: number) => {
    const v = videos.find(v => v.id === id);
    if (v?.youtubeId) {
      if (!confirm(`"${v.title}" já está no YouTube em ${v.youtubeUrl}. Deseja remover apenas do RocketTube? O vídeo no YouTube não será afetado.`)) return;
    }
    objectUrlsRef.current[id] && URL.revokeObjectURL(objectUrlsRef.current[id]);
    thumbUrlsRef.current[id] && URL.revokeObjectURL(thumbUrlsRef.current[id]);
    await db.videos.delete(id);
    setSelected(prev => prev.filter(s => s !== id));
    await loadVideos();
  };

  const handleThumbnailUpload = async (videoId: number) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      await db.videos.update(videoId, { thumbnailFile: file, thumbnailUrl: '', updatedAt: new Date() });
      const url = URL.createObjectURL(file);
      setThumbUrls(prev => ({ ...prev, [videoId]: url }));
      setAlerts(prev => [...prev, 'Thumbnail atualizada com sucesso!']);
    };
    input.click();
  };

  const handlePublish = async (video: Video) => {
    if (publishing || video.id === undefined) return;

    const needsUpload = !video.youtubeId && !video.youtubeUrl;

    if (needsUpload) {
      const file = video.file;
      if (!file) {
        setAlerts(prev => [...prev, `Vídeo "${video.title}" sem arquivo disponível. Refaça o upload.`]);
        return;
      }

      setPublishing(video.id);
      setPublishProgress(prev => ({ ...prev, [video.id!]: 0 }));

      try {
        const result = await youtube.uploadVideo(
          file,
          {
            title: video.title,
            description: video.description,
            tags: video.tags || [],
            privacyStatus: video.scheduledAt ? 'public' : 'private',
            publishAt: video.scheduledAt ? new Date(video.scheduledAt).toISOString() : undefined,
            categoryId: video.category ? CATEGORY_IDS[video.category] || video.category : undefined,
          },
          (progress) => {
            setPublishProgress(prev => ({ ...prev, [video.id!]: progress }));
          },
        );

        const youtubeUrl = `https://www.youtube.com/watch?v=${result.id}`;

        const videoDetails = await youtube.getVideoStats(result.id);
        const thumbUrl = videoDetails?.snippet?.thumbnails?.default?.url || `https://img.youtube.com/vi/${result.id}/mqdefault.jpg`;

        await db.videos.update(video.id, {
          youtubeId: result.id,
          youtubeUrl,
          thumbnailUrl: thumbUrl,
          status: 'uploaded',
          uploadedAt: new Date(),
          updatedAt: new Date(),
        });

        setAlerts(prev => [...prev, `"${video.title}" enviado ao YouTube! ${youtubeUrl}`]);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erro ao publicar';
        await db.videos.update(video.id, { status: 'failed', errorMessage: msg, updatedAt: new Date() });
        setAlerts(prev => [...prev, `Falha ao enviar "${video.title}": ${msg}`]);
      }
    } else {
      setPublishing(video.id);

      try {
        const publishAt = video.scheduledAt && new Date(video.scheduledAt) > new Date()
          ? new Date(video.scheduledAt).toISOString()
          : undefined;

        await youtube.updateVideo(video.youtubeId!, {
          title: video.title,
          description: video.description,
          tags: video.tags || [],
          category: video.category ? CATEGORY_IDS[video.category] || video.category : undefined,
          publishAt: video.scheduledAt ? new Date(video.scheduledAt).toISOString() : undefined,
        });

        if (video.thumbnailFile) {
          await youtube.setThumbnail(video.youtubeId!, video.thumbnailFile).catch(() => {});
        }

        const videoDetails = await youtube.getVideoStats(video.youtubeId!).catch(() => null);
        const thumbUrl = videoDetails?.snippet?.thumbnails?.default?.url || video.thumbnailUrl;

        const updates: Partial<Video> & { updatedAt: Date } = {
          status: 'uploaded',
          updatedAt: new Date(),
        };
        if (thumbUrl) updates.thumbnailUrl = thumbUrl;

        await db.videos.update(video.id, updates);

        setAlerts(prev => [...prev, `"${video.title}" atualizado no YouTube!`]);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erro ao atualizar';
        setAlerts(prev => [...prev, `Falha ao atualizar "${video.title}": ${msg}`]);
      }
    }

    setPublishing(null);
    setPublishProgress(prev => { const { [video.id!]: _, ...rest } = prev; return rest; });
    await loadVideos();
  };

  const handlePublishSelected = async () => {
    const toUpload = videos.filter(v => selected.includes(v.id!) && !v.youtubeId && !v.youtubeUrl);
    const toUpdate = videos.filter(v => selected.includes(v.id!) && (!!v.youtubeId || !!v.youtubeUrl));
    if (!toUpload.length && !toUpdate.length) {
      setAlerts(prev => [...prev, `Nenhum vídeo selecionado precisa de ação. Selecione vídeos sem URL do YouTube para enviar, ou com URL para atualizar.`]);
      return;
    }

    for (const v of toUpload) {
      await handlePublish(v);
    }
    for (const v of toUpdate) {
      await handlePublish(v);
    }
  };

  const handleSmartSchedule = async (slots: SmartSlot[]) => {
    for (const slot of slots) {
      const videoId = selected[slot.videoIndex];
      if (videoId === undefined) continue;
      await db.videos.update(videoId, { scheduledAt: slot.date, updatedAt: new Date() });
    }
    setShowSmartDialog(false);
    setAlerts(prev => [...prev, `${slots.length} vídeo(s) agendados com sucesso!`]);
    await loadVideos();
  };

  const openPreview = (video: Video) => setPreviewVideo(video);
  const closePreview = () => setPreviewVideo(null);

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      ready: 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20',
      uploaded: 'bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20',
      public: 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20',
      draft: 'bg-[#CBD5E1]/10 text-[#CBD5E1] border border-[#CBD5E1]/20',
      queued: 'bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20',
      quota_waiting: 'bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20',
      failed: 'bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20',
    };
    return styles[status] || styles.draft;
  };

  const statusLabel: Record<string, string> = {
    draft: 'Rascunho', ready: 'Pronto para Envio', uploaded: 'Enviado', public: 'Público',
    queued: 'Em Fila', quota_waiting: 'Aguardando Cota', failed: 'Falhou',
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
        <div className="px-6 pt-4 space-y-2 max-h-40 overflow-y-auto">
          {alerts.map((msg, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-lg border text-sm"
              style={{
                backgroundColor: msg.includes('sucesso') ? 'rgba(34,197,94,0.1)' : msg.includes('Falha') || msg.includes('esgotada') ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                borderColor: msg.includes('sucesso') ? 'rgba(34,197,94,0.3)' : msg.includes('Falha') || msg.includes('esgotada') ? 'rgba(239,68,68,0.3)' : 'rgba(245,158,11,0.3)',
                color: msg.includes('sucesso') ? '#22C55E' : msg.includes('Falha') || msg.includes('esgotada') ? '#EF4444' : '#F59E0B',
              }}
            >
              <span className="material-symbols-outlined">{msg.includes('sucesso') ? 'check_circle' : msg.includes('Falha') || msg.includes('esgotada') ? 'error' : 'warning'}</span>
              <span className="flex-1">{msg}</span>
              <button onClick={() => setAlerts(prev => prev.filter((_, j) => j !== i))} className="shrink-0">
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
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
            <button onClick={() => { if (selected.length) setBulkAction(bulkAction === 'tags' ? null : 'tags'); }}
              className={`flex items-center gap-2 px-3 py-1.5 border rounded text-sm transition-all ${bulkAction === 'tags' ? 'bg-primary/45 border-primary text-primary font-bold shadow-sm ring-2 ring-primary/50' : 'bg-surface-card border-border-subtle hover:border-text-muted'}`}
              disabled={!selected.length}>
              <span className="material-symbols-outlined text-sm">local_offer</span>Tags
            </button>
            <button onClick={() => { if (selected.length) setBulkAction(bulkAction === 'category' ? null : 'category'); }}
              className={`flex items-center gap-2 px-3 py-1.5 border rounded text-sm transition-all ${bulkAction === 'category' ? 'bg-primary/45 border-primary text-primary font-bold shadow-sm ring-2 ring-primary/50' : 'bg-surface-card border-border-subtle hover:border-text-muted'}`}
              disabled={!selected.length}>
              <span className="material-symbols-outlined text-sm">category</span>Categoria
            </button>
            <button onClick={() => { if (selected.length) setBulkAction(bulkAction === 'schedule' ? null : 'schedule'); }}
              className={`flex items-center gap-2 px-3 py-1.5 border rounded text-sm transition-all ${bulkAction === 'schedule' ? 'bg-primary/45 border-primary text-primary font-bold shadow-sm ring-2 ring-primary/50' : 'bg-surface-card border-border-subtle hover:border-text-muted'}`}
              disabled={!selected.length}>
              <span className="material-symbols-outlined text-sm">calendar_month</span>Agendar
            </button>
            <button onClick={() => { if (selected.length) setShowSmartDialog(true); }}
              className="flex items-center gap-2 px-3 py-1.5 border rounded text-sm transition-all bg-surface-card border-border-subtle hover:border-text-muted hover:text-primary"
              disabled={!selected.length}>
              <span className="material-symbols-outlined text-sm">auto_schedule</span>Agend. Inteligente
            </button>
          </div>
          <div className="flex items-center gap-2 bg-surface-container p-1 rounded-lg border border-border-subtle shadow-lg">
            <button onClick={() => handleSave()} disabled={modified.size === 0}
              className="px-4 py-1.5 text-sm font-bold bg-primary text-on-primary rounded hover:bg-rocket-red-hover transition-all flex items-center gap-2 disabled:opacity-50">
              <span className="material-symbols-outlined text-sm">check_circle</span>Aplicar
            </button>
            <div className="w-[1px] h-6 bg-border-subtle mx-1" />
            <button onClick={handlePublishSelected} disabled={publishing !== null || selected.length === 0}
              className="px-4 py-1.5 text-sm font-bold bg-success text-white rounded hover:bg-[#16a34a] transition-all flex items-center gap-2 disabled:opacity-50">
              <span className="material-symbols-outlined text-sm">publish</span>Enviar / Atualizar no YouTube
            </button>
          </div>
        </div>
        {/* Bulk Action Panel */}
        {bulkAction && (
          <div className="mt-3 p-4 bg-surface-card border border-border-subtle rounded-xl flex items-center gap-4 flex-wrap">
            {bulkAction === 'tags' && (
              <>
                <span className="text-sm font-bold text-text-primary">Definir Tags:</span>
                <input value={bulkTagValue} onChange={e => setBulkTagValue(e.target.value)}
                  placeholder="tag1, tag2, tag3"
                  className="flex-1 min-w-[200px] bg-surface-dim border border-border-subtle rounded-lg px-3 py-1.5 text-sm focus:border-primary outline-none" />
              </>
            )}
            {bulkAction === 'category' && (
              <>
                <span className="text-sm font-bold text-text-primary">Definir Categoria:</span>
                <select value={bulkCategoryValue} onChange={e => setBulkCategoryValue(e.target.value)}
                  className="bg-surface-dim border border-border-subtle rounded-lg px-3 py-1.5 text-sm focus:border-primary outline-none">
                  <option value="">Sem categoria</option>
                  <option value="gaming">Games</option>
                  <option value="technology">Tecnologia</option>
                  <option value="entertainment">Entretenimento</option>
                  <option value="education">Educação</option>
                  <option value="music">Música</option>
                </select>
              </>
            )}
            {bulkAction === 'schedule' && (
              <>
                <span className="text-sm font-bold text-text-primary">Agendar para:</span>
                <input type="datetime-local" value={bulkDateValue} onChange={e => setBulkDateValue(e.target.value)}
                  className="bg-surface-dim border border-border-subtle rounded-lg px-3 py-1.5 text-sm focus:border-primary outline-none font-mono" />
              </>
            )}
            <div className="flex gap-2 ml-auto">
              <button onClick={() => setBulkAction(null)}
                className="px-4 py-1.5 text-sm text-text-muted hover:text-on-surface transition-colors">Cancelar</button>
              <button onClick={applyBulkAction} disabled={bulkAction === 'tags' && !bulkTagValue || bulkAction === 'category' && !bulkCategoryValue || bulkAction === 'schedule' && !bulkDateValue}
                className="px-4 py-1.5 text-sm font-bold bg-primary text-on-primary rounded hover:bg-rocket-red-hover transition-all disabled:opacity-50">Aplicar a {selected.length} vídeo(s)</button>
            </div>
          </div>
        )}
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
            <div key={gridKey} className="min-w-[1100px]">
              <div className="grid grid-cols-[48px_1.5fr_2.5fr_100px_100px] sticky top-0 z-30 bg-surface-container-high border-b border-border-subtle">
                <div className="p-3 flex justify-center">
                  <input type="checkbox" className="rounded border-border-subtle bg-surface-dim text-primary focus:ring-primary"
                    checked={videos.length > 0 && selected.length === videos.length} onChange={selectAll} />
                </div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Vídeo</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Descrição</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider text-center">Status</div>
                <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider text-center">Ações</div>
              </div>

              <div className="divide-y divide-border-subtle" data-video-list>
                {videos.map((video) => {
                  const isSelected = selected.includes(video.id!);
                  const progress = publishProgress[video.id!];
                  const isPublishing = publishing === video.id!;
                  const thumbnailResolutions = ['maxresdefault', 'hqdefault', 'mqdefault', 'default'];
                  const attempt = thumbErrors[video.id!] || 0;
                  const thumbSrc = video.thumbnailUrl || thumbUrls[video.id!] || (video.youtubeId && attempt < thumbnailResolutions.length ? `https://img.youtube.com/vi/${video.youtubeId}/${thumbnailResolutions[attempt]}.jpg` : '');
                  const previewSrc = objectUrls[video.id!] || '';
                  return (
                    <div key={video.id}
                      data-video-id={video.id}
                      className={`grid grid-cols-[48px_1.5fr_2.5fr_100px_100px] hover:bg-surface-container/50 transition-colors group ${isSelected ? 'bg-primary/5' : ''}`}
                    >
                      {/* Col 1: Checkbox */}
                      <div className={`p-3 flex justify-center items-center border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <input type="checkbox" className="rounded border-border-subtle bg-surface-dim text-primary focus:ring-primary"
                          checked={isSelected} onChange={() => toggleSelect(video.id!)} />
                      </div>

                      {/* Col 2: Vídeo — sub-grid com thumb+title (row 1) e category+schedule (row 2) */}
                      <div className={`p-2 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <div className="grid grid-rows-[1fr_1fr] gap-1 h-full">
                          <div className="flex items-center gap-2 min-h-0">
                            <div className="w-20 h-11 rounded shrink-0 bg-surface-container-highest relative overflow-hidden group/thumb border border-border-subtle">
                              {isPublishing ? (
                                <div className="flex flex-col items-center justify-center gap-1 w-full h-full">
                                  <span className="material-symbols-outlined text-primary animate-spin text-sm">sync</span>
                                  <div className="w-3/4 h-1 bg-surface-dim rounded-full overflow-hidden">
                                    <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
                                  </div>
                                </div>
                              ) : thumbSrc ? (
                                <img src={thumbSrc} alt={video.title} className="w-full h-full object-cover" onError={() => setThumbErrors(prev => ({ ...prev, [video.id!]: (prev[video.id!] || 0) + 1 }))} />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="material-symbols-outlined text-text-muted text-sm">movie</span>
                                </div>
                              )}
                              {!isPublishing && (
                                <button onClick={(e) => { e.stopPropagation(); handleThumbnailUpload(video.id!); }}
                                  className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/50 transition-colors opacity-0 group-hover/thumb:opacity-100">
                                  <span className="material-symbols-outlined text-white text-sm">{video.thumbnailUrl ? 'edit' : 'add_photo'}</span>
                                </button>
                              )}
                            </div>
                            <input data-field="title" className="flex-1 bg-transparent border-none text-sm font-bold focus:ring-1 focus:ring-primary/30 rounded p-1 truncate"
                              defaultValue={video.title} onChange={() => markModified(video.id!)} disabled={isPublishing} />
                          </div>
                          <div className="flex items-center gap-2 min-h-0">
                            <select data-field="category" className="flex-1 bg-surface-dim border-border-subtle rounded text-xs py-1 focus:ring-primary"
                              defaultValue={video.category || ''} onChange={() => markModified(video.id!)} disabled={isPublishing}>
                              <option value="">Categoria</option>
                              <option value="gaming">Games</option>
                              <option value="technology">Tecnologia</option>
                              <option value="entertainment">Entretenimento</option>
                              <option value="education">Educação</option>
                              <option value="music">Música</option>
                            </select>
                            <input data-field="scheduled" type="datetime-local" className="flex-1 bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1 font-mono"
                              defaultValue={formatScheduled(video.scheduledAt)} onChange={() => markModified(video.id!)} disabled={isPublishing} />
                          </div>
                        </div>
                      </div>

                      {/* Col 3: Descrição textarea */}
                      <div className={`p-2 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <textarea data-field="description" className="w-full h-full bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1 resize-none"
                          defaultValue={video.description} onChange={() => markModified(video.id!)} placeholder="Descrição do vídeo..." disabled={isPublishing} />
                      </div>

                      {/* Col 4: Status */}
                      <div className={`p-2 border-r border-border-subtle flex items-center justify-center ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase tracking-wider ${statusBadge(video.status)}`}>
                          {statusLabel[video.status] || video.status}
                        </span>
                      </div>

                      {/* Col 5: Ações */}
                      <div className={`p-2 flex items-center justify-center gap-1 ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                        {(previewSrc || video.youtubeId) && (
                          <button onClick={() => openPreview(video)}
                            className="text-text-muted hover:text-primary transition-colors" title="Assistir">
                            <span className="material-symbols-outlined text-lg">play_circle</span>
                          </button>
                        )}
                        <button onClick={() => handlePublish(video)} disabled={isPublishing}
                          className="text-text-muted hover:text-success transition-colors"
                          title={(video.youtubeId || video.youtubeUrl) ? 'Atualizar no YouTube' : 'Enviar para o YouTube'}>
                          <span className="material-symbols-outlined text-lg">{(video.youtubeId || video.youtubeUrl) ? 'sync' : 'publish'}</span>
                        </button>
                        {video.youtubeId && (
                          <a href={video.youtubeUrl || `https://www.youtube.com/watch?v=${video.youtubeId}`} target="_blank" rel="noopener noreferrer"
                            className="text-text-muted hover:text-primary transition-colors" title="Abrir no YouTube">
                            <span className="material-symbols-outlined text-lg">open_in_new</span>
                          </a>
                        )}
                        <button onClick={() => handleDelete(video.id!)} className="text-text-muted hover:text-error transition-colors" disabled={isPublishing}>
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

      {/* Smart Schedule Dialog */}
      <SmartScheduleDialog
        open={showSmartDialog}
        onClose={() => setShowSmartDialog(false)}
        videos={videos.filter(v => selected.includes(v.id!))}
        onConfirm={handleSmartSchedule}
      />

      {/* Preview Modal */}
      {previewVideo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70" onClick={closePreview}>
          <div className="bg-surface-card rounded-xl border border-border-subtle w-full max-w-3xl mx-4 overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-border-subtle">
              <h3 className="font-heading text-lg truncate mr-4">{previewVideo.title}</h3>
              <button onClick={closePreview} className="text-text-muted hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-4">
              {previewVideo.youtubeId && previewVideo.status === 'public' ? (
                <div className="aspect-video rounded-lg overflow-hidden bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${previewVideo.youtubeId}`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : previewVideo.youtubeId ? (
                <div className="aspect-video rounded-lg overflow-hidden bg-surface-container-highest relative group cursor-pointer"
                  onClick={() => window.open(previewVideo.youtubeUrl || `https://www.youtube.com/watch?v=${previewVideo.youtubeId}`, '_blank')}>
                  {previewVideo.thumbnailUrl ? (
                    <img src={previewVideo.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                  ) : previewVideo.youtubeId ? (
                    <img src={`https://img.youtube.com/vi/${previewVideo.youtubeId}/mqdefault.jpg`} alt=""
                      className="w-full h-full object-cover" />
                  ) : null}
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 group-hover:bg-black/50 transition-colors">
                    <span className="material-symbols-outlined text-6xl text-white drop-shadow-lg">play_circle</span>
                    <span className="text-sm text-white font-bold drop-shadow">Assistir no YouTube</span>
                    <span className="text-[11px] text-white/70">você está logado</span>
                  </div>
                </div>
              ) : objectUrls[previewVideo.id!] ? (
                <video
                  key={objectUrls[previewVideo.id!]}
                  controls
                  className="w-full aspect-video rounded-lg bg-black"
                >
                  <source src={objectUrls[previewVideo.id!]} />
                </video>
              ) : previewVideo.youtubeUrl ? (
                <div className="aspect-video rounded-lg bg-surface-container-highest flex flex-col items-center justify-center gap-3">
                  <span className="material-symbols-outlined text-5xl text-text-muted">play_circle</span>
                  <p className="text-sm text-text-muted">Arquivo local indisponível</p>
                  <a href={previewVideo.youtubeUrl} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 text-sm font-bold bg-primary text-on-primary rounded-lg hover:bg-rocket-red-hover transition-all">
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                    Assistir no YouTube
                  </a>
                </div>
              ) : (
                <div className="aspect-video rounded-lg bg-surface-container-highest flex items-center justify-center">
                  <span className="material-symbols-outlined text-6xl text-text-muted">play_circle</span>
                </div>
              )}
            </div>
            <div className="p-4 border-t border-border-subtle space-y-2 text-sm">
              <p><span className="text-text-muted">Status:</span> {statusLabel[previewVideo.status] || previewVideo.status}</p>
              {previewVideo.youtubeUrl && (
                <p className="flex items-center gap-2">
                  <span className="text-text-muted">YouTube:</span>
                  <a href={previewVideo.youtubeUrl} target="_blank" rel="noopener noreferrer"
                    className="text-primary hover:underline truncate">{previewVideo.youtubeUrl}</a>
                </p>
              )}
              {previewVideo.scheduledAt && (
                <p><span className="text-text-muted">Agendado:</span> {previewVideo.scheduledAt.toLocaleString('pt-BR')}</p>
              )}
              {previewVideo.description && (
                <p><span className="text-text-muted">Descrição:</span> {previewVideo.description}</p>
              )}
              {previewVideo.tags && previewVideo.tags.length > 0 && (
                <p><span className="text-text-muted">Tags:</span> {previewVideo.tags.join(', ')}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
