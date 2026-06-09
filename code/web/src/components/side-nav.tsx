'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';

const navItems = [
  { href: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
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
        fixed left-0 top-0 h-full z-50 bg-surface-dim flex flex-col py-6 px-2
        border-r border-border-subtle transition-all duration-300
        ${expanded ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
        ${expanded ? 'w-64' : 'w-16'}
      `}>
        {/* Logo */}
        <div className="mb-10 px-2 flex items-center gap-3 min-h-10">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-container to-tertiary-container rounded-lg flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: '"FILL" 1' }}>rocket_launch</span>
          </div>
          {expanded && (
            <div className="overflow-hidden">
              <h1 className="text-heading text-2xl font-bold text-primary leading-none truncate">RocketTube</h1>
              <p className="font-mono text-[10px] uppercase tracking-widest text-text-muted mt-1">Automation Suite</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all active:scale-95 ${
                  isActive
                    ? 'text-primary font-bold border-r-4 border-primary bg-surface-container-highest/10'
                    : 'text-text-muted font-normal hover:bg-surface-container-highest hover:text-on-surface'
                }`}
                title={expanded ? undefined : item.label}
              >
                <span className="material-symbols-outlined shrink-0">{item.icon}</span>
                {expanded && <span className="text-sm whitespace-nowrap">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Toggle */}
        <button
          onClick={onToggle}
          className="hidden md:flex items-center justify-center w-full py-3 rounded-lg text-text-muted hover:bg-surface-container-highest hover:text-on-surface transition-colors mb-2"
        >
          <span className="material-symbols-outlined">{expanded ? 'chevron_left' : 'chevron_right'}</span>
        </button>

        {/* System + User (only when expanded) */}
        {expanded && (
          <>
            <div className="p-4 rounded-xl bg-surface-container-low border border-border-subtle mb-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono text-text-muted">SISTEMA</span>
                <span className="text-[11px] font-mono text-success">ESTÁVEL</span>
              </div>
              <div className="w-full bg-surface-container-highest h-1 rounded-full overflow-hidden">
                <div className="bg-primary h-full" style={{ width: '42%' }} />
              </div>
            </div>

            <div className="p-4 bg-surface-container rounded-xl border border-border-subtle">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {initials}
                </div>
                <div className="overflow-hidden flex-1 min-w-0">
                  <p className="text-sm font-bold text-on-surface truncate">{mounted && user?.name ? user.name : 'Usuário'}</p>
                  <p className="text-[10px] font-mono text-primary uppercase tracking-wider">Plano Premium</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm text-text-muted hover:text-error hover:bg-error/10 transition-all border border-transparent hover:border-error/20"
              >
                <span className="material-symbols-outlined text-sm">logout</span>
                Sair
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
