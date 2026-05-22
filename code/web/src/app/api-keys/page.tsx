'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Key, Plus, Trash2, Loader2 } from 'lucide-react';

interface ApiKeyItem {
  id: string;
  keyPrefix: string;
  isActive: boolean;
  createdAt: string;
}

export default function ApiKeysPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [keys, setKeys] = useState<ApiKeyItem[]>([]);
  const [newKey, setNewKey] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/');
      return;
    }
    if (!user) return;
    api.apiKeys.list().then(setKeys).catch(() => {});
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  async function handleAdd() {
    if (!newKey.trim()) return;
    setAdding(true);
    setError('');
    try {
      const created = await api.apiKeys.create(newKey.trim());
      setKeys((prev) => [created as unknown as ApiKeyItem, ...prev]);
      setNewKey('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao adicionar chave');
    }
    setAdding(false);
  }

  async function handleRemove(id: string) {
    try {
      await api.apiKeys.remove(id);
      setKeys((prev) => prev.filter((k) => k.id !== id));
    } catch {}
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">API Keys</h1>
          <p className="text-muted-foreground text-sm">
            Suas chaves da YouTube Data API v3 são criptografadas e armazenadas com segurança.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Adicionar Chave</CardTitle>
            <CardDescription>
              Cole sua chave de API do YouTube. Crie uma em{' '}
              <a href="https://console.cloud.google.com" target="_blank" rel="noopener" className="text-primary underline">
                Google Cloud Console
              </a>.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="AIzaSy..."
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              />
              <Button onClick={handleAdd} disabled={adding || !newKey.trim()}>
                {adding ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                Adicionar
              </Button>
            </div>
            {error && <p className="text-sm text-destructive mt-2">{error}</p>}
          </CardContent>
        </Card>

        <div className="space-y-2">
          {keys.map((key) => (
            <Card key={key.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Key className="size-4 text-muted-foreground" />
                  <div>
                    <code className="text-sm font-mono">{key.keyPrefix}...</code>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant={key.isActive ? 'default' : 'secondary'} className="text-xs">
                        {key.isActive ? 'Ativa' : 'Inativa'}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Adicionada em {new Date(key.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="icon-sm" onClick={() => handleRemove(key.id)}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </CardContent>
            </Card>
          ))}
          {keys.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              Nenhuma chave cadastrada. Adicione sua primeira chave acima.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
