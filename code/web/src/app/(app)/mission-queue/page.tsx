'use client';

import { useEffect, useState } from 'react';
import { db, type Video } from '@/lib/db';
import {
  getState, getLevel, getLevelTitle, getDailyMissions, ALL_BADGES,
  type Badge, type Mission, type GamificationState,
} from '@/lib/gamification';

function formatDate(d: Date | string | undefined) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function statusColor(status: Video['status']) {
  switch (status) {
    case 'draft': return 'border-slate-600 text-slate-400 bg-slate-400/10';
    case 'queued': return 'border-amber-500 text-amber-400 bg-amber-400/10';
    case 'uploaded': return 'border-indigo-500 text-indigo-400 bg-indigo-400/10';
    case 'ready': return 'border-emerald-500 text-emerald-400 bg-emerald-400/10';
    case 'public': return 'border-emerald-500 text-emerald-400 bg-emerald-400/10';
    case 'quota_waiting': return 'border-amber-500 text-amber-400 bg-amber-400/10';
    case 'failed': return 'border-rose-500 text-rose-400 bg-rose-400/10';
  }
}

const STATUS_LABELS: Record<Video['status'], string> = {
  draft: 'Rascunho', ready: 'Pronto', uploaded: 'Enviado',
  public: 'Público', queued: 'Em Fila', quota_waiting: 'Aguard. Cota', failed: 'Falhou',
};

