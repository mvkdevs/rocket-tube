import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      return NextResponse.redirect(
        new URL('/settings?tiktok=error&reason=' + error, request.url)
      );
    }

    if (!code) {
      return NextResponse.redirect(
        new URL('/settings?tiktok=error&reason=no_code', request.url)
      );
    }

    const clientKey = process.env.TIKTOK_CLIENT_KEY;
    const clientSecret = process.env.TIKTOK_CLIENT_SECRET;

    if (!clientKey) {
      return NextResponse.json({ error: 'TIKTOK_CLIENT_KEY não configurado' }, { status: 500 });
    }
    if (!clientSecret) {
      return NextResponse.json({ error: 'TIKTOK_CLIENT_SECRET não configurado' }, { status: 500 });
    }

    const redirectUri = `${new URL(request.url).origin}/api/auth/tiktok/callback`;

    const params = new URLSearchParams({
      client_key: clientKey,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    });

    const tokenRes = await fetch('https://open-api.tiktok.com/oauth/access_token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });

    const tokenData = await tokenRes.json();

    if (!tokenRes.ok || tokenData.error?.code !== 'ok') {
      return NextResponse.redirect(
        new URL(`/settings?tiktok=error&reason=${encodeURIComponent(tokenData.error?.message || 'Token exchange failed')}`, request.url)
      );
    }

    const { access_token, refresh_token } = tokenData.data;

    const userRes = await fetch('https://open-api.tiktok.com/oauth/userinfo/', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const userData = await userRes.json();

    const user = userData.data?.user || {};

    return NextResponse.redirect(
      new URL(
        `/settings?tiktok=success&token=${access_token}&refresh=${refresh_token || ''}&userId=${encodeURIComponent(user.open_id || user.id || '')}&userName=${encodeURIComponent(user.display_name || user.name || 'TikTok User')}&userAvatar=${encodeURIComponent(user.avatar_url || '')}`,
        request.url
      )
    );
  } catch {
    return NextResponse.redirect(
      new URL('/settings?tiktok=error&reason=server_error', request.url)
    );
  }
}
