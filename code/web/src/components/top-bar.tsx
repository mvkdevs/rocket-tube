'use client';

export default function TopBar({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  return (
    <header className="sticky top-0 z-30 bg-surface-container border-b border-border-subtle h-16 flex justify-between items-center px-4 md:px-6 gap-4">
      {/* Hamburger + Search */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          onClick={onToggleSidebar}
          className="md:hidden p-2 text-on-surface-variant hover:text-primary transition-colors shrink-0"
          aria-label="Abrir menu"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <div className="relative flex-1 max-w-xl hidden sm:block">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm">search</span>
          <input
            className="w-full bg-surface-container-low border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-1 focus:ring-primary placeholder:text-text-muted"
            placeholder="Search missions, videos or analytics..."
            type="text"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3 md:gap-4 shrink-0">
        <button className="relative p-2 text-on-surface-variant hover:text-rocket-red-hover transition-colors active:opacity-80">
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary-container rounded-full border border-surface" />
        </button>
        <button className="bg-primary-container hover:bg-rocket-red-hover text-on-primary-container px-3 md:px-4 py-2 rounded-lg font-bold text-sm transition-all active:scale-95 shadow-lg shadow-primary-container/20 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">add</span>
          <span className="hidden sm:inline">New Mission</span>
        </button>
        <div className="flex items-center gap-2 pl-2 md:pl-3 border-l border-border-subtle">
          <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-white text-xs font-bold border border-border-subtle shrink-0">JD</div>
          <span className="material-symbols-outlined text-text-muted cursor-pointer hidden sm:block">expand_more</span>
        </div>
      </div>
    </header>
  );
}
