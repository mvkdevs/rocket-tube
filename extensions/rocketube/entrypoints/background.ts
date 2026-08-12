import type { VideoInfo } from '../lib/db-reader';
import type {
  GenerationStep,
  GenerationCompleteMessage,
  GenerationErrorMessage,
  StartGenerationMessage,
  ProjectSetupResultMessage,
} from '../types';

// ─── Constantes ─────────────────────────────────────────────────────

const WEB_APP_URLS = [
  'http://localhost:3000/*',
  'http://localhost:3001/*',
  'http://127.0.0.1:3000/*',
  'https://*.vercel.app/*',
];

const FLOW_BASE_URL = 'https://labs.google/fx/pt/tools/flow';

// ─── Helpers de Storage ────────────────────────────────────────────

async function getFlowProjectId(): Promise<string | null> {
  const data = await chrome.storage.sync.get('flowProjectId');
  return data.flowProjectId ?? null;
}

async function setFlowProjectId(projectId: string): Promise<void> {
  await chrome.storage.sync.set({ flowProjectId: projectId });
}

async function clearFlowProjectId(): Promise<void> {
  await chrome.storage.sync.remove('flowProjectId');
}

function buildProjectUrl(projectId: string): string {
  return `${FLOW_BASE_URL}/project/${projectId}`;
}

/**
 * Extrai o project ID de uma URL do Flow.
 * Ex: https://labs.google/fx/pt/tools/flow/project/abc-123 → abc-123
 */
function extractProjectId(url: string): string | null {
  const match = url.match(/\/flow\/project\/([a-f0-9-]+)/i);
  return match?.[1] ?? null;
}

// ─── Helpers de Tab ────────────────────────────────────────────────

async function findWebAppTab(): Promise<chrome.tabs.Tab | null> {
  const tabs = await chrome.tabs.query({ url: WEB_APP_URLS });
  console.log('findWebAppTab tabs = ', tabs)
  
  return tabs.find(t => t.id) ?? null;
}

/**
 * Procura uma aba do Flow que ja esteja aberta.
 */
async function findFlowTab(): Promise<chrome.tabs.Tab | null> {
  const tabs = await chrome.tabs.query({ url: `${FLOW_BASE_URL}*` });
  console.log('findFlowTab tabs = ', tabs)
  return tabs.find(t => t.id) ?? null;
}

/**
 * Aguarda uma aba completar navegacao para uma URL alvo.
 * Resolve quando a URL da aba contem o fragmento esperado.
 */
function waitForTabNavigation(
  tabId: number,
  expectedUrlPattern: RegExp,
  timeoutMs = 30000,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const handler = (updatedTabId: number, changeInfo: chrome.tabs.TabChangeInfo) => {
      if (updatedTabId !== tabId) return;
      if (changeInfo.url && expectedUrlPattern.test(changeInfo.url)) {
        chrome.tabs.onUpdated.removeListener(handler);
        resolve();
      }
    };
    chrome.tabs.onUpdated.addListener(handler);

    setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(handler);
      reject(new Error('Timeout aguardando navegacao do Flow'));
    }, timeoutMs);
  });
}

/**
 * Aguarda a aba completar o carregamento (status 'complete').
 */
function waitForTabLoad(tabId: number, timeoutMs = 30000): Promise<void> {
  return new Promise((resolve, reject) => {
    // Verifica se ja carregou
    chrome.tabs.get(tabId).then(tab => {
      if (tab.status === 'complete') {
        resolve();
        return;
      }
    });

    const handler = (updatedTabId: number, changeInfo: chrome.tabs.TabChangeInfo) => {
      if (updatedTabId !== tabId) return;
      if (changeInfo.status === 'complete') {
        chrome.tabs.onUpdated.removeListener(handler);
        resolve();
      }
    };
    chrome.tabs.onUpdated.addListener(handler);

    setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(handler);
      reject(new Error('Timeout aguardando carregamento da pagina'));
    }, timeoutMs);
  });
}

