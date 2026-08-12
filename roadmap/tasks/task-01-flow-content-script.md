# Task 01 — Content Script: Automação do Google Flow

## Objetivo

Criar content script `flow.ts` que automatiza o Google Flow (`labs.google/fx/pt/tools/flow`) para gerar thumbnails via IA. O script é injetado automaticamente pelo WXT ao detectar a URL do Flow e se comunica com o background via `chrome.runtime.onMessage`.

---

## Arquivos envolvidos

| Arquivo | Ação |
|---------|------|
| `extensions/rocketube/wxt.config.ts` | Adicionar entrada `content_scripts` para `flow.ts` |
| `extensions/rocketube/entrypoints/flow.ts` | **CRIAR** — Content script principal |
| `extensions/rocketube/entrypoints/flow-selectors.ts` | **CRIAR** — Config de seletores CSS (separado para facilitar manutenção) |
| `extensions/rocketube/types.ts` | Adicionar tipos de mensagem `START_GENERATION` / `GENERATION_COMPLETE` / `GENERATION_ERROR` |

---

## 1. Tipos de Mensagem (`types.ts`)

Adicionar ao arquivo existente:

```typescript
export interface GenerateRequest {
  type: 'START_GENERATION';
  videoId: number;
  title: string;
  description: string;
  tags: string[];
  category?: string;
  thumbnailTimestamp: number;
  frameDataUrl: string; // data URL da imagem do frame (JPEG)
  videoWidth: number;
  videoHeight: number;
}

export interface GenerationComplete {
  type: 'GENERATION_COMPLETE';
  videoId: number;
  thumbnailDataUrl: string; // data URL da thumb gerada
}

export interface GenerationError {
  type: 'GENERATION_ERROR';
  videoId: number;
  error: string;
  step: string; // qual etapa falhou
}

export type Message =
  | GetVideosMessage
  | VideosResponseMessage
  | GenerateRequest
  | GenerationComplete
  | GenerationError;
```

---

## 2. Configuração de Seletores (`flow-selectors.ts`)

Arquivo separado com os seletores CSS do Google Flow. Criar com fallbacks para cada elemento.

```typescript
export interface FlowSelectors {
  /** Botão/área de upload de imagem de referência */
  imageUpload: string[];
  /** Campo de texto do prompt */
  promptInput: string[];
  /** Seletor de modelo (Imagen / Nano Banana etc) */
  modelSelector: string[];
  /** Opção do modelo desejado dentro do seletor */
  modelOption: string[];
  /** Botão "Gerar" / "Generate" */
  generateButton: string[];
  /** Indicador de conclusão (imagem gerada aparece) */
  resultImage: string[];
  /** Botão de download da imagem gerada */
  downloadButton: string[];
  /** Estado de carregamento (spinner / progress) */
  loadingIndicator: string[];
}

export const SELECTORS: FlowSelectors = {
  imageUpload: [
    '[data-testid="image-upload"]',
    '[class*="upload"]',
    'input[type="file"]',
    'button:has-text("Upload")',
  ],
  promptInput: [
    'textarea[placeholder*="prompt"]',
    'textarea[placeholder*="descrição"]',
    'textarea[placeholder*="describe"]',
    '[contenteditable="true"][role="textbox"]',
  ],
  modelSelector: [
    '[data-testid="model-selector"]',
    'select',
    '[class*="model"] select',
  ],
  modelOption: [
    'option[value*="imagen"]',
    'option:has-text("Imagen")',
    'option:has-text("Nano")',
  ],
  generateButton: [
    'button[data-testid="generate"]',
    'button:has-text("Gerar")',
    'button:has-text("Generate")',
    'button[type="submit"]',
  ],
  resultImage: [
    '[data-testid="result-image"]',
    '[class*="result"] img',
    'main img[alt*="generated"]',
  ],
  downloadButton: [
    'button[data-testid="download"]',
    'a[download]',
    'button:has-text("Download")',
    'button:has-text("Baixar")',
  ],
  loadingIndicator: [
    '[role="progressbar"]',
    '[class*="spinner"]',
    '[class*="loading"]',
  ],
};
```

---

## 3. Content Script `flow.ts` — Estrutura

### 3.1 Setup

