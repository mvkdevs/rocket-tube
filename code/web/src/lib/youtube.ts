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

export function hasGoogleAccount(): boolean {
  return !!getToken();
}

class YouTubeError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = 'YouTubeError';
    this.code = code;
  }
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
  if (!token) throw new YouTubeError('Token do YouTube não encontrado.', 'NO_TOKEN');

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`https://youtubeanalytics.googleapis.com${path}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        clearGoogleToken();
        throw new YouTubeError('Sessão expirada. Faça login novamente.', 'TOKEN_EXPIRED');
      }

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const apiError = body?.error;
        const message = apiError?.message || `Erro Analytics API: ${res.status}`;
        const reason = apiError?.errors?.[0]?.reason;

        if (res.status === 403) {
          throw new YouTubeError('YouTube Analytics API não disponível. Ative a API no Google Cloud Console.', 'ANALYTICS_DISABLED');
        }
        if (res.status === 429) {
          if (attempt < 2) {
            await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
            continue;
          }
          throw new YouTubeError('Muitas requisições à YouTube Analytics API. Aguarde e tente novamente.', 'RATE_LIMIT');
        }
        if (res.status >= 500) {
          if (attempt < 2) {
            await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
            continue;
          }
          throw new YouTubeError(`Analytics API retornou erro interno (${res.status}). Tente novamente mais tarde.`, 'SERVER_ERROR');
        }

        throw new YouTubeError(message, reason || 'ANALYTICS_ERROR');
      }

      return res.json();
    } catch (err) {
      if (err instanceof YouTubeError && err.code !== 'RATE_LIMIT' && err.code !== 'SERVER_ERROR') throw err;
      if (attempt === 2) throw err;
      await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
    }
  }

  throw new YouTubeError('Erro desconhecido ao conectar com YouTube Analytics API', 'UNKNOWN');
}

async function youtubeFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getToken();
  if (!token) throw new YouTubeError('Token do YouTube não encontrado. Faça login novamente.', 'NO_TOKEN');

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`https://www.googleapis.com${path}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          ...options?.headers,
        },
      });

      if (res.status === 401) {
        clearGoogleToken();
        throw new YouTubeError('Sessão expirada. Faça login novamente.', 'TOKEN_EXPIRED');
      }

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const apiError = body?.error;
        const message = apiError?.message || `Erro YouTube API: ${res.status}`;
        const reason = apiError?.errors?.[0]?.reason;

        if (res.status === 403 && reason === 'quotaExceeded') {
          throw new YouTubeError('Cota da API YouTube excedida. Aguarde o reset ou aumente seu limite no Google Cloud Console.', 'QUOTA_EXCEEDED');
        }
        if (res.status === 429) {
          if (attempt < 2) {
            await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
            continue;
          }
          throw new YouTubeError('Muitas requisições à API YouTube. Aguarde alguns instantes e tente novamente.', 'RATE_LIMIT');
        }
        if (res.status >= 500) {
          if (attempt < 2) {
            await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
            continue;
          }
          throw new YouTubeError(`YouTube API retornou erro interno (${res.status}). Tente novamente mais tarde.`, 'SERVER_ERROR');
        }

        throw new YouTubeError(message, reason || 'API_ERROR');
      }

      return res.json();
    } catch (err) {
      if (err instanceof YouTubeError && err.code !== 'RATE_LIMIT' && err.code !== 'SERVER_ERROR') throw err;
      if (attempt === 2) throw err;
      await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
    }
  }

  throw new YouTubeError('Erro desconhecido ao conectar com YouTube API', 'UNKNOWN');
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
    liveBroadcastContent?: string;
  };
  contentDetails?: {
    duration: string;
    dimension: string;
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
  async getChannelStats(force?: boolean): Promise<YouTubeChannelStats> {
    return withCache('channelStats', CACHE_TTL.channelStats, async () => {
      const data = await youtubeFetch<{ items: Array<{ statistics: YouTubeChannelStats }> }>(
        '/youtube/v3/channels?part=statistics&mine=true'
      );
      return data.items[0]?.statistics || { subscriberCount: '0', videoCount: '0', viewCount: '0' };
    }, force);
  },

  async listVideos(maxResults = 50, force?: boolean): Promise<YouTubeVideo[]> {
    const key = `videoList-${maxResults}`;
    return withCache(key, CACHE_TTL.videoList, async () => {
      const url = `/youtube/v3/search?forMine=true&part=snippet&type=video&maxResults=${maxResults}&order=date`;
      const data = await youtubeFetch<{ items: Array<{ id: { videoId: string }; snippet: YouTubeVideo['snippet'] }> }>(url);
      const videoIds = data.items.map(v => v.id.videoId).join(',');
      if (!videoIds) return [];
      const stats = await youtubeFetch<{ items: YouTubeVideo[] }>(
        `/youtube/v3/videos?part=snippet,statistics,status,contentDetails&id=${videoIds}`
      );
      return stats.items || [];
    }, force);
  },

  /** Retorna o ID da playlist de uploads do canal (cached 1h). */
  async getUploadsPlaylistId(): Promise<string> {
    return withCache('uploadsPlaylistId', 3_600_000, async () => {
      const data = await youtubeFetch<{ items: Array<{ contentDetails: { relatedPlaylists: { uploads: string } } }> }>(
        '/youtube/v3/channels?part=contentDetails&mine=true'
      );
      return data.items[0]?.contentDetails?.relatedPlaylists?.uploads ?? '';
    });
  },

  /** Busca vídeos publicados num mês específico via playlistItems (sem restrição de forMine). */
  async listVideosByMonth(year: number, month: number): Promise<YouTubeVideo[]> {
    const cacheKey = `videosByMonth-${year}-${month}`;
    return withCache(cacheKey, CACHE_TTL.videoList, async () => {
      const start = new Date(year, month, 1);          // 1º dia do mês
      const end   = new Date(year, month + 1, 0, 23, 59, 59); // último momento do mês

      const playlistId = await this.getUploadsPlaylistId();
      if (!playlistId) return [];

      const allIds: string[] = [];
      let pageToken: string | undefined = undefined;
      let reachedBefore = false;

      // Pagina até cobrir o mês inteiro ou ultrapassar o início
      type PlaylistPage = {
        items: Array<{ snippet: { resourceId: { videoId: string }; publishedAt: string } }>;
        nextPageToken?: string;
      };

      do {
        const pageUrl = `/youtube/v3/playlistItems?part=snippet&playlistId=${playlistId}&maxResults=50${pageToken ? `&pageToken=${pageToken}` : ''}`;
        const page: PlaylistPage = await youtubeFetch<PlaylistPage>(pageUrl);

        for (const item of page.items) {
          const publishedAt = new Date(item.snippet.publishedAt);
          if (publishedAt > end) continue;
          if (publishedAt < start) { reachedBefore = true; break; }
          allIds.push(item.snippet.resourceId.videoId);
        }

        pageToken = reachedBefore ? undefined : page.nextPageToken;
      } while (pageToken && !reachedBefore);

      if (!allIds.length) return [];

      // Busca detalhes dos vídeos encontrados (em blocos de 50)
      const chunks: YouTubeVideo[] = [];
      for (let i = 0; i < allIds.length; i += 50) {
        const ids = allIds.slice(i, i + 50).join(',');
        const stats = await youtubeFetch<{ items: YouTubeVideo[] }>(
          `/youtube/v3/videos?part=snippet,statistics,status,contentDetails&id=${ids}`
        );
        chunks.push(...(stats.items || []));
      }
      return chunks;
    });
  },

  async getVideoStats(videoId: string): Promise<YouTubeVideo> {
    return youtubeFetch(
      `/youtube/v3/videos?part=snippet,statistics,status&id=${videoId}`
    );
  },

  async uploadVideo(
    file: File,
    metadata: { title: string; description: string; tags: string[]; privacyStatus: string; publishAt?: string; categoryId?: string },
    onProgress?: (progress: number) => void,
  ): Promise<{ id: string }> {
    const token = getToken();
    if (!token) throw new YouTubeError('Token do YouTube não encontrado', 'NO_TOKEN');

    const metadataBody: Record<string, unknown> = {
      snippet: { title: metadata.title, description: metadata.description, tags: metadata.tags },
      status: { privacyStatus: metadata.privacyStatus },
    };

    if (metadata.categoryId) {
      (metadataBody.snippet as Record<string, unknown>).categoryId = metadata.categoryId;
    }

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

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(JSON.parse(xhr.responseText));
        } else {
          if (xhr.status === 401) clearGoogleToken();
          try {
            const err = JSON.parse(xhr.responseText);
            console.error('YouTube API upload error:', err);
            const apiError = err.error;
            const message = apiError?.message || 'Falha no upload';
            const reason = apiError?.errors?.[0]?.reason;
            reject(new YouTubeError(message, reason || 'UPLOAD_ERROR'));
          } catch {
            reject(new YouTubeError(`Falha no upload: ${xhr.status}`, 'UPLOAD_ERROR'));
          }
        }
      };

      xhr.onerror = () => reject(new YouTubeError('Erro de rede no upload', 'NETWORK_ERROR'));
      xhr.send(form);
    });
  },

  async updateVideo(
    videoId: string,
    metadata: { title: string; description: string; tags: string[]; category?: string; publishAt?: string },
  ): Promise<void> {
    const body: Record<string, unknown> = {
      id: videoId,
      snippet: { title: metadata.title, description: metadata.description, tags: metadata.tags },
    };
    if (metadata.category) {
      (body.snippet as Record<string, unknown>).categoryId = metadata.category;
    }
    if (metadata.publishAt) {
      (body as Record<string, unknown>).status = { privacyStatus: 'private', publishAt: metadata.publishAt };
    }
    await youtubeFetch('/youtube/v3/videos?part=snippet,status', {
      method: 'PUT',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    });
  },

  async setThumbnail(videoId: string, file: File): Promise<void> {
    const token = getToken();
    if (!token) throw new YouTubeError('Token do YouTube não encontrado', 'NO_TOKEN');

    const form = new FormData();
    form.append('file', file);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${videoId}`);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          if (xhr.status === 401) clearGoogleToken();
          try {
            const err = JSON.parse(xhr.responseText);
            reject(new YouTubeError(err.error?.message || 'Falha na thumbnail', 'THUMBNAIL_ERROR'));
          } catch {
            reject(new YouTubeError(`Falha na thumbnail: ${xhr.status}`, 'THUMBNAIL_ERROR'));
          }
        }
      };

      xhr.onerror = () => reject(new YouTubeError('Erro de rede na thumbnail', 'NETWORK_ERROR'));
      xhr.send(form);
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
