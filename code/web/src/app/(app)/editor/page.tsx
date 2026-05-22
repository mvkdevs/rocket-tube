'use client';

import { useState } from 'react';

const initialVideos = [
  { id: 1, title: 'Top 10 RPGs of 2024: The Ultimate List', tags: 'gaming, rpg, 2024, top10, best games, playstation, xbox, pc gaming', desc: 'We dive deep into the most anticipated and critically acclaimed RPGs of the year. From sprawling open worlds to tactical masterclasses.', category: 'Gaming', status: 'Uploaded', publishAt: '25/05/2026 14:00' },
  { id: 2, title: 'Building the $5000 Content Creator Rig', tags: 'pc build, workstation, tech guide, rtx 4090, amd, content creation', desc: 'Step-by-step assembly of a powerhouse machine designed for 8K video editing and professional 3D rendering.', category: 'Technology', status: 'Scheduled', publishAt: '26/05/2026 18:30' },
  { id: 3, title: 'Is Your Data Safe? Tech News Weekly', tags: 'cybersecurity, news, tech update, privacy, data breach, secure', desc: 'This week\'s biggest headlines in the tech world, focusing on major security vulnerabilities and privacy changes.', category: 'Reviews', status: 'Draft', publishAt: '' },
  { id: 4, title: 'Why Everyone is Wrong About These Headphones', tags: 'audio, review, headphones, tech, honest opinion, sound test', desc: 'A controversial take on the latest flagship audio gear. We compare lab tests versus real-world listening experiences.', category: 'Reviews', status: 'Uploaded', publishAt: '27/05/2026 10:00' },
  { id: 5, title: 'The Future of Work: AI Workstations', tags: 'AI, workplace, future, productivity, hardware, automation', desc: 'Exploring how local AI acceleration is changing the way professionals build their home offices and manage workflows.', category: 'Technology', status: 'Draft', publishAt: '' },
];