/**
 * Aguarda o content script do Flow ficar pronto.
 * Primeiro espera a pagina carregar, depois pinga o content script.
 */
async function waitForFlowContentScript(tabId: number, timeoutMs = 35000): Promise<void> {
  await waitForTabLoad(tabId, timeoutMs);

  // Aguarda o Flow e o WXT injetar o content script
  await new Promise(r => setTimeout(r, 5000));

  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    try {
      await chrome.tabs.sendMessage(tabId, { type: 'PING' });
      return;
    } catch {
      await new Promise(r => setTimeout(r, 500));
    }
  }

  // Tenta recarregar a aba uma vez para dar um reset no Flow
  console.warn('[RocketTube] Content script nao respondeu, recarregando aba');
  await chrome.tabs.reload(tabId);
  await waitForTabLoad(tabId, timeoutMs);
  await new Promise(r => setTimeout(r, 5000));

  const retryDeadline = Date.now() + timeoutMs;
  while (Date.now() < retryDeadline) {
    try {
      await chrome.tabs.sendMessage(tabId, { type: 'PING' });
      return;
    } catch {
      await new Promise(r => setTimeout(r, 500));
    }
  }

  throw new Error('Content script do Flow nao respondeu');
}

// ─── Web App ────────────────────────────────────────────────────────

async function getVideosFromTab(tabId: number): Promise<VideoInfo[]> {
  const results = await chrome.scripting.executeScript({
    target: { tabId },
    func: () => {
      function openDB(): Promise<IDBDatabase> {
        return new Promise((resolve, reject) => {
          const req = indexedDB.open('RocketTube');
          req.onerror = () => reject(req.error);
          req.onsuccess = () => resolve(req.result);
        });
      }

      function getAllFromStore(db: IDBDatabase, storeName: string): Promise<any[]> {
        return new Promise((resolve, reject) => {
          const tx = db.transaction(storeName, 'readonly');
          const store = tx.objectStore(storeName);
          const req = store.getAll();
          req.onerror = () => reject(req.error);
          req.onsuccess = () => resolve(req.result);
        });
      }

      return (async () => {
        try {
          const db = await openDB();
          const videos = await getAllFromStore(db, 'videos');
          console.log('[RocketTube] Videos encontrados:', videos);
          db.close();
          return videos.map((v: any) => ({
            id: v.id,
            title: v.title || '',
            description: v.description || '',
            tags: v.tags || [],
            thumbnailUrl: v.thumbnailUrl || '',
            thumbnailTimestamp: v.thumbnailTimestamp,
            videoWidth: v.videoWidth,
            videoHeight: v.videoHeight,
            status: v.status || 'draft',
            hasFile: !!v.file,
            fileName: v.file?.name || v.fileName || '',
            createdAt: typeof v.createdAt === 'string' ? v.createdAt : v.createdAt?.toISOString?.() || '',
            updatedAt: typeof v.updatedAt === 'string' ? v.updatedAt : v.updatedAt?.toISOString?.() || '',
          }));
        } catch (err) {
          return { error: String(err) };
        }
      })();
    },
  });

  const result = results?.[0]?.result;
  if (!result) throw new Error('Sem resposta');
  if ('error' in result) throw new Error(result.error as string);
  return result as VideoInfo[];
}

// ─── Frame Capture ─────────────────────────────────────────────────

