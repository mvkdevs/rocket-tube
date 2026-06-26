const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

interface CodeResponse {
  code: string;
  scope: string;
  error?: string;
}

interface OAuth2Client {
  initCodeClient: (config: {
    client_id: string;
    scope: string;
    callback: (response: CodeResponse) => void;
    ux_mode: 'popup' | 'redirect';
  }) => { requestCode: () => void };
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: OAuth2Client;
      };
    };
  }
}

export const GoogleAuth = {
  signIn(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!GOOGLE_CLIENT_ID) {
        reject(new Error('Adicione NEXT_PUBLIC_GOOGLE_CLIENT_ID no code/web/.env'));
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        const client = window.google!.accounts.oauth2.initCodeClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'openid email profile https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly',
          ux_mode: 'popup',
          callback: (response: CodeResponse) => {
            if (response.code) {
              resolve(response.code);
            } else {
              reject(new Error(response.error ?? 'Falha na autenticação Google'));
            }
          },
        });
        client.requestCode();
      };
      script.onerror = () => reject(new Error('Falha ao carregar Google Identity Services'));
      document.head.appendChild(script);
    });
  },
};
