import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface SmartSlot {
  date: Date;
  label: string;
  videoIndex: number;
}

function shuffleArray(arr: number[]): number[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function randomOffsets(count: number, maxMinutes: number): number[] {
  const offsets = Array.from({ length: count }, () => Math.random() * maxMinutes);
  return offsets.sort((a, b) => a - b);
}

export function generateSmartSlots(
  videoCount: number,
  maxPerDay: number,
  startTime: string,
  endTime: string,
  inOrder: boolean,
  randomize: boolean,
  marginMinutes: number = 0,
): SmartSlot[] {
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;
  const availableMinutes = endMinutes - startMinutes;

  const today = new Date();
  let currentDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  currentDay.setDate(currentDay.getDate() + 1);

  const slots: SmartSlot[] = [];
  let remaining = videoCount;
  const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  while (remaining > 0) {
    const countToday = Math.min(remaining, maxPerDay);
    let offsets: number[];
    if (randomize) {
      offsets = randomOffsets(countToday, availableMinutes);
    } else {
      offsets = Array.from({ length: countToday }, (_, i) =>
        countToday > 1 ? Math.round(i * availableMinutes / (countToday - 1)) : 0
      );
      if (marginMinutes > 0) {
        const marginSec = marginMinutes * 60;
        const clamp = (v: number) => Math.max(0, Math.min(availableMinutes, v));
        offsets[0] = clamp(0 + (Math.random() * 2 - 1) * marginSec);
        offsets[countToday - 1] = clamp(availableMinutes + (Math.random() * 2 - 1) * marginSec);
        if (countToday > 2) {
          const range = offsets[countToday - 1] - offsets[0];
          const avgInterval = range / (countToday - 1);
          const minGap = Math.round(avgInterval * 0.6);
          const reserved = (countToday - 1) * minGap;
          const slack = Math.max(0, range - reserved);
          const weights = Array.from({ length: countToday - 1 }, () => Math.random());
          const totalWeight = weights.reduce((a, b) => a + b, 0);
          const gaps = weights.map(w => minGap + (w / totalWeight) * slack);
          let cursor = offsets[0];
          for (let i = 0; i < countToday; i++) {
            offsets[i] = Math.round(cursor);
            if (i < countToday - 1) cursor += gaps[i];
          }
          offsets[countToday - 1] = Math.round(offsets[0] + cursor);
        }
      }
    }
    for (let i = 0; i < countToday; i++) {
      const slotDate = new Date(currentDay);
      const totalMin = startMinutes + Math.round(offsets[i]);
      slotDate.setHours(Math.floor(totalMin / 60), totalMin % 60, 0, 0);
      const d = slotDate;
      const label = `${dayNames[d.getDay()]}, ${d.toLocaleDateString('pt-BR')} — ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
      slots.push({ date: slotDate, label, videoIndex: 0 });
    }
    remaining -= countToday;
    currentDay.setDate(currentDay.getDate() + 1);
  }

  const indices = inOrder
    ? Array.from({ length: videoCount }, (_, i) => i)
    : shuffleArray(Array.from({ length: videoCount }, (_, i) => i));
  slots.forEach((slot, i) => { slot.videoIndex = indices[i]; });

  return slots;
}
