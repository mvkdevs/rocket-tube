'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Upload, Film, Loader2, CheckCircle2, X, AlertCircle } from 'lucide-react';

interface FileEntry {
  id: string;
  file: File;
  title: string;
  uploading: boolean;
  uploaded: boolean;
  error: string;
}

export default function UploadPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const dropRef = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [uploading, setUploading] = useState(false);
  const [allDone, setAllDone] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace('/');
  }, [user, loading, router]);

  useEffect(() => {
    if (allDone) {
      const t = setTimeout(() => router.push('/editor'), 2000);
      return () => clearTimeout(t);
    }
  }, [allDone, router]);

  const addFiles = useCallback((newFiles: FileList | File[]) => {
    const entries: FileEntry[] = Array.from(newFiles)
      .filter((f) => f.type.startsWith('video/'))
      .map((file) => ({
        id: crypto.randomUUID(),
        file,
        title: file.name.replace(/\.[^.]+$/, ''),
        uploading: false,
        uploaded: false,
        error: '',
      }));
    setFiles((prev) => [...prev, ...entries]);
    setAllDone(false);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const updateTitle = useCallback((id: string, title: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, title } : f)));
  }, []);

  async function handleUploadAll() {
    const toUpload = files.filter((f) => !f.uploaded && !f.uploading);
    if (!toUpload.length) return;

    setUploading(true);
    const token = localStorage.getItem('rocket-tube-token');

    for (const entry of toUpload) {
      setFiles((prev) => prev.map((f) => (f.id === entry.id ? { ...f, uploading: true, error: '' } : f)));

      try {
        const { id } = await api.videos.create({ title: entry.title });

        const formData = new FormData();
        formData.append('file', entry.file);

        await fetch(`http://localhost:3001/api/videos/${id}/upload`, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });

        setFiles((prev) => prev.map((f) => (f.id === entry.id ? { ...f, uploading: false, uploaded: true } : f)));
      } catch (err) {
        setFiles((prev) => prev.map((f) => (f.id === entry.id ? { ...f, uploading: false, error: err instanceof Error ? err.message : 'Erro' } : f)));
      }
    }

    setUploading(false);
    setAllDone(true);
  }

  function formatSize(bytes: number) {
    if (bytes < 1e6) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1e6).toFixed(1)} MB`;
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
      <main className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Upload de Vídeos</h1>
          <p className="text-muted-foreground text-sm">
            Arraste múltiplos arquivos ou clique para selecionar.
          </p>
        </div>

        <div
          ref={dropRef}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.multiple = true;
            input.accept = 'video/*';
            input.onchange = () => { if (input.files) addFiles(input.files); };
            input.click();
          }}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 cursor-pointer transition-colors ${
            dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
          }`}
        >
          <Upload className="size-10 text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground font-medium">
            Arraste vídeos aqui ou clique para selecionar
          </p>
          <p className="text-xs text-muted-foreground mt-1">MP4, MOV, AVI — múltiplos arquivos</p>
        </div>

        {files.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">{files.length} arquivo(s)</CardTitle>
                <CardDescription>Revise os títulos antes de enviar</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {files.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-start gap-3 rounded-lg border p-3"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    {entry.uploaded ? (
                      <CheckCircle2 className="size-5 text-green-500" />
                    ) : entry.uploading ? (
                      <Loader2 className="size-5 animate-spin text-primary" />
                    ) : entry.error ? (
                      <AlertCircle className="size-5 text-destructive" />
                    ) : (
                      <Film className="size-5 text-primary" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <Input
                      value={entry.title}
                      onChange={(e) => updateTitle(entry.id, e.target.value)}
                      disabled={entry.uploaded || entry.uploading}
                      className="h-8 text-sm"
                    />
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{entry.file.name}</span>
                      <span>{formatSize(entry.file.size)}</span>
                    </div>
                    {entry.error && (
                      <p className="text-xs text-destructive">{entry.error}</p>
                    )}
                  </div>
                  {!entry.uploading && !entry.uploaded && (
                    <button
                      onClick={() => removeFile(entry.id)}
                      className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </div>
              ))}

              {allDone ? (
                <div className="flex items-center justify-center gap-2 py-2 text-sm text-green-500">
                  <CheckCircle2 className="size-4" />
                  Todos enviados! Redirecionando para edição...
                </div>
              ) : (
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleUploadAll}
                  disabled={uploading}
                >
                  {uploading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Upload className="size-4" />
                  )}
                  {uploading
                    ? `Enviando... ${files.filter((f) => f.uploaded).length}/${files.filter((f) => !f.error).length}`
                    : `Enviar ${files.length} arquivo(s)`}
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
