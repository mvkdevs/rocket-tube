# Thumbnail Flow Strategy

> Estrategia completa do sistema de geracao de thumbnails com IA via Google Flow
> Criada em: 28/07/2026 | Corrigida em: 29/07/2026
> Esta estrategia deve ser preservada a todo custo — contem a arquitetura central do RocketTube.

---

## Visao Geral

O RocketTube vai criar thumbnails personalizadas para cada video usando:
1. **Frame Picker** — usuario escolhe o frame exato do video como base (✅ implementado)
2. **Browser Extension** — le videos do IndexedDB do RocketTube e automatiza o Google Flow
3. **Google Flow Automation** — automatiza `labs.google/fx/pt/tools/flow` para gerar thumbs via IA
4. **Integracao Editor** — thumb gerada aparece automaticamente na grade

Tudo isso roda no navegador do usuario (contas Google pessoais), sem custos de API externa.

---

## Arquitetura

```
RocketTube Web App (localhost:3000 / vercel.app)
      │
      │  background lê IndexedDB via chrome.scripting.executeScript
      ▼
┌─────────────────────────────┐
│  Extensao Chrome (MV3)      │
│  Framework: WXT             │
│                             │
│  background/                │
│    → lê videos do           │
│      IndexedDB do           │
│      RocketTube Web App     │
│    → gerencia fila de       │
│      geracao                │
│    → abre Google Flow       │
│      em nova tab            │
│    → baixa thumb gerada     │
│                             │
│  sidepanel/                 │
│    → lista de videos do     │
│      RocketTube             │
│    → botao "Gerar           │
│      Thumbnails"            │
│    → status da fila         │
│      (gerando/concluido/    │
│       erro)                 │
└──────────┬──────────────────┘
           │ abre em nova tab
           ▼
┌─────────────────────────────┐
│  Google Flow                │
│  labs.google/fx/pt/tools/   │
│  flow                       │
│                             │
│  content/flow.ts            │
│    → injetado em            │
│      flow.google            │
│    → automatiza a UI:       │
│      1. Upload do frame     │
│         base                │
│      2. Cola prompt mestre  │
│         com metadados       │
│      3. Seleciona modelo    │
│         (Imagen / Nano      │
│          Banana)            │
│      4. Clica "Gerar"       │
│      5. Aguarda resultado   │
│      6. Download automatico │
└──────────┬──────────────────┘
           │ thumb gerada
           ▼
┌─────────────────────────────┐
│  RocketTube Editor (Web App)│
│                             │
│  receiver/                  │
│    → hook useThumbnail      │
│      Receiver               │
│    → escuta thumbs da       │
│      extensao               │
│                             │
│  db/                        │
│    → salva thumbnailFile    │
│      + thumbnailUrl no      │
│      IndexedDB              │
│                             │
│  grid/                      │
│    → badge "IA" nas thumbs │
│      geradas por AI         │
│    → fallback: frame picker │
└─────────────────────────────┘
```

---

## Fases de Implementacao

### Fase 1 — Frame Picker (RocketTube Web App) ✅

**Objetivo:** Substituir `generateVideoThumbnail()` atual (frame fixo 1s, 320x180) por um seletor de frames interativo com resolucao correta.

**Status:** ✅ Implementado em `components/frame-picker-dialog.tsx`

**Tasks executadas:**
- [x] 1.1 Componente `FramePickerDialog` — modal com `<video>` + scrubber + canvas preview
- [x] 1.2 Usuario arrasta slider para escolher o timestamp exato
- [x] 1.3 Detectar orientacao do video (`videoWidth x videoHeight`)
- [x] 1.4 Gerar thumbnail na resolucao correta:
  - Horizontal (16:9) → 1280x720
  - Vertical (9:16, TikTok/Shorts) → 720x1280
  - Quadrado (1:1) → 720x720
- [x] 1.5 Salvar `thumbnailFile` + `thumbnailTimestamp` no IndexedDB
- [x] 1.6 Botao "Escolher Frame" na grade do editor
- [x] 1.7 Fallback: auto-generate do primeiro frame

---

### Fase 2 — Extensao Chrome (MV3)

**Objetivo:** Extensao que le os videos do IndexedDB do RocketTube e automatiza o Google Flow para gerar thumbnails via IA.

**Stack:** WXT (wxt.dev) — framework TypeScript moderno para extensoes MV3

**Arquitetura:** A extensao NAO detecta paginas YouTube/TikTok. Os videos ja estao no IndexedDB do proprio RocketTube. A extensao apenas:
1. Le os videos do IndexedDB do web app (via `chrome.scripting.executeScript`)
2. Exibe no Side Panel
3. Quando usuario clica "Gerar Thumbnail", abre o Google Flow em nova tab
4. O content script `flow.ts` automatiza o Flow para gerar a thumbnail

**Tasks:**
- [x] 2.1 Scaffold com WXT (`wxt init`) — ✅ concluido
- [x] 2.2 Background worker: leitura do IndexedDB do web app via `chrome.scripting` — ✅ concluido
- [x] 2.3 Side Panel UI: lista de videos, status badges, placeholder "Gerar Thumbnail" — ✅ concluido
- [x] 2.4 Build + Instalador (PowerShell + .bat) — ✅ concluido
- [x] 2.5 API Bridge no web app (`/api/extension/[...path]`) — ✅ concluido
- [ ] **2.6 Content script `flow.ts` (Google Flow automation):**
  - URL pattern: `labs.google/fx/pt/tools/flow*`
  - Automatizar UI para gerar thumbnail:
    1. Upload do frame base
    2. Preencher prompt com metadados do video
    3. Selecionar modelo (Imagen / Nano Banana)
    4. Clicar "Gerar"
    5. Aguardar resultado
    6. Download automatico
