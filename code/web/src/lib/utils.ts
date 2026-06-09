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

export function generateSmartSlots(
  videoCount: number,
  maxPerDay: number,
  startTime: string,
  endTime: string,
  inOrder: boolean,
): SmartSlot[] {
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;
  const availableMinutes = endMinutes - startMinutes;
  const interval = Math.floor(availableMinutes / maxPerDay);

  const today = new Date();
  let currentDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  currentDay.setDate(currentDay.getDate() + 1);

  const slots: SmartSlot[] = [];
  let remaining = videoCount;
  const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  while (remaining > 0) {
    const countToday = Math.min(remaining, maxPerDay);
    for (let i = 0; i < countToday; i++) {
      const slotDate = new Date(currentDay);
      slotDate.setHours(startH, startM + i * interval, 0, 0);
      if (slotDate.getHours() * 60 + slotDate.getMinutes() > endMinutes) {
        slotDate.setHours(endH, endM, 0, 0);
      }
      const d = slotDate;
      const label = `${dayNames[d.getDay()]}, ${d.toLocaleDateString('pt-BR')} — ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
      slots.push({ date: slotDate, label, videoIndex: 0 });
    }
    remaining -= countToday;
    currentDay.setDate(currentDay.getDate() + 1);
  }

  const indices = Array.from({ length: videoCount }, (_, i) => i);
  if (!inOrder) {
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
  }
  slots.forEach((slot, i) => { slot.videoIndex = indices[i]; });

  return slots;
}
