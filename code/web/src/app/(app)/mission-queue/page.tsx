'use client';

import { useEffect, useState } from 'react';
import { db, type Video } from '@/lib/db';

function formatDate(d: Date | string | undefined) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function statusColor(status: Video['status']) {
  switch (status) {
    case 'draft': return { border: 'border-text-muted', text: 'text-text-muted', bg: 'bg-text-muted/10' };
    case 'queued': return { border: 'border-warning', text: 'text-warning', bg: 'bg-warning/10' };
    case 'uploaded': return { border: 'border-info', text: 'text-info', bg: 'bg-info/10' };
    case 'ready': return { border: 'border-success', text: 'text-success', bg: 'bg-success/10' };
    case 'public': return { border: 'border-success', text: 'text-success', bg: 'bg-success/10' };
    case 'quota_waiting': return { border: 'border-warning', text: 'text-warning', bg: 'bg-warning/10' };
    case 'failed': return { border: 'border-error', text: 'text-error', bg: 'bg-error/10' };
  }
}

function statusLabel(status: Video['status']) {
  const labels: Record<Video['status'], string> = {
    draft: 'Rascunho',
    queued: 'Em Fila',
    uploaded: 'Enviado',
    ready: 'Pronto para Envio',
    public: 'Público',
    quota_waiting: 'Aguardando Cota',
    failed: 'Falhou',
  };
  return labels[status];
}

