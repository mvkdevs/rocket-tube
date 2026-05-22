'use client';

export default function TopBar() {
  return (
    <header className="sticky top-0 z-40 bg-surface-container border-b border-border-subtle h-16 flex justify-between items-center px-6">
      {/* Search */}
      <div className="flex items-center flex-1 max-w-xl">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm">search</span>
          <input
            className="w-full bg-surface-container-low border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-1 focus:ring-primary placeholder:text-text-muted"
            placeholder="Search missions, videos or analytics..."
            type="text"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-6">
        {/* Quota */}
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-mono text-text-muted tracking-tighter">API QUOTA (BYOK)</span>
          <span className="text-sm font-bold text-secondary-container">85% REMAINING</span>
        </div>

        <div className="h-8 w-px bg-border-subtle" />

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button className="relative p-2 text-on-surface-variant hover:text-rocket-red-hover transition-colors active:opacity-80">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute top-2 right-2 w-2 h-2 bg-primary-container rounded-full border border-surface" />
          </button>
          <button className="bg-primary-container hover:bg-rocket-red-hover text-on-primary-container px-4 py-2 rounded-lg font-bold text-sm transition-all active:scale-95 shadow-lg shadow-primary-container/20 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">add</span>
            New Mission
          </button>
          <div className="flex items-center gap-2 pl-2 border-l border-border-subtle">
            <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-white text-xs font-bold border border-border-subtle">JD</div>
            <span className="material-symbols-outlined text-text-muted cursor-pointer">expand_more</span>
          </div>
        </div>
      </div>
    </header>
  );
}