export default function EditorPage() {
  const [videos] = useState(initialVideos);
  const [selected, setSelected] = useState<number[]>([1, 3, 5]);

  const toggleSelect = (id: number) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const selectAll = () => {
    if (selected.length === videos.length) {
      setSelected([]);
    } else {
      setSelected(videos.map(v => v.id));
    }
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      Uploaded: 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20',
      Scheduled: 'bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20',
      Draft: 'bg-[#e5bdbe]/10 text-[#CBD5E1] border border-[#CBD5E1]/20',
    };
    return styles[status] || styles.Draft;
  };

  return (
    <div className="h-full flex flex-col bg-surface-dim">
      {/* Bulk Action Bar */}
      <div className="p-6 bg-surface-container-low border-b border-border-subtle">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="font-heading text-2xl text-primary mr-4">Grade de Edição em Massa</h2>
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
            <button className="px-4 py-1.5 text-sm font-medium hover:bg-surface-container-highest rounded transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">find_replace</span>
              Find &amp; Replace
            </button>
            <button className="px-4 py-1.5 text-sm font-medium hover:bg-surface-container-highest rounded transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">category</span>
              Set Category
            </button>
            <button className="px-4 py-1.5 text-sm font-medium hover:bg-surface-container-highest rounded transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">calendar_month</span>
              Schedule All
            </button>
            <div className="w-[1px] h-6 bg-border-subtle mx-1" />
            <button className="px-4 py-1.5 text-sm font-bold bg-primary text-on-primary rounded hover:bg-rocket-red-hover transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">check_circle</span>
              Apply to Selected
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-auto">
        <div className="min-w-[1400px]">
          {/* Header */}
          <div className="grid grid-cols-[48px_2fr_1.5fr_2fr_1fr_1fr_1.2fr_80px] sticky top-0 z-30 bg-surface-container-high border-b border-border-subtle">
            <div className="p-3 flex justify-center">
              <input
                type="checkbox"
                className="rounded border-border-subtle bg-surface-dim text-primary focus:ring-primary"
                checked={selected.length === videos.length}
                onChange={selectAll}
              />
            </div>
            <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Thumbnail &amp; Title</div>
            <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Tags</div>
            <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Description</div>
            <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Category</div>
            <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Status</div>
            <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider">Torna Público Em:</div>
            <div className="p-3 font-mono text-[11px] text-text-muted uppercase tracking-wider text-center">Actions</div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-border-subtle">
            {videos.map((video) => {
              const isSelected = selected.includes(video.id);
              return (
                <div
                  key={video.id}
                  className={`grid grid-cols-[48px_2fr_1.5fr_2fr_1fr_1fr_1.2fr_80px] hover:bg-surface-container/50 transition-colors group ${isSelected ? 'bg-primary/5' : ''}`}
                >
                  <div className={`p-3 flex justify-center items-center border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                    <input
                      type="checkbox"
                      className="rounded border-border-subtle bg-surface-dim text-primary focus:ring-primary"
                      checked={isSelected}
                      onChange={() => toggleSelect(video.id)}
                    />
                  </div>
                  <div className={`p-3 flex gap-3 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                    <div className="w-20 h-12 rounded bg-surface-container-highest flex items-center justify-center shrink-0 border border-border-subtle">
                      <span className="material-symbols-outlined text-text-muted">movie</span>
                    </div>
                    <input
                      className="flex-1 bg-transparent border-none text-sm font-bold focus:ring-1 focus:ring-primary/30 rounded p-1"
                      defaultValue={video.title}
                    />
                  </div>
                  <div className={`p-3 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                    <textarea
                      className="w-full bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1 h-12 resize-none"
                      defaultValue={video.tags}
                    />
                  </div>
                  <div className={`p-3 border-r border-border-subtle ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                    <textarea
                      className="w-full bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1 h-12 resize-none leading-tight"
                      defaultValue={video.desc}
                    />
                  </div>
                  <div className={`p-3 border-r border-border-subtle flex items-center ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                    <select className="w-full bg-surface-dim border-border-subtle rounded text-xs py-1 focus:ring-primary" defaultValue={video.category}>
                      <option>Gaming</option>
                      <option>Technology</option>
                      <option>Reviews</option>
                    </select>
                  </div>
                  <div className={`p-3 border-r border-border-subtle flex items-center ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                    <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase tracking-wider ${statusBadge(video.status)}`}>
                      {video.status}
                    </span>
                  </div>
                  <div className={`p-3 border-r border-border-subtle flex items-center ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                    <input
                      type="text"
                      className="w-full bg-transparent border border-transparent hover:border-border-subtle focus:border-primary rounded text-xs p-1 font-mono"
                      defaultValue={video.publishAt}
                      placeholder="DD/MM/AAAA HH:MM"
                    />
                  </div>
                  <div className={`p-3 flex items-center justify-center gap-2 ${isSelected ? 'bg-primary/10' : 'bg-surface-card'}`}>
                    <button className="text-text-muted hover:text-primary transition-colors"><span className="material-symbols-outlined text-lg">visibility</span></button>
                    <button className="text-text-muted hover:text-error transition-colors"><span className="material-symbols-outlined text-lg">delete</span></button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="h-14 bg-surface-container border-t border-border-subtle px-6 flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs font-mono text-text-muted">
          <span>Showing 1-5 of 128 videos</span>
          <span className="w-[1px] h-4 bg-border-subtle" />
          <span className="text-primary">{selected.length} selected</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <button className="p-1 hover:bg-surface-container-highest rounded disabled:opacity-30" disabled>
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <button className="w-8 h-8 flex items-center justify-center bg-primary text-on-primary rounded font-bold text-xs">1</button>
            <button className="w-8 h-8 flex items-center justify-center hover:bg-surface-container-highest rounded text-xs">2</button>
            <button className="w-8 h-8 flex items-center justify-center hover:bg-surface-container-highest rounded text-xs">3</button>
            <button className="p-1 hover:bg-surface-container-highest rounded">
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Save */}
      <div className="fixed bottom-8 right-8 z-50">
        <button className="group flex items-center gap-3 bg-primary text-on-primary font-bold px-6 py-4 rounded-full shadow-2xl hover:bg-rocket-red-hover active:scale-95 transition-all">
          <span className="material-symbols-outlined">save</span>
          <span>Save All Changes</span>
          <span className="bg-white/20 text-[10px] px-2 py-0.5 rounded-full">Modified: 12</span>
        </button>
      </div>
    </div>
  );
}
