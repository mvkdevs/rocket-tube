import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json({ error: 'Código de autorização não enviado' }, { status: 400 });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

    if (!clientId) {
      return NextResponse.json({ error: 'GOOGLE_CLIENT_ID não configurado no servidor' }, { status: 500 });
    }
    if (!clientSecret) {
      return NextResponse.json({ error: 'GOOGLE_CLIENT_SECRET não configurado no servidor' }, { status: 500 });
    }

    const params = new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: 'postmessage',
      grant_type: 'authorization_code',
    });

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });

    const tokens = await tokenRes.json();

    if (!tokenRes.ok) {
      return NextResponse.json({
        error: tokens.error_description || tokens.error || 'Falha na troca do código',
        details: tokens,
      }, { status: 400 });
    }

    if (!tokens.access_token) {
      return NextResponse.json({ error: 'Token de acesso não recebido do Google' }, { status: 500 });
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const userInfo = await userInfoRes.json();

    if (!userInfoRes.ok) {
      return NextResponse.json({
        error: 'Falha ao obter dados do usuário',
        details: userInfo,
      }, { status: 500 });
    }

    return NextResponse.json({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
      expiresIn: tokens.expires_in,
      user: {
        id: userInfo.id,
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro interno desconhecido';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
