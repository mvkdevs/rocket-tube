import Dexie, { type EntityTable } from 'dexie';

export interface Video {
  id?: number;
  youtubeId?: string;
  title: string;
  description: string;
  tags: string[];
  fileName?: string;
  file?: File;
  fileSize?: number;
  thumbnailFile?: File;
  thumbnailUrl?: string;
  youtubeUrl?: string;
  category?: string;
  status: 'draft' | 'ready' | 'uploaded' | 'public' | 'queued' | 'quota_waiting' | 'failed';
  visibility?: 'public' | 'private' | 'unlisted' | 'scheduled';
  scheduledAt?: Date;
  uploadedAt?: Date;
  completedAt?: Date;
  errorMessage?: string;
  type?: 'video' | 'short' | 'live';
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduleRule {
  id?: number;
  title: string;
  frequency: 'daily' | 'weekdays' | 'weekly' | 'interval';
  weekDays?: number[];
  intervalDays?: number;
  time: string;
  timezone: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiKey {
  id?: number;
  name: string;
  key: string;
  quotaUsed: number;
  quotaLimit: number;
  createdAt: Date;
}

export interface CacheEntry {
  id?: number;
  key: string;
  data: unknown;
  createdAt: Date;
}

const db = new Dexie('RocketTube') as Dexie & {
  videos: EntityTable<Video, 'id'>;
  scheduleRules: EntityTable<ScheduleRule, 'id'>;
  apiKeys: EntityTable<ApiKey, 'id'>;
  cache: EntityTable<CacheEntry, 'id'>;
};

db.version(1).stores({
  videos: '++id, youtubeId, status, scheduledAt, createdAt',
  scheduleRules: '++id, enabled',
  apiKeys: '++id, name',
});

db.version(2).stores({
  cache: '++id, &key',
});

db.version(3).stores({
  cache: '++id, &key',
}).upgrade(async (tx) => {
  const entries = await tx.table('cache').toArray();
  const seen = new Set<string>();
  for (const entry of entries) {
    if (seen.has(entry.key)) {
      await tx.table('cache').delete(entry.id!);
    }
    seen.add(entry.key);
  }
});

export { db };
