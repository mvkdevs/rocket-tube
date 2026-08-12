/**
 * Configuracao de seletores CSS para o Google Flow (labs.google/fx/pt/tools/flow).
 *
 * Cada elemento possui um array de seletores em ordem de fallback.
 * O primeiro seletor que encontrar um elemento e utilizado.
 *
 * Para atualizar quando a UI do Flow mudar, edite apenas este arquivo.
 */

export interface FlowSelectors {
  /** Botao/area de upload de imagem de referencia */
  imageUpload: string[];
  /** Botao add_2 (+) que abre o dialog de midia */
  addMediaButton: string[];
  /** Botao "Enviar midia" dentro do dialog */
  uploadMediaButton: string[];
  /** Campo de texto do prompt */
  promptInput: string[];
  /** Seletor de modelo */
  modelSelector: string[];
  /** Opcao do modelo desejado */
  modelOption: string[];
  /** Botao "Gerar" / "Generate" / "Criar" */
  generateButton: string[];
  /** Imagem de resultado gerada */
  resultImage: string[];
  /** Botao de download */
  downloadButton: string[];
  /** Indicador de carregamento (spinner) */
  loadingIndicator: string[];
  /** Container principal para aguardar load */
  mainContainer: string[];
  /** Botao "Novo projeto" / "New Project" na pagina inicial */
  newProjectButton: string[];
}

export const SELECTORS: FlowSelectors = {
  imageUpload: [
    '[data-testid="image-upload"]',
    'input[type="file"]',
    'button[class*="upload"]',
    '[class*="upload"] button',
    'label[for*="file"]',
  ],
  addMediaButton: [
    'button[aria-haspopup="dialog"] i:has-text("add_2")',
    'button:has-text("add_2")',
    '[aria-haspopup="dialog"]:has-text("add_2")',
    'button[aria-haspopup="dialog"]',
  ],
  uploadMediaButton: [
    'button:has-text("Enviar mídia")',
    'button:has-text("Enviar media")',
    'button:has-text("Upload media")',
    'button:has-text("Send media")',
    'button:has-text("upload icon")',
  ],
  promptInput: [
    'div[role="textbox"][contenteditable="true"][data-slate-editor="true"]',
    'div[role="textbox"][contenteditable="true"]',
    '[contenteditable="true"][role="textbox"]',
    'textarea[placeholder*="prompt" i]',
    'textarea[placeholder*="descri" i]',
    'textarea:not([hidden])',
    'div[role="textbox"]',
  ],
  modelSelector: [
    'button:has-text("Nano Banana")',
    'button:has-text("Imagen")',
    '[data-testid="model-selector"]',
    'select',
    'button[class*="model"]',
    '[class*="model"] select',
    '[class*="dropdown"]',
  ],
  modelOption: [
    'option[value*="imagen" i]',
    'option:has-text("Imagen")',
    'option:has-text("Nano")',
    '[class*="option"]:has-text("Imagen")',
  ],
  generateButton: [
    'button:has-text("Criar")',
    'button[data-testid="generate"]',
    'button:has-text("Gerar")',
    'button:has-text("Generate")',
    'button[type="submit"]',
    'button[class*="generate"]',
  ],
  resultImage: [
    '[data-testid="result-image"]',
    '[class*="result"] img',
    'main img[alt]',
    'section img[alt*="generated" i]',
  ],
  downloadButton: [
    'button[data-testid="download"]',
    'a[download]',
    'button:has-text("Download")',
    'button:has-text("Baixar")',
    '[class*="download"] button',
  ],
  loadingIndicator: [
    '[role="progressbar"]',
    '[class*="spinner"]',
    '[class*="loading"]',
    '[aria-busy="true"]',
  ],
  mainContainer: [
    'main',
    '[class*="container"]',
    '[class*="app"]',
    'body',
  ],
  newProjectButton: [
    'button:has-text("Novo projeto")',
    'button:has-text("New Project")',
    'button:has-text("Criar projeto")',
    'button:has-text("Create new project")',
    'a[href*="/flow/project/"]:has-text("Novo")',
  ],
};

/**
 * Converte um seletor `:has-text("texto")` para um predicate function,
 * ja que `:has-text` nao e CSS nativo (e do Playwright).
 * Retorna null se o seletor nao precisar de conversao.
 */
export function hasTextSelector(selector: string): { attribute: string; value: string } | null {
  const match = selector.match(/:has-text\("([^"]+)"\)/);
  if (!match) return null;
  return { attribute: 'innerText', value: match[1] };
}

/**
 * Encontra um elemento no DOM usando array de seletores (com fallback).
 * Retorna o primeiro elemento encontrado ou null.
 */
export function findElement(selectors: string[], container: Document | Element = document, timeoutMs = 8000): Promise<Element> {
  return new Promise((resolve, reject) => {
    const start = Date.now();

    function trySelectors(): boolean {
      for (const sel of selectors) {
        const hasText = hasTextSelector(sel);
        if (hasText) {
          // Seletor baseado em texto
          const all = container.querySelectorAll('button, a, span, div, option, i, label, p, li, td, th');
          for (const el of all) {
            if (el.textContent?.trim().toLowerCase().includes(hasText.value.toLowerCase())) {
              resolve(el);
              return true;
            }
          }
        } else {
          const el = container.querySelector(sel);
          if (el) {
            resolve(el);
            return true;
          }
        }
      }
      return false;
    }

    // Tenta imediatamente
    if (trySelectors()) return;

    // Observa mudancas no DOM
    const observer = new MutationObserver(() => {
      if (trySelectors()) observer.disconnect();
    });
    observer.observe(document.body || container, { childList: true, subtree: true });

    // Timeout
    setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Elemento nao encontrado. Seletores: ${selectors.join(', ')}`));
    }, timeoutMs);
  });
}
