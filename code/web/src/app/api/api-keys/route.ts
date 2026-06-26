import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json([]);
}

export async function POST(request: Request) {
  try {
    const { key } = await request.json();

    if (!key || typeof key !== 'string') {
      return NextResponse.json({ error: 'API key não enviada' }, { status: 400 });
    }

    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true&key=${encodeURIComponent(key)}`,
    );

    const json = await res.json();

    if (res.status === 403) {
      const reason = (json as any)?.error?.errors?.[0]?.reason;
      const message = (json as any)?.error?.message;
      if (reason === 'quotaExceeded') {
        return NextResponse.json({ isValid: false, error: 'Quota excedida para esta chave' });
      }
      return NextResponse.json({ isValid: false, error: message ?? 'Chave rejeitada pela API' });
    }

    if (!res.ok) {
      return NextResponse.json({ isValid: false, error: 'Chave de API inválida' });
    }

    const items = (json as any)?.items;

    return NextResponse.json({
      id: crypto.randomUUID(),
      keyPrefix: key.slice(0, 8),
      isActive: true,
      isValid: true,
      channelId: items?.[0]?.id ?? null,
      channelName: items?.[0]?.snippet?.title ?? null,
    });
  } catch {
    return NextResponse.json({ error: 'Erro ao validar chave de API' }, { status: 500 });
  }
}

export async function DELETE() {
  return NextResponse.json({ ok: true });
}
