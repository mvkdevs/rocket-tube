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
    const offsets = randomize
      ? randomOffsets(countToday, availableMinutes)
      : Array.from({ length: countToday }, (_, i) =>
          countToday > 1 ? Math.round(i * availableMinutes / (countToday - 1)) : 0
        );
    for (let i = 0; i < countToday; i++) {
      const slotDate = new Date(currentDay);
      slotDate.setHours(startH, startM + Math.round(offsets[i]), 0, 0);
      const d = slotDate;
      const label = `${dayNames[d.getDay()]}, ${d.toLocaleDateString('pt-BR')} — ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
      slots.push({ date: slotDate, label, videoIndex: 0 });
    }
    remaining -= countToday;
    currentDay.setDate(currentDay.getDate() + 1);
  }

  const indices = inOrder && !randomize
    ? Array.from({ length: videoCount }, (_, i) => i)
    : shuffleArray(Array.from({ length: videoCount }, (_, i) => i));
  slots.forEach((slot, i) => { slot.videoIndex = indices[i]; });

  return slots;
}
