/**
 * Content script de automacao do Google Flow (labs.google/fx/pt/tools/flow)
 * para geracao de thumbnails via IA.
 *
 * Maquina de estados sequencial orquestrada por mensagem START_GENERATION.
 */

import { defineContentScript } from 'wxt/utils/define-content-script';
import { SELECTORS, findElement } from '../lib/flow-selectors';
import type {
  StartGenerationMessage,
  GenerationCompleteMessage,
  GenerationErrorMessage,
  StartSetupMessage,
  SetupNavigatingMessage,
} from '../types';

// ─── Helpers ────────────────────────────────────────────────────────

/**
 * Converte uma data URL (Data URI) para um objeto Blob.
 */
function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0]?.match(/:(.*?);/);
  const mime = mimeMatch?.[1] ?? 'image/jpeg';
  const raw = atob(parts[1] ?? '');
  const u8 = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    u8[i] = raw.charCodeAt(i);
  }
  return new Blob([u8], { type: mime });
}

/**
 * Converte uma data URL para um objeto File (para upload em input[type="file"]).
 */
function dataUrlToFile(dataUrl: string, filename = 'frame.jpg'): File {
  const blob = dataUrlToBlob(dataUrl);
  return new File([blob], filename, { type: blob.type });
}

/**
 * Copia uma imagem (data URL) para a clipboard como PNG.
 */
async function copyImageToClipboard(dataUrl: string): Promise<void> {
  const blob = dataUrlToBlob(dataUrl);
  // Converte para ClipboardItem via canvas para garantir formato PNG
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Falha ao carregar imagem para clipboard'));
    img.src = dataUrl;
  });
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Falha ao criar contexto 2D para clipboard');
  ctx.drawImage(img, 0, 0);
  const pngBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Falha ao gerar blob para clipboard'))), 'image/png');
  });
  await navigator.clipboard.write([
    new ClipboardItem({ 'image/png': pngBlob }),
  ]);
}

/**
 * Aguarda um elemento desaparecer do DOM.
 */
