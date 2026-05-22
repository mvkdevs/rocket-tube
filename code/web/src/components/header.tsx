'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';

const navLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { href: '/upload', label: 'Upload', icon: 'cloud_upload' },
  { href: '/editor', label: 'Edição', icon: 'grid_view' },
  { href: '/schedule', label: 'Agendar', icon: 'calendar_month' },
  { href: '/api-keys', label: 'API Keys', icon: 'key' },
];

export function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <header className="sticky top-0 z-50 bg-surface-container border-b border-border-subtle">
      <div className="flex h-14 items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
            <span className="text-primary font-heading font-bold text-lg tracking-tight">RocketTube</span>
          </Link>
          <nav className="flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    isActive
                      ? 'text-primary font-bold bg-surface-container-highest/20'
                      : 'text-text-muted hover:text-foreground hover:bg-surface-container-highest/50'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">{link.icon}</span>
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span className="font-mono">Quota: 85%</span>
            <div className="w-20 h-1 bg-surface-dim rounded-full overflow-hidden">
              <div className="h-full bg-success rounded-full" style={{ width: '85%' }} />
            </div>
          </div>
          <button className="p-1.5 hover:bg-surface-container-highest rounded-full transition-colors relative">
            <span className="material-symbols-outlined text-on-surface-variant">notifications</span>
            <span className="absolute top-1 right-1.5 w-2 h-2 bg-primary-container rounded-full" />
          </button>
          <Link href="/upload">
            <button className="bg-primary-container text-on-primary-container px-4 py-1.5 rounded-lg font-bold text-sm hover:bg-rocket-red-hover transition-colors flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">add</span>
              New Mission
            </button>
          </Link>
        </div>
      </div>
    </header>
  );
}
