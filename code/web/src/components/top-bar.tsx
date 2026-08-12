'use client';

import { useState } from 'react';

export default function TopBar({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const [showExtensionMenu, setShowExtensionMenu] = useState(false);

  return (
    <header className="sticky top-0 z-30 h-24 flex justify-between items-center px-8 transition-all duration-300">
      <div className="absolute inset-x-8 top-3 bottom-3 glass-card rounded-3xl border border-white/5 shadow-lg shadow-black/10 -z-10" />

      {/* Left side */}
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
      <div className="flex items-center gap-4 shrink-0">
        {/* Extensão */}
        <div className="relative">
          <button
            onClick={() => setShowExtensionMenu(v => !v)}
            className="relative w-12 h-12 flex items-center justify-center glass-card rounded-2xl text-slate-500 hover:text-rose-500 transition-all active:scale-95"
            title="Extensão RocketTube"
          >
            <span className="material-symbols-outlined text-xl">extension</span>
          </button>

          {showExtensionMenu && (
            <div className="absolute top-full right-0 mt-3 w-80 bg-slate-900 rounded-2xl border border-white/10 shadow-2xl p-5 space-y-4 z-50">
              <div className="space-y-1">
                <h4 className="text-sm font-black text-white tracking-tight">Extensão Chrome</h4>
                <p className="text-[11px] text-slate-400">Side panel que lê os vídeos do IndexedDB do RocketTube</p>
              </div>

              <div className="bg-white/5 rounded-xl p-4 space-y-3 text-xs text-slate-400 leading-relaxed">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-white mb-1">🪟 Windows — Automático</p>
                  <ol className="space-y-1.5 list-decimal list-inside text-slate-400">
                    <li>Baixe a <strong className="text-white">pasta completa</strong> (&quot;Baixar Instalador&quot;)</li>
                    <li>Extraia e execute <code className="text-rose-400 font-mono text-[10px] bg-rose-500/10 px-1.5 py-0.5 rounded">InstallRocketTube.bat</code></li>
                    <li>O script copia a extensão, cria atalho no desktop e abre <code className="text-rose-400 font-mono text-[10px] bg-rose-500/10 px-1.5 py-0.5 rounded">chrome://extensions</code></li>
                  </ol>
                </div>
                <div className="border-t border-white/5 pt-2 mt-2">
                  <p className="text-xs font-bold text-white mb-1">🔧 Manual (qualquer OS)</p>
                  <ol className="space-y-1.5 list-decimal list-inside text-slate-400">
                    <li>Baixe o <strong className="text-white">ZIP da extensão</strong></li>
                    <li>Abra <code className="text-rose-400 font-mono text-[10px] bg-rose-500/10 px-1.5 py-0.5 rounded">chrome://extensions</code></li>
                    <li>Ative <strong className="text-white">Modo do desenvolvedor</strong></li>
                    <li>Clique <strong className="text-white">Carregar sem compactação</strong> e selecione a pasta extraída</li>
                  </ol>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <a
                  href="/api/extension/RocketTube-Installer-0.4.14.zip"
                  download
                  onClick={() => setShowExtensionMenu(false)}
                  className="flex items-center justify-center gap-2 py-2.5 bg-gradient-to-br from-rose-600 to-orange-500 rounded-xl text-xs font-bold text-white transition-all hover:scale-[1.02] active:scale-95"
                >
                  <span className="material-symbols-outlined text-sm">download</span>
                  Baixar Instalador
                </a>
                <div className="flex gap-2">
                  <a
                    href="/api/extension/rocketube-extension-0.4.14-chrome.zip"
                    download
                    onClick={() => setShowExtensionMenu(false)}
                    className="flex-1 flex items-center justify-center gap-1 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-slate-400 transition-colors"
                  >
                    ZIP da extensão
                  </a>
                  <button
                    onClick={() => setShowExtensionMenu(false)}
                    className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-slate-400 transition-colors"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <button className="relative w-12 h-12 flex items-center justify-center glass-card rounded-2xl text-slate-500 hover:text-rose-500 transition-all active:scale-95">
          <span className="material-symbols-outlined text-xl">notifications</span>
          <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-slate-900 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
        </button>

        <div className="h-8 w-[1px] bg-white/5 hidden md:block" />

        {/* Status */}
        <div className="flex items-center gap-3 pl-2 group cursor-pointer">
          <div className="flex flex-col items-end hidden md:flex">
            <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest leading-none">Status</span>
            <span className="text-xs font-bold text-white leading-none">OPERATIONAL</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-rose-500 shadow-inner group-hover:bg-white/10 transition-all">
            <span className="material-symbols-outlined text-xl">settings_input_component</span>
          </div>
        </div>
      </div>
    </header>
  );
}
