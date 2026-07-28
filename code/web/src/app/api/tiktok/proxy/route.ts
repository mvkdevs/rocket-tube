import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { path, method, body: requestBody } = await request.json();
    const authHeader = request.headers.get('Authorization');

    if (!path) {
      return NextResponse.json({ error: 'path is required' }, { status: 400 });
    }

    const url = `https://open.tiktokapis.com/v2${path}`;

    const fetchOptions: RequestInit = {
      method: method || 'POST',
      headers: {
        'Authorization': authHeader || '',
        'Content-Type': 'application/json',
      },
    };

    if (requestBody && method !== 'GET') {
      fetchOptions.body = JSON.stringify(requestBody);
    }

    const res = await fetch(url, fetchOptions);
    const text = await res.text();

    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      // TikTok sometimes returns HTML error pages (e.g. wrong path, 404)
      return NextResponse.json(
        { error: `tiktok_non_json_response`, status: res.status, body: text.slice(0, 2000) },
        { status: res.status },
      );
    }

    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro desconhecido no proxy TikTok';
    console.error('[TIKTOK PROXY] Erro:', err);
    return NextResponse.json({ error: `proxy_error: ${message}` }, { status: 500 });
  }
}
