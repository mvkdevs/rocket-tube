const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('rocket-tube-token');
}

export function setToken(token: string) {
  localStorage.setItem('rocket-tube-token', token);
}

export function clearToken() {
  localStorage.removeItem('rocket-tube-token');
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    clearToken();
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(body || res.statusText);
  }

  return res.json();
}

export const api = {
  auth: {
    googleLogin(idToken: string) {
      return request<{ accessToken: string; user: { id: string; email: string; name: string; picture: string } }>(
        '/auth/google',
        { method: 'POST', body: JSON.stringify({ idToken }) },
      );
    },
    googleCodeLogin(code: string) {
      return request<{ accessToken: string; user: { id: string; email: string; name: string; picture: string } }>(
        '/auth/google/code',
        { method: 'POST', body: JSON.stringify({ code }) },
      );
    },
  },
  apiKeys: {
    list() {
      return request<Array<{ id: string; keyPrefix: string; isActive: boolean; createdAt: string }>>('/api-keys');
    },
    create(youtubeApiKey: string) {
      return request<{ id: string; keyPrefix: string; isActive: boolean; createdAt: string }>(
        '/api-keys',
        { method: 'POST', body: JSON.stringify({ youtubeApiKey }) },
      );
    },
    remove(id: string) {
      return request<void>(`/api-keys/${id}`, { method: 'DELETE' });
    },
    validate(id: string) {
      return request<{ isValid: boolean; channelId?: string; channelName?: string; error?: string }>(
        `/api-keys/${id}/validate`,
      );
    },
  },
  videos: {
    list() {
      return request<Array<{
        id: string; title: string; description: string; tags: string[];
        status: string; filename: string | null; fileSize: number | null;
        mimeType: string | null; scheduledAt: string | null;
        uploadedAt: string | null; createdAt: string; updatedAt: string;
      }>>('/videos');
    },
    create(data: { title: string; description?: string; tags?: string[]; scheduledAt?: string }) {
      return request<{ id: string }>('/videos', { method: 'POST', body: JSON.stringify(data) });
    },
    update(id: string, data: { title?: string; description?: string; tags?: string[] }) {
      return request<{ id: string }>(`/videos/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
    },
    remove(id: string) {
      return request<void>(`/videos/${id}`, { method: 'DELETE' });
    },
    batchCreate(videos: Array<{ title: string; description?: string; tags?: string[] }>) {
      return request<Array<{ id: string; title: string }>>('/videos/batch', { method: 'POST', body: JSON.stringify({ videos }) });
    },
    batchUpdate(videos: Array<{ id: string; title?: string; description?: string; tags?: string[] }>) {
      return request<Array<{ id: string; title: string }>>('/videos/batch', { method: 'PATCH', body: JSON.stringify({ videos }) });
    },
  },
  schedule: {
    list() {
      return request<Array<{
        id: string; name: string; frequency: string;
        weekDays: string | null; intervalDays: number | null;
        time: string; timezone: string; isActive: boolean;
        createdAt: string;
      }>>('/schedule-rules');
    },
    create(data: { name: string; frequency: string; weekDays?: string; intervalDays?: number; time: string; timezone?: string }) {
      return request<{ id: string }>('/schedule-rules', { method: 'POST', body: JSON.stringify(data) });
    },
    update(id: string, data: { name?: string; frequency?: string; weekDays?: string; intervalDays?: number; time?: string; isActive?: boolean }) {
      return request<{ id: string }>(`/schedule-rules/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
    },
    remove(id: string) {
      return request<void>(`/schedule-rules/${id}`, { method: 'DELETE' });
    },
    apply(id: string, count?: number) {
      return request<Array<{ id: string; title: string; scheduledAt: string; status: string }>>(`/schedule-rules/${id}/apply`, { method: 'POST', body: JSON.stringify({ count }) });
    },
    timeline() {
      return request<Array<{ date: string; videos: Array<{ id: string; title: string; status: string; scheduledAt: string }> }>>('/schedule-rules/timeline');
    },
  },
};
