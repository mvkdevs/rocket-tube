'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { db, type Video } from '@/lib/db';
import { youtube } from '@/lib/youtube';
import { tiktok, hasTikTokToken } from '@/lib/tiktok';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { SmartScheduleDialog } from '@/components/smart-schedule-dialog';
import { FramePickerDialog } from '@/components/frame-picker-dialog';
import type { SmartSlot } from '@/lib/utils';

async function detectVideoDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    const url = URL.createObjectURL(file);
    video.src = url;
    video.addEventListener('loadedmetadata', () => {
      URL.revokeObjectURL(url);
      resolve({ width: video.videoWidth, height: video.videoHeight });
    });
    video.addEventListener('error', () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to detect video dimensions'));
    });
  });
}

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
  const [videoTargets, setVideoTargets] = useState<Record<number, 'youtube' | 'tiktok' | 'both'>>({});
  const [gridKey, setGridKey] = useState(0);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [publishing, setPublishing] = useState<number | null>(null);
  const [publishProgress, setPublishProgress] = useState<Record<number, number>>({});
  const [objectUrls, setObjectUrls] = useState<Record<number, string>>({});
  const [thumbUrls, setThumbUrls] = useState<Record<number, string>>({});
  const [previewVideo, setPreviewVideo] = useState<Video | null>(null);
  const [modalDirty, setModalDirty] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalDescription, setModalDescription] = useState('');
  const [modalTags, setModalTags] = useState('');
  const objectUrlsRef = useRef<Record<number, string>>({});
  const thumbUrlsRef = useRef<Record<number, string>>({});
  const saveTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  const [bulkAction, setBulkAction] = useState<'tags' | 'category' | 'schedule' | 'platform' | null>(null);
  const [showSmartDialog, setShowSmartDialog] = useState(false);
  const [framePickerVideoId, setFramePickerVideoId] = useState<number | null>(null);
  const [bulkTagValue, setBulkTagValue] = useState('');
  const [bulkCategoryValue, setBulkCategoryValue] = useState('');
  const [bulkDateValue, setBulkDateValue] = useState('');
  const [bulkPlatformValue, setBulkPlatformValue] = useState<'youtube' | 'tiktok' | 'both'>('youtube');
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
    } else if (bulkAction === 'platform') {
      updates.publishTarget = bulkPlatformValue;
    } else return;

    for (const id of selected) {
      await db.videos.update(id, updates);
    }

    if (bulkAction === 'platform') {
      setVideoTargets(prev => {
        const next = { ...prev };
        selected.forEach(id => { next[id] = bulkPlatformValue; });
        return next;
      });
    }

    setBulkAction(null);
    setBulkTagValue('');
    setBulkCategoryValue('');
    setBulkDateValue('');
    setBulkPlatformValue('youtube');
    setAlerts(prev => [...prev, `${selected.length} vídeo(s) atualizado(s) em massa.`]);
    await loadVideos();
  };

  const loadVideos = useCallback(async () => {
    try {
      const all = await db.videos.toArray();
      setVideos(all);
      setThumbErrors({});
      const targets: Record<number, 'youtube' | 'tiktok' | 'both'> = {};
      all.forEach(v => { if (v.id !== undefined && v.publishTarget) targets[v.id] = v.publishTarget; });
      setVideoTargets(targets);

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
        if (v.id !== undefined && v.file && !v.videoWidth && !v.videoHeight) {
          detectVideoDimensions(v.file)
            .then(async ({ width, height }) => {
              await db.videos.update(v.id!, { videoWidth: width, videoHeight: height, updatedAt: new Date() });
              setGridKey(prev => prev + 1);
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

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      const pending = Object.keys(saveTimers.current).length;
      if (pending > 0) {
        Object.values(saveTimers.current).forEach(clearTimeout);
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    // Escuta evento de thumbnail gerada pela extensao
    const handleThumbUpdate = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      loadVideos();
      if (detail?.source === 'ai') {
        setAlerts(prev => [...prev, `Thumbnail gerada por IA para o vídeo #${detail.videoId}!`]);
      }
    };
    window.addEventListener('rocketube-thumbnail-update', handleThumbUpdate);

    return () => {
      Object.values(objectUrlsRef.current).forEach(URL.revokeObjectURL);
      Object.values(thumbUrlsRef.current).forEach(URL.revokeObjectURL);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('rocketube-thumbnail-update', handleThumbUpdate);
    };
  }, [isLoggedIn, router]);

  const toggleSelect = (id: number) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const selectAll = () => {
    if (selected.length === videos.length) setSelected([]);
    else setSelected(videos.map(v => v.id!));
  };

  const autoSave = useCallback(async (id: number, updates: Partial<Video>) => {
    await db.videos.update(id, { ...updates, updatedAt: new Date() });
  }, []);

  const debouncedSave = useCallback((id: number, updates: Partial<Video>, delay = 600) => {
    if (saveTimers.current[id]) clearTimeout(saveTimers.current[id]);
    saveTimers.current[id] = setTimeout(() => {
      autoSave(id, updates);
    }, delay);
  }, [autoSave]);

  useEffect(() => {
    return () => {
      Object.values(saveTimers.current).forEach(clearTimeout);
    };
  }, []);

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

  const handleBulkDelete = async () => {
    const toDelete = videos.filter(v => selected.includes(v.id!));
    const onYoutube = toDelete.filter(v => v.youtubeId);
    let msg = `Excluir ${toDelete.length} vídeo(s) do RocketTube?`;
    if (onYoutube.length > 0) {
      msg = `${onYoutube.length} vídeo(s) já estão no YouTube. Eles serão removidos apenas do RocketTube. O YouTube não será afetado.\n\nContinuar?`;
    }
    if (!confirm(msg)) return;
    for (const v of toDelete) {
      if (v.id !== undefined) {
        objectUrlsRef.current[v.id] && URL.revokeObjectURL(objectUrlsRef.current[v.id]);
        thumbUrlsRef.current[v.id] && URL.revokeObjectURL(thumbUrlsRef.current[v.id]);
        await db.videos.delete(v.id);
      }
    }
    setSelected([]);
    setAlerts(prev => [...prev, `${toDelete.length} vídeo(s) excluído(s).`]);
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

    const target = videoTargets[video.id!] || 'youtube';
    const shouldUploadYT = target === 'youtube' || target === 'both';
    const shouldUploadTT = (target === 'tiktok' || target === 'both') && hasTikTokToken();

    const needsYTUpload = shouldUploadYT && !video.youtubeId && !video.youtubeUrl;
    const needsYTUpdate = shouldUploadYT && (!!video.youtubeId || !!video.youtubeUrl);
    const needsTTUpload = shouldUploadTT && !video.tiktokId;

    setPublishing(video.id);
    setPublishProgress(prev => ({ ...prev, [video.id!]: 0 }));

    if (needsYTUpload) {
      const file = video.file;
      if (!file) {
        setAlerts(prev => [...prev, `Vídeo "${video.title}" sem arquivo disponível. Refaça o upload.`]);
        setPublishing(null);
        return;
      }

      try {
        const result = await youtube.uploadVideo(
          file,
          {
            title: video.title,
            description: video.description,
            tags: video.tags || [],
            privacyStatus: 'private',
            publishAt: video.scheduledAt ? new Date(video.scheduledAt).toISOString() : undefined,
            categoryId: video.category ? CATEGORY_IDS[video.category] || video.category : undefined,
          },
          (progress) => {
            setPublishProgress(prev => ({ ...prev, [video.id!]: progress }));
          },
        );

        const youtubeUrl = `https://www.youtube.com/watch?v=${result.id}`;

        if (video.thumbnailFile) {
          await youtube.setThumbnail(result.id, video.thumbnailFile).catch(() => {});
        }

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
        const msg = err instanceof Error ? err.message : 'Erro ao publicar no YouTube';
        await db.videos.update(video.id, { status: 'failed', errorMessage: msg, updatedAt: new Date() });
        setAlerts(prev => [...prev, `Falha ao enviar "${video.title}" ao YouTube: ${msg}`]);
      }
    } else if (needsYTUpdate) {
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

        const updates: Partial<Video> & { updatedAt: Date } = { status: 'uploaded', updatedAt: new Date() };
        if (thumbUrl) updates.thumbnailUrl = thumbUrl;

        await db.videos.update(video.id, updates);
        setAlerts(prev => [...prev, `"${video.title}" atualizado no YouTube!`]);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erro ao atualizar no YouTube';
        setAlerts(prev => [...prev, `Falha ao atualizar "${video.title}" no YouTube: ${msg}`]);
      }
    }

    if (needsTTUpload) {
      const file = video.file;
      if (!file) {
        setAlerts(prev => [...prev, `Vídeo "${video.title}" sem arquivo para TikTok.`]);
        setPublishing(null);
        return;
      }

      try {
        const result = await tiktok.uploadVideo(
          file,
          {
            title: video.title,
            description: video.description,
          },
          (progress) => {
            setPublishProgress(prev => ({ ...prev, [video.id!]: progress }));
          },
        );

        await db.videos.update(video.id, {
          tiktokId: result.publishId,
          status: 'uploaded',
          uploadedAt: new Date(),
          updatedAt: new Date(),
        });

        setAlerts(prev => [...prev, `"${video.title}" enviado para caixa de entrada do TikTok! Revise e publique no app do TikTok.`]);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erro ao publicar no TikTok';
        await db.videos.update(video.id, { status: 'failed', errorMessage: msg, updatedAt: new Date() });
        setAlerts(prev => [...prev, `Falha ao publicar "${video.title}" no TikTok: ${msg}`]);
      }
    }

    setPublishing(null);
    setPublishProgress(prev => { const { [video.id!]: _, ...rest } = prev; return rest; });
    await loadVideos();
  };

  const handlePublishSelected = async () => {
    const toPublish = videos.filter(v => selected.includes(v.id!));
    if (!toPublish.length) return;

    for (const v of toPublish) {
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

  const openPreview = (video: Video) => {
    setModalTitle(video.title);
    setModalDescription(video.description || '');
    setModalTags(video.tags?.join(', ') || '');
    setModalDirty(false);
    setPreviewVideo(video);
  };

  const closePreview = async () => {
    if (modalDirty) {
      if (!confirm('Há alterações não salvas. Deseja realmente descartá-las?')) return;
    }
    setPreviewVideo(null);
    setModalDirty(false);
    await loadVideos();
  };

  const saveAndClosePreview = async () => {
    if (!previewVideo?.id) return;
    await autoSave(previewVideo.id, {
      title: modalTitle,
      description: modalDescription,
      tags: modalTags.split(',').map(t => t.trim()).filter(Boolean),
    });
    setPreviewVideo(null);
    setModalDirty(false);
    await loadVideos();
  };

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
    <div className="h-full flex flex-col pt-4">
      {/* Alertas */}
      {alerts.length > 0 && (
        <div className="px-6 pt-6 space-y-3 max-h-60 overflow-y-auto">
          {alerts.map((msg, i) => (
            <div key={i} className={`flex items-center gap-4 px-6 py-4 rounded-2xl border backdrop-blur-xl transition-all animate-in fade-in slide-in-from-top-2 duration-300 ${
              msg.includes('sucesso') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
              msg.includes('Falha') || msg.includes('esgotada') ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 
              'bg-orange-500/10 border-orange-500/20 text-orange-400'
            }`}
            >
              <span className="material-symbols-outlined">{msg.includes('sucesso') ? 'check_circle' : msg.includes('Falha') || msg.includes('esgotada') ? 'error' : 'warning'}</span>
              <span className="flex-1 font-bold tracking-tight">{msg}</span>
              <button onClick={() => setAlerts(prev => prev.filter((_, j) => j !== i))} className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors">
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Bulk Action Bar */}
      <div className="p-6">
        <div className="glass-card p-8 rounded-[2.5rem] border border-white/5 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <h2 className="font-heading text-4xl font-extrabold text-white tracking-tight">Bulk <span className="text-gradient">Editor</span></h2>
              <div className="flex items-center gap-2">
                <button onClick={() => { if (selected.length) setBulkAction(bulkAction === 'tags' ? null : 'tags'); }}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${bulkAction === 'tags' ? 'bg-gradient-to-br from-rose-600 to-orange-500 text-white shadow-lg shadow-rose-500/30' : 'bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10'}`}
                  disabled={!selected.length}>
                  <span className="material-symbols-outlined text-sm">local_offer</span>Tags
                </button>
                <button onClick={() => { if (selected.length) setBulkAction(bulkAction === 'category' ? null : 'category'); }}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${bulkAction === 'category' ? 'bg-gradient-to-br from-rose-600 to-orange-500 text-white shadow-lg shadow-rose-500/30' : 'bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10'}`}
                  disabled={!selected.length}>
                  <span className="material-symbols-outlined text-sm">category</span>Categoria
                </button>
                <button onClick={() => { if (selected.length) setBulkAction(bulkAction === 'schedule' ? null : 'schedule'); }}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${bulkAction === 'schedule' ? 'bg-gradient-to-br from-rose-600 to-orange-500 text-white shadow-lg shadow-rose-500/30' : 'bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10'}`}
                  disabled={!selected.length}>
                  <span className="material-symbols-outlined text-sm">calendar_month</span>Agendar
                </button>
                <button onClick={() => { if (selected.length) setBulkAction(bulkAction === 'platform' ? null : 'platform'); }}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${bulkAction === 'platform' ? 'bg-gradient-to-br from-rose-600 to-orange-500 text-white shadow-lg shadow-rose-500/30' : 'bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10'}`}
                  disabled={!selected.length}>
                  <span className="material-symbols-outlined text-sm">sync_alt</span>Platform
                </button>
                <button onClick={() => { if (selected.length) setShowSmartDialog(true); }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full text-xs font-black uppercase tracking-widest hover:bg-indigo-500/20 transition-all"
                  disabled={!selected.length}>
                  <span className="material-symbols-outlined text-sm font-bold">auto_schedule</span>Smart
                </button>
                
                {selected.length > 0 && (
                  <>
                    <div className="w-[1px] h-6 bg-white/10 mx-2" />
                    <button onClick={() => handleBulkDelete()}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest text-rose-500 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 transition-all">
                      <span className="material-symbols-outlined text-sm">delete</span>Excluir ({selected.length})
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={handlePublishSelected} disabled={publishing !== null || selected.length === 0}
                className="px-10 py-3 text-xs font-black bg-gradient-to-br from-rose-600 to-orange-500 text-white rounded-full shadow-xl shadow-rose-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 disabled:opacity-30 uppercase tracking-widest">
                <span className="material-symbols-outlined text-sm">publish</span>Publicar ({selected.length})
              </button>
            </div>
          </div>

          {/* Bulk Action Panel Popup */}
          {bulkAction && (
            <div className="p-6 bg-white/[0.03] border border-white/10 rounded-[2rem] flex items-center gap-6 flex-wrap animate-in zoom-in-95 duration-200">
              {bulkAction === 'tags' && (
                <>
                  <div className="flex-1 space-y-2">
                    <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest ml-1">Novas Tags</label>
                    <input value={bulkTagValue} onChange={e => setBulkTagValue(e.target.value)}
                      placeholder="tag1, tag2, tag3"
                      className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-3 text-white focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all font-bold" />
                  </div>
                </>
              )}
              {bulkAction === 'category' && (
                <>
                  <div className="flex-1 space-y-2">
                    <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest ml-1">Nova Categoria</label>
                    <select value={bulkCategoryValue} onChange={e => setBulkCategoryValue(e.target.value)}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-3 text-white focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all font-bold appearance-none">
                      <option value="">Sem categoria</option>
                      <option value="gaming">Games</option>
                      <option value="technology">Tecnologia</option>
                      <option value="entertainment">Entretenimento</option>
                      <option value="education">Educação</option>
                      <option value="music">Música</option>
                    </select>
                  </div>
                </>
              )}
              {bulkAction === 'schedule' && (
                <>
                  <div className="flex-1 space-y-2">
                    <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest ml-1">Data e Hora</label>
                    <input type="datetime-local" value={bulkDateValue} onChange={e => setBulkDateValue(e.target.value)}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-3 text-white focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all font-mono font-bold" />
                  </div>
                </>
              )}
              {bulkAction === 'platform' && (
                <>
                  <div className="flex-1 space-y-2">
                    <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest ml-1">Plataforma de Publicação</label>
                    <div className="flex gap-3">
                      {(['youtube', 'tiktok', 'both'] as const).map(p => (
                        <button key={p} onClick={() => setBulkPlatformValue(p)}
                          className={`flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all border ${bulkPlatformValue === p ? 'bg-gradient-to-br from-rose-600 to-orange-500 text-white border-transparent shadow-lg shadow-rose-500/20' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}>
                          {p === 'youtube' ? 'YouTube' : p === 'tiktok' ? 'TikTok' : 'Ambos'}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
              <div className="flex gap-4 self-end h-12">
                <button onClick={() => setBulkAction(null)}
                  className="px-6 py-2 text-sm font-bold text-slate-400 hover:text-white transition-colors">Cancelar</button>
                <button onClick={applyBulkAction} 
                  disabled={bulkAction === 'tags' && !bulkTagValue || bulkAction === 'category' && !bulkCategoryValue || bulkAction === 'schedule' && !bulkDateValue || bulkAction === 'platform' && !bulkPlatformValue}
                  className="bg-gradient-to-br from-rose-600 to-orange-500 px-8 py-2 rounded-2xl text-xs font-black text-white uppercase tracking-widest shadow-lg shadow-rose-500/20 disabled:opacity-30">
                  Confirmar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-hidden px-6 pb-6">
        <div className="glass-card rounded-[2.5rem] border border-white/5 h-full flex flex-col overflow-hidden">
          {videos.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-6 text-slate-600">
              <span className="material-symbols-outlined text-6xl opacity-20">video_library</span>
              <p className="text-sm font-bold uppercase tracking-widest">Nenhum vídeo em processamento</p>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-auto no-scrollbar">
                <div key={gridKey} className="min-w-[1200px]">
                  <div className="grid grid-cols-[60px_2fr_2fr_100px_100px_100px] sticky top-0 z-30 bg-white/5 backdrop-blur-3xl border-b border-white/5">
                    <div className="p-4 flex justify-center items-center">
                      <input type="checkbox" className="w-5 h-5 rounded-lg border-white/10 bg-white/5 text-rose-500 focus:ring-rose-500 cursor-pointer"
                        checked={videos.length > 0 && selected.length === videos.length} onChange={selectAll} />
                    </div>
                    <div className="p-4 font-mono text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Asset Information</div>
                    <div className="p-4 font-mono text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Context & Metadata</div>
                    <div className="p-4 font-mono text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] text-center">Status</div>
                    <div className="p-4 font-mono text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] text-center">Platform</div>
                    <div className="p-4 font-mono text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] text-center">Pipeline</div>
                  </div>

                  <div className="divide-y divide-white/[0.03]" data-video-list>
                    {videos.map((video) => {
                      const isSelected = selected.includes(video.id!);
                      const progress = publishProgress[video.id!];
                      const isPublishing = publishing === video.id!;
                      const thumbnailResolutions = ['maxresdefault', 'hqdefault', 'mqdefault', 'default'];
                      const attempt = thumbErrors[video.id!] || 0;
                      const thumbSrc = video.thumbnailUrl || thumbUrls[video.id!] || (video.youtubeId && attempt < thumbnailResolutions.length ? `https://img.youtube.com/vi/${video.youtubeId}/${thumbnailResolutions[attempt]}.jpg` : '');
                      
                      return (
                        <div key={video.id}
                          data-video-id={video.id}
                           className={`grid grid-cols-[60px_2fr_2fr_100px_100px_100px] transition-all group ${isSelected ? 'bg-rose-500/[0.07]' : 'hover:bg-white/[0.02]'}`}
                        >
                          {/* Col 1: Checkbox */}
                          <div className="p-4 flex justify-center items-center border-r border-white/5">
                            <input type="checkbox" className="w-5 h-5 rounded-lg border-white/10 bg-white/5 text-rose-500 focus:ring-rose-500 cursor-pointer"
                              checked={isSelected} onChange={() => toggleSelect(video.id!)} />
                          </div>

                          {/* Col 2: Vídeo info */}
                          <div className="p-4 border-r border-white/5 flex gap-4 min-w-0">
                            <div className="w-32 rounded-xl bg-slate-900 shrink-0 relative overflow-hidden group/thumb border border-white/5 cursor-pointer"
                              style={{ aspectRatio: video.videoWidth && video.videoHeight ? `${video.videoWidth}/${video.videoHeight}` : video.thumbnailWidth && video.thumbnailHeight ? `${video.thumbnailWidth}/${video.thumbnailHeight}` : '16/9' }}
                              onClick={() => openPreview(video)}>
                              {video.aiGenerated && (
                                <div className="absolute top-1 left-1 z-10 px-1.5 py-0.5 bg-gradient-to-r from-rose-600 to-orange-500 rounded text-[8px] font-black text-white uppercase tracking-wider shadow-lg">
                                  IA
                                </div>
                              )}
                              {isPublishing ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 backdrop-blur-sm">
                                  <span className="material-symbols-outlined text-rose-500 animate-spin text-xl">sync</span>
                                  <span className="text-[10px] font-black text-rose-500">{progress}%</span>
                                </div>
                              ) : thumbSrc ? (
                                <img src={thumbSrc} alt={video.title} className="w-full h-full object-cover group-hover/thumb:scale-110 transition-transform duration-500" onError={() => setThumbErrors(prev => ({ ...prev, [video.id!]: (prev[video.id!] || 0) + 1 }))} />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="material-symbols-outlined text-slate-700 text-lg">movie</span>
                                </div>
                              )}
                              {!isPublishing && (
                                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 transition-all opacity-0 group-hover/thumb:opacity-100 backdrop-blur-sm">
                                  {video.file && (
                                    <button onClick={(e) => { e.stopPropagation(); setFramePickerVideoId(video.id!); }}
                                      className="w-9 h-9 flex items-center justify-center rounded-full bg-gradient-to-br from-rose-600 to-orange-500 text-white shadow-lg shadow-rose-500/30 hover:scale-110 transition-all"
                                      title="Escolher Frame">
                                      <span className="material-symbols-outlined text-lg">choose</span>
                                    </button>
                                  )}
                                  <button onClick={(e) => { e.stopPropagation(); handleThumbnailUpload(video.id!); }}
                                    className="w-9 h-9 flex items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-all"
                                    title="Upload de Imagem">
                                    <span className="material-symbols-outlined text-lg">{video.thumbnailUrl ? 'edit' : 'add_photo'}</span>
                                  </button>
                                </div>
                              )}
                            </div>
                            <div className="flex-1 flex flex-col justify-between py-1 min-w-0">
                              <input data-field="title"
                                className="w-full bg-transparent border-none text-base font-bold text-white focus:ring-1 focus:ring-rose-500/30 rounded px-1 -ml-1 truncate hover:text-rose-400 transition-colors"
                                defaultValue={video.title}
                                onChange={e => debouncedSave(video.id!, { title: e.target.value })}
                                disabled={isPublishing} />
                              
                              <div className="flex items-center gap-3">
                                <select data-field="category"
                                  className="bg-transparent border-none text-[10px] font-black uppercase tracking-widest text-slate-500 focus:ring-0 cursor-pointer hover:text-white transition-colors"
                                  defaultValue={video.category || ''}
                                  onChange={e => { autoSave(video.id!, { category: e.target.value }); }}
                                  disabled={isPublishing}>
                                  <option value="">Categoria</option>
                                  <option value="gaming">Games</option>
                                  <option value="technology">Tecnologia</option>
                                  <option value="entertainment">Entretenimento</option>
                                  <option value="education">Educação</option>
                                  <option value="music">Música</option>
                                </select>
                                <div className="h-3 w-[1px] bg-white/10" />
                                <input data-field="scheduled" type="datetime-local"
                                  className="bg-transparent border-none text-[10px] font-mono font-bold text-slate-500 focus:ring-0 cursor-pointer hover:text-white transition-colors"
                                  defaultValue={formatScheduled(video.scheduledAt)}
                                  onChange={e => { autoSave(video.id!, { scheduledAt: e.target.value ? new Date(e.target.value) : undefined }); }}
                                  disabled={isPublishing} />
                              </div>
                            </div>
                          </div>

                          {/* Col 3: Descrição */}
                          <div className="p-4 border-r border-white/5">
                            <textarea data-field="description"
                              className="w-full h-full bg-transparent border-none text-xs text-slate-400 focus:ring-1 focus:ring-rose-500/20 rounded p-1 resize-none font-light leading-relaxed scrollbar-hide"
                              defaultValue={video.description}
                              onChange={e => debouncedSave(video.id!, { description: e.target.value })}
                              placeholder="Nota de publicação..." disabled={isPublishing} />
                          </div>

                          {/* Col 4: Status */}
                          <div className="p-4 border-r border-white/5 flex items-center justify-center">
                            <span className={`px-3 py-1 text-[9px] font-black rounded-full uppercase tracking-widest ${
                              video.status === 'ready' || video.status === 'public' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              video.status === 'uploaded' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                              video.status === 'failed' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                              'bg-slate-800 text-slate-500 border border-white/5'
                            }`}>
                              {statusLabel[video.status] || video.status}
                            </span>
                          </div>

                          {/* Col 5: Platform */}
                          <div className="p-4 flex items-center justify-center border-r border-white/5">
                            <div className="flex flex-col items-center gap-1">
                              <button onClick={() => {
                                const current = videoTargets[video.id!] || 'youtube';
                                const next = current === 'youtube' ? 'tiktok' : current === 'tiktok' ? 'both' : 'youtube';
                                setVideoTargets(prev => ({ ...prev, [video.id!]: next }));
                                autoSave(video.id!, { publishTarget: next });
                              }} disabled={isPublishing}
                                className={`w-8 h-8 flex items-center justify-center rounded-full text-xs transition-all ${(videoTargets[video.id!] || 'youtube') === 'tiktok' ? 'bg-[#ff0050]/10 text-[#ff0050]' : (videoTargets[video.id!] || 'youtube') === 'both' ? 'bg-gradient-to-br from-rose-500/10 to-[#ff0050]/10 text-white' : 'bg-white/5 text-slate-500 hover:text-rose-500'}`}
                                title={(videoTargets[video.id!] || 'youtube') === 'youtube' ? 'YouTube' : (videoTargets[video.id!] || 'youtube') === 'tiktok' ? 'TikTok' : 'YouTube + TikTok'}>
                                <span className="material-symbols-outlined text-lg">
                                  {(videoTargets[video.id!] || 'youtube') === 'tiktok' ? 'music_note' : (videoTargets[video.id!] || 'youtube') === 'both' ? 'sync_alt' : 'smart_display'}
                                </span>
                              </button>
                              <span className="text-[8px] font-black uppercase tracking-widest text-slate-600">
                                {(videoTargets[video.id!] || 'youtube') === 'youtube' ? 'YT' : (videoTargets[video.id!] || 'youtube') === 'tiktok' ? 'TT' : 'YT+TT'}
                              </span>
                            </div>
                          </div>

                          {/* Col 6: Ações */}
                          <div className="p-4 flex items-center justify-center gap-2">
                            <button onClick={() => openPreview(video)}
                              className="w-9 h-9 flex items-center justify-center rounded-full bg-white/5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-500 transition-all"
                              title="Visualizar Asset">
                              <span className="material-symbols-outlined text-lg">play_circle</span>
                            </button>
                            <button onClick={() => handlePublish(video)} disabled={isPublishing}
                              className="w-9 h-9 flex items-center justify-center rounded-full bg-white/5 text-slate-500 hover:bg-white/10 hover:text-white transition-all disabled:opacity-20"
                              title={(video.youtubeId || video.youtubeUrl) ? 'Sincronizar Cloud' : 'Lançar Foguete'}>
                              <span className="material-symbols-outlined text-lg">{(video.youtubeId || video.youtubeUrl) ? 'sync' : 'rocket_launch'}</span>
                            </button>
                            {video.youtubeId && (
                              <a href={video.youtubeUrl || `https://www.youtube.com/watch?v=${video.youtubeId}`} target="_blank" rel="noopener noreferrer"
                                className="w-9 h-9 flex items-center justify-center rounded-full bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-all">
                                <span className="material-symbols-outlined text-lg">open_in_new</span>
                              </a>
                            )}
                            <button onClick={() => handleDelete(video.id!)} 
                              className="w-9 h-9 flex items-center justify-center rounded-full bg-white/5 text-slate-700 hover:bg-rose-500/10 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100" 
                              disabled={isPublishing}>
                              <span className="material-symbols-outlined text-lg">delete</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <footer className="h-20 bg-white/[0.02] border-t border-white/5 px-10 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-8">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Total Assets</span>
                    <span className="text-lg font-bold text-white">{videos.length}</span>
                  </div>
                  <div className="h-8 w-[1px] bg-white/5" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Selected</span>
                    <span className="text-lg font-bold text-rose-500">{selected.length}</span>
                  </div>
                </div>
              </footer>
            </>
          )}
        </div>
      </div>


      {/* Smart Schedule Dialog */}
      <SmartScheduleDialog
        open={showSmartDialog}
        onClose={() => setShowSmartDialog(false)}
        videos={videos.filter(v => selected.includes(v.id!))}
        onConfirm={handleSmartSchedule}
      />

      {/* Frame Picker Dialog */}
      {framePickerVideoId !== null && (() => {
        const video = videos.find(v => v.id === framePickerVideoId);
        if (!video?.file) return null;
        return (
          <FramePickerDialog
            open={true}
            onClose={() => setFramePickerVideoId(null)}
            file={video.file}
            onConfirm={async (blob, timestamp, width, height) => {
              const thumbFile = new File([blob], 'thumbnail.jpg', { type: 'image/jpeg' });
              await db.videos.update(framePickerVideoId, {
                thumbnailFile: thumbFile,
                thumbnailUrl: '',
                thumbnailTimestamp: timestamp,
                thumbnailWidth: width,
                thumbnailHeight: height,
                videoWidth: width,
                videoHeight: height,
                updatedAt: new Date(),
              });
              const url = URL.createObjectURL(thumbFile);
              setThumbUrls(prev => ({ ...prev, [framePickerVideoId]: url }));
              setFramePickerVideoId(null);
              setAlerts(prev => [...prev, 'Frame selecionado com sucesso!']);
            }}
          />
        );
      })()}

      {/* Preview Modal */}
      {previewVideo && (() => {
        const video = previewVideo;
        return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/95 animate-in fade-in duration-300" onClick={closePreview}>
          <div className="bg-slate-900 rounded-[3rem] border border-white/10 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-8 border-b border-white/5">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500">Video Asset Preview</span>
                <h3 className="font-heading text-2xl font-black text-white truncate max-w-2xl">{modalTitle || video.title}</h3>
              </div>
              <button onClick={closePreview} className="w-12 h-12 flex items-center justify-center bg-white/5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-all shrink-0">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 p-8 flex gap-8 overflow-auto no-scrollbar">
              <div className="flex-[3] space-y-6">
                <div className="aspect-video rounded-3xl overflow-hidden bg-slate-900 border border-white/5 shadow-2xl">
                  {objectUrls[video.id!] ? (
                    <video key={objectUrls[video.id!]} controls className="w-full h-full object-contain">
                      <source src={objectUrls[video.id!]} />
                    </video>
                  ) : video.youtubeId ? (
                    <iframe src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}`} className="w-full h-full" allowFullScreen />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-slate-700">
                      <span className="material-symbols-outlined text-6xl">videocam_off</span>
                      <p className="text-xs font-bold uppercase tracking-widest">Media Link Lost</p>
                    </div>
                  )}
                </div>
                <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">Título</h4>
                  <input
                    className="w-full bg-transparent border border-white/10 rounded-2xl px-5 py-3 text-base font-bold text-white focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all"
                    value={modalTitle}
                    onChange={e => { setModalTitle(e.target.value); setModalDirty(true); }}
                  />
                </div>
                <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">Descrição</h4>
                  <textarea
                    className="w-full bg-transparent border border-white/10 rounded-2xl px-5 py-3 text-sm text-slate-300 leading-relaxed font-light focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none resize-none scrollbar-hide"
                    value={modalDescription}
                    onChange={e => { setModalDescription(e.target.value); setModalDirty(true); }}
                    rows={6}
                    placeholder="No description provided for this asset..."
                  />
                </div>
              </div>
              
              <div className="flex-1 space-y-4">
                <div className="bg-white/5 p-6 rounded-3xl border border-white/5 space-y-6">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2">Sync Point</label>
                    <div className="flex items-center gap-3">
                      <span className={`w-3 h-3 rounded-full ${video.status === 'uploaded' ? 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]'}`} />
                      <span className="text-xs font-black text-white uppercase tracking-wider">{statusLabel[video.status]}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2">Transmission Date</label>
                    <p className="text-sm font-mono font-bold text-white">
                      {video.scheduledAt ? video.scheduledAt.toLocaleString('pt-BR') : 'Immediate Release'}
                    </p>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-3">Index Tags</label>
                    <input
                      className="w-full bg-transparent border border-white/10 rounded-xl px-4 py-3 text-[11px] font-bold text-slate-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all"
                      value={modalTags}
                      onChange={e => { setModalTags(e.target.value); setModalDirty(true); }}
                      placeholder="tag1, tag2, tag3"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-4 p-6 border-t border-white/5">
              <button onClick={closePreview}
                className="px-8 py-3 text-xs font-black text-slate-400 hover:text-white transition-colors uppercase tracking-widest">
                Cancelar
              </button>
              <button onClick={saveAndClosePreview}
                className="flex items-center gap-3 px-10 py-3 bg-gradient-to-br from-rose-600 to-orange-500 text-white rounded-full text-xs font-black uppercase tracking-widest shadow-lg shadow-rose-500/20 hover:scale-105 active:scale-95 transition-all">
                <span className="material-symbols-outlined text-sm">check</span>
                Salvar
              </button>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
