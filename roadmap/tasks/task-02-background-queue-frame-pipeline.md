# Task 02 — Background: Fila de Geração + Pipeline de Frame

## Objetivo

Aprimorar o service worker (`entrypoints/background.ts`) para gerenciar a fila de geração de thumbnails e coordenar o pipeline completo: captura do frame do vídeo no web app → abertura do Google Flow → comunicação com content script → salvamento do resultado.

---

## Arquivos envolvidos

| Arquivo | Ação |
|---------|------|
| `extensions/rocketube/entrypoints/background.ts` | **REESCREVER** — Adicionar fila, frame pipeline, comunicação com Flow |
| `extensions/rocketube/types.ts` | Adicionar tipos de estado `GenerationStatus` |
| `extensions/rocketube/lib/db-reader.ts` | Adicionar função `getVideoById()` |
| `code/web/src/lib/db.ts` | Adicionar listener de mensagens para receber thumb (ver Task 03) |

---

## 1. Tipos de Estado (`types.ts`)

Adicionar:

```typescript
export type GenerationStep =
  | 'queue_waiting'
  | 'capturing_frame'
  | 'opening_flow'
  | 'uploading_frame'
  | 'filling_prompt'
  | 'generating'
  | 'downloading'
  | 'saving'
  | 'complete'
  | 'error';

export interface GenerationState {
  videoId: number;
  status: GenerationStep;
  error?: string;
  progress: number; // 0-100
  startedAt: number;
}

export interface StatusUpdate {
  type: 'STATUS_UPDATE';
  state: GenerationState;
}
```

---

## 2. Fila de Geração (`background.ts`)

### 2.1 Estrutura de dados

```typescript
const generationQueue: number[] = []; // videoId queue
let isProcessing = false;
let flowTabId: number | null = null;
let currentGeneration: {
  videoId: number;
  videoData: VideoInfo & { file?: File; thumbnailFile?: File };
  flowTabId?: number;
} | null = null;
```

### 2.2 Message Handler — `GENERATE_THUMBNAIL`

Adicionar ao listener existente:

```typescript
if (message.type === 'GENERATE_THUMBNAIL') {
  const videoId = message.videoId;
  if (!generationQueue.includes(videoId)) {
    generationQueue.push(videoId);
    updateStatus(videoId, 'queue_waiting', 0);
    processQueue();
  }
  sendResponse({ queued: true });
  return true;
}
```

### 2.3 Status Callback

```typescript
function updateStatus(videoId: number, status: GenerationStep, progress: number, error?: string) {
  // Envia atualização para todas as views (side panel, popup)
  chrome.runtime.sendMessage({
    type: 'STATUS_UPDATE',
    state: { videoId, status, progress, error, startedAt: Date.now() },
  }).catch(() => {}); // ignora se nenhuma view estiver ouvindo
}
```

### 2.4 `processQueue()`

```typescript
async function processQueue() {
  if (isProcessing || generationQueue.length === 0) return;
  isProcessing = true;

  const videoId = generationQueue.shift()!;
  currentGeneration = { videoId };

  try {
    // Passo 1: Capturar frame do web app
    updateStatus(videoId, 'capturing_frame', 5);
    const frameDataUrl = await captureFrameFromWebApp(videoId);

    // Passo 2: Obter metadados completos
    updateStatus(videoId, 'opening_flow', 10);
    const videoData = await getVideoMetadata(videoId);

    // Passo 3: Abrir Google Flow
    const tab = await chrome.tabs.create({
      url: 'https://labs.google/fx/pt/tools/flow',
      active: true,
    });
    flowTabId = tab.id!;

    // Passo 4: Aguardar content script ficar pronto + enviar requisição
    updateStatus(videoId, 'uploading_frame', 20);
    const result = await sendToFlowTab(tab.id!, {
      type: 'START_GENERATION',
      videoId,
      title: videoData.title,
      description: videoData.description,
      tags: videoData.tags,
      category: videoData.category,
      thumbnailTimestamp: videoData.thumbnailTimestamp,
      frameDataUrl,
      videoWidth: videoData.videoWidth || 1280,
      videoHeight: videoData.videoHeight || 720,
    });

    // Passo 5: Receber resultado (via message listener)
    // O listener recebe GENERATION_COMPLETE e processa

  } catch (err) {
    updateStatus(videoId, 'error', 0, String(err));
    isProcessing = false;
    processQueue();
  }
}
```

---

## 3. Captura de Frame do Web App

### 3.1 `captureFrameFromWebApp(videoId: number): Promise<string>`

Função que injeta script no web app para gerar o frame.

