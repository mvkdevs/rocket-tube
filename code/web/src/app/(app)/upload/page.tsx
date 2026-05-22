'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { fileStore } from '@/lib/file-store';

interface FileEntry {
  id: string;
  file: File;
  title: string;
  stored: boolean;
  error: string;
}

export default function UploadPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const dropRef = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [saving, setSaving] = useState(false);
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
        stored: false,
        error: '',
      }));
    setFiles(prev => [...prev, ...entries]);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  }, []);

  const updateTitle = useCallback((id: string, title: string) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, title } : f));
  }, []);

  async function handleStoreAll() {
    const toStore = files.filter(f => !f.stored);
    if (!toStore.length) return;
    setSaving(true);

    for (const entry of toStore) {
      try {
        const videoId = await db.videos.add({
          title: entry.title,
          description: '',
          tags: [],
          fileName: entry.file.name,
          fileSize: entry.file.size,
          status: 'draft',
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        if (videoId === undefined) throw new Error('Falha ao obter ID do vídeo');
        fileStore.set(videoId, entry.file);
        setFiles(prev => prev.map(f => f.id === entry.id ? { ...f, stored: true } : f));
      } catch (err) {
        setFiles(prev => prev.map(f => f.id === entry.id ? { ...f, error: err instanceof Error ? err.message : 'Erro ao salvar' } : f));
      }
    }

    setSaving(false);
    router.push('/editor');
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
      <main className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Upload de Vídeos</h1>
          <p className="text-on-surface-variant text-sm">
            Arraste múltiplos arquivos ou clique para selecionar. Os vídeos serão salvos para edição antes de publicar no YouTube.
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
                <p className="text-xs text-text-muted">Revise os títulos antes de enviar para edição</p>
              </div>
            </div>
            <div className="p-4 space-y-3">
              {files.map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 rounded-lg border border-border-subtle p-3">
                  <div className="w-10 h-10 shrink-0 rounded-lg bg-surface-container-high flex items-center justify-center">
                    {entry.stored ? (
                      <span className="material-symbols-outlined text-success" style={{ fontVariationSettings: '"FILL" 1' }}>check_circle</span>
                    ) : (
                      <span className="material-symbols-outlined text-text-muted">movie</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <input
                      value={entry.title}
                      onChange={(e) => updateTitle(entry.id, e.target.value)}
                      disabled={entry.stored}
                      className="w-full bg-surface-dim border border-border-subtle rounded-lg px-3 py-1.5 text-sm focus:border-primary outline-none transition-all disabled:opacity-60"
                    />
                    <div className="flex items-center gap-3 text-xs text-text-muted">
                      <span className="truncate">{entry.file.name}</span>
                      <span>{formatSize(entry.file.size)}</span>
                    </div>
                    {entry.error && <p className="text-xs text-error">{entry.error}</p>}
                  </div>
                  {!entry.stored && (
                    <button onClick={() => removeFile(entry.id)} className="shrink-0 text-text-muted hover:text-on-surface transition-colors">
                      <span className="material-symbols-outlined text-lg">close</span>
                    </button>
                  )}
                </div>
              ))}

              <button
                onClick={handleStoreAll}
                disabled={saving}
                className="w-full py-3 bg-primary text-black rounded-lg text-sm font-bold hover:bg-rocket-red-hover hover:text-white transition-all active:scale-95 disabled:opacity-50"
              >
                {saving ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined animate-spin text-lg">sync</span>
                    Salvando...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-lg">save</span>
                    Enviar para Edição ({files.length} arquivo(s))
                  </span>
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
