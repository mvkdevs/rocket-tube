'use client';

export default function TopBar({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  return (
    <header className="sticky top-0 z-30 h-24 flex justify-between items-center px-8 transition-all duration-300">
      <div className="absolute inset-x-8 top-4 bottom-0 glass-card rounded-3xl border border-white/5 opacity-80 shadow-lg shadow-black/10 -z-10" />
      
      {/* Hamburger + Search */}
      <div className="flex items-center gap-6 flex-1 min-w-0">
        <button
          onClick={onToggleSidebar}
          className="md:hidden w-12 h-12 flex items-center justify-center glass-card rounded-2xl text-slate-400 hover:text-white transition-all active:scale-90"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        
        <div className="relative flex-1 max-w-xl hidden sm:block group">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg group-focus-within:text-rose-500 transition-colors">search</span>
          <input
            className="w-full bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 py-3 text-sm text-white focus:bg-white/10 focus:border-rose-500/30 focus:ring-4 focus:ring-rose-500/5 outline-none transition-all placeholder:text-slate-600 font-medium"
            placeholder="Search assets, missions or cluster nodes..."
            type="text"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-6 shrink-0">
        <button className="relative w-12 h-12 flex items-center justify-center glass-card rounded-2xl text-slate-500 hover:text-rose-500 transition-all active:scale-95">
          <span className="material-symbols-outlined text-xl">notifications</span>
          <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-slate-900 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
        </button>
        
        <div className="h-8 w-[1px] bg-white/5 hidden md:block" />
        
        <div className="flex items-center gap-3 pl-2 group cursor-pointer">
          <div className="flex flex-col items-end hidden md:flex">
            <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest leading-none">Status</span>
            <span className="text-xs font-bold text-white leading-none mt-1">OPERATIONAL</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-rose-500 shadow-inner group-hover:bg-white/10 transition-all">
            <span className="material-symbols-outlined text-xl">settings_input_component</span>
          </div>
        </div>
      </div>
    </header>
  );
}