```typescript
async function captureFrameFromWebApp(videoId: number): Promise<string> {
  const tab = await findWebAppTab();
  if (!tab?.id) throw new Error('RocketTube não está aberto');

  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (id: number) => {
      // Esta função roda no CONTEXTO do web app
      return (async () => {
        // 1. Abrir IndexedDB diretamente (já que estamos na página do web app)
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const req = indexedDB.open('RocketTube');
          req.onerror = () => reject(req.error);
          req.onsuccess = () => resolve(req.result);
        });

        // 2. Buscar o vídeo
        const tx = db.transaction('videos', 'readonly');
        const store = tx.objectStore('videos');
        const video = await new Promise<any>((resolve, reject) => {
          const req = store.get(id);
          req.onerror = () => reject(req.error);
          req.onsuccess = () => resolve(req.result);
        });
        db.close();

        if (!video) throw new Error(`Vídeo ${id} não encontrado`);
        if (!video.file) throw new Error('Vídeo sem arquivo');

        // 3. Gerar frame no timestamp salvo
        const timestamp = video.thumbnailTimestamp || 1;
        return new Promise<string>((resolve, reject) => {
          const videoEl = document.createElement('video');
          videoEl.muted = true;
          const url = URL.createObjectURL(video.file);
          videoEl.src = url;
          videoEl.currentTime = timestamp;

          videoEl.onseeked = () => {
            // 4. Detectar orientação
            const vw = video.videoWidth || videoEl.videoWidth || 1280;
            const vh = video.videoHeight || videoEl.videoHeight || 720;
            const ratio = vw / vh;
            let tw = 1280, th = 720;
            if (ratio < 0.7) { tw = 720; th = 1280; }
            else if (ratio <= 1.4) { tw = 720; th = 720; }

            // 5. Desenhar no canvas
            const canvas = document.createElement('canvas');
            canvas.width = tw;
            canvas.height = th;
            const ctx = canvas.getContext('2d')!;
            ctx.drawImage(videoEl, 0, 0, tw, th);

            // 6. Retornar como data URL
            const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
            URL.revokeObjectURL(url);
            resolve(dataUrl);
          };

          videoEl.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('Erro ao carregar vídeo para frame'));
          };
        });
      })();
    },
    args: [videoId],
  });

  const result = results?.[0]?.result;
  if (!result) throw new Error('Sem resposta do web app');
  if (typeof result === 'object' && 'message' in result) throw new Error(result.message);
  return result as string;
}
```

### 3.2 `getVideoMetadata(videoId: number): Promise<VideoInfo>`

Similar, mas retorna metadados do vídeo:

```typescript
async function getVideoMetadata(videoId: number): Promise<VideoInfo> {
  const tab = await findWebAppTab();
  if (!tab?.id) throw new Error('RocketTube não está aberto');

  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: async (id: number) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open('RocketTube');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve(req.result);
      });
      const tx = db.transaction('videos', 'readonly');
      const store = tx.objectStore('videos');
      const video = await new Promise<any>((resolve, reject) => {
        const req = store.get(id);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve(req.result);
      });
      db.close();

      return {
        id: video.id,
        title: video.title,
        description: video.description,
        tags: video.tags || [],
        category: video.category,
        thumbnailTimestamp: video.thumbnailTimestamp,
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight,
      };
    },
    args: [videoId],
  });

  return results?.[0]?.result;
}
```

---

## 4. Comunicação com Flow Tab

### 4.1 `sendToFlowTab(tabId: number, message: GenerateRequest): Promise<GenerationComplete>`

```typescript
function sendToFlowTab(tabId: number, message: GenerateRequest): Promise<GenerationComplete> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Timeout: geração não concluída em 120s'));
    }, 120_000);

    // Listener único para esta requisição
    const handler = (msg: any) => {
      if (msg.type === 'GENERATION_COMPLETE' && msg.videoId === message.videoId) {
        clearTimeout(timeout);
        chrome.runtime.onMessage.removeListener(handler);
        resolve(msg);
      }
      if (msg.type === 'GENERATION_ERROR' && msg.videoId === message.videoId) {
        clearTimeout(timeout);
        chrome.runtime.onMessage.removeListener(handler);
        reject(new Error(`[${msg.step}] ${msg.error}`));
      }
    };

    chrome.runtime.onMessage.addListener(handler);

    // Aguardar um pouco para o content script carregar
    setTimeout(() => {
      chrome.tabs.sendMessage(tabId, message).catch(() => {
        // Content script pode não estar pronto ainda
      });
    }, 3000);
  });
}
```

### 4.2 Injeção do content script (fallback)

