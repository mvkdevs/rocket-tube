'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Film, Save, Loader2, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

interface VideoItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
  status: string;
  filename: string | null;
  fileSize: number | null;
  scheduledAt: string | null;
  createdAt: string;
}

function statusBadgeVariant(status: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'draft': return 'outline';
    case 'queued': return 'secondary';
    case 'ready': return 'default';
    case 'scheduled': return 'default';
    case 'completed': return 'default';
    case 'failed': return 'destructive';
    default: return 'secondary';
  }
}

function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    draft: 'Rascunho',
    queued: 'Na Fila',
    uploading: 'Enviando',
    processing: 'Processando',
    ready: 'Pronto',
    scheduled: 'Agendado',
    completed: 'Publicado',
    failed: 'Falha',
  };
  return labels[status] ?? status;
}

export default function EditorPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editIds, setEditIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!loading && !user) router.replace('/');
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    async function load() {
      try {
        const data = await api.videos.list();
        setVideos(data as unknown as VideoItem[]);
      } catch { /* API offline */ }
      setLoadingData(false);
    }
    load();
  }, [user]);

  const editables = videos.filter((v) =>
    ['draft', 'queued', 'ready'].includes(v.status),
  );

  const updateVideo = useCallback((id: string, field: string, value: string | string[]) => {
    setVideos((prev) => prev.map((v) => {
      if (v.id !== id) return v;
      const updated = { ...v, [field]: value };
      return updated;
    }));
    setEditIds((prev) => new Set(prev).add(id));
    setSaved(false);
  }, []);

  const addTag = useCallback((id: string, tag: string) => {
    setVideos((prev) => prev.map((v) => {
      if (v.id !== id) return v;
      const tags = [...(v.tags ?? []), tag];
      return { ...v, tags };
    }));
    setEditIds((prev) => new Set(prev).add(id));
  }, []);

  const removeTag = useCallback((id: string, tag: string) => {
    setVideos((prev) => prev.map((v) => {
      if (v.id !== id) return v;
      const tags = (v.tags ?? []).filter((t) => t !== tag);
      return { ...v, tags };
    }));
    setEditIds((prev) => new Set(prev).add(id));
  }, []);

  async function handleSaveAll() {
    const toUpdate = [...editIds];
    if (!toUpdate.length) return;

    setSaving(true);
    try {
      await api.videos.batchUpdate(
        toUpdate.map((id) => {
          const v = videos.find((x) => x.id === id)!;
          return { id, title: v.title, description: v.description, tags: v.tags };
        }),
      );
      setEditIds(new Set());
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch { /* ignore */ }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    try {
      await api.videos.remove(id);
      setVideos((prev) => prev.filter((v) => v.id !== id));
    } catch { /* ignore */ }
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold">Grade de Edição</h1>
            <p className="text-muted-foreground text-sm">
              Edite metadados dos seus vídeos antes de agendar.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {saved && (
              <span className="flex items-center gap-1 text-sm text-green-500">
                <CheckCircle2 className="size-4" /> Salvo
              </span>
            )}
            <Button onClick={handleSaveAll} disabled={saving || editIds.size === 0}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Salvar {editIds.size > 0 ? `(${editIds.size})` : ''}
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {editables.length} vídeo(s) para editar
            </CardTitle>
            <CardDescription>
              Clique nos campos para editar. Tags separadas por Enter.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadingData ? (
              <div className="flex justify-center py-8">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
              </div>
            ) : editables.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Film className="size-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Nenhum vídeo para editar.</p>
                <p className="text-xs">Faça upload de vídeos primeiro.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {editables.map((video) => (
                  <div key={video.id} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 flex-1">
                        <Film className="size-5 text-primary shrink-0" />
                        <Input
                          value={video.title}
                          onChange={(e) => updateVideo(video.id, 'title', e.target.value)}
                          className="h-8 text-sm font-medium"
                        />
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant={statusBadgeVariant(video.status)}>
                          {statusLabel(video.status)}
                        </Badge>
                        <button
                          onClick={() => handleDelete(video.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>

                    <textarea
                      value={video.description}
                      onChange={(e) => updateVideo(video.id, 'description', e.target.value)}
                      placeholder="Descrição (opcional)"
                      className="flex min-h-[60px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm resize-y"
                    />

                    <div className="flex flex-wrap gap-1.5">
                      {(video.tags ?? []).map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground"
                        >
                          {tag}
                          <button onClick={() => removeTag(video.id, tag)} className="hover:text-foreground">
                            <X className="size-3" />
                          </button>
                        </span>
                      ))}
                      <input
                        placeholder="+ tag"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const val = (e.target as HTMLInputElement).value.trim();
                            if (val) addTag(video.id, val);
                            (e.target as HTMLInputElement).value = '';
                          }
                        }}
                        className="inline-flex h-6 w-20 rounded-full bg-transparent px-2 text-xs border border-border outline-none focus:border-primary"
                      />
                    </div>

                    {video.filename && (
                      <p className="text-xs text-muted-foreground">
                        Arquivo: {video.filename} {video.fileSize ? `(${(video.fileSize / 1e6).toFixed(1)} MB)` : ''}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Histórico</CardTitle>
            <CardDescription>Vídeos já agendados ou publicados</CardDescription>
          </CardHeader>
          <CardContent>
            {videos.filter((v) => !['draft', 'queued', 'ready'].includes(v.status)).length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum vídeo processado ainda.</p>
            ) : (
              <div className="space-y-2">
                {videos.filter((v) => !['draft', 'queued', 'ready'].includes(v.status)).map((v) => (
                  <div key={v.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-3">
                      <Film className="size-4 text-muted-foreground" />
                      <span className="text-sm">{v.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={statusBadgeVariant(v.status)}>{statusLabel(v.status)}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}
