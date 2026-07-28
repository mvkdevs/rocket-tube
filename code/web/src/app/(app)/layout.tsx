'use client';

import { useState } from 'react';
import SideNav from '@/components/side-nav';
import TopBar from '@/components/top-bar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      <SideNav expanded={expanded} onToggle={() => setExpanded(!expanded)} />
      <div className={`min-h-screen flex flex-col transition-all duration-300 ml-0 ${expanded ? 'md:ml-64' : 'md:ml-20'}`}>
        <TopBar onToggleSidebar={() => setExpanded(!expanded)} />
        <main className={`flex-1 relative z-10 p-6 md:p-8 ${expanded ? 'md:pl-12' : ''}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
