'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { Header } from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Rocket, Video, Key, TrendingUp } from 'lucide-react';

interface VideoItem {
  id: string;
  title: string;
  status: string;
  filename: string | null;
  created_at: string;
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
      } catch {
        // API offline
      }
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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Bem-vindo, {user.name}</p>
        </div>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Vídeos</CardTitle>
              <Video className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{loadingData ? '...' : videos.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">API Keys</CardTitle>
              <Key className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{loadingData ? '...' : keyCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <Rocket className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <Badge variant="secondary">Operacional</Badge>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Cota do Dia</CardTitle>
              <TrendingUp className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0/6</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Vídeos Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingData ? (
              <div className="text-sm text-muted-foreground">Carregando...</div>
            ) : videos.length === 0 ? (
              <div className="text-sm text-muted-foreground">
                Nenhum vídeo ainda. Vá para Upload para começar.
              </div>
            ) : (
              <div className="space-y-2">
                {videos.slice(0, 5).map((v) => (
                  <div key={v.id} className="flex items-center justify-between rounded-lg border p-3">
                    <span className="text-sm font-medium truncate">{v.title}</span>
                    <Badge variant={v.status === 'draft' ? 'secondary' : 'default'}>
                      {v.status}
                    </Badge>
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