export default function MissionQueuePage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.videos.toArray().then((v) => { setVideos(v); setLoading(false); });
  }, []);

  const groups = {
    processing: videos.filter(v => v.status === 'uploaded'),
    queued: videos.filter(v => v.status === 'queued' || v.status === 'draft' || v.status === 'ready' || v.status === 'quota_waiting'),
    failed: videos.filter(v => v.status === 'failed'),
    scheduled: videos.filter(v => v.status === 'uploaded' && v.scheduledAt),
    completed: videos.filter(v => v.status === 'public'),
  };

  const scheduledDates = videos
    .filter(v => v.scheduledAt)
    .map(v => new Date(v.scheduledAt!).getDate());

  const today = new Date();
  const currentMonth = today.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();

  const calendarDays: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);

  const pendingToday = videos.filter(v =>
    v.scheduledAt && new Date(v.scheduledAt).toDateString() === today.toDateString()
  ).length;

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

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
              <p className="font-heading text-2xl leading-none">{groups.processing.length + groups.queued.length}</p>
            </div>
          </div>
          <div className="bg-[#1A1F2E]/60 backdrop-blur-sm p-4 rounded-xl flex items-center gap-4 min-w-[160px] border border-[#2D3748]/50">
            <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center text-success">
              <span className="material-symbols-outlined">calendar_today</span>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase text-on-surface-variant">Agendados</p>
              <p className="font-heading text-2xl leading-none">{groups.scheduled.length}</p>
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
          </div>

          <div className="space-y-3">
            {videos.length === 0 && (
              <div className="bg-[#1A1F2E]/60 backdrop-blur-sm p-8 rounded-xl border border-[#2D3748]/50 text-center">
                <span className="material-symbols-outlined text-4xl text-text-muted mb-2">rocket_launch</span>
                <p className="text-text-muted">Nenhuma missão ainda. Faça upload de vídeos para começar.</p>
              </div>
            )}

            {groups.processing.map((v) => (
              <div key={v.id} className="bg-[#1A1F2E]/60 backdrop-blur-sm p-5 rounded-xl border-l-4 border-info group relative overflow-hidden border border-[#2D3748]/50">
                <div className="absolute inset-0 bg-gradient-to-r from-info/5 to-transparent pointer-events-none" />
                <div className="flex justify-between items-start">
                  <div className="flex gap-4">
                    <div className="w-16 h-10 rounded bg-surface-container-highest overflow-hidden flex items-center justify-center">
                      <span className="material-symbols-outlined text-text-muted animate-spin">sync</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-text-primary">{v.title}</h4>
                      <p className="text-sm text-on-surface-variant">Enviando... {v.fileSize ? `${(v.fileSize / 1e6).toFixed(1)} MB` : ''}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded ${statusColor(v.status).bg} ${statusColor(v.status).text} font-mono text-[10px] uppercase font-bold tracking-widest`}>{statusLabel(v.status)}</span>
                </div>
              </div>
            ))}

            {groups.queued.map((v) => (
              <div key={v.id} className="bg-[#1A1F2E]/60 backdrop-blur-sm p-5 rounded-xl border-l-4 border-warning group border border-[#2D3748]/50">
                <div className="flex justify-between items-start">
                  <div className="flex gap-4">
                    <div className="w-16 h-10 rounded bg-surface-container-highest overflow-hidden flex items-center justify-center">
                      <span className="material-symbols-outlined text-text-muted opacity-50">movie</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-text-primary">{v.title}</h4>
                      <p className="text-sm text-on-surface-variant">Aguardando processamento {v.createdAt ? `• ${formatDate(v.createdAt)}` : ''}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded ${statusColor(v.status).bg} ${statusColor(v.status).text} font-mono text-[10px] uppercase font-bold`}>{statusLabel(v.status)}</span>
                </div>
              </div>
            ))}

            {groups.failed.map((v) => (
              <div key={v.id} className="bg-[#1A1F2E]/60 backdrop-blur-sm p-5 rounded-xl border-l-4 border-error group border border-[#2D3748]/50">
                <div className="flex justify-between items-start">
                  <div className="flex gap-4">
                    <div className="w-16 h-10 rounded bg-surface-container-highest overflow-hidden flex items-center justify-center">
                      <span className="material-symbols-outlined text-error">error</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-text-primary">{v.title}</h4>
                      <p className="text-sm text-error font-bold">{v.errorMessage || 'Erro desconhecido'}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded ${statusColor(v.status).bg} ${statusColor(v.status).text} font-mono text-[10px] uppercase font-bold`}>{statusLabel(v.status)}</span>
                </div>
              </div>
            ))}

            {groups.scheduled.map((v) => (
              <div key={v.id} className="bg-[#1A1F2E]/60 backdrop-blur-sm p-5 rounded-xl border-l-4 border-primary group border border-[#2D3748]/50">
                <div className="flex justify-between items-start">
                  <div className="flex gap-4">
                    <div className="w-16 h-10 rounded bg-surface-container-highest overflow-hidden flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary">check_circle</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-text-primary">{v.title}</h4>
                      <p className="text-sm text-on-surface-variant">Agendado para {v.scheduledAt ? formatDate(v.scheduledAt) : ''}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded ${statusColor(v.status).bg} ${statusColor(v.status).text} font-mono text-[10px] uppercase font-bold`}>{statusLabel(v.status)}</span>
                </div>
              </div>
            ))}

            {groups.completed.map((v) => (
              <div key={v.id} className="bg-[#1A1F2E]/60 backdrop-blur-sm p-5 rounded-xl border-l-4 border-success group border border-[#2D3748]/50">
                <div className="flex justify-between items-start">
                  <div className="flex gap-4">
                    <div className="w-16 h-10 rounded bg-surface-container-highest overflow-hidden flex items-center justify-center">
                      <span className="material-symbols-outlined text-success">check_circle</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-text-primary">{v.title}</h4>
                      <p className="text-sm text-on-surface-variant">Publicado {v.completedAt ? formatDate(v.completedAt) : ''}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded ${statusColor(v.status).bg} ${statusColor(v.status).text} font-mono text-[10px] uppercase font-bold`}>{statusLabel(v.status)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Calendar */}
        <div className="space-y-6">
          <div className="bg-[#1A1F2E]/60 backdrop-blur-sm rounded-xl p-5 border border-[#2D3748]/50">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-text-primary">Calendário de Postagens</h3>
              <span className="text-[11px] font-mono text-on-surface-variant uppercase">{currentMonth}</span>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-mono text-on-surface-variant mb-4">
              <span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((d, i) => {
                const isToday = d === today.getDate();
                const hasEvent = d !== null && scheduledDates.includes(d);
                return (
                  <div key={i} className={`relative h-8 flex items-center justify-center rounded cursor-pointer transition-colors ${
                    isToday
                      ? 'bg-primary text-black font-bold shadow-[0_0_15px_rgba(255,179,182,0.4)]'
                      : d === null
                      ? 'text-on-surface-variant/20'
                      : 'hover:bg-surface-container-high'
                  }`}>
                    {d !== null ? d : ''}
                    {hasEvent && !isToday && <span className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />}
                  </div>
                );
              })}
            </div>
            <div className="col-span-7 py-2 border-t border-border-subtle mt-4">
              <p className="text-[10px] text-on-surface-variant flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full" /> {pendingToday} Missão(ões) Pendente(s) Hoje
              </p>
            </div>
          </div>

          {/* Quota Usage */}
          <div className="bg-[#1A1F2E]/60 backdrop-blur-sm rounded-xl p-5 overflow-hidden relative border border-[#2D3748]/50">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <span className="material-symbols-outlined text-6xl">bolt</span>
            </div>
            <h3 className="font-bold text-text-primary mb-4">Resumo</h3>
            <div className="space-y-3 relative z-10 text-sm text-on-surface-variant">
              <p>Total de vídeos: <strong className="text-text-primary">{videos.length}</strong></p>
              <p>Rascunhos: <strong className="text-text-muted">{groups.queued.length}</strong></p>
              <p>Falhas: <strong className="text-error">{groups.failed.length}</strong></p>
              <p>Publicados: <strong className="text-success">{groups.completed.length}</strong></p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Grid */}
      {videos.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-4">
            <h3 className="font-heading text-2xl">Fila Detalhada</h3>
            <div className="h-[1px] flex-1 bg-border-subtle" />
          </div>
          <div className="rounded-xl overflow-hidden border border-border-subtle shadow-2xl">
            <div className="grid grid-cols-[80px_2fr_1fr_1fr_80px] border-b-2 border-primary">
              <div className="p-3 bg-[#1A1F2E] font-mono text-[11px] uppercase text-on-surface-variant">ID</div>
              <div className="p-3 bg-[#1A1F2E] font-mono text-[11px] uppercase text-on-surface-variant">Título</div>
              <div className="p-3 bg-[#1A1F2E] font-mono text-[11px] uppercase text-on-surface-variant">Status</div>
              <div className="p-3 bg-[#1A1F2E] font-mono text-[11px] uppercase text-on-surface-variant">Agendado</div>
              <div className="p-3 bg-[#1A1F2E] font-mono text-[11px] uppercase text-on-surface-variant text-center">Ações</div>
            </div>
            {videos.map((v) => {
              const colors = statusColor(v.status);
              return (
                <div key={v.id} className="grid grid-cols-[80px_2fr_1fr_1fr_80px] hover:bg-surface-container/50 transition-colors">
                  <div className="p-3 bg-[#1A1F2E] font-mono text-[12px] text-on-surface-variant border-t border-border-subtle">#{v.id}</div>
                  <div className="p-3 bg-[#1A1F2E] text-sm font-bold border-t border-border-subtle truncate">{v.title}</div>
                  <div className="p-3 bg-[#1A1F2E] border-t border-border-subtle">
                    <span className={`flex items-center gap-2 font-mono text-[11px] ${colors.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${colors.bg.replace('border-', 'bg-')}`} />
                      {statusLabel(v.status)}
                    </span>
                  </div>
                  <div className="p-3 bg-[#1A1F2E] font-mono text-[11px] text-on-surface-variant border-t border-border-subtle">
                    {v.scheduledAt ? formatDate(v.scheduledAt) : '—'}
                  </div>
                  <div className="p-3 bg-[#1A1F2E] flex justify-center gap-2 border-t border-border-subtle">
                    <span className="material-symbols-outlined text-sm cursor-pointer hover:text-primary transition-colors">visibility</span>
                    <span className="material-symbols-outlined text-sm cursor-pointer hover:text-error transition-colors">delete</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