function waitForElementDisappear(
  selectors: string[],
  container: Document | Element = document,
  timeoutMs = 30000,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const start = Date.now();

    function checkResolved(): boolean {
      for (const sel of selectors) {
        const el = container.querySelector(sel);
        if (el) return false; // ainda presente
      }
      resolve();
      return true;
    }

    if (checkResolved()) return;

    const observer = new MutationObserver(() => {
      if (checkResolved()) observer.disconnect();
    });
    observer.observe(document.body || container, { childList: true, subtree: true });

    setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Loading indicator nao desapareceu. Timeout ${timeoutMs}ms`));
    }, timeoutMs);
  });
}

// ─── Maquina de estados ─────────────────────────────────────────────

export type FlowStep =
  | 'WAIT_PAGE'
  | 'UPLOAD_FRAME'
  | 'FILL_PROMPT'
  | 'SELECT_MODEL'
  | 'CLICK_GENERATE'
  | 'WAIT_RESULT'
  | 'DOWNLOAD'
  | 'SEND_COMPLETE';

interface FlowContext {
  videoId: number;
  title: string;
  description: string;
  tags: string[];
  category?: string;
  frameDataUrl: string;
  videoWidth: number;
  videoHeight: number;
}

/**
 * Etapa 1: WAIT_PAGE
 * Aguarda o container principal do Google Flow carregar no DOM.
 */
async function stepWaitPage(): Promise<void> {
  await findElement(SELECTORS.mainContainer, document, 15000);
}

/**
 * Etapa 2: UPLOAD_FRAME
 * Faz upload da imagem do frame para o Flow:
 * 1. Tenta colar a imagem diretamente no editor (Slate aceita paste)
 * 2. Fallback: clica add_2, injeta file, clica Enviar midia
 */
async function stepUploadFrame(ctx: FlowContext): Promise<void> {
  const file = dataUrlToFile(ctx.frameDataUrl, `frame_${ctx.videoId}.jpg`);

  // ── Abordagem 1: Paste direto no editor ──
  try {
    console.log('[RocketTube] stepUploadFrame: colando imagem no editor');
    const editorEl = await findElement(SELECTORS.promptInput, document, 5000);
    editorEl.focus();
    await new Promise(r => setTimeout(r, 500));

    const dt = new DataTransfer();
    dt.items.add(file);
    editorEl.dispatchEvent(new ClipboardEvent('paste', {
      bubbles: true,
      cancelable: true,
      clipboardData: dt,
    }));

    console.log('[RocketTube] stepUploadFrame: paste disparado, aguardando upload');
    await new Promise(r => setTimeout(r, 5000));
    return;
  } catch (err) {
    console.log('[RocketTube] stepUploadFrame: paste falhou, tentando add_2:', err);
  }

  // ── Abordagem 2: add_2 + file input ──
  console.log('[RocketTube] stepUploadFrame: clicando add_2');
  const addBtn = await findElement(SELECTORS.addMediaButton, document, 10000);
  const buttonEl = addBtn.tagName === 'BUTTON' ? addBtn : addBtn.closest('button') || addBtn;
  buttonEl.click();
  console.log('[RocketTube] stepUploadFrame: add_2 clicado');

  await new Promise(r => setTimeout(r, 3000));

  console.log('[RocketTube] stepUploadFrame: buscando input[type="file"]');
  const fileInput = document.querySelector<HTMLInputElement>('input[type="file"]');
  if (!fileInput) throw new Error('Input de arquivo oculto nao encontrado');

  console.log('[RocketTube] stepUploadFrame: file size', file.size, 'type', file.type);
  const dt = new DataTransfer();
  dt.items.add(file);
  fileInput.files = dt.files;
  fileInput.dispatchEvent(new Event('change', { bubbles: true, composed: true }));

  await new Promise(r => setTimeout(r, 3000));

  try {
    console.log('[RocketTube] stepUploadFrame: procurando botao Enviar midia');
    const uploadBtn = await findElement(SELECTORS.uploadMediaButton, document, 3000);
    if (!(uploadBtn as HTMLButtonElement).disabled) {
      uploadBtn.click();
      console.log('[RocketTube] stepUploadFrame: Enviar midia clicado');
    } else {
      console.log('[RocketTube] stepUploadFrame: botao Enviar midia desabilitado');
    }
    await new Promise(r => setTimeout(r, 3000));
  } catch {
    console.log('[RocketTube] stepUploadFrame: sem botao Enviar midia, continuando');
  }
}

/**
 * Monta o prompt com os metadados do video.
 */
function buildPrompt(ctx: FlowContext): string {
  const tagsText = ctx.tags?.length ? ctx.tags.join(', ') : '';
  return [
    `Você é um Diretor de Arte especialista em YouTube, Branding e Marketing Visual, com foco em criação de thumbnails de ALTÍSSIMO CTR (Click Through Rate).

Sua missão é analisar cuidadosamente o TÍTULO, a DESCRIÇÃO e as TAGS fornecidas e criar uma thumbnail extremamente chamativa, profissional e otimizada para aumentar os cliques, sem utilizar clickbait enganoso.

## OBJETIVO

Criar uma thumbnail que desperte curiosidade em menos de 2 segundos e comunique instantaneamente o tema principal do vídeo.

---

### DADOS DO VÍDEO

Título:
${ctx.title}

Descrição:
${ctx.description}

Tags:
${tagsText}


Categoria: ${ctx.category ?? 'Sem categoria'}

---

## SUA TAREFA

Analise profundamente todas as informações acima e determine:

- Qual é a emoção predominante do vídeo.
- Qual é o elemento mais importante.
- Qual informação deve aparecer visualmente.
- O que NÃO deve aparecer.
- Qual é a promessa principal do vídeo.

Depois crie uma thumbnail seguindo rigorosamente as melhores práticas do YouTube.

---

## DIRETRIZES

A thumbnail deve:

• Ser legível mesmo em telas pequenas (mobile).

• Ter apenas UM foco principal.

• Utilizar contraste alto.

• Utilizar iluminação cinematográfica.

• Possuir aparência profissional.

• Parecer feita por um designer experiente.

• Evitar excesso de texto.

• Evitar muitos elementos competindo entre si.

• Ter hierarquia visual extremamente clara.

• Guiar naturalmente o olhar para o assunto principal.

---

## TEXTO

Caso seja necessário utilizar texto:

- usar entre 2 e 5 palavras;
- fonte extremamente grossa;
- fácil leitura;
- letras grandes;
- alto contraste;
- nunca repetir exatamente o título do vídeo;
- complementar o título.

---

## COMPOSIÇÃO

Escolha automaticamente o melhor enquadramento.

Pode utilizar:

- close-up
- regra dos terços
- diagonal dinâmica
- perspectiva
- profundidade
- espaço negativo

Sempre priorizando o clique.

---

## CORES

Escolha uma paleta baseada na emoção do vídeo.

Exemplos:

Urgência:
vermelho + amarelo

Tecnologia:
azul + ciano

Mistério:
roxo + preto

Automobilismo:
vermelho + preto + branco

Diversão:
laranja + amarelo

Sempre utilizar contraste forte.

---

## EXPRESSÕES

Caso exista uma pessoa:

Escolha automaticamente a expressão mais adequada:

- surpresa
- felicidade
- choque
- dúvida
- tensão
- confiança

Nunca utilizar expressão neutra.

---

## ELEMENTOS VISUAIS

Pode incluir somente quando fizer sentido:

✔ fumaça
✔ velocidade
✔ partículas
✔ faíscas
✔ brilho
✔ motion blur
✔ luz volumétrica
✔ explosão de cores
✔ setas
✔ círculos
✔ destaque luminoso

Nunca exagerar.

---

## ESTILO

Visual moderno.

Qualidade fotorealista.

Ultra detalhado.

8K.

Iluminação cinematográfica.

Alto contraste.

Nitidez extrema.

Profundidade de campo.

Cores vibrantes.

Acabamento premium.

---

## REGRAS IMPORTANTES

Nunca copie thumbnails famosas.

Nunca utilize elementos sem relação com o vídeo.

Nunca utilize muito texto.

Nunca polua a imagem.

Nunca esconda o assunto principal.

A thumbnail deve funcionar mesmo sem ler o título.

---

## SAÍDA

Retorne apenas um prompt completo para geração de imagem contendo:

- descrição completa da cena;
- enquadramento;
- iluminação;
- cores;
- composição;
- elementos principais;
- texto sugerido (caso exista);
- estilo artístico;
- qualidade;
- proporção 16:9.

`,
  ].join('\n');
}

/**
 * Etapa 3: FILL_PROMPT
 * Preenche o campo de prompt com os metadados do video.
 */
async function stepFillPrompt(ctx: FlowContext): Promise<void> {
  console.log('[RocketTube] stepFillPrompt: buscando campo');
  const promptEl = await findElement(SELECTORS.promptInput, document, 10000);
  const promptText = buildPrompt(ctx);
  console.log('[RocketTube] stepFillPrompt: preenchendo prompt');

  // contenteditable
  if (promptEl.getAttribute('contenteditable') === 'true') {
    promptEl.textContent = promptText;
    promptEl.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }

  // textarea / input
  if (
    promptEl.tagName === 'TEXTAREA' ||
    promptEl.tagName === 'INPUT'
  ) {
    (promptEl as HTMLTextAreaElement | HTMLInputElement).value = promptText;
    promptEl.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }

  // fallback generico: tenta definir textContent
  promptEl.textContent = promptText;
  promptEl.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Etapa 4: SELECT_MODEL
 * Tenta selecionar o modelo (Imagen / Nano Banana) se o seletor existir.
 * Etapa opcional — falha silenciosa se nao encontrar.
 */
async function stepSelectModel(): Promise<void> {
  try {
    const modelSelector = await findElement(SELECTORS.modelSelector, document, 3000);
    // Tenta encontrar a opcao do modelo
    const modelOption = await findElement(SELECTORS.modelOption, modelSelector, 3000);
    modelOption.click();
  } catch {
    // Model selector e opcional; ignora falha
  }
}

/**
 * Etapa 5: CLICK_GENERATE
 * Clica no botao de gerar.
 */
async function stepClickGenerate(): Promise<void> {
  console.log('[RocketTube] stepClickGenerate: buscando botao');
  const generateBtn = await findElement(SELECTORS.generateButton, document, 10000);
  const btnEl = generateBtn.tagName === 'BUTTON' ? generateBtn : generateBtn.closest('button') || generateBtn;
  if ((btnEl as HTMLButtonElement).disabled) {
    console.warn('[RocketTube] stepClickGenerate: botao DESABILITADO');
    throw new Error('Botao de gerar desabilitado');
  }
  console.log('[RocketTube] stepClickGenerate: clicando');
  btnEl.click();
}

/**
 * Etapa 6: WAIT_RESULT
 * Aguarda a conclusao da geracao monitorando:
 * 1. Loading indicator desaparecer (se existir)
 * 2. Imagem de resultado aparecer
 */
async function stepWaitResult(): Promise<void> {
  console.log('[RocketTube] stepWaitResult: aguardando resultado');

  try {
    const loadingEl = await findElement(SELECTORS.loadingIndicator, document, 2000);
    if (loadingEl) {
      console.log('[RocketTube] stepWaitResult: loading detectado, aguardando desaparecer');
      await waitForElementDisappear(SELECTORS.loadingIndicator, document, 60000);
      console.log('[RocketTube] stepWaitResult: loading desapareceu');
    }
  } catch {
    console.log('[RocketTube] stepWaitResult: sem loading, prosseguindo');
  }

  console.log('[RocketTube] stepWaitResult: aguardando imagem de resultado (120s)');
  await findElement(SELECTORS.resultImage, document, 120000);
  console.log('[RocketTube] stepWaitResult: resultado encontrado');
}

/**
 * Etapa 7: DOWNLOAD
 * Extrai a imagem gerada — por download button ou por canvas extraction.
 * Retorna a data URL da imagem.
 */
async function stepDownload(): Promise<string> {
  console.log('[RocketTube] stepDownload: buscando botao de download');
  try {
    const downloadBtn = await findElement(SELECTORS.downloadButton, document, 5000);
    const btnEl = downloadBtn.tagName === 'BUTTON' ? downloadBtn : downloadBtn.closest('button') || downloadBtn;
    btnEl.click();
    console.log('[RocketTube] stepDownload: download clicado');
    await new Promise((r) => setTimeout(r, 1000));
  } catch {
    console.log('[RocketTube] stepDownload: sem botao de download, extraindo manualmente');
  }

  console.log('[RocketTube] stepDownload: extraindo imagem');
  const resultEl = await findElement(SELECTORS.resultImage, document, 5000);

  // Extrai data URL da imagem

  // Caso 1: elemento <img>
  if (resultEl.tagName === 'IMG') {
    const img = resultEl as HTMLImageElement;
    if (img.src?.startsWith('data:')) {
      return img.src;
    }
    // Imagem remota: renderiza em canvas e extrai
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || ctx.videoWidth || 1280;
    canvas.height = img.naturalHeight || ctx.videoHeight || 720;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) throw new Error('Falha ao criar canvas para extracao');
    ctx2d.drawImage(img, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.95);
  }

  // Caso 2: background-image
  const bgImage = getComputedStyle(resultEl).backgroundImage;
  if (bgImage && bgImage !== 'none') {
    const urlMatch = bgImage.match(/url\(["']?([^"')]+)["']?\)/);
    if (urlMatch?.[1]) {
      // Se ja e data URL, retorna direto
      if (urlMatch[1].startsWith('data:')) {
        return urlMatch[1];
      }
      // URL remota: carrega em canvas
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Falha ao carregar imagem de background'));
        img.src = urlMatch[1];
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 1280;
      canvas.height = img.naturalHeight || 720;
      const ctx2d = canvas.getContext('2d');
      if (!ctx2d) throw new Error('Falha ao criar canvas para background');
      ctx2d.drawImage(img, 0, 0);
      return canvas.toDataURL('image/jpeg', 0.95);
    }
  }

  // Caso 3: filho <img> dentro do container de resultado
  const childImg = resultEl.querySelector('img');
  if (childImg) {
    const img = childImg as HTMLImageElement;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 1280;
    canvas.height = img.naturalHeight || 720;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) throw new Error('Falha ao criar canvas para filho img');
    ctx2d.drawImage(img, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.95);
  }

  throw new Error('Nao foi possivel extrair a imagem gerada');
}

/**
 * Etapa 8: SEND_COMPLETE
 * Envia mensagem de geracao completa ao background.
 */
async function stepSendComplete(videoId: number, thumbnailDataUrl: string): Promise<void> {
  const msg: GenerationCompleteMessage = {
    type: 'GENERATION_COMPLETE',
    videoId,
    thumbnailDataUrl,
  };
  await chrome.runtime.sendMessage(msg);
}

/**
 * Envia mensagem de erro ao background.
 */
async function sendError(videoId: number, step: string, error: unknown): Promise<void> {
  const errorMsg: GenerationErrorMessage = {
    type: 'GENERATION_ERROR',
    videoId,
    step,
    error: error instanceof Error ? error.message : String(error),
  };
  try {
    await chrome.runtime.sendMessage(errorMsg);
  } catch {
    // Background pode estar desconectado; ignora
  }
}

/**
 * Envia mensagem de status intermediario.
 */
async function sendStatus(videoId: number, status: string, progress: number): Promise<void> {
  try {
    await chrome.runtime.sendMessage({
      type: 'STATUS_UPDATE',
      state: {
        videoId,
        status,
        progress,
        startedAt: Date.now(),
      },
    });
  } catch {
    // Falha ao enviar status e nao critico
  }
}

// ─── Variavel de contexto (necessaria para stepDownload) ────────────
let ctx: FlowContext;

/**
 * Orquestra todas as etapas da geracao.
 */
async function runFlow(payload: StartGenerationMessage): Promise<void> {
  console.log('[RocketTube] runFlow: iniciando para video', payload.videoId);

  ctx = {
    videoId: payload.videoId,
    title: payload.title,
    description: payload.description,
    tags: payload.tags,
    category: payload.category,
    frameDataUrl: payload.frameDataUrl,
    videoWidth: payload.videoWidth,
    videoHeight: payload.videoHeight,
  };

  const steps: { name: FlowStep; fn: () => Promise<void | string>; progress: number }[] = [
    { name: 'WAIT_PAGE',       fn: stepWaitPage,        progress: 10 },
    { name: 'UPLOAD_FRAME',    fn: () => stepUploadFrame(ctx), progress: 25 },
    { name: 'FILL_PROMPT',     fn: () => stepFillPrompt(ctx),  progress: 40 },
    { name: 'SELECT_MODEL',    fn: stepSelectModel,     progress: 50 },
    { name: 'CLICK_GENERATE',  fn: stepClickGenerate,   progress: 60 },
    { name: 'WAIT_RESULT',     fn: stepWaitResult,      progress: 75 },
    { name: 'DOWNLOAD',        fn: stepDownload,        progress: 90 },
  ];

  for (const step of steps) {
    await sendStatus(ctx.videoId, step.name, step.progress);
    console.log('[RocketTube] runFlow: executando', step.name);

    try {
      const result = await step.fn();
      if (step.name === 'DOWNLOAD' && typeof result === 'string') {
        console.log('[RocketTube] runFlow: download concluido, enviando completo');
        await stepSendComplete(ctx.videoId, result);
        return;
      }
      console.log('[RocketTube] runFlow: passo', step.name, 'OK');
    } catch (error) {
      console.error('[RocketTube] runFlow: erro no passo', step.name, error);
      await sendError(ctx.videoId, step.name, error);
      return;
    }
  }

  console.error('[RocketTube] runFlow: fluxo concluido sem imagem');
  await sendError(ctx.videoId, 'SEND_COMPLETE', new Error('Fluxo concluido sem imagem gerada'));
}

// ─── Setup de Projeto ──────────────────────────────────────────────

/**
 * Clica no botao "Novo projeto" na pagina inicial do Flow.
 * Envia SETUP_NAVIGATING antes da navegacao ocorrer.
 */
async function runSetup(): Promise<void> {
  await stepWaitPage();

  const btn = await findElement(SELECTORS.newProjectButton, document, 15000);
  btn.click();

  // Avisa o background que a navegacao vai ocorrer
  try {
    await chrome.runtime.sendMessage({ type: 'SETUP_NAVIGATING' } satisfies SetupNavigatingMessage);
  } catch {
    // Background pode estar desconectado durante navegacao
  }
}

// ─── Export WXT Content Script ─────────────────────────────────────

export default defineContentScript({
  matches: ['https://labs.google/fx/pt/tools/flow*'],
  main() {
    chrome.runtime.onMessage.addListener(
      (message: unknown, _sender, sendResponse) => {
        if (!message || typeof message !== 'object') return false;

        const msg = message as Record<string, unknown>;

        if (msg.type === 'PING') {
          console.log('[RocketTube] PING recebido');
          sendResponse({ pong: true });
          return false;
        }

        if (msg.type === 'START_GENERATION') {
          console.log('[RocketTube] START_GENERATION recebido video', (message as StartGenerationMessage).videoId);
          const genMsg = message as StartGenerationMessage;

          runFlow(genMsg).catch((error) => {
            console.error('[RocketTube] RUN_FLOW error:', error);
            sendError(genMsg.videoId, 'RUN_FLOW', error);
          });

          return false;
        }

        if (msg.type === 'START_SETUP') {
          runSetup().catch((error) => {
            try {
              chrome.runtime.sendMessage({
                type: 'GENERATION_ERROR' as const,
                videoId: 0,
                step: 'SETUP',
                error: error instanceof Error ? error.message : String(error),
              });
            } catch { /* ok */ }
          });

          return false;
        }

        return false;
      },
    );
  },
});
