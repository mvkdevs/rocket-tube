'use client';

export default function MissionQueuePage() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <section className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h2 className="font-heading text-3xl text-text-primary">Missões em Produção</h2>
          <p className="text-on-surface-variant">Gerencie o fluxo automatizado de conteúdo, do processamento ao agendamento final.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-[#1A1F2E]/60 backdrop-blur-sm p-4 rounded-xl flex items-center gap-4 min-w-[160px] border border-[#2D3748]/50">
            <div className="w-10 h-10 rounded-lg bg-info/10 flex items-center justify-center text-info">
              <span className="material-symbols-outlined">sync</span>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase text-on-surface-variant">Ativos</p>
              <p className="font-heading text-2xl leading-none">12</p>
            </div>
          </div>
          <div className="bg-[#1A1F2E]/60 backdrop-blur-sm p-4 rounded-xl flex items-center gap-4 min-w-[160px] border border-[#2D3748]/50">
            <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center text-success">
              <span className="material-symbols-outlined">calendar_today</span>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase text-on-surface-variant">Agendados</p>
              <p className="font-heading text-2xl leading-none">48</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pipeline + Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-2xl flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">view_timeline</span>
              Fila de Processamento
            </h3>
            <div className="flex gap-2">
              <button className="p-2 rounded hover:bg-surface-container-high transition-colors text-on-surface-variant">
                <span className="material-symbols-outlined">filter_list</span>
              </button>
              <button className="p-2 rounded hover:bg-surface-container-high transition-colors text-on-surface-variant">
                <span className="material-symbols-outlined">refresh</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {/* Active Upload */}
            <div className="bg-[#1A1F2E]/60 backdrop-blur-sm p-5 rounded-xl border-l-4 border-primary group relative overflow-hidden border border-[#2D3748]/50">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-4">
                  <div className="w-16 h-10 rounded bg-surface-container-highest overflow-hidden relative flex items-center justify-center">
                    <span className="material-symbols-outlined text-text-muted">movie</span>
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                      <span className="material-symbols-outlined text-white text-sm animate-spin">sync</span>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-text-primary">#MISSION-829: Urban Exploration Documentary</h4>
                    <p className="text-sm text-on-surface-variant">Format: 4K 60fps &bull; Destination: YouTube Premium</p>
                  </div>
                </div>
                <span className="px-2 py-1 rounded bg-primary/10 text-primary font-mono text-[10px] uppercase font-bold tracking-widest">Processing</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[11px] font-mono text-on-surface-variant uppercase">
                  <span>Transcoding &amp; Final Render</span>
                  <span className="text-primary">72%</span>
                </div>
                <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '72%' }} />
                </div>
              </div>
            </div>

            {/* Waiting */}
            <div className="bg-[#1A1F2E]/60 backdrop-blur-sm p-5 rounded-xl border-l-4 border-warning group border border-[#2D3748]/50">
              <div className="flex justify-between items-start">
                <div className="flex gap-4">
                  <div className="w-16 h-10 rounded bg-surface-container-highest overflow-hidden flex items-center justify-center">
                    <span className="material-symbols-outlined text-text-muted opacity-50">movie</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-text-primary">#MISSION-830: Tech Review - Nebula Phone</h4>
                    <p className="text-sm text-on-surface-variant">Waiting for Quota Window &bull; ETA: 02:00 AM</p>
                  </div>
                </div>
                <span className="px-2 py-1 rounded bg-warning/10 text-warning font-mono text-[10px] uppercase font-bold">Quota Delay</span>
              </div>
            </div>

            {/* Error */}
            <div className="bg-[#1A1F2E]/60 backdrop-blur-sm p-5 rounded-xl border-l-4 border-error group border border-[#2D3748]/50">
              <div className="flex justify-between items-start">
                <div className="flex gap-4">
                  <div className="w-16 h-10 rounded bg-surface-container-highest overflow-hidden flex items-center justify-center">
                    <span className="material-symbols-outlined text-error">error</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-text-primary">#MISSION-831: Gaming Highlights Week 42</h4>
                    <p className="text-sm text-error font-bold">API Error: Invalid Metadata Token</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="bg-error/10 hover:bg-error/20 text-error p-2 rounded-lg transition-colors">
                    <span className="material-symbols-outlined text-sm">refresh</span>
                  </button>
                  <span className="px-2 py-1 rounded bg-error/10 text-error font-mono text-[10px] uppercase font-bold">Failed</span>
                </div>
              </div>
            </div>

            {/* Completed */}
            <div className="bg-[#1A1F2E]/60 backdrop-blur-sm p-5 rounded-xl border-l-4 border-success group border border-[#2D3748]/50">
              <div className="flex justify-between items-start">
                <div className="flex gap-4">
                  <div className="w-16 h-10 rounded bg-surface-container-highest overflow-hidden flex items-center justify-center">
                    <span className="material-symbols-outlined text-success">check_circle</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-text-primary">#MISSION-828: Retrogaming Documentary Pt 1</h4>
                    <p className="text-sm text-on-surface-variant">Scheduled for Oct 24, 18:00 &bull; Auto-Publish On</p>
                  </div>
                </div>
                <span className="px-2 py-1 rounded bg-success/10 text-success font-mono text-[10px] uppercase font-bold">Scheduled</span>
              </div>
            </div>
          </div>
        </div>

        {/* Calendar & Quota */}
        <div className="space-y-6">
          {/* Calendar */}
          <div className="bg-[#1A1F2E]/60 backdrop-blur-sm rounded-xl p-5 border border-[#2D3748]/50">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-text-primary">Calendário de Postagens</h3>
              <span className="text-[11px] font-mono text-on-surface-variant uppercase">Outubro 2023</span>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-mono text-on-surface-variant mb-4">
              <span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {['29','30','1','2','3','4','5','6','7','8','9','10','11','12'].map((d, i) => {
                const isToday = d === '7';
                const hasEvent = ['3','8'].includes(d);
                return (
                  <div
                    key={i}
                    className={`h-8 flex items-center justify-center rounded cursor-pointer transition-colors ${
                      isToday
                        ? 'bg-primary text-black font-bold shadow-[0_0_15px_rgba(255,179,182,0.4)]'
                        : parseInt(d) < 1
                        ? 'text-on-surface-variant/20'
                        : 'hover:bg-surface-container-high'
                    }`}
                  >
                    {d}
                    {hasEvent && !isToday && <span className="absolute bottom-1 w-1 h-1 rounded-full" style={{ backgroundColor: d === '3' ? '#ffb3b6' : '#22C55E' }} />}
                  </div>
                );
              })}
            </div>
            <div className="col-span-7 py-2 border-t border-border-subtle mt-4">
              <p className="text-[10px] text-on-surface-variant flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full" /> 3 Missões Pendentes Hoje
              </p>
            </div>
          </div>

          {/* Quota Usage */}
          <div className="bg-[#1A1F2E]/60 backdrop-blur-sm rounded-xl p-5 overflow-hidden relative border border-[#2D3748]/50">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <span className="material-symbols-outlined text-6xl">bolt</span>
            </div>
            <h3 className="font-bold text-text-primary mb-4">Uso de API (Janela 24h)</h3>
            <div className="space-y-4 relative z-10">
              <div>
                <div className="flex justify-between text-[11px] font-mono mb-1">
                  <span className="text-on-surface-variant uppercase">YouTube API v3</span>
                  <span className="text-success">Otimo</span>
                </div>
                <div className="w-full h-1 bg-surface-container-highest rounded-full">
                  <div className="h-full bg-success" style={{ width: '40%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-mono mb-1">
                  <span className="text-on-surface-variant uppercase">TikTok Render</span>
                  <span className="text-warning">82%</span>
                </div>
                <div className="w-full h-1 bg-surface-container-highest rounded-full">
                  <div className="h-full bg-warning" style={{ width: '82%' }} />
                </div>
              </div>
              <button className="w-full py-2 bg-surface-container-high hover:bg-surface-bright border border-border-subtle rounded text-sm font-bold transition-colors">
                Gerenciar Tokens
              </button>
            </div>
          </div>

          {/* Logs */}
          <div className="space-y-3">
            <h3 className="font-mono text-[10px] uppercase text-on-surface-variant font-bold tracking-widest px-2">Recent Logs</h3>
            <div className="bg-[#1A1F2E]/60 backdrop-blur-sm rounded-xl border border-[#2D3748]/50 p-3 space-y-3">
              <div className="flex items-start gap-3 border-b border-border-subtle/30 pb-2">
                <span className="material-symbols-outlined text-sm text-success mt-0.5">check_circle</span>
                <div>
                  <p className="text-[11px]">Mission #827 Published Successfully</p>
                  <p className="text-[9px] font-mono text-on-surface-variant">14:02:11 &bull; YT-PROD-01</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-sm text-info mt-0.5">info</span>
                <div>
                  <p className="text-[11px]">Quota Rescaled for Project Delta</p>
                  <p className="text-[9px] font-mono text-on-surface-variant">12:45:00 &bull; SYSTEM</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Grid */}
      <section className="space-y-4">
        <div className="flex items-center gap-4">
          <h3 className="font-heading text-2xl">Fila Detalhada</h3>
          <div className="h-[1px] flex-1 bg-border-subtle" />
        </div>
        <div className="rounded-xl overflow-hidden border border-border-subtle shadow-2xl">
          <div className="grid grid-cols-[48px_2fr_1fr_1fr_80px] border-b-2 border-primary">
            <div className="p-3 bg-[#1A1F2E] font-mono text-[11px] uppercase text-on-surface-variant">ID</div>
            <div className="p-3 bg-[#1A1F2E] font-mono text-[11px] uppercase text-on-surface-variant">Título do Projeto</div>
            <div className="p-3 bg-[#1A1F2E] font-mono text-[11px] uppercase text-on-surface-variant">Status</div>
            <div className="p-3 bg-[#1A1F2E] font-mono text-[11px] uppercase text-on-surface-variant">Worker</div>
            <div className="p-3 bg-[#1A1F2E] font-mono text-[11px] uppercase text-on-surface-variant text-center">Ações</div>
          </div>
          {[
            { id: 832, title: 'SpaceX Mars Update - Analysis', status: 'RENDERING', color: '#3B82F6', worker: 'GPU-NODE-04' },
            { id: 833, title: 'Nature Sounds ASMR (10h Loop)', status: 'READY', color: '#22C55E', worker: 'CPU-CLUSTER-A' },
            { id: 834, title: 'AI News Weekly Recap', status: 'QUEUED', color: '#F59E0B', worker: 'PENDING...' },
          ].map((row) => (
            <div key={row.id} className="grid grid-cols-[48px_2fr_1fr_1fr_80px] hover:bg-surface-container/50 transition-colors">
              <div className="p-3 bg-[#1A1F2E] font-mono text-[12px] text-on-surface-variant border-t border-border-subtle">{row.id}</div>
              <div className="p-3 bg-[#1A1F2E] text-sm font-bold border-t border-border-subtle">{row.title}</div>
              <div className="p-3 bg-[#1A1F2E] border-t border-border-subtle">
                <span className="flex items-center gap-2 font-mono text-[11px]" style={{ color: row.color }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: row.color }} />
                  {row.status}
                </span>
              </div>
              <div className="p-3 bg-[#1A1F2E] font-mono text-[11px] text-on-surface-variant border-t border-border-subtle">{row.worker}</div>
              <div className="p-3 bg-[#1A1F2E] flex justify-center gap-2 border-t border-border-subtle">
                <span className="material-symbols-outlined text-sm cursor-pointer hover:text-primary transition-colors">visibility</span>
                <span className="material-symbols-outlined text-sm cursor-pointer hover:text-error transition-colors">delete</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAB */}
      <div className="fixed bottom-8 right-8 z-50">
        <button className="group bg-primary text-black w-14 h-14 rounded-full shadow-[0_0_30px_rgba(255,179,182,0.3)] flex items-center justify-center hover:scale-110 active:scale-95 transition-all">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
        </button>
      </div>
    </div>
  );
}
