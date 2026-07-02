'use client';

export interface TikTokUser {
  id: string;
  name: string;
  avatar: string;
}

export interface TikTokVideo {
  id: string;
  title: string;
  coverUrl: string;
  status: string;
  createTime: string;
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('rocket-tube-tiktok-token');
}

function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('rocket-tube-tiktok-refresh');
}

export function setTikTokToken(token: string, refresh?: string) {
  localStorage.setItem('rocket-tube-tiktok-token', token);
  if (refresh) localStorage.setItem('rocket-tube-tiktok-refresh', refresh);
}

export function setTikTokUser(user: TikTokUser) {
  localStorage.setItem('rocket-tube-tiktok-user', JSON.stringify(user));
}

export function getTikTokUser(): TikTokUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('rocket-tube-tiktok-user');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function clearTikTokToken() {
  localStorage.removeItem('rocket-tube-tiktok-token');
  localStorage.removeItem('rocket-tube-tiktok-refresh');
  localStorage.removeItem('rocket-tube-tiktok-user');
}

export function hasTikTokToken(): boolean {
  return !!getToken();
}

const TIKTOK_API_BASE = 'https://open-api.tiktok.com';

class TikTokError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = 'TikTokError';
    this.code = code;
  }
}

async function tiktokFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getToken();
  if (!token) throw new TikTokError('Token do TikTok não encontrado. Conecte sua conta.', 'NO_TOKEN');

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${TIKTOK_API_BASE}${path}`, {
        ...options,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      const body = await res.json();

      if (body.error?.code === 'access_token_expired' || body.error?.code === 'token_expired') {
        const refreshed = await attemptRefresh();
        if (refreshed) return tiktokFetch<T>(path, options);
        clearTikTokToken();
        throw new TikTokError('Sessão TikTok expirada. Conecte novamente.', 'TOKEN_EXPIRED');
      }

      if (!res.ok || (body.error && body.error.code !== 'ok')) {
        const message = body.error?.message || `Erro TikTok API: ${res.status}`;
        const code = body.error?.code || 'API_ERROR';
        if (res.status === 429) {
          if (attempt < 2) {
            await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
            continue;
          }
          throw new TikTokError('Muitas requisições para TikTok API.', 'RATE_LIMIT');
        }
        if (res.status >= 500) {
          if (attempt < 2) {
            await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
            continue;
          }
          throw new TikTokError(`TikTok API retornou erro interno (${res.status}).`, 'SERVER_ERROR');
        }
        throw new TikTokError(message, code);
      }
      return body;
    } catch (err) {
      if (err instanceof TikTokError && err.code !== 'RATE_LIMIT' && err.code !== 'SERVER_ERROR') throw err;
      if (attempt === 2) throw err;
      await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
    }
  }

  throw new TikTokError('Erro desconhecido ao conectar com TikTok API', 'UNKNOWN');
}

async function attemptRefresh(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  try {
    const res = await fetch('/api/auth/tiktok/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) return false;

    const data = await res.json();
    setTikTokToken(data.accessToken, data.refreshToken || refreshToken);
    return true;
  } catch {
    return false;
  }
}

export const tiktok = {
  getRedirectUrl(): string {
    const clientKey = process.env.NEXT_PUBLIC_TIKTOK_CLIENT_KEY;
    if (!clientKey) throw new TikTokError('TIKTOK_CLIENT_KEY não configurado.', 'NO_CONFIG');

    const redirectUri = `${window.location.origin}/api/auth/tiktok/callback`;
    const scopes = ['user.info.basic', 'video.upload', 'video.publish'];

    const params = new URLSearchParams({
      client_key: clientKey,
      response_type: 'code',
      scope: scopes.join(','),
      redirect_uri: redirectUri,
    });

    return `https://www.tiktok.com/v2/auth/authorize/?${params}`;
  },

  async getUserInfo(): Promise<TikTokUser> {
    const data = await tiktokFetch<{ data: { user: TikTokUser } }>('/oauth/userinfo/');
    return data.data.user;
  },

  async uploadVideo(
    file: File,
    metadata: { title: string; description: string; privacyLevel?: string },
    onProgress?: (progress: number) => void,
  ): Promise<{ id: string }> {
    const initRes = await tiktokFetch<{ data: { upload_url: string; publish_id: string } }>('/video/init_upload/', {
      method: 'POST',
      body: JSON.stringify({
        source: 'FILE_UPLOAD',
        size: file.size,
      }),
    });

    const { upload_url, publish_id } = initRes.data;

    const xhr = new XMLHttpRequest();

    await new Promise<void>((resolve, reject) => {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      });
      xhr.addEventListener('load', () => resolve());
      xhr.addEventListener('error', () => reject(new TikTokError('Falha no upload do vídeo para TikTok.', 'UPLOAD_FAILED')));
      xhr.open('PUT', upload_url);
      xhr.setRequestHeader('Content-Type', file.type || 'video/mp4');
      xhr.send(file);
    });

    const publishRes = await tiktokFetch<{ data: { video_id: string } }>('/video/publish/', {
      method: 'POST',
      body: JSON.stringify({
        publish_id,
        source: 'FILE_UPLOAD',
        video_info: {
          title: metadata.title,
          description: metadata.description,
          privacy_level: metadata.privacyLevel || 'PUBLIC',
        },
      }),
    });

    return { id: publishRes.data.video_id };
  },

  async listVideos(maxCount = 20): Promise<TikTokVideo[]> {
    const data = await tiktokFetch<{ data: { videos: TikTokVideo[] } }>(`/video/list/?max_count=${maxCount}`);
    return data.data.videos;
  },

  async getVideoStats(videoId: string): Promise<{ viewCount: number; likeCount: number; commentCount: number; shareCount: number }> {
    const data = await tiktokFetch<{ data: { stats: { view_count: number; like_count: number; comment_count: number; share_count: number } } }>(`/video/data/?video_id=${videoId}`);
    return {
      viewCount: data.data.stats.view_count,
      likeCount: data.data.stats.like_count,
      commentCount: data.data.stats.comment_count,
      shareCount: data.data.stats.share_count,
    };
  },
};