async function captureFrameFromWebApp(videoId: number): Promise<string> {

  console.log('[RocketTube] captureFrameFromWebApp');
  const tab = await findWebAppTab();
  if (!tab?.id) throw new Error('RocketTube nao esta aberto');

  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    world: 'MAIN',
    func: async (id: number) => {
      console.log('[RocketTube] captureFrameFromWebApp FUNC ');
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open('RocketTube');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve(req.result);
      });

      console.log('[RocketTube] DB aberto');
      const tx = db.transaction('videos', 'readonly');
      console.log('[RocketTube] TX aberto');
      const store = tx.objectStore('videos');
      console.log('[RocketTube] Store aberto');
      const video = await new Promise<any>((resolve, reject) => {
        const req = store.get(id);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve(req.result);
      });

      console.log('[RocketTube] Video encontrado:', video);
      db.close();
      console.log('[RocketTube] DB fechado');

      if (!video) throw new Error('Video nao encontrado');
      if (!video.file) throw new Error('Video sem arquivo');

      const timestamp = video.thumbnailTimestamp || 1;
      const TIMEOUT_MS = 45000;

      console.log('[RocketTube] Criando elemento video');
      const videoEl = document.createElement('video');
      videoEl.muted = true;
      const url = URL.createObjectURL(video.file);
      videoEl.src = url;

      console.log('[RocketTube] Aguardando loadedmetadata');
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => {
          videoEl.onloadedmetadata = null;
          videoEl.onerror = null;
          console.log('[RocketTube] Timeout loadedmetadata');
          reject(new Error('Timeout ao carregar metadados do video'));
        }, TIMEOUT_MS);

        videoEl.onloadedmetadata = () => {
          clearTimeout(timer);
          console.log('[RocketTube] loadedmetadata OK');
          resolve();
        };
        videoEl.onerror = (e) => {
          clearTimeout(timer);
          console.log('[RocketTube] Erro ao carregar video:', e);
          reject(new Error('Erro ao carregar video'));
        };

        if (videoEl.readyState >= 1) {
          clearTimeout(timer);
          console.log('[RocketTube] Video ja carregado (readyState)');
          resolve();
        }
      });

      console.log('[RocketTube] Iniciando seek para', timestamp);
      videoEl.currentTime = timestamp;

      console.log('[RocketTube] Aguardando seeked');
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => {
          videoEl.onseeked = null;
          videoEl.onerror = null;
          console.log('[RocketTube] Timeout seeked');
          reject(new Error('Timeout ao seek no video'));
        }, TIMEOUT_MS);

        videoEl.onseeked = () => {
          clearTimeout(timer);
          console.log('[RocketTube] seeked OK');
          resolve();
        };
        videoEl.onerror = (e) => {
          clearTimeout(timer);
          console.log('[RocketTube] Erro ao seek no video:', e);
          reject(new Error('Erro ao seek no video'));
        };
      });

      console.log('[RocketTube] Dando play/pause para renderizar frame');
      videoEl.play();
      await new Promise(r => setTimeout(r, 200));
      videoEl.pause();

      const vw = video.videoWidth || videoEl.videoWidth || 1280;
      const vh = video.videoHeight || videoEl.videoHeight || 720;
      const ratio = vw / vh;
      let tw = 1280, th = 720;
      if (ratio < 0.7) { tw = 720; th = 1280; }
      else if (ratio <= 1.4) { tw = 720; th = 720; }

      const canvas = document.createElement('canvas');
      canvas.width = tw;
      canvas.height = th;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(videoEl, 0, 0, tw, th);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      URL.revokeObjectURL(url);
      console.log('[RocketTube] Frame capturado');
      return dataUrl;
    },
    args: [videoId],
  });

  console.log('results = ', results)
  
  const result = results?.[0]?.result;
  if (!result) throw new Error('Sem resposta do web app');
  if (typeof result === 'object' && 'message' in result) throw new Error((result as any).message);
  return result as string;
}

async function getVideoMetadata(videoId: number): Promise<{
  title: string; description: string; tags: string[]; category?: string;
  thumbnailTimestamp: number; videoWidth: number; videoHeight: number;
}> {
  const tab = await findWebAppTab();
  if (!tab?.id) throw new Error('RocketTube nao esta aberto');

  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (id: number) => {
      return (async () => {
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
          title: video.title || '',
          description: video.description || '',
          tags: video.tags || [],
          category: video.category,
          thumbnailTimestamp: video.thumbnailTimestamp || 1,
          videoWidth: video.videoWidth || 1280,
          videoHeight: video.videoHeight || 720,
        };
      })();
    },
    args: [videoId],
  });

  return results?.[0]?.result;
}

