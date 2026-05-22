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

async function youtubeFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getToken();
  if (!token) throw new Error('Token do YouTube não encontrado. Faça login novamente.');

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
  async getChannelStats(): Promise<YouTubeChannelStats> {
    const data = await youtubeFetch<{ items: Array<{ statistics: YouTubeChannelStats }> }>(
      '/youtube/v3/channels?part=statistics&mine=true'
    );
    return data.items[0]?.statistics || { subscriberCount: '0', videoCount: '0', viewCount: '0' };
  },

  async listVideos(maxResults = 50): Promise<YouTubeVideo[]> {
    const data = await youtubeFetch<{ items: Array<{ id: { videoId: string }; snippet: YouTubeVideo['snippet'] }> }>(
      `/youtube/v3/search?forMine=true&part=snippet&type=video&maxResults=${maxResults}&order=date`
    );
    const videoIds = data.items.map(v => v.id.videoId).join(',');

    if (!videoIds) return [];

    const stats = await youtubeFetch<{ items: YouTubeVideo[] }>(
      `/youtube/v3/videos?part=snippet,statistics,status&id=${videoIds}`
    );
    return stats.items || [];
  },

  async getVideoStats(videoId: string): Promise<YouTubeVideo> {
    return youtubeFetch(
      `/youtube/v3/videos?part=snippet,statistics,status&id=${videoId}`
    );
  },

  async uploadVideo(
    file: File,
    metadata: { title: string; description: string; tags: string[]; privacyStatus: string },
    onProgress?: (progress: number) => void,
  ): Promise<{ id: string }> {
    const token = getToken();
    if (!token) throw new Error('Token do YouTube não encontrado');

    const metadataBody = {
      snippet: { title: metadata.title, description: metadata.description, tags: metadata.tags },
      status: { privacyStatus: metadata.privacyStatus },
    };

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
};
