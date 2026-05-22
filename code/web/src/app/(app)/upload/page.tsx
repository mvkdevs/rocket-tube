'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { youtube } from '@/lib/youtube';

interface FileEntry {
  id: string;
  title: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  errorMsg: string;
}

export default function UploadPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const dropRef = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  const addFiles = useCallback((newFiles: FileList | File[]) => {
    const entries: FileEntry[] = Array.from(newFiles)
      .filter(f => f.type.startsWith('video/'))
      .map(file => ({
        id: crypto.randomUUID(),
        file,
        title: file.name.replace(/\.[^.]+$/, ''),
        progress: 0,
        status: 'pending' as const,
        errorMsg: '',
      }));
    setFiles(prev => [...prev, ...entries]);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  }, []);

  const updateTitle = useCallback((id: string, title: string) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, title } : f));
  }, []);

  async function handleUploadAll() {
    const toUpload = files.filter(f => f.status === 'pending');
    if (!toUpload.length) return;

    setUploading(true);

    for (const entry of toUpload) {
      setFiles(prev => prev.map(f => f.id === entry.id ? { ...f, status: 'uploading', progress: 0, errorMsg: '' } : f));

      try {
        const dbId = await db.videos.add({
          title: entry.title,
          description: '',
          tags: [],
          fileName: entry.file.name,
          fileSize: entry.file.size,
          status: 'uploading',
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        setFiles(prev => prev.map(f => f.id === entry.id ? { ...f, progress: 10 } : f));

        const result = await youtube.uploadVideo(
          entry.file,
          { title: entry.title, description: '', tags: [], privacyStatus: 'unlisted' },
          (progress) => {
            setFiles(prev => prev.map(f => f.id === entry.id ? { ...f, progress: 10 + Math.round(progress * 0.85) } : f));
          },
        );

        await db.videos.update(dbId, {
          youtubeId: result.id,
          status: 'ready',
          updatedAt: new Date(),
        });

        setFiles(prev => prev.map(f => f.id === entry.id ? { ...f, status: 'done', progress: 100 } : f));
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erro desconhecido';
        setFiles(prev => prev.map(f => f.id === entry.id ? { ...f, status: 'error', errorMsg: msg } : f));
      }
    }

    setUploading(false);
  }

  const allDone = files.length > 0 && files.every(f => f.status === 'done' || f.status === 'error');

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
      <main className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Upload de Vídeos</h1>
          <p className="text-on-surface-variant text-sm">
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
            dragOver ? 'border-primary bg-primary/5' : 'border-border-subtle hover:border-primary/50'
          }`}
        >
          <span className="material-symbols-outlined text-4xl text-text-muted mb-3">cloud_upload</span>
          <p className="text-sm text-text-muted font-medium">
            Arraste vídeos aqui ou clique para selecionar
          </p>
          <p className="text-xs text-text-muted mt-1">MP4, MOV, AVI — múltiplos arquivos</p>
        </div>

        {files.length > 0 && (
          <div className="bg-surface-card border border-border-subtle rounded-xl">
            <div className="p-4 border-b border-border-subtle flex items-center justify-between">
              <div>
                <h3 className="font-heading text-lg">{files.length} arquivo(s)</h3>
                <p className="text-xs text-text-muted">Revise os títulos antes de enviar</p>
              </div>
            </div>
            <div className="p-4 space-y-3">
              {files.map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 rounded-lg border border-border-subtle p-3">
                  <div className="w-10 h-10 shrink-0 rounded-lg bg-surface-container-high flex items-center justify-center">
                    {entry.status === 'done' ? (
                      <span className="material-symbols-outlined text-success" style={{ fontVariationSettings: '"FILL" 1' }}>check_circle</span>
                    ) : entry.status === 'uploading' ? (
                      <span className="material-symbols-outlined text-primary animate-spin">sync</span>
                    ) : entry.status === 'error' ? (
                      <span className="material-symbols-outlined text-error">error</span>
                    ) : (
                      <span className="material-symbols-outlined text-text-muted">movie</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <input
                      value={entry.title}
                      onChange={(e) => updateTitle(entry.id, e.target.value)}
                      disabled={entry.status === 'uploading' || entry.status === 'done'}
                      className="w-full bg-surface-dim border border-border-subtle rounded-lg px-3 py-1.5 text-sm focus:border-primary outline-none transition-all disabled:opacity-60"
                    />
                    <div className="flex items-center gap-3 text-xs text-text-muted">
                      <span className="truncate">{entry.file.name}</span>
                      <span>{formatSize(entry.file.size)}</span>
                    </div>
                    {entry.status === 'uploading' && (
                      <div className="w-full h-1.5 bg-surface-dim rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${entry.progress}%` }} />
                      </div>
                    )}
                    {entry.errorMsg && (
                      <p className="text-xs text-error">{entry.errorMsg}</p>
                    )}
                  </div>
                  {entry.status === 'pending' && (
                    <button onClick={() => removeFile(entry.id)} className="shrink-0 text-text-muted hover:text-on-surface transition-colors">
                      <span className="material-symbols-outlined text-lg">close</span>
                    </button>
                  )}
                </div>
              ))}

              {allDone ? (
                <button
                  onClick={() => router.push('/editor')}
                  className="w-full py-3 bg-primary text-black rounded-lg text-sm font-bold hover:bg-rocket-red-hover hover:text-white transition-all active:scale-95"
                >
                  Ir para Editor Grid
                </button>
              ) : (
                <button
                  onClick={handleUploadAll}
                  disabled={uploading || files.every(f => f.status === 'done')}
                  className="w-full py-3 bg-primary text-black rounded-lg text-sm font-bold hover:bg-rocket-red-hover hover:text-white transition-all active:scale-95 disabled:opacity-50"
                >
                  {uploading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="material-symbols-outlined animate-spin text-lg">sync</span>
                      Enviando... {files.filter(f => f.status === 'done').length}/{files.filter(f => f.status !== 'done').length}
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <span className="material-symbols-outlined text-lg">cloud_upload</span>
                      Enviar {files.length} arquivo(s) para o YouTube
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