Se o WXT não injetar automaticamente (por URL dinâmica), usar:

```typescript
// Fallback: injetar content script manualmente se WXT não cobrir
await chrome.scripting.executeScript({
  target: { tabId },
  files: ['content-scripts/flow.js'],
}).catch(() => {}); // ignora se já estiver injetado
```

---

## 5. Salvamento do Resultado

No listener de `GENERATION_COMPLETE`, salvar no IndexedDB do web app:

```typescript
chrome.runtime.onMessage.addListener(async (message) => {
  if (message.type === 'GENERATION_COMPLETE') {
    const { videoId, thumbnailDataUrl } = message;

    try {
      updateStatus(videoId, 'saving', 95);

      const tab = await findWebAppTab();
      if (tab?.id) {
        // Injeta script no web app para salvar
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: async (id: number, dataUrl: string) => {
            // Converter data URL para File
            const res = await fetch(dataUrl);
            const blob = await res.blob();
            const file = new File([blob], 'ai-thumbnail.jpg', { type: 'image/jpeg' });

            // Salvar no IndexedDB via Dexie
            // Nota: Dexie está disponível no web app
            const db = await new Promise<IDBDatabase>((resolve, reject) => {
              const req = indexedDB.open('RocketTube');
              req.onerror = () => reject(req.error);
              req.onsuccess = () => resolve(req.result);
            });
            const tx = db.transaction('videos', 'readwrite');
            const store = tx.objectStore('videos');
            const video = await new Promise<any>((resolve, reject) => {
              const req = store.get(id);
              req.onerror = () => reject(req.error);
              req.onsuccess = () => resolve(req.result);
            });

            // Atualizar thumbnail
            video.thumbnailFile = file;
            video.thumbnailUrl = '';
            video.updatedAt = new Date();

            await new Promise((resolve, reject) => {
              const req = store.put(video);
              req.onerror = () => reject(req.error);
              req.onsuccess = () => resolve(req.result);
            });
            db.close();

            // Disparar evento customizado para o React saber que atualizou
            window.dispatchEvent(new CustomEvent('rocketube-thumbnail-update', {
              detail: { videoId: id, source: 'ai' },
            }));
          },
          args: [videoId, thumbnailDataUrl],
        });
      }

      updateStatus(videoId, 'complete', 100);
    } catch (err) {
      updateStatus(videoId, 'error', 0, `Erro ao salvar: ${err}`);
    }

    // Limpar estado
    generationQueue = generationQueue.filter(id => id !== videoId);
    isProcessing = false;
    currentGeneration = null;
    processQueue();
  }
});
```

---

## 6. Atualização do Listener Existente

O listener atual em `background.ts` só trata `GET_VIDEOS`. Expandir para:

```typescript
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_VIDEOS') {
    // ... existing logic ...
    return true;
  }

  if (message.type === 'GENERATE_THUMBNAIL') {
    handleGenerateThumbnail(message.videoId);
    sendResponse({ queued: true });
    return true;
  }

  if (message.type === 'GET_STATUS') {
    sendResponse({
      queue: generationQueue,
      current: currentGeneration,
      processing: isProcessing,
    });
    return true;
  }
});
```

---

## 7. Dependências

- Chrome Extension APIs: `tabs`, `scripting`, `runtime`
- Nenhuma dependência npm adicional

---

## 8. Teste Manual

1. Abrir RocketTube em `localhost:3000` com vídeos no Editor
2. Abrir Side Panel da extensão
3. Clicar "Gerar Thumbnail" em um vídeo
4. Verificar console do service worker (chrome://extensions → inspecionar)
5. Verificar sequência: capturar frame → abrir Flow → enviar mensagem
6. Verificar se o content script recebe a mensagem
7. Verificar salvamento no IndexedDB após conclusão

---

## 9. Critérios de Aceitação

- [ ] Fila processa um vídeo por vez
- [ ] `captureFrameFromWebApp()` retorna data URL JPEG do frame no timestamp correto
- [ ] `getVideoMetadata()` retorna metadados completos
- [ ] Google Flow é aberto em nova tab
- [ ] Mensagem `START_GENERATION` é enviada ao content script da Flow tab
- [ ] Listener recebe `GENERATION_COMPLETE` ou `GENERATION_ERROR`
- [ ] Resultado é salvo no IndexedDB do web app
- [ ] Status é atualizado via `STATUS_UPDATE` para o side panel
- [ ] Timeout de 120s evita travamento
- [ ] Estado `error` é propagado com `step` da falha
- [ ] Filas subsequentes processam após conclusão/erro da anterior
