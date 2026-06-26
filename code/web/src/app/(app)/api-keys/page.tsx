'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Key, Plus, Trash2, Loader2 } from 'lucide-react';

interface StoredApiKey {
  id: string;
  keyPrefix: string;
  key: string;
  isActive: boolean;
  createdAt: string;
}

const STORAGE_KEY = 'rocket-tube-api-keys';

function loadKeys(): StoredApiKey[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveKeys(keys: StoredApiKey[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
}

export default function ApiKeysPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [keys, setKeys] = useState<StoredApiKey[]>([]);
  const [newKey, setNewKey] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/');
      return;
    }
    if (!user) return;
    setKeys(loadKeys());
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
      const res = await fetch('/api/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: newKey.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erro ao validar chave');
        setAdding(false);
        return;
      }
      const entry: StoredApiKey = {
        id: data.id,
        keyPrefix: data.keyPrefix,
        key: newKey.trim(),
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      const updated = [entry, ...keys];
      setKeys(updated);
      saveKeys(updated);
      setNewKey('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao adicionar chave');
    }
    setAdding(false);
  }

  async function handleRemove(id: string) {
    const updated = keys.filter((k) => k.id !== id);
    setKeys(updated);
    saveKeys(updated);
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
