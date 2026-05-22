'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { Header } from '@/components/header';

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

const PAGE_SIZE = 5;

export default function EditorPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [allVideos, setAllVideos] = useState<VideoItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [modified, setModified] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  useEffect(() => {
    if (!loading && !user) router.replace('/');
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    async function load() {
      try {
        const data = await api.videos.list();
        setAllVideos(data as unknown as VideoItem[]);
      } catch { /* */ }
      setLoadingData(false);
    }
    load();
  }, [user]);

  const editables = useMemo(
    () => allVideos.filter((v) => !['completed', 'failed'].includes(v.status)),
    [allVideos],
  );

  const filtered = useMemo(
    () => editables.filter((v) => v.title.toLowerCase().includes(search.toLowerCase())),
    [editables, search],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const videos = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const selectedCount = [...selected].filter((id) => editables.some((v) => v.id === id)).length;

  const updateField = useCallback((id: string, field: string, value: string | string[]) => {
    setAllVideos((prev) =>
      prev.map((v) => (v.id === id ? { ...v, [field]: value } : v)),
    );
    setModified((prev) => new Set(prev).add(id));
  }, []);

  const addTag = useCallback((id: string, tag: string) => {
    setAllVideos((prev) =>
      prev.map((v) => (v.id !== id ? v : { ...v, tags: [...(v.tags ?? []), tag] })),
    );
    setModified((prev) => new Set(prev).add(id));
  }, []);

  const removeTag = useCallback((id: string, tag: string) => {
    setAllVideos((prev) =>
      prev.map((v) => (v.id !== id ? v : { ...v, tags: (v.tags ?? []).filter((t) => t !== tag) })),
    );
    setModified((prev) => new Set(prev).add(id));
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    try {
      await api.videos.remove(id);
      setAllVideos((prev) => prev.filter((v) => v.id !== id));
      setSelected((prev) => { const n = new Set(prev); n.delete(id); return n; });
    } catch { /* */ }
  }, []);

  const toggleAll = useCallback(() => {
    if (selectedCount === videos.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(videos.map((v) => v.id)));
    }
  }, [videos, selectedCount]);

  const toggleOne = useCallback((id: string) => {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }, []);

  const handleSaveAll = useCallback(async () => {
    const ids = [...modified];
    if (!ids.length) return;
    setSaving(true);
    try {
      await api.videos.batchUpdate(
        ids.map((id) => {
          const v = allVideos.find((x) => x.id === id)!;
          return { id, title: v.title, description: v.description, tags: v.tags };
        }),
      );
      setModified(new Set());
    } catch { /* */ }
    setSaving(false);
  }, [modified, allVideos]);

  const handleTagKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>, id: string) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const val = (e.target as HTMLInputElement).value.trim();
        if (val) addTag(id, val);
        (e.target as HTMLInputElement).value = '';
      }
    },
    [addTag],
  );

  const categoryFromTags = (tags: string[]) => tags.length > 0 ? tags[0] : 'General';
  const allCategories = [...new Set(editables.flatMap((v) => v.tags.length ? [v.tags[0]] : ['General']))];

  const statusLabel = (status: string) => {
    const labels: Record<string, { text: string; cls: string }> = {
      draft: { text: 'Draft', cls: 'bg-text-muted/10 text-text-muted border-text-muted/20' },
      queued: { text: 'Queued', cls: 'bg-warning/10 text-warning border-warning/20' },
      uploading: { text: 'Uploading', cls: 'bg-info/10 text-info border-info/20' },
      processing: { text: 'Processing', cls: 'bg-info/10 text-info border-info/20' },
      ready: { text: 'Ready', cls: 'bg-success/10 text-success border-success/20' },
      scheduled: { text: 'Scheduled', cls: 'bg-warning/10 text-warning border-warning/20' },
      completed: { text: 'Published', cls: 'bg-success/10 text-success border-success/20' },
      failed: { text: 'Failed', cls: 'bg-error/10 text-error border-error/20' },
    };
    return labels[status] ?? { text: status, cls: 'bg-text-muted/10 text-text-muted border-text-muted/20' };
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-dim">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-dim text-foreground overflow-hidden">
      <Header />

      {/* Bulk Action & Filter Bar */}
      <div className="bg-surface-container-low border-b border-border-subtle">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <h2 className="font-heading font-bold text-primary mr-4 text-base">Grade de Edição em Massa</h2>
            <div className="h-8 w-[1px] bg-border-subtle mx-2" />
            <button className="flex items-center gap-2 px-3 py-1.5 bg-surface-card border border-border-subtle rounded text-sm hover:border-primary transition-colors">
              <span className="material-symbols-outlined text-sm">filter_alt</span>
              Filters
            </button>
            <button className="flex items-center gap-2 px-3 py-1.5 bg-surface-card border border-border-subtle rounded text-sm hover:border-primary transition-colors">
              <span className="material-symbols-outlined text-sm">sort</span>
              Sort
            </button>
          </div>
          <div className="flex items-center gap-2 bg-surface-container p-1 rounded-lg border border-border-subtle shadow-lg">
            <button onClick={() => {
              const findVal = prompt('Find text in titles:');
              if (!findVal) return;
              const replaceVal = prompt('Replace with:');
              if (replaceVal === null) return;
              setAllVideos((prev) =>
                prev.map((v) => ({
                  ...v,
                  title: v.title.replaceAll(findVal, replaceVal ?? ''),
                  description: v.description.replaceAll(findVal, replaceVal ?? ''),
                })),
              );
              setModified(new Set([...modified, ...(selected.size ? [...selected] : editables.map((v) => v.id))]));
            }} className="px-4 py-1.5 text-sm font-medium hover:bg-surface-container-highest rounded transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">find_replace</span>
              Find & Replace
            </button>
            <button onClick={() => {
              const cat = prompt('Category tag to set on selected:');
              if (!cat) return;
              const target = selected.size ? [...selected] : editables.map((v) => v.id);
              setAllVideos((prev) =>
                prev.map((v) => (target.includes(v.id) ? { ...v, tags: [cat, ...v.tags.filter((t) => t !== cat)] } : v)),
              );
              target.forEach((id) => setModified((prev) => new Set(prev).add(id)));
            }} className="px-4 py-1.5 text-sm font-medium hover:bg-surface-container-highest rounded transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">category</span>
              Set Category
            </button>
            <button className="px-4 py-1.5 text-sm font-medium hover:bg-surface-container-highest rounded transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">calendar_month</span>
              Schedule All
            </button>
            <div className="w-[1px] h-6 bg-border-subtle mx-1" />
            <button
              onClick={handleSaveAll}
              disabled={saving || modified.size === 0}
              className="px-4 py-1.5 text-sm font-bold bg-primary text-on-primary rounded hover:bg-rocket-red-hover transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-sm">check_circle</span>
              Apply to Selected
            </button>
          </div>
        </div>
      </div>

      {/* Editor Grid */}
      <div className="flex-1 overflow-auto bg-surface-dim" style={{ height: 'calc(100vh - 8rem)' }}>
        <div className="min-w-[1100px]">
          {/* Grid Header */}
          <div className="grid grid-cols-[48px_2fr_1.5fr_2fr_1fr_80px] sticky top-0 z-30 bg-surface-container-high border-b border-border-subtle text-xs font-mono text-text-muted uppercase tracking-wider">
            <div className="p-3 flex justify-center">
              <input
                type="checkbox"
                checked={videos.length > 0 && selectedCount === videos.length}
                onChange={toggleAll}
                className="rounded border-border-subtle bg-surface-dim text-primary focus:ring-primary"
              />
            </div>
            <div className="p-3">Thumbnail &amp; Title</div>
            <div className="p-3">Tags</div>
            <div className="p-3">Description</div>
            <div className="p-3">Status</div>
            <div className="p-3 text-center">Actions</div>
          </div>

          <div className="divide-y divide-border-subtle">
            {loadingData ? (
              <div className="flex justify-center py-16">
                <div className="size-6 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : videos.length === 0 ? (
              <div className="text-center py-16 text-text-muted">
                <span className="material-symbols-outlined text-4xl mb-2">grid_view</span>
                <p className="text-sm">Nenhum vídeo para editar.</p>
                <p className="text-xs mt-1">Faça upload de vídeos primeiro.</p>
              </div>
            ) : (
              videos.map((video) => {
                const isSelected = selected.has(video.id);
                const status = statusLabel(video.status);
                const cat = video.tags.length > 0 ? video.tags[0] : 'General';

                return (
                  <div
                    key={video.id}
                    className={`grid grid-cols-[48px_2fr_1.5fr_2fr_1fr_80px] transition-colors group ${
                      isSelected ? 'bg-primary/5' : 'hover:bg-surface-container/50'
                    }`}
                  >
                    <div className={`p-3 flex justify-center items-center border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleOne(video.id)}
                        className="rounded border-border-subtle bg-surface-dim text-primary focus:ring-primary"
                      />
                    </div>

                    {/* Thumbnail & Title */}
                    <div className={`p-3 flex gap-3 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                      <div className="w-20 h-12 rounded flex items-center justify-center bg-surface-container-higher border border-border-subtle text-text-muted shrink-0">
                        <span className="material-symbols-outlined text-2xl">movie</span>
                      </div>
                      <input
                        value={video.title}
                        onChange={(e) => updateField(video.id, 'title', e.target.value)}
                        className="flex-1 bg-transparent border-none text-sm font-bold focus:ring-1 focus:ring-primary/30 rounded p-1 outline-none"
                      />
                    </div>

                    {/* Tags */}
                    <div className={`p-3 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                      <div className="flex flex-wrap gap-1 mb-1">
                        {(video.tags ?? []).slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] text-secondary"
                          >
                            {tag}
                            <button onClick={() => removeTag(video.id, tag)} className="hover:text-foreground leading-none">
                              <span className="material-symbols-outlined text-xs" style={{ fontSize: '10px' }}>close</span>
                            </button>
                          </span>
                        ))}
                      </div>
                      <input
                        placeholder="+ tag"
                        onKeyDown={(e) => handleTagKeyDown(e, video.id)}
                        className="w-full bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1 outline-none"
                      />
                    </div>

                    {/* Description */}
                    <div className={`p-3 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                      <textarea
                        value={video.description}
                        onChange={(e) => updateField(video.id, 'description', e.target.value)}
                        className="w-full bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1 h-12 resize-none outline-none leading-tight"
                      />
                    </div>

                    {/* Status */}
                    <div className={`p-3 border-r border-border-subtle flex items-center ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                      <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase tracking-wider border ${status.cls}`}>
                        {status.text}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className={`p-3 flex items-center justify-center gap-2 ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                      <button
                        onClick={() => router.push(`/upload?id=${video.id}`)}
                        className="text-text-muted hover:text-primary transition-colors"
                      >
                        <span className="material-symbols-outlined text-lg">visibility</span>
                      </button>
                      <button
                        onClick={() => handleDelete(video.id)}
                        className="text-text-muted hover:text-destructive transition-colors"
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Footer Pagination */}
      <footer className="h-14 bg-surface-container border-t border-border-subtle px-6 flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs font-mono text-text-muted">
          <span>Showing {page * PAGE_SIZE + 1}-{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length} videos</span>
          <span className="w-[1px] h-4 bg-border-subtle" />
          <span className="text-primary">{selectedCount} selected</span>
          {modified.size > 0 && (
            <>
              <span className="w-[1px] h-4 bg-border-subtle" />
              <span className="text-warning">{modified.size} modified</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="p-1 hover:bg-surface-container-highest rounded disabled:opacity-30"
          >
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              className={`w-8 h-8 flex items-center justify-center rounded text-xs font-bold ${
                i === page ? 'bg-primary text-on-primary' : 'hover:bg-surface-container-highest'
              }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            className="p-1 hover:bg-surface-container-highest rounded disabled:opacity-30"
          >
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>
      </footer>

      {/* Floating Save Button */}
      {modified.size > 0 && (
        <div className="fixed bottom-8 right-8 z-50">
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="group flex items-center gap-3 bg-primary text-on-primary font-bold px-6 py-4 rounded-full shadow-2xl hover:bg-rocket-red-hover active:scale-95 transition-all disabled:opacity-70"
          >
            <span className="material-symbols-outlined">save</span>
            <span>Save All Changes</span>
            <span className="bg-white/20 text-[10px] px-2 py-0.5 rounded-full">Modified: {modified.size}</span>
          </button>
        </div>
      )}
    </div>
  );
}
