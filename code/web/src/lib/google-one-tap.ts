const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

interface TokenResponse {
  access_token: string;
  id_token?: string;
  error?: string;
}

interface OAuth2Client {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    callback: (response: TokenResponse) => void;
  }) => { requestAccessToken: () => void };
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

export const GoogleIdentity = {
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
        const client = window.google!.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'openid email profile',
          callback: (response: TokenResponse) => {
            if (response.id_token) {
              resolve(response.id_token);
            } else {
              reject(new Error(response.error ?? 'Falha na autenticação Google'));
            }
          },
        });
        client.requestAccessToken();
      };
      script.onerror = () => reject(new Error('Falha ao carregar Google Identity Services'));
      document.head.appendChild(script);
    });
  },
};