export default function MissionQueuePage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [gState, setGState] = useState<GamificationState | null>(null);

  useEffect(() => {
    db.videos.toArray().then((v) => { setVideos(v); setLoading(false); });
    setGState(getState());
  }, []);

  const groups = {
    queued: videos.filter(v => ['queued', 'draft', 'ready', 'quota_waiting'].includes(v.status)),
    processing: videos.filter(v => v.status === 'uploaded'),
    failed: videos.filter(v => v.status === 'failed'),
    completed: videos.filter(v => v.status === 'public'),
    scheduled: videos.filter(v => v.scheduledAt),
  };

  const lvlData = gState ? getLevel(gState.xp) : { level: 1, progress: 0, xpInLevel: 0, xpForNextLevel: 200 };
  const title = getLevelTitle(lvlData.level);
  const missions: Mission[] = gState ? getDailyMissions(gState, groups.completed.length, groups.scheduled.length) : [];
  const unlockedBadges: Badge[] = gState
    ? ALL_BADGES.map(b => ({ ...b, unlocked: gState.unlockedBadges.includes(b.id) }))
        .sort((a: any, b: any) => (b.unlocked ? 1 : 0) - (a.unlocked ? 1 : 0)) as Badge[]
    : [];

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-rose-500/20 border-t-rose-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-8">

      {/* ── Commander Profile ── */}
      <div className="glass-card rounded-[2.5rem] p-10 border border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-600 to-orange-500 opacity-[0.04]" />
        <div className="relative flex flex-col md:flex-row gap-10 items-start md:items-center">

          {/* Avatar / Level Ring */}
          <div className="relative shrink-0">
            <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-rose-600 to-orange-500 flex items-center justify-center shadow-2xl shadow-rose-500/30">
              <span className="material-symbols-outlined text-5xl text-white">rocket_launch</span>
            </div>
            <div className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-slate-900 border-2 border-rose-500 flex items-center justify-center">
              <span className="text-xs font-black text-white">{lvlData.level}</span>
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 space-y-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500 mb-1">{title}</p>
              <h2 className="font-heading text-4xl font-black text-white">Comandante da Órbita</h2>
            </div>
            {/* XP Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                <span>{gState?.xp || 0} XP Total</span>
                <span>{lvlData.xpInLevel} / {lvlData.xpForNextLevel} XP para Nível {lvlData.level + 1}</span>
              </div>
              <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div
                  className="h-full bg-gradient-to-br from-rose-600 to-orange-500 rounded-full transition-all duration-1000 shadow-[0_0_12px_rgba(244,63,94,0.5)]"
                  style={{ width: `${lvlData.progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-6 shrink-0">
            {[
              { label: 'Publicados', value: groups.completed.length, icon: 'check_circle', color: 'text-emerald-400' },
              { label: 'Sequência', value: `${gState?.streak || 0}d`, icon: 'local_fire_department', color: 'text-orange-400' },
              { label: 'Total XP', value: gState?.xp || 0, icon: 'auto_awesome', color: 'text-purple-400' },
            ].map(s => (
              <div key={s.label} className="text-center space-y-1">
                <span className={`material-symbols-outlined text-2xl ${s.color}`}>{s.icon}</span>
                <p className="font-heading text-2xl font-black text-white">{s.value}</p>
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Missions ── */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-4">
            <h3 className="font-heading text-2xl font-black text-white flex items-center gap-3">
              <span className="material-symbols-outlined text-rose-500">flag</span>
              Missões Ativas
            </h3>
            <div className="flex-1 h-[1px] bg-white/5" />
          </div>

          <div className="space-y-4">
            {missions.map(m => (
              <div key={m.id} className={`glass-card rounded-3xl p-6 border transition-all ${m.completed ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/5 hover:border-white/10'}`}>
                <div className="flex items-start gap-5">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${m.completed ? 'bg-emerald-500/20' : 'bg-white/5'}`}>
                    <span className={`material-symbols-outlined text-2xl ${m.completed ? 'text-emerald-400' : 'text-slate-500'}`}>{m.icon}</span>
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-3">
                          <h4 className="font-bold text-white text-lg">{m.title}</h4>
                          <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                            m.type === 'daily' ? 'bg-rose-500/20 text-rose-400' :
                            m.type === 'weekly' ? 'bg-indigo-500/20 text-indigo-400' :
                            'bg-slate-500/20 text-slate-400'
                          }`}>{m.type === 'daily' ? 'Diária' : m.type === 'weekly' ? 'Semanal' : 'Permanente'}</span>
                        </div>
                        <p className="text-sm text-slate-500">{m.description}</p>
                      </div>
                      <div className="text-right shrink-0 ml-4">
                        <p className={`text-xl font-black ${m.completed ? 'text-emerald-400' : 'text-rose-400'}`}>+{m.xpReward} XP</p>
                        {m.completed && <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Concluída!</p>}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono text-slate-600 uppercase">
                        <span>Progresso</span>
                        <span>{m.current} / {m.target}</span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${m.completed ? 'bg-emerald-500' : 'bg-gradient-to-br from-rose-600 to-orange-500'}`}
                          style={{ width: `${Math.min((m.current / m.target) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Pipeline ── */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-4">
              <h3 className="font-heading text-2xl font-black text-white flex items-center gap-3">
                <span className="material-symbols-outlined text-rose-500">view_timeline</span>
                Fila de Produção
              </h3>
              <div className="flex-1 h-[1px] bg-white/5" />
              <span className="text-[10px] font-mono text-slate-500 uppercase">
                {groups.queued.length + groups.processing.length} ativos
              </span>
            </div>

            {videos.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 border border-white/5 text-center space-y-4">
                <span className="material-symbols-outlined text-6xl text-slate-700">rocket_launch</span>
                <p className="text-slate-500 font-medium">Nenhuma missão na fila. Faça upload para começar!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {[...groups.processing, ...groups.queued, ...groups.failed, ...groups.completed].slice(0, 10).map((v) => (
                  <div key={v.id} className={`glass-card rounded-2xl p-5 border border-white/5 flex items-center gap-5 group hover:border-white/10 transition-all`}>
                    <div className="w-16 h-10 rounded-xl bg-slate-900 overflow-hidden shrink-0 flex items-center justify-center">
                      {v.thumbnailUrl
                        ? <img src={v.thumbnailUrl} className="w-full h-full object-cover" alt="" />
                        : <span className="material-symbols-outlined text-slate-700 text-lg">movie</span>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-white truncate text-sm">{v.title}</h4>
                      <p className="text-xs text-slate-500 truncate">
                        {v.scheduledAt ? `Agendado: ${formatDate(v.scheduledAt)}` : v.createdAt ? formatDate(v.createdAt) : ''}
                      </p>
                    </div>
                    <span className={`shrink-0 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${statusColor(v.status)}`}>
                      {STATUS_LABELS[v.status]}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Right Column: Badges + Summary ── */}
        <div className="space-y-6">

          {/* Badges */}
          <div className="glass-card rounded-[2rem] p-8 border border-white/5 space-y-6">
            <h3 className="font-heading text-xl font-black text-white flex items-center gap-3">
              <span className="material-symbols-outlined text-amber-400">emoji_events</span>
              Conquistas
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {ALL_BADGES.map(badge => {
                const unlocked = gState?.unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    title={`${badge.name}: ${badge.description}`}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${unlocked ? 'border-white/10 bg-white/5' : 'border-white/[0.03] opacity-30 grayscale'}`}
                  >
                    <span className={`material-symbols-outlined text-2xl ${unlocked ? badge.color : 'text-slate-600'}`}>{badge.icon}</span>
                    <p className="text-[9px] font-bold text-center text-slate-400 leading-tight">{badge.name}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary */}
          <div className="glass-card rounded-[2rem] p-8 border border-white/5 space-y-5">
            <h3 className="font-heading text-xl font-black text-white flex items-center gap-3">
              <span className="material-symbols-outlined text-rose-500">analytics</span>
              Resumo
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Total na Fila', value: videos.length, color: 'text-white' },
                { label: 'Aguardando', value: groups.queued.length, color: 'text-amber-400' },
                { label: 'Publicados', value: groups.completed.length, color: 'text-emerald-400' },
                { label: 'Falharam', value: groups.failed.length, color: 'text-rose-400' },
                { label: 'Agendados', value: groups.scheduled.length, color: 'text-indigo-400' },
                { label: 'Total de Edits', value: gState?.lifetimeEdits || 0, color: 'text-purple-400' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">{item.label}</span>
                  <span className={`text-sm font-black ${item.color}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
