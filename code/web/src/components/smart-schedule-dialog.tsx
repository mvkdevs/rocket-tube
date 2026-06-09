'use client';

import { useState, useMemo } from 'react';
import { generateSmartSlots, type SmartSlot } from '@/lib/utils';
import type { Video } from '@/lib/db';

interface Props {
  open: boolean;
  onClose: () => void;
  videos: Video[];
  onConfirm: (slots: SmartSlot[]) => void;
}

export function SmartScheduleDialog({ open, onClose, videos, onConfirm }: Props) {
  const [maxPerDay, setMaxPerDay] = useState(3);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('18:00');
  const [inOrder, setInOrder] = useState(true);
  const [randomize, setRandomize] = useState(false);
  const [randKey, setRandKey] = useState(0);
  const [useMargin, setUseMargin] = useState(false);
  const [marginMinutes, setMarginMinutes] = useState(15);

  const preview = useMemo(() => {
    if (!videos.length) return [];
    return generateSmartSlots(videos.length, maxPerDay, startTime, endTime, inOrder, randomize, useMargin ? marginMinutes : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videos.length, maxPerDay, startTime, endTime, inOrder, randomize, useMargin, marginMinutes, randKey]);

  const daysCount = new Set(preview.map(s => s.date.toDateString())).size;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70" onClick={onClose}>
      <div className="bg-surface-card rounded-xl border border-border-subtle w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-border-subtle shrink-0">
          <h3 className="font-heading text-lg">Agendamento Inteligente</h3>
          <button onClick={onClose} className="text-text-muted hover:text-on-surface">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-[1fr_1fr_1fr] gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Max. por dia</label>
              <input type="number" min={1} max={20} value={maxPerDay}
                onChange={e => setMaxPerDay(Math.max(1, Math.min(20, Number(e.target.value))))}
                className="w-full bg-surface-dim border border-border-subtle rounded-lg px-3 py-2 text-sm focus:border-primary outline-none" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">De</label>
              <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)}
                className="w-full bg-surface-dim border border-border-subtle rounded-lg px-3 py-2 text-sm focus:border-primary outline-none font-mono" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Até</label>
              <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)}
                className="w-full bg-surface-dim border border-border-subtle rounded-lg px-3 py-2 text-sm focus:border-primary outline-none font-mono" />
            </div>
          </div>

          <label className="flex items-center gap-3 py-2 cursor-pointer select-none">
            <div onClick={() => setInOrder(!inOrder)}
              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${inOrder ? 'bg-primary border-primary' : 'border-border-subtle'}`}>
              {inOrder && <span className="material-symbols-outlined text-[14px] text-white">check</span>}
            </div>
            <span className="text-sm">Publicar na ordem da lista</span>
          </label>

          <label className="flex items-center gap-3 py-2 cursor-pointer select-none">
            <div onClick={() => setUseMargin(!useMargin)}
              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${useMargin ? 'bg-primary border-primary' : 'border-border-subtle'}`}>
              {useMargin && <span className="material-symbols-outlined text-[14px] text-white">check</span>}
            </div>
            <span className="text-sm">Margem nos horários</span>
          </label>

          {useMargin && (
            <div className="flex items-center gap-3 pl-8">
              <span className="text-xs text-text-muted">±</span>
              <input type="number" min={1} max={120} value={marginMinutes}
                onChange={e => setMarginMinutes(Math.max(1, Math.min(120, Number(e.target.value))))}
                className="w-20 bg-surface-dim border border-border-subtle rounded-lg px-3 py-1.5 text-sm focus:border-primary outline-none text-center" />
              <span className="text-xs text-text-muted">minutos de margem por horário</span>
              <div className="ml-auto text-[11px] text-text-muted italic">
                primeiro e último do dia permanecem fixos
              </div>
            </div>
          )}

          <div className="border-t border-border-subtle pt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold">Preview</h4>
              <div className="flex items-center gap-3">
                <button onClick={() => { setRandomize(true); setRandKey(k => k + 1); }}
                  className={`flex items-center gap-1.5 text-xs transition-colors ${randomize ? 'text-primary' : 'text-text-muted hover:text-primary'}`}>
                  <span className="material-symbols-outlined text-sm">shuffle</span>
                  Randomizar
                </button>
                <span className="text-xs text-text-muted">
                  {videos.length} vídeo(s) · {daysCount} dia(s)
                </span>
              </div>
            </div>
            <div className="max-h-64 overflow-y-auto border border-border-subtle rounded-lg">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-surface-container-high">
                  <tr className="text-xs text-text-muted uppercase tracking-wider">
                    <th className="p-2 text-center w-10">#</th>
                    <th className="p-2 text-left">Vídeo</th>
                    <th className="p-2 text-left">Agendado para</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {preview.map((slot, i) => {
                    const video = videos[slot.videoIndex];
                    return (
                      <tr key={i} className="hover:bg-surface-container/50">
                        <td className="p-2 text-center text-text-muted font-mono text-xs">{i + 1}</td>
                        <td className="p-2 truncate max-w-[240px]">{video?.title || `Vídeo ${slot.videoIndex + 1}`}</td>
                        <td className="p-2 font-mono text-xs text-primary">{slot.label}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 p-4 border-t border-border-subtle shrink-0">
          <button onClick={onClose}
            className="px-4 py-2 text-sm text-text-muted hover:text-on-surface transition-colors">
            Cancelar
          </button>
          <button onClick={() => onConfirm(preview)}
            className="flex items-center gap-2 px-5 py-2 text-sm font-bold bg-primary text-on-primary rounded-lg hover:bg-rocket-red-hover transition-all">
            <span className="material-symbols-outlined text-sm">calendar_month</span>
            Agendar {videos.length} vídeo(s)
          </button>
        </div>
      </div>
    </div>
  );
}
