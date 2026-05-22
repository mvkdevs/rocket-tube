'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { Header } from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Rocket, Video, Key, Calendar, FileEdit, Upload, ArrowRight, Loader2 } from 'lucide-react';

interface VideoItem {
  id: string;
  title: string;
  status: string;
  filename: string | null;
  scheduledAt: string | null;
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
    draft: 'Rascunho', queued: 'Na Fila', uploading: 'Enviando',
    processing: 'Processando', ready: 'Pronto', scheduled: 'Agendado',
    completed: 'Publicado', failed: 'Falha',
  };
  return labels[status] ?? status;
}

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [keyCount, setKeyCount] = useState(0);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/');
      return;
    }
    if (!user) return;

    async function load() {
      try {
        const [v, k] = await Promise.all([
          api.videos.list(),
          api.apiKeys.list(),
        ]);
        setVideos(v as unknown as VideoItem[]);
        setKeyCount(k.length);
      } catch { /* API offline */ }
      setLoadingData(false);
    }
    load();
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const scheduled = videos.filter((v) => v.status === 'scheduled').length;
  const ready = videos.filter((v) => v.status === 'queued' || v.status === 'ready').length;
  const draft = videos.filter((v) => v.status === 'draft').length;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Bem-vindo, {user.name}</p>
        </div>

        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Vídeos</CardTitle>
              <Video className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{loadingData ? '...' : videos.length}</div>
              <p className="text-xs text-muted-foreground mt-1">{draft} rascunho(s)</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Prontos</CardTitle>
              <FileEdit className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{loadingData ? '...' : ready}</div>
              <p className="text-xs text-muted-foreground mt-1">Aguardando agenda</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Agendados</CardTitle>
              <Calendar className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{loadingData ? '...' : scheduled}</div>
              <p className="text-xs text-muted-foreground mt-1">No calendário</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">API Keys</CardTitle>
              <Key className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{loadingData ? '...' : keyCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Chave(s) ativa(s)</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Vídeos Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingData ? (
                <div className="flex justify-center py-4"><Loader2 className="size-5 animate-spin text-muted-foreground" /></div>
              ) : videos.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground">
                  <Upload className="size-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Nenhum vídeo ainda.</p>
                  <Link href="/upload">
                    <Button variant="link" className="mt-1 text-xs">Fazer upload →</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {videos.slice(0, 5).map((v) => (
                    <div key={v.id} className="flex items-center justify-between rounded-lg border p-3">
                      <span className="text-sm font-medium truncate">{v.title}</span>
                      <Badge variant={statusBadgeVariant(v.status)}>{statusLabel(v.status)}</Badge>
                    </div>
                  ))}
                  {videos.length > 5 && (
                    <Link href="/editor" className="flex items-center gap-1 text-xs text-primary justify-center pt-2">
                      Ver todos <ArrowRight className="size-3" />
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/upload" className="block">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Upload className="size-4" /> Fazer upload de vídeos
                </Button>
              </Link>
              <Link href="/editor" className="block">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <FileEdit className="size-4" /> Editar metadados
                </Button>
              </Link>
              <Link href="/schedule" className="block">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Calendar className="size-4" /> Gerenciar agenda
                </Button>
              </Link>
              <Link href="/api-keys" className="block">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Key className="size-4" /> Configurar API Keys
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
