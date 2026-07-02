import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { refreshToken } = await request.json();

    if (!refreshToken) {
      return NextResponse.json({ error: 'Refresh token não enviado' }, { status: 400 });
    }

    const clientKey = process.env.TIKTOK_CLIENT_KEY;
    const clientSecret = process.env.TIKTOK_CLIENT_SECRET;

    if (!clientKey || !clientSecret) {
      return NextResponse.json({ error: 'TikTok credentials não configuradas' }, { status: 500 });
    }

    const params = new URLSearchParams({
      client_key: clientKey,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    });

    const res = await fetch('https://open-api.tiktok.com/oauth/refresh_token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });

    const data = await res.json();

    if (!res.ok || data.error?.code !== 'ok') {
      return NextResponse.json({
        error: data.error?.message || 'Falha ao renovar token TikTok',
      }, { status: 400 });
    }

    return NextResponse.json({
      accessToken: data.data.access_token,
      refreshToken: data.data.refresh_token || refreshToken,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro interno desconhecido';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