- [ ] **2.7 Botao "Gerar Thumbnail" funcional** — conectar ao pipeline: abrir Flow tab, passar metadados, receber resultado
- [ ] **2.8 Fila de geracao no background** — um por vez, gerenciar estado (gerando/concluido/erro)
- [ ] **2.9 Engine de Prompt Mestre** (`utils/prompt-engine.ts`):
  - Template: frame base + titulo + descricao + tags
  - Prompt sera definido posteriormente (decisao adiada)
  - Variaveis: `{{title}}`, `{{description}}`, `{{tags}}`, `{{category}}`

---

### Fase 3 — Integracao com o Editor

**Objetivo:** Thumb gerada pelo Flow aparece automaticamente na grade do RocketTube.

**Tasks:**
- [ ] 3.1 Bridge extensao ↔ web app:
  - Extensao: `chrome.runtime.sendMessage` + `chrome.tabs.sendMessage` (se o RocketTube estiver aberto)
  - Fallback: salvar no `chrome.storage.local` e o web app ler na proxima abertura
- [ ] 3.2 Hook `useThumbnailReceiver` no web app:
  - Escuta mensagens da extensao
  - Valida e salva thumbnailFile no IndexedDB
- [ ] 3.3 Auto-incorporacao na grade:
  - Ao receber thumb, atualiza o video correspondente (match por `id` do IndexedDB)
  - Exibe na grade com badge "IA"
- [ ] 3.4 Badge "IA" / "AI Generated":
  - Indicador visual na thumbnail da grade
  - Diferencia thumbs geradas por IA vs frame manual

---

## Decisoes Arquiteturais

### Por que Google Flow em vez de API paga?
| Criterio | Google Flow | Replicate / Stability AI |
|----------|-------------|--------------------------|
| Custo | Gratuito (conta Google) | Por geracao (~$0.01-0.10) |
| Qualidade | Imagen 4, Nano Banana | Varia por modelo |
| Controle | Automacao via browser | API direta |
| Escalabilidade | Limitado a 1 usuario por vez | Ilimitado (com pagamento) |

### Por que o usuario e redirecionado ao Flow?
O usuario ja esta logado no Google no proprio navegador. A extensao abre o Flow na tab do usuario, e o content script automatiza os cliques. Isso:
- Nao exige API keys
- Nao expoe contas Google
- Usa a sessao do proprio usuario
- Funciona enquanto o Flow for gratuito

### Por que a extensao NAO detecta YouTube/TikTok?
Os videos nao sao detectados navegando. O usuario faz upload dos videos no RocketTube Editor, e os dados ficam salvos no IndexedDB do web app. A extensao le esses dados diretamente — nao precisa extrair de paginas externas.

### Fluxo reforcado
```
1. Usuario faz upload de videos no RocketTube Editor
2. Abre o Side Panel da extensao
3. Ve os videos listados (lidos do IndexedDB)
4. Clica "Gerar Thumbnail" em um video
5. Extensao abre labs.google/fx/pt/tools/flow em nova tab
6. Content script flow.ts automatiza:
   a. Upload do frame base do video
   b. Cola prompt mestre com metadados
   c. Seleciona modelo
   d. Clica "Gerar"
   e. Aguarda e baixa o resultado
7. Extensao envia thumb para o RocketTube Editor
8. Editor atualiza a grade com a nova thumbnail
9. Usuario revisa e publica o video
```

### Resolucao da Thumbnail
A resolucao respeita o aspect ratio do video original:
- `videoWidth > videoHeight` → 1280x720 (16:9)
- `videoHeight > videoWidth` → 720x1280 (9:16)
- `videoWidth === videoHeight` → 720x720 (1:1)

### WXT como framework de extensao
WXT (https://wxt.dev) foi escolhido por:
- TypeScript nativo
- Configuracao zero para MV3
- HMR durante desenvolvimento
- Build para Chrome, Edge, Firefox
- Leve e rapido

---

## Prompt Mestre (a definir)

Template a ser definido em sessoes futuras. Estrutura esperada:

```
// Variaveis disponiveis:
// {{title}} - titulo do video
// {{description}} - descricao do video
// {{tags}} - tags separadas por virgula
// {{category}} - categoria do video (gaming, tech, etc.)
// {{frame_base}} - frame base do video como referencia visual

// Exemplo de estrutura:
"Criar thumbnail para YouTube.
Video: {{title}}
Categoria: {{category}}
Estilo: [a definir]
Incluir texto na thumbnail: {{title}}
Referencia visual: [frame_base]"
```

---

## Backup da Estrategia

Este documento e o registro oficial da estrategia de thumbnails do RocketTube.
Copias sincronizadas:
- `agent/memory/thumbnail-flow-strategy.md` (local)
- `MvK Brain/.../RocketTube/thumbnail-flow-strategy.md` (vault, apos sync)

---

*Ultima atualizacao: 29/07/2026*
