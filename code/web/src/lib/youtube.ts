import { db, type CacheEntry } from './db';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('rocket-tube-google-token');
}

export function setGoogleToken(token: string) {
  localStorage.setItem('rocket-tube-google-token', token);
}

export function getGoogleToken(): string | null {
  return getToken();
}

export function clearGoogleToken() {
  localStorage.removeItem('rocket-tube-google-token');
}

export function hasToken(): boolean {
  return !!getToken();
}

const QUOTA_LIMIT = 10000;
const RESET_KEY = 'rocket-tube-quota-reset';

let quotaUsed = 0;
let quotaLoaded = false;

async function loadQuota() {
  if (quotaLoaded) return;
  const today = new Date().toISOString().split('T')[0];
  const stored = localStorage.getItem(RESET_KEY);
  if (stored !== today) {
    quotaUsed = 0;
    localStorage.setItem(RESET_KEY, today);
    await db.apiKeys.where('name').equals('__quota__').delete();
  } else {
    const keys = await db.apiKeys.where('name').equals('__quota__').toArray();
    if (keys.length > 0) quotaUsed = keys[0].quotaUsed;
  }
  quotaLoaded = true;
}

async function saveQuota() {
  const today = new Date().toISOString().split('T')[0];
  localStorage.setItem(RESET_KEY, today);
  const existing = await db.apiKeys.where('name').equals('__quota__').toArray();
  if (existing.length > 0) {
    await db.apiKeys.update(existing[0].id!, { quotaUsed, quotaLimit: QUOTA_LIMIT });
  } else {
    await db.apiKeys.add({ name: '__quota__', key: '', quotaUsed, quotaLimit: QUOTA_LIMIT, createdAt: new Date() });
  }
}

function costForPath(path: string): number {
  if (path.includes('/channels')) return 1;
  if (path.includes('/search')) return 100;
  if (path.includes('/videos') && path.includes('upload')) return 1600;
  if (path.includes('/videos')) return 1;
  return 10;
}

const CACHE_TTL = {
  channelStats: 300_000,
  videoList: 300_000,
  dailyViews: 1_800_000,
  subscriberGrowth: 1_800_000,
  videoRetention: 3_600_000,
};

async function withCache<T>(key: string, ttl: number, fetchFn: () => Promise<T>, force = false): Promise<T> {
  if (!force) {
    const cached = await db.cache.where('key').equals(key).first();
    if (cached && Date.now() - new Date(cached.createdAt).getTime() < ttl) {
      return cached.data as T;
    }
  }
  const data = await fetchFn();
  const existing = await db.cache.where('key').equals(key).first();
  if (existing) {
    await db.cache.update(existing.id!, { data, createdAt: new Date() });
  } else {
    await db.cache.add({ key, data, createdAt: new Date() } as CacheEntry);
  }
  return data;
}

async function analyticsFetch<T>(path: string): Promise<T> {
  const token = getToken();
  if (!token) throw new Error('Token do YouTube não encontrado.');

  const res = await fetch(`https://youtubeanalytics.googleapis.com${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 401) {
    clearGoogleToken();
    throw new Error('Token expirou.');
  }
  if (res.status === 403 || res.status === 404) {
    throw new Error('Analytics API não disponível. Ative a YouTube Analytics API no Google Cloud Console.');
  }
  if (!res.ok) {
    const body = await res.text();
    throw new Error(body || `Erro Analytics API: ${res.status}`);
  }

  return res.json();
}

async function youtubeFetch<T>(path: string, options?: RequestInit): Promise<T> {
  await loadQuota();
  const token = getToken();
  if (!token) throw new Error('Token do YouTube não encontrado. Faça login novamente.');

  const cost = costForPath(path);
  const res = await fetch(`https://www.googleapis.com${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...options?.headers,
    },
  });

  if (res.status === 401) {
    clearGoogleToken();
    throw new Error('Token do YouTube expirou. Faça login novamente.');
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(body || `Erro YouTube API: ${res.status}`);
  }

  quotaUsed += cost;
  await saveQuota();

  return res.json();
}

export interface YouTubeChannelStats {
  subscriberCount: string;
  videoCount: string;
  viewCount: string;
}

export interface YouTubeVideo {
  id: string;
  snippet: {
    title: string;
    description: string;
    tags?: string[];
    publishedAt: string;
    thumbnails: { default?: { url: string }; medium?: { url: string }; high?: { url: string } };
    categoryId: string;
  };
  statistics?: {
    viewCount: string;
    likeCount: string;
    commentCount: string;
  };
  status?: {
    privacyStatus: string;
    uploadStatus: string;
  };
}

