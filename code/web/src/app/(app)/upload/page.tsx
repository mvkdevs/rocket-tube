'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { db } from '@/lib/db';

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
        await db.videos.add({
          title: entry.title,
          description: '',
          tags: [],
          file: entry.file,
          fileName: entry.file.name,
          fileSize: entry.file.size,
          status: 'draft',
          createdAt: new Date(),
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
    <div className="flex flex-col items-center justify-center">
      <main className="w-full max-w-4xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="text-center space-y-2">
          <h1 className="text-5xl font-black text-white tracking-tighter">
            Upload <span className="text-gradient">Assets</span>
          </h1>
          <p className="text-slate-400 font-medium uppercase tracking-[0.2em] text-[10px]">
            Ingestão direta para o RocketTube Cluster
          </p>
        </div>

        <div className="glass-card rounded-[3rem] border border-white/10 overflow-hidden shadow-2xl shadow-rose-500/10">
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
            className={`flex flex-col items-center justify-center p-16 cursor-pointer transition-all duration-500 group relative ${
              dragOver ? 'bg-rose-500/10' : 'bg-transparent hover:bg-white/[0.02]'
            }`}
          >
            {dragOver && (
              <div className="absolute inset-0 border-4 border-dashed border-rose-500/50 rounded-[3rem] animate-pulse" />
            )}
            
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 transition-all duration-500 ${
              dragOver ? 'bg-rose-500 text-white scale-110 shadow-xl shadow-rose-500/50' : 'bg-white/5 text-slate-500 group-hover:bg-white/10 group-hover:text-white'
            }`}>
              <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: dragOver ? '"FILL" 1' : '' }}>
                {dragOver ? 'download' : 'cloud_upload'}
              </span>
            </div>
            
            <div className="text-center space-y-1">
              <p className="text-xl font-bold text-white">
                {dragOver ? 'Solte para Iniciar' : 'Arraste ou Clique para Selecionar'}
              </p>
              <p className="text-xs text-slate-500 font-mono uppercase tracking-widest">
                Protocolo Suportado: MP4, MOV, AVI — Batch Ingest
              </p>
            </div>
          </div>

          {files.length > 0 && (
            <div className="border-t border-white/5 bg-white/[0.01]">
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-4xl font-black text-rose-500">{files.length}</span>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Assets na Fila</span>
                      <span className="text-xs text-slate-400">Verifique os metadados antes da ingestão</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 max-h-80 overflow-y-auto no-scrollbar pr-2">
                  {files.map((entry) => (
                    <div key={entry.id} className="flex items-center gap-4 bg-white/[0.03] border border-white/5 rounded-2xl p-4 transition-all hover:bg-white/[0.05]">
                      <div className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center transition-all ${
                        entry.status === 'done' ? 'bg-emerald-500/20 text-emerald-400' :
                        entry.status === 'error' ? 'bg-rose-500/20 text-rose-400' : 'bg-white/5 text-slate-600'
                      }`}>
                        <span className="material-symbols-outlined text-xl">
                          {entry.status === 'done' ? 'check_circle' : 
                           entry.status === 'uploading' ? 'sync' : 
                           entry.status === 'error' ? 'report' : 'movie'}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <input
                          value={entry.title}
                          onChange={(e) => updateTitle(entry.id, e.target.value)}
                          disabled={entry.status === 'uploading' || entry.status === 'done'}
                          className="w-full bg-transparent border-none text-sm font-bold text-white focus:ring-0 p-0 truncate disabled:opacity-50"
                        />
                        <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider">
                          <span className="truncate max-w-[150px]">{entry.file.name}</span>
                          <span className="opacity-30">/</span>
                          <span>{formatSize(entry.file.size)}</span>
                        </div>
                        {entry.status === 'uploading' && (
                          <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
                            <div className="h-full bg-rose-500 transition-all duration-300" style={{ width: `${entry.progress}%` }} />
                          </div>
                        )}
                        {entry.errorMsg && (
                          <p className="text-[10px] text-rose-500 font-bold uppercase mt-1">{entry.errorMsg}</p>
                        )}
                      </div>

                      {entry.status === 'pending' && (
                        <button onClick={() => removeFile(entry.id)} className="w-10 h-10 flex items-center justify-center text-slate-600 hover:text-white transition-colors">
                          <span className="material-symbols-outlined text-lg">close</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="pt-4">
                  {allDone ? (
                    <button
                      onClick={() => router.push('/editor')}
                      className="w-full py-5 bg-gradient-to-br from-rose-600 to-orange-500 text-white rounded-2xl text-xs font-black uppercase tracking-[0.3em] shadow-2xl shadow-rose-500/20 hover:scale-[1.01] active:scale-95 transition-all"
                    >
                      Processar no Editor Grid
                    </button>
                  ) : (
                    <button
                      onClick={handleUploadAll}
                      disabled={uploading || files.every(f => f.status === 'done')}
                      className="w-full py-5 bg-white/5 border border-white/10 text-white rounded-2xl text-xs font-black uppercase tracking-[0.3em] hover:bg-white/10 transition-all active:scale-95 disabled:opacity-30 flex items-center justify-center gap-4"
                    >
                      {uploading ? (
                        <>
                          <span className="material-symbols-outlined animate-spin text-lg">sync</span>
                          Sincronizando Cluster...
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-lg">database</span>
                          Persistir no Storage Local
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