// ─── Status Updates ────────────────────────────────────────────────

function updateStatus(videoId: number, status: GenerationStep, progress: number, error?: string) {
  chrome.runtime.sendMessage({
    type: 'STATUS_UPDATE',
    state: { videoId, status, progress, error, startedAt: Date.now() },
  }).catch(() => {});
}

// ─── Fila de Geração ───────────────────────────────────────────────

const generationQueue: number[] = [];
let isProcessing = false;
let currentGeneration: { videoId: number; flowTabId?: number } | null = null;
let flowCompleteResolver: ((msg: GenerationCompleteMessage | GenerationErrorMessage) => void) | null = null;

async function processQueue() {
  if (isProcessing || generationQueue.length === 0) return;
  isProcessing = true;

  const videoId = generationQueue.shift()!;
  currentGeneration = { videoId };

  try {
    await runGenerationPipeline(videoId);
  } catch (err) {
    updateStatus(videoId, 'error', 0, String(err));
  }

  isProcessing = false;
  currentGeneration = null;
  processQueue();
}

async function runGenerationPipeline(videoId: number) {
  console.warn('[RocketTube] runGenerationPipeline iniciando para video', videoId);

  // 0. Verificar se ha project ID vinculado
  const projectId = await getFlowProjectId();
  if (!projectId) {
    console.warn('[RocketTube] runGenerationPipeline: nenhum projectId');
    throw new Error(
      'Nenhum projeto do Google Flow vinculado. ' +
      'Abra o side panel e vincule um projeto primeiro.',
    );
  }

  // 1. Capturar frame do web app
  console.warn('[RocketTube] runGenerationPipeline: capturando frame');
  updateStatus(videoId, 'capturing_frame', 5);
  const frameDataUrl = await captureFrameFromWebApp(videoId);
  console.warn('[RocketTube] runGenerationPipeline: frame capturado');

  // 2. Obter metadados
  updateStatus(videoId, 'opening_flow', 10);
  const meta = await getVideoMetadata(videoId);

  // 3. Sempre criar nova aba do Flow para evitar estado sujo
  const projectUrl = buildProjectUrl(projectId);
  console.warn('[RocketTube] Criando nova aba do Flow:', projectUrl);
  const flowTab = await chrome.tabs.create({ url: projectUrl, active: false });

  currentGeneration!.flowTabId = flowTab.id!;

  // 4. Aguardar content script carregar (com polling)
  updateStatus(videoId, 'uploading_frame', 15);
  await waitForFlowContentScript(flowTab.id!, 15000);

  // 5. Enviar mensagem START_GENERATION para a flow tab
  updateStatus(videoId, 'uploading_frame', 20);

  const flowMessage: StartGenerationMessage = {
    type: 'START_GENERATION',
    videoId,
    title: meta.title,
    description: meta.description,
    tags: meta.tags,
    category: meta.category,
    thumbnailTimestamp: meta.thumbnailTimestamp,
    frameDataUrl,
    videoWidth: meta.videoWidth,
    videoHeight: meta.videoHeight,
  };

  chrome.tabs.sendMessage(flowTab.id!, flowMessage).catch(() => {});

  // 6. Aguardar GENERATION_COMPLETE ou GENERATION_ERROR do flow.ts
  const result = await new Promise<GenerationCompleteMessage | GenerationErrorMessage>((resolve) => {
    flowCompleteResolver = resolve;

    // Timeout global de 120s
    setTimeout(() => {
      if (flowCompleteResolver) {
        flowCompleteResolver({
          type: 'GENERATION_ERROR',
          videoId,
          error: 'Timeout: geracao nao concluida em 180s',
          step: 'wait_result',
        });
        flowCompleteResolver = null;
      }
    }, 180_000);
  });

  flowCompleteResolver = null;

  // 7. Processar resultado
  if (result.type === 'GENERATION_ERROR') {
    throw new Error(`[${result.step}] ${result.error}`);
  }

  // 8. Salvar thumbnail no web app
  updateStatus(videoId, 'saving', 95);
  await saveThumbnailToWebApp(videoId, result.thumbnailDataUrl);

  // 9. Concluido
  updateStatus(videoId, 'complete', 100);
}

