'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Rocket, LogOut, Key, Upload, LayoutDashboard, FileEdit, Calendar } from 'lucide-react';

const navLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/upload', label: 'Upload', icon: Upload },
  { href: '/editor', label: 'Edição', icon: FileEdit },
  { href: '/schedule', label: 'Agendar', icon: Calendar },
  { href: '/api-keys', label: 'API Keys', icon: Key },
];

export function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="flex h-14 items-center px-4 gap-4 max-w-7xl mx-auto">
        <Link href="/dashboard" className="flex items-center gap-2 mr-4">
          <Rocket className="size-5 text-primary" />
          <span className="font-heading font-bold text-lg">RocketTube</span>
        </Link>

        <nav className="flex items-center gap-1 flex-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  buttonVariants({ variant: isActive ? 'secondary' : 'ghost', size: 'sm' }),
                  'gap-2',
                )}
              >
                <Icon className="size-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground hidden sm:block">
            {user.email}
          </span>
          <button
            onClick={logout}
            className={cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }))}
            title="Sair"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