export const youtube = {
  async getQuota(): Promise<{ used: number; limit: number; resetDate: string }> {
    await loadQuota();
    return { used: quotaUsed, limit: QUOTA_LIMIT, resetDate: localStorage.getItem(RESET_KEY) || new Date().toISOString().split('T')[0] };
  },

  async getChannelStats(force?: boolean): Promise<YouTubeChannelStats> {
    return withCache('channelStats', CACHE_TTL.channelStats, async () => {
      const data = await youtubeFetch<{ items: Array<{ statistics: YouTubeChannelStats }> }>(
        '/youtube/v3/channels?part=statistics&mine=true'
      );
      return data.items[0]?.statistics || { subscriberCount: '0', videoCount: '0', viewCount: '0' };
    }, force);
  },

  async listVideos(maxResults = 50, force?: boolean): Promise<YouTubeVideo[]> {
    return withCache(`videoList-${maxResults}`, CACHE_TTL.videoList, async () => {
      const data = await youtubeFetch<{ items: Array<{ id: { videoId: string }; snippet: YouTubeVideo['snippet'] }> }>(
        `/youtube/v3/search?forMine=true&part=snippet&type=video&maxResults=${maxResults}&order=date`
      );
      const videoIds = data.items.map(v => v.id.videoId).join(',');
      if (!videoIds) return [];
      const stats = await youtubeFetch<{ items: YouTubeVideo[] }>(
        `/youtube/v3/videos?part=snippet,statistics,status&id=${videoIds}`
      );
      return stats.items || [];
    }, force);
  },

  async getVideoStats(videoId: string): Promise<YouTubeVideo> {
    return youtubeFetch(
      `/youtube/v3/videos?part=snippet,statistics,status&id=${videoId}`
    );
  },

  async uploadVideo(
    file: File,
    metadata: { title: string; description: string; tags: string[]; privacyStatus: string; publishAt?: string },
    onProgress?: (progress: number) => void,
  ): Promise<{ id: string }> {
    await loadQuota();
    const token = getToken();
    if (!token) throw new Error('Token do YouTube não encontrado');

    const metadataBody: Record<string, unknown> = {
      snippet: { title: metadata.title, description: metadata.description, tags: metadata.tags },
      status: { privacyStatus: metadata.privacyStatus },
    };

    if (metadata.publishAt) {
      (metadataBody.status as Record<string, unknown>).publishAt = metadata.publishAt;
    }

    const form = new FormData();
    const metadataBlob = new Blob([JSON.stringify(metadataBody)], { type: 'application/json' });
    form.append('metadata', metadataBlob);
    form.append('file', file);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', 'https://www.googleapis.com/upload/youtube/v3/videos?part=snippet,status&uploadType=multipart');
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onload = async () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          quotaUsed += 1600;
          await saveQuota();
          resolve(JSON.parse(xhr.responseText));
        } else {
          if (xhr.status === 401) clearGoogleToken();
          try {
            const err = JSON.parse(xhr.responseText);
            reject(new Error(err.error?.message || 'Falha no upload'));
          } catch {
            reject(new Error(`Falha no upload: ${xhr.status}`));
          }
        }
      };

      xhr.onerror = () => reject(new Error('Erro de rede no upload'));
      xhr.send(form);
    });
  },

  async updateVideo(
    videoId: string,
    metadata: { title: string; description: string; tags: string[]; category?: string },
  ): Promise<void> {
    const body: Record<string, unknown> = {
      id: videoId,
      snippet: { title: metadata.title, description: metadata.description, tags: metadata.tags },
    };
    if (metadata.category) {
      (body.snippet as Record<string, unknown>).categoryId = metadata.category;
    }
    await youtubeFetch('/youtube/v3/videos?part=snippet', {
      method: 'PUT',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    });
  },

  async getAnalyticsReport(
    metrics: string,
    dimensions = 'day',
    startDate?: string,
    endDate?: string,
    filters?: string,
  ): Promise<{ rows?: string[][]; columnHeaders: { name: string }[] }> {
    const end = endDate || new Date().toISOString().split('T')[0];
    const start = startDate || new Date(Date.now() - 90 * 86400000).toISOString().split('T')[0];
    const base = `/v2/reports?ids=channel==MINE&startDate=${start}&endDate=${end}&metrics=${metrics}&dimensions=${dimensions}`;
    const url = filters ? `${base}&filters=${filters}` : base;
    return analyticsFetch(url);
  },

  async getDailyViews(force?: boolean): Promise<{ date: string; views: number }[]> {
    return withCache('dailyViews', CACHE_TTL.dailyViews, async () => {
      const data = await this.getAnalyticsReport('views,likes,subscribersGained,subscribersLost');
      return (data.rows || []).map(r => ({
        date: r[0],
        views: parseInt(r[1]) || 0,
      }));
    }, force);
  },

  async getSubscriberGrowth(force?: boolean): Promise<{ date: string; gained: number; lost: number }[]> {
    return withCache('subGrowth', CACHE_TTL.subscriberGrowth, async () => {
      const data = await this.getAnalyticsReport('subscribersGained,subscribersLost');
      return (data.rows || []).map(r => ({
        date: r[0],
        gained: parseInt(r[1]) || 0,
        lost: parseInt(r[2]) || 0,
      }));
    }, force);
  },

  async getVideoRetention(videoId: string, force?: boolean): Promise<{ duration: number; percentage: number } | null> {
    return withCache(`retention-${videoId}`, CACHE_TTL.videoRetention, async () => {
      const data = await this.getAnalyticsReport(
        'averageViewDuration,averageViewPercentage',
        'video',
        undefined, undefined,
        `video==${videoId}`,
      );
      if (!data.rows?.length) return null;
      return {
        duration: parseFloat(data.rows[0][1]) || 0,
        percentage: parseFloat(data.rows[0][2]) || 0,
      };
    }, force);
  },
};