async function saveThumbnailToWebApp(videoId: number, dataUrl: string) {
  const tab = await findWebAppTab();
  if (!tab?.id) return;

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: async (id: number, thumbDataUrl: string) => {
      const res = await fetch(thumbDataUrl);
      const blob = await res.blob();
      const file = new File([blob], 'ai-thumbnail.jpg', { type: 'image/jpeg' });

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

      if (video) {
        video.thumbnailFile = file;
        video.thumbnailUrl = '';
        video.aiGenerated = true;
        video.updatedAt = new Date();
        await new Promise((resolve, reject) => {
          const req = store.put(video);
          req.onerror = () => reject(req.error);
          req.onsuccess = () => resolve(req.result);
        });
      }
      db.close();

      window.dispatchEvent(new CustomEvent('rocketube-thumbnail-update', {
        detail: { videoId: id, source: 'ai' },
      }));
    },
    args: [videoId, dataUrl],
  });
}

// ─── Setup de Projeto ──────────────────────────────────────────────

/**
 * Cria um novo projeto no Google Flow via automacao.
 * 1. Abre a pagina inicial do Flow
 * 2. Envia START_SETUP para o content script clicar "Novo projeto"
 * 3. Aguarda navegacao para /flow/project/{id}
 * 4. Salva o project ID
 */
