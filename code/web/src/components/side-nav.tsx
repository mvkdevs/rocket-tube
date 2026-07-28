'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';

const navItems = [
  { href: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { href: '/calendar', icon: 'calendar_month', label: 'Calendário' },
  { href: '/upload', icon: 'cloud_upload', label: 'Upload' },
  { href: '/mission-queue', icon: 'rocket_launch', label: 'Mission Queue' },
  { href: '/editor', icon: 'grid_view', label: 'Editor Grid' },
  { href: '/wizard', icon: 'magic_button', label: 'Setup Wizard' },
  { href: '/settings', icon: 'settings', label: 'Configurações' },
  { href: '/quota', icon: 'speed', label: 'Custos de Cota' },
];

export default function SideNav({ expanded, onToggle }: { expanded: boolean; onToggle: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const initials = mounted && user?.name
    ? user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : '--';

  return (
    <>
      {expanded && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={onToggle} />
      )}

      <aside className={`
        fixed left-0 top-0 h-full z-50 flex flex-col py-8 px-4
        transition-all duration-500 ease-in-out
        ${expanded ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
        ${expanded ? 'w-72' : 'w-24'}
      `}>
        <div className="absolute inset-y-8 left-4 right-0 glass-card rounded-[2.5rem] border border-white/10 -z-10 shadow-2xl shadow-black/20" />

        {/* Logo */}
        <div className={`mb-12 px-2 flex items-center transition-all duration-500 ${expanded ? 'gap-4' : 'justify-center'}`}>
          <div className="w-12 h-12 bg-gradient-to-br from-rose-600 to-orange-500 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-rose-500/20">
            <span className="material-symbols-outlined text-white text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>rocket_launch</span>
          </div>
          {expanded && (
            <div className="overflow-hidden animate-in fade-in slide-in-from-left-2 duration-500">
              <h1 className="text-2xl font-black text-white tracking-tighter leading-none">Rocket<span className="text-gradient">Tube</span></h1>
              <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-slate-500 mt-1 font-bold">Intersellar Ops</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto no-scrollbar pr-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
                  isActive
                    ? 'bg-rose-500/10 text-rose-500 shadow-sm border border-rose-500/20'
                    : 'text-slate-500 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
                title={expanded ? undefined : item.label}
              >
                <div className={`shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${isActive ? 'scale-110' : ''}`}>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: isActive ? '"FILL" 1' : '' }}>{item.icon}</span>
                </div>
                {expanded && (
                  <span className={`text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all duration-300 ${isActive ? 'opacity-100' : 'opacity-80'}`}>
                    {item.label}
                  </span>
                )}
                {isActive && expanded && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Toggle */}
        <div className="border-t border-white/5 pt-4 mt-2 mb-4">
          <button
            onClick={onToggle}
            className="hidden md:flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group w-full text-slate-500 hover:text-white hover:bg-white/5 border border-transparent"
          >
            <div className="shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
              <span className="material-symbols-outlined">
                {expanded ? 'keyboard_double_arrow_left' : 'keyboard_double_arrow_right'}
              </span>
            </div>
            {expanded && (
              <span className="text-xs font-black uppercase tracking-widest whitespace-nowrap">
                Recolher
              </span>
            )}
          </button>
        </div>

        {/* System + User */}
        <div className="space-y-4 pr-2">
          {expanded ? (
            <>
              <div className="p-5 rounded-3xl bg-white/[0.03] border border-white/5">
                <div className="flex items-center justify-between mb-3 text-[10px] font-black uppercase tracking-widest">
                  <span className="text-slate-500">Core Load</span>
                  <span className="text-emerald-500">Nominal</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-br from-rose-600 to-orange-500 h-full shadow-[0_0_10px_rgba(244,63,94,0.3)] transition-all duration-1000" style={{ width: '64%' }} />
                </div>
              </div>

              <div className="p-5 bg-white/[0.03] border border-white/5 rounded-3xl transition-all hover:bg-white/[0.05] group/user">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-600 to-orange-500 flex items-center justify-center text-white font-black text-sm shrink-0 shadow-lg shadow-rose-500/20 group-hover/user:scale-105 transition-transform">
                    {initials}
                  </div>
                  <div className="overflow-hidden flex-1 min-w-0">
                    <p className="text-sm font-black text-white truncate">{mounted && user?.name ? user.name : 'Commander'}</p>
                    <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-0.5">Tier 3 Ops</p>
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="w-full flex items-center justify-center gap-3 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/20"
                >
                  <span className="material-symbols-outlined text-sm">power_settings_new</span>
                  Terminate Session
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-4">
               <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-600 to-orange-500 flex items-center justify-center text-white font-black text-sm shadow-lg shadow-rose-500/20">
                {initials}
              </div>
              <button
                  onClick={logout}
                  className="w-12 h-12 flex items-center justify-center rounded-2xl text-slate-600 hover:text-rose-500 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/20"
                >
                  <span className="material-symbols-outlined">power_settings_new</span>
                </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