```typescript
// Registrar listener de mensagens do background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'START_GENERATION') {
    startFlowAutomation(message)
      .then(() => sendResponse({ acknowledged: true }))
      .catch(err => sendResponse({ error: err.message }));
    return true; // keep channel open
  }
});
```

### 3.2 State Machine

A execução segue uma máquina de estados com timeout por etapa:

```
IDLE → WAITING_PAGE_LOAD → UPLOADING_FRAME → FILLING_PROMPT →
SELECTING_MODEL → CLICKING_GENERATE → WAITING_RESULT →
DOWNLOADING → COMPLETE
```

Cada etapa:
- Tenta encontrar o elemento usando a lista de seletores (fallback)
- Se não encontrar em X segundos → erro com `step` identificado
- Executa a ação
- Avança para próxima etapa

### 3.3 Funções

**`waitForElement(selectors: string[], timeout: number): Promise<Element>`**
- Tenta cada seletor em sequência
- Usa `MutationObserver` + `setTimeout(timeout)` como fallback
- Retorna o elemento ou lança erro

**`uploadFrame(dataUrl: string): Promise<void>`**
- Encontra input de upload ou botão
- Se for input[type=file]: converte dataUrl para File, define no input
- Se for botão: clica e cola imagem via clipboard API

**`fillPrompt(title: string, description: string, tags: string[]): Promise<void>`**
- Monta prompt completo: título + descrição + tags + orientação
- Encontra textarea/input de prompt
- Define valor e dispara evento `input`

**`selectModel(): Promise<void>`**
- Encontra seletor de modelo
- Seleciona Imagen ou Nano Banana

**`clickGenerate(): Promise<void>`**
- Encontra botão de geração
- Clica

**`waitForResult(timeout: number): Promise<string>`**
- Aguarda o elemento de resultado aparecer
- Se houver loading indicator, espera sumir
- Extrai URL da imagem gerada ou converte para data URL via canvas

**`downloadResult(): Promise<string>`**
- Tenta baixar via download button
- Fallback: captura a imagem da tela via canvas

**`sendComplete(dataUrl: string): void`**
- Envia `GENERATION_COMPLETE` ao background

### 3.4 Tratamento de Erros

- Cada etapa tem timeout individual (total ~120s para geração)
- Se timeout: envia `GENERATION_ERROR` com `step` e mensagem descritiva
- Se elemento não encontrado: log dos seletores tentados para debug

---

## 4. Configuração WXT (`wxt.config.ts`)

Adicionar ao `wxt.config.ts`:

```typescript
export default defineConfig({
  // ... existing config ...
  manifest: {
    // ... existing manifest ...
    content_scripts: [
      {
        matches: ['https://labs.google/*', 'https://labs.google/fx/pt/tools/flow*'],
        js: ['entrypoints/flow.ts'],
      },
    ],
  },
});
```

---

## 5. Dependências

Nenhuma dependência externa necessária. Usa apenas Chrome Extension APIs.

---

## 6. Teste Manual

1. `pnpm build` na pasta `extensions/rocketube/`
2. Carregar extensão unpacked no Chrome
3. Abrir RocketTube em `localhost:3000`
4. Abrir Side Panel da extensão
5. Clicar "Gerar Thumbnail" em um vídeo
6. Verificar se nova tab abre com `labs.google/fx/pt/tools/flow`
7. Verificar se o content script injeta e inicia automação
8. Monitorar console da extensão (service worker) e da tab do Flow

---

## 7. Critérios de Aceitação

- [ ] Content script é injetado automaticamente em `labs.google/fx/pt/tools/flow*`
- [ ] Escuta mensagem `START_GENERATION` do background
- [ ] Upload do frame base funciona
- [ ] Prompt é preenchido com metadados do vídeo
- [ ] Modelo é selecionado corretamente
- [ ] Botão "Gerar" é clicado
- [ ] Aguarda resultado até timeout
- [ ] Extrai a imagem gerada e envia `GENERATION_COMPLETE` ao background
- [ ] Em caso de erro, envia `GENERATION_ERROR` com `step` identificado
- [ ] Timeout por etapa evita travamento indefinido
- [ ] Seletores são configuráveis via `flow-selectors.ts`