async function handleSetupNewProject(): Promise<ProjectSetupResultMessage> {
  try {
    console.warn('[RocketTube] handleSetupNewProject: passo 1 - abrindo Flow');
    const tab = await chrome.tabs.create({ url: FLOW_BASE_URL, active: true });

    console.warn('[RocketTube] handleSetupNewProject: passo 2 - aguardando content script');
    await waitForFlowContentScript(tab.id!, 30000);

    console.warn('[RocketTube] handleSetupNewProject: passo 3 - enviando START_SETUP');
    await chrome.tabs.sendMessage(tab.id!, { type: 'START_SETUP' });

    console.warn('[RocketTube] handleSetupNewProject: passo 4 - aguardando navegacao');
    await waitForTabNavigation(tab.id!, /\/flow\/project\//, 30000);

    console.warn('[RocketTube] handleSetupNewProject: passo 5 - extraindo projectId');
    const updatedTab = await chrome.tabs.get(tab.id);
    const projectId = extractProjectId(updatedTab.url || '');
    if (!projectId) {
      console.warn('[RocketTube] handleSetupNewProject: ERRO - projectId nao encontrado na URL:', updatedTab.url);
      return { type: 'PROJECT_SETUP_RESULT', success: false, error: 'Nao foi possivel detectar o ID do novo projeto' };
    }

    console.warn('[RocketTube] handleSetupNewProject: passo 6 - salvando projectId:', projectId);
    await setFlowProjectId(projectId);
    return { type: 'PROJECT_SETUP_RESULT', success: true, projectId };
  } catch (err) {
    console.warn('[RocketTube] handleSetupNewProject: ERRO -', err);
    return {
      type: 'PROJECT_SETUP_RESULT',
      success: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Captura o project ID da aba ativa do Flow (projeto existente).
 * O usuario deve estar navegando no projeto desejado.
 */
async function handleCaptureExistingProject(): Promise<ProjectSetupResultMessage> {
  try {
    const tabs = await chrome.tabs.query({ url: `${FLOW_BASE_URL}/project/*`, active: true, currentWindow: true });

    if (!tabs.length) {
      return {
        type: 'PROJECT_SETUP_RESULT',
        success: false,
        error: 'Nenhum projeto do Flow aberto. Navegue ate o projeto desejado primeiro.',
      };
    }

    const tab = tabs[0];
    const projectId = extractProjectId(tab.url || '');
    if (!projectId) {
      return { type: 'PROJECT_SETUP_RESULT', success: false, error: 'URL do projeto invalida' };
    }

    await setFlowProjectId(projectId);
    return { type: 'PROJECT_SETUP_RESULT', success: true, projectId };
  } catch (err) {
    return {
      type: 'PROJECT_SETUP_RESULT',
      success: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

// ─── Main ──────────────────────────────────────────────────────────

export default {
  main() {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (!message || typeof message !== 'object') return false;
      const msg = message as Record<string, unknown>;

      // ── GET_VIDEOS ─────────────────────────────────────────
      if (msg.type === 'GET_VIDEOS') {
        findWebAppTab().then(async tab => {
          if (!tab?.id) {
            sendResponse({ error: 'RocketTube nao esta aberto' });
            return;
          }
          try {
            const videos = await getVideosFromTab(tab.id);
            sendResponse(videos);
          } catch (err) {
            sendResponse({ error: `Sem resposta da extensao: ${err}` });
          }
        });
        return true;
      }

      // ── CHECK_PROJECT ──────────────────────────────────────
      if (msg.type === 'CHECK_PROJECT') {
        getFlowProjectId().then(projectId => {
          sendResponse({ hasProject: !!projectId, projectId: projectId ?? undefined });
        });
        return true;
      }

      // ── SETUP_NEW_PROJECT ──────────────────────────────────
      if (msg.type === 'SETUP_NEW_PROJECT') {
        handleSetupNewProject().then(sendResponse);
        return true;
      }

      // ── CAPTURE_EXISTING_PROJECT ───────────────────────────
      if (msg.type === 'CAPTURE_EXISTING_PROJECT') {
        handleCaptureExistingProject().then(sendResponse);
        return true;
      }

      // ── UNLINK_PROJECT ─────────────────────────────────────
      if (msg.type === 'UNLINK_PROJECT') {
        clearFlowProjectId().then(() => sendResponse({ unlinked: true }));
        return true;
      }

      // ── GENERATE_THUMBNAIL ─────────────────────────────────
      if (msg.type === 'GENERATE_THUMBNAIL') {
        const videoId = Number(msg.videoId);
        if (!generationQueue.includes(videoId)) {
          generationQueue.push(videoId);
          updateStatus(videoId, 'queue_waiting', 0);
          processQueue();
        }
        sendResponse({ queued: true });
        return true;
      }

      // ── GET_STATUS ─────────────────────────────────────────
      if (msg.type === 'GET_STATUS') {
        sendResponse({
          queue: generationQueue,
          current: currentGeneration,
          processing: isProcessing,
        });
        return true;
      }

      // ── GENERATION_COMPLETE / GENERATION_ERROR ─────────────
      if (msg.type === 'GENERATION_COMPLETE' || msg.type === 'GENERATION_ERROR') {
        if (flowCompleteResolver) {
          flowCompleteResolver(msg as GenerationCompleteMessage | GenerationErrorMessage);
        } else {
          if (msg.type === 'GENERATION_COMPLETE') {
            saveThumbnailToWebApp(
              (msg as GenerationCompleteMessage).videoId,
              (msg as GenerationCompleteMessage).thumbnailDataUrl,
            )
              .then(() => updateStatus((msg as GenerationCompleteMessage).videoId, 'complete', 100))
              .catch(() => {});
          } else {
            const errMsg = msg as GenerationErrorMessage;
            updateStatus(errMsg.videoId, 'error', 0, `[${errMsg.step}] ${errMsg.error}`);
          }
          isProcessing = false;
          currentGeneration = null;
          processQueue();
        }
        return true;
      }

      // ── SETUP_NAVIGATING ───────────────────────────────────
      // Aviso do flow.ts: navegacao para novo projeto esta ocorrendo
      if (msg.type === 'SETUP_NAVIGATING') {
        // Nao precisa fazer nada — o tab listener detecta a URL
        sendResponse({ received: true });
        return true;
      }

      return false;
    });
  },
};
