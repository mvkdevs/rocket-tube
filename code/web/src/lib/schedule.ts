import { db, type ScheduleRule, type Video } from '@/lib/db';

export interface TimelineDay {
  date: string;
  videos: Array<{ id: string; title: string; status: string; scheduledAt: string }>;
}

function serializeRule(rule: ScheduleRule) {
  return {
    id: String(rule.id!),
    name: rule.title,
    frequency: rule.frequency,
    weekDays: rule.weekDays?.join(',') ?? null,
    intervalDays: rule.intervalDays ?? null,
    time: rule.time,
    timezone: rule.timezone,
    isActive: rule.enabled,
    createdAt: rule.createdAt.toISOString(),
  };
}

function matchesRule(rule: ScheduleRule, date: Date): boolean {
  switch (rule.frequency) {
    case 'daily':
      return true;
    case 'weekdays':
      return date.getDay() >= 1 && date.getDay() <= 5;
    case 'weekly': {
      if (!rule.weekDays || rule.weekDays.length === 0) return false;
      return rule.weekDays.includes(date.getDay());
    }
    case 'interval': {
      if (!rule.intervalDays) return false;
      const diff = Math.floor((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return diff % rule.intervalDays === 0;
    }
    default:
      return false;
  }
}

function generateSlots(rule: ScheduleRule, count: number): Date[] {
  const slots: Date[] = [];
  const [hours, minutes] = rule.time.split(':').map(Number);
  const h = hours || 10;
  const m = minutes || 0;
  const current = new Date();
  current.setSeconds(0, 0);

  while (slots.length < count) {
    current.setHours(h, m, 0, 0);

    if (matchesRule(rule, current)) {
      if (current > new Date()) {
        slots.push(new Date(current));
      }
    }

    current.setDate(current.getDate() + 1);
  }

  return slots;
}

export async function listRules() {
  const rules = await db.scheduleRules.toArray();
  return rules.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(serializeRule);
}

export async function createRule(data: {
  name: string; frequency: string; weekDays?: string; intervalDays?: number; time: string; timezone?: string;
}) {
  const now = new Date();
  const rule: ScheduleRule = {
    title: data.name,
    frequency: data.frequency as ScheduleRule['frequency'],
    weekDays: data.weekDays ? data.weekDays.split(',').map(Number) : undefined,
    intervalDays: data.intervalDays,
    time: data.time,
    timezone: data.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
    enabled: true,
    createdAt: now,
    updatedAt: now,
  };
  const newId = await db.scheduleRules.add(rule);
  return { ...serializeRule({ ...rule, id: newId }), id: String(newId) };
}

export async function updateRule(id: string, data: { name?: string; frequency?: string; weekDays?: string; intervalDays?: number; time?: string; isActive?: boolean }) {
  const numId = Number(id);
  const existing = await db.scheduleRules.get(numId);
  if (!existing) throw new Error('Schedule rule not found');

  const updates: Partial<ScheduleRule> = { updatedAt: new Date() };
  if (data.name !== undefined) updates.title = data.name;
  if (data.frequency !== undefined) updates.frequency = data.frequency as ScheduleRule['frequency'];
  if (data.weekDays !== undefined) updates.weekDays = data.weekDays ? data.weekDays.split(',').map(Number) : undefined;
  if (data.intervalDays !== undefined) updates.intervalDays = data.intervalDays;
  if (data.time !== undefined) updates.time = data.time;
  if (data.isActive !== undefined) updates.enabled = data.isActive;

  await db.scheduleRules.update(numId, updates);
  return { id };
}

export async function removeRule(id: string) {
  await db.scheduleRules.delete(Number(id));
}

export async function applyRule(ruleId: string, count: number = 10) {
  const numId = Number(ruleId);
  const rule = await db.scheduleRules.get(numId);
  if (!rule) throw new Error('Schedule rule not found');

  const videos = await db.videos
    .where('status')
    .equals('queued')
    .sortBy('createdAt');

  const toSchedule = videos.slice(0, count);
  if (toSchedule.length === 0) return [];

  const slots = generateSlots(rule, toSchedule.length);

  const results: Array<{ id: string; title: string; scheduledAt: string; status: string }> = [];

  for (let i = 0; i < toSchedule.length; i++) {
    const video = toSchedule[i];
    const slot = slots[i];
    if (!slot) break;

    await db.videos.update(video.id!, {
      scheduledAt: slot,
      status: 'scheduled' as Video['status'],
    });

    results.push({
      id: String(video.id!),
      title: video.title,
      scheduledAt: slot.toISOString(),
      status: 'scheduled',
    });
  }

  return results;
}

export async function getTimeline(days: number = 30) {
  const start = new Date();
  const end = new Date();
  end.setDate(end.getDate() + days);

  const videos = await db.videos
    .where('scheduledAt')
    .between(start, end, true, true)
    .toArray();

  const timeline: TimelineDay[] = [];
  const current = new Date(start);

  while (current <= end) {
    const dateStr = current.toISOString().split('T')[0];
    const dayVideos = videos
      .filter((v) => v.scheduledAt && new Date(v.scheduledAt).toISOString().split('T')[0] === dateStr)
      .map((v) => ({
        id: String(v.id!),
        title: v.title,
        status: v.status,
        scheduledAt: v.scheduledAt!.toISOString(),
      }));

    if (dayVideos.length > 0) {
      timeline.push({ date: dateStr, videos: dayVideos });
    }

    current.setDate(current.getDate() + 1);
  }

  return timeline;
}
