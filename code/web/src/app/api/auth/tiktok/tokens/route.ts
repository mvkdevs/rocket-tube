import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { code, codeVerifier } = await request.json();

    if (!code) {
      return NextResponse.json({ success: false, error: 'no_code' }, { status: 400 });
    }
    if (!codeVerifier) {
      return NextResponse.json({ success: false, error: 'no_verifier' }, { status: 400 });
    }

    const clientKey = process.env.TIKTOK_CLIENT_KEY;
    const clientSecret = process.env.TIKTOK_CLIENT_SECRET;

    if (!clientKey) {
      return NextResponse.json({ success: false, error: 'TIKTOK_CLIENT_KEY não configurado' }, { status: 500 });
    }
    if (!clientSecret) {
      return NextResponse.json({ success: false, error: 'TIKTOK_CLIENT_SECRET não configurado' }, { status: 500 });
    }

    // ⚠️ WORKAROUND: Forçado para localhost (ngrok). Reverter para `${new URL(request.url).origin}/auth/tiktok/callback`
    const redirectUri = process.env.TIKTOK_REDIRECT_URI || `${new URL(request.url).origin}/auth/tiktok/callback`;
    const params = new URLSearchParams({
      client_key: clientKey,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
    });

    console.log('[TIKTOK TOKENS] Trocando code por tokens...');
    const tokenRes = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });

    const tokenData = await tokenRes.json();

    if (!tokenRes.ok || tokenData.error) {
      return NextResponse.json({
        success: false,
        error: tokenData.error_description || tokenData.error || 'Token exchange failed',
      }, { status: 400 });
    }

    const { access_token, refresh_token, open_id } = tokenData;

    console.log('[TIKTOK TOKENS] Buscando user info...');
    const userRes = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,avatar_url', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const userData = await userRes.json();
    const user = userData?.data?.user || {};

    return NextResponse.json({
      success: true,
      accessToken: access_token,
      refreshToken: refresh_token || '',
      userId: open_id || user.open_id || user.id || '',
      userName: user.display_name || user.name || 'TikTok User',
      userAvatar: user.avatar_url || user.avatar || '',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro desconhecido';
    console.error('[TIKTOK TOKENS] Erro:', err);
    return NextResponse.json({ success: false, error: `server_error: ${message}` }, { status: 500 });
  }
}
