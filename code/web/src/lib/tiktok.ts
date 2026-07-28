'use client';

export interface TikTokUser {
  id: string;
  name: string;
  avatar: string;
  // Campos retornados pela TikTok API via /v2/user/info/
  open_id?: string;
  display_name?: string;
  avatar_url?: string;
}

export interface TikTokVideo {
  id: string;
  title: string;
  coverUrl: string;
  status: string;
  createTime: string;
}

function generateCodeVerifier(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const array = new Uint8Array(64);
  crypto.getRandomValues(array);
  return Array.from(array, byte => chars[byte % chars.length]).join('');
}

async function generateCodeChallenge(verifier: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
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

const TIKTOK_API_BASE = 'https://open.tiktokapis.com/v2';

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

  // Extract method and body from options to send through proxy
  const method = options?.method || 'POST';
  let requestBody: unknown = undefined;
  if (options?.body && typeof options.body === 'string') {
    try { requestBody = JSON.parse(options.body); } catch { requestBody = options.body; }
  }

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const proxyRes = await fetch('/api/tiktok/proxy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          path,
          method,
          body: requestBody,
        }),
      });

      const body = await proxyRes.json();

      if (body.error?.code === 'access_token_expired' || body.error?.code === 'token_expired') {
        const refreshed = await attemptRefresh();
        if (refreshed) return tiktokFetch<T>(path, options);
        clearTikTokToken();
        throw new TikTokError('Sessão TikTok expirada. Conecte novamente.', 'TOKEN_EXPIRED');
      }

      if (!proxyRes.ok || (body.error && body.error.code !== 'ok')) {
        const message = body.error?.message || `Erro TikTok API: ${proxyRes.status}`;
        const code = body.error?.code || 'API_ERROR';
        if (proxyRes.status === 429) {
          if (attempt < 2) {
            await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
            continue;
          }
          throw new TikTokError('Muitas requisições para TikTok API.', 'RATE_LIMIT');
        }
        if (proxyRes.status >= 500) {
          if (attempt < 2) {
            await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
            continue;
          }
          throw new TikTokError(`TikTok API retornou erro interno (${proxyRes.status}).`, 'SERVER_ERROR');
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
  async getRedirectUrl(): Promise<string> {
    const clientKey = process.env.NEXT_PUBLIC_TIKTOK_CLIENT_KEY;
    if (!clientKey) throw new TikTokError('TIKTOK_CLIENT_KEY não configurado.', 'NO_CONFIG');

    const codeVerifier = generateCodeVerifier();
    const codeChallenge = await generateCodeChallenge(codeVerifier);

    sessionStorage.setItem('tiktok_code_verifier', codeVerifier);

    const redirectUri = process.env.NEXT_PUBLIC_TIKTOK_REDIRECT_URI || `${window.location.origin}/auth/tiktok/callback`;
    const scopes = ['user.info.basic', 'video.upload', 'video.publish'];

    const params = new URLSearchParams({
      client_key: clientKey,
      response_type: 'code',
      scope: scopes.join(','),
      redirect_uri: redirectUri,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    });

    return `https://www.tiktok.com/v2/auth/authorize/?${params}`;
  },

  async getUserInfo(): Promise<TikTokUser> {
    const data = await tiktokFetch<{ data: { user: TikTokUser } }>('/user/info/?fields=open_id,display_name,avatar_url');
    const user = data.data.user;
    return {
      id: user.open_id || user.id,
      name: user.display_name || user.name,
      avatar: user.avatar_url || user.avatar,
    };
  },

  async uploadVideo(
    file: File,
    metadata: { title: string; description: string; privacyLevel?: string },
    onProgress?: (progress: number) => void,
  ): Promise<{ id: string; publishId: string }> {
    // TikTok exige chunking multi-parte apenas para arquivos > 64MB
    const SIXTY_FOUR_MB = 64 * 1024 * 1024;
    const useChunking = file.size > SIXTY_FOUR_MB;
    const chunkSize = useChunking ? 10_485_760 : file.size; // 10 MiB ou 1 chunk
    const totalChunkCount = useChunking ? Math.ceil(file.size / chunkSize) : 1;

    // Usa Inbox Upload (funciona sem audit) em vez de Direct Post
    const initRes = await tiktokFetch<{ data: { upload_url: string; publish_id: string } }>(
      '/post/publish/inbox/video/init/',
      {
        method: 'POST',
        body: JSON.stringify({
          source_info: {
            source: 'FILE_UPLOAD',
            video_size: file.size,
            chunk_size: chunkSize,
            total_chunk_count: totalChunkCount,
          },
        }),
      },
    );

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
      xhr.setRequestHeader('Content-Range', `bytes 0-${file.size - 1}/${file.size}`);
      xhr.send(file);
    });

    return { id: publish_id, publishId: publish_id };
  },

  async checkPublishStatus(publishId: string): Promise<{ status: string; videoId?: string }> {
    const data = await tiktokFetch<{ data: { status: string; video_id?: string } }>(
      '/post/publish/status/fetch/',
      {
        method: 'POST',
        body: JSON.stringify({ publish_id: publishId }),
      },
    );
    return { status: data.data.status, videoId: data.data.video_id };
  },

  async listVideos(maxCount = 20): Promise<TikTokVideo[]> {
    const data = await tiktokFetch<{ data: { videos: TikTokVideo[] } }>('/video/list/', {
      method: 'POST',
      body: JSON.stringify({ max_count: maxCount }),
    });
    return data.data.videos;
  },

  async getVideoStats(videoId: string): Promise<{ viewCount: number; likeCount: number; commentCount: number; shareCount: number }> {
    const data = await tiktokFetch<{ data: { videos: Array<{ stats: { view_count: number; like_count: number; comment_count: number; share_count: number } }> } }>('/video/query/', {
      method: 'POST',
      body: JSON.stringify({ filters: { video_ids: [videoId] } }),
    });
    const video = data.data.videos?.[0];
    if (!video) throw new TikTokError('Vídeo TikTok não encontrado.', 'NOT_FOUND');
    return {
      viewCount: video.stats.view_count,
      likeCount: video.stats.like_count,
      commentCount: video.stats.comment_count,
      shareCount: video.stats.share_count,
    };
  },
};
