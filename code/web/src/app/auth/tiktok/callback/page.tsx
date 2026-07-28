'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';

function TikTokCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginTikTok } = useAuth();

  useEffect(() => {
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      router.replace(`/login?error=${encodeURIComponent(error)}`);
      return;
    }

    if (!code) {
      router.replace('/login?error=no_code');
      return;
    }

    const codeVerifier = sessionStorage.getItem('tiktok_code_verifier');
    sessionStorage.removeItem('tiktok_code_verifier');

    if (!codeVerifier) {
      router.replace('/login?error=no_verifier');
      return;
    }

    fetch('/api/auth/tiktok/tokens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, codeVerifier }),
    })
      .then(res => res.json())
      .then(async (data) => {
        if (data.success) {
          await loginTikTok({
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            userId: data.userId,
            userName: data.userName,
            userAvatar: data.userAvatar,
          });
          router.replace('/dashboard');
        } else {
          router.replace(`/login?error=${encodeURIComponent(data.error || 'token_exchange_failed')}`);
        }
      })
      .catch(() => {
        router.replace('/login?error=server_error');
      });
  }, [router, searchParams, loginTikTok]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-800">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-zinc-300">Conectando ao TikTok...</p>
      </div>
    </div>
  );
}

export default function TikTokCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-800">
        <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <TikTokCallbackContent />
    </Suspense>
  );
}
