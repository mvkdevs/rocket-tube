# Thumbnail Flow Strategy

> Estrategia completa do sistema de geracao de thumbnails com IA via Google Flow
> Criada em: 28/07/2026
> Esta estrategia deve ser preservada a todo custo — contem a arquitetura central do RocketTube.

---

## Visao Geral

O RocketTube vai criar thumbnails personalizadas para cada video usando:
1. **Frame Picker** — usuario escolhe o frame exato do video como base
2. **Browser Extension** — detecta videos no YouTube/TikTok, extrai metadados
3. **Google Flow Automation** — automatiza `labs.google/fx/pt/tools/flow` para gerar thumbs via IA
4. **Integracao Editor** — thumb gerada aparece automaticamente na grade

Tudo isso roda no navegador do usuario (contas Google pessoais), sem custos de API externa.

---

## Arquitetura

```
YouTube / TikTok
      │
      ▼
┌─────────────────────────────┐
│  Extensao Chrome (MV3)      │
│  Framework: WXT             │
│                             │
│  content/youtube.ts         │
│    → detecta youtube.com/   │
│      watch?v=               │
│    → extrai: titulo,        │
│      descricao, tags,       │
│      thumbnail URL, frame   │
│                             │
│  content/tiktok.ts          │
│    → detecta tiktok.com/    │
│      @usuario/video/        │
│    → extrai: mesmos campos  │
│                             │
│  popup/                     │
│    → lista de videos        │
│      detectados na sessao   │
│    → botao "Gerar Thumbnails"│
│    → status da fila         │
│                             │
│  background/                │
│    → gerencia fila de       │
│      geracao                │
│    → comunicacao com o      │
│      web app                │
└──────────┬──────────────────┘
           │ redireciona usuario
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
│      1. Seleciona modelo    │
│         (Nano Banana /      │
│          Imagen 4)          │
│      2. Cola prompt mestre  │
│         com metadados       │
│      3. Faz upload do       │
│         frame base          │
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

### Fase 1 — Frame Picker (RocketTube Web App)

**Objetivo:** Substituir `generateVideoThumbnail()` atual (frame fixo 1s, 320x180) por um seletor de frames interativo com resolucao correta.

**Tasks:**
- [ ] 1.1 Criar componente `FramePickerDialog` — modal com `<video>` + scrubber + canvas preview
- [ ] 1.2 Usuario arrasta slider para escolher o timestamp exato
- [ ] 1.3 Detectar orientacao do video (`videoWidth x videoHeight`)
- [ ] 1.4 Gerar thumbnail na resolucao correta:
  - Horizontal (16:9) → 1280x720
  - Vertical (9:16, TikTok/Shorts) → 720x1280
  - Quadrado (1:1) → 720x720
- [ ] 1.5 Salvar `thumbnailFile` + `thumbnailTimestamp` no IndexedDB (db.ts - nova versao)
- [ ] 1.6 Botao "Escolher Frame" na grade do editor substituindo auto-generate fixo
- [ ] 1.7 Fallback: se usuario nao escolher frame, usar o primeiro frame (comportamento atual)

**Arquivos envolvidos:**
- `code/web/src/components/frame-picker-dialog.tsx` (NOVO)
- `code/web/src/app/(app)/editor/page.tsx` (modificado)
- `code/web/src/lib/db.ts` (modificado — adicionar `thumbnailTimestamp`)

---

### Fase 2 — Extensao Chrome (MV3)

**Objetivo:** Criar extensao que detecta videos e automatiza o Google Flow.

**Stack:** WXT (wxt.dev) — framework TypeScript moderno para extensoes MV3

**Tasks:**
- [ ] 2.1 Scaffold com WXT (`wxt init`)
- [ ] 2.2 Content script `youtube.ts`:
  - URL pattern: `youtube.com/watch?v=*`
  - Extrair: titulo, descricao, tags, thumbnail URL, duracao, video ID
  - Enviar via `chrome.runtime.sendMessage`
- [ ] 2.3 Content script `tiktok.ts`:
  - URL pattern: `tiktok.com/@*/video/*`
  - Extrair: mesmos campos (adaptado para estrutura do TikTok)
- [ ] 2.4 Content script `flow.ts` (Google Flow automation):
  - URL pattern: `labs.google/fx/pt/tools/flow*`
  - Automatizar UI para gerar thumbnail:
    - Upload do frame base
    - Preencher prompt com metadados do video
    - Selecionar modelo
    - Clicar gerar
    - Aguardar e baixar
- [ ] 2.5 Popup UI (`popup/`):
  - Lista de videos detectados na sessao atual
  - Botao "Gerar Thumbnails" para cada video ou lote
  - Status: aguardando / gerando / concluido / erro
  - Link para abrir o RocketTube Editor
- [ ] 2.6 Background service worker:
  - Gerenciar fila de geracao (um por vez)
  - Abrir Flow em nova tab quando necessario
  - Receber thumb baixada e enviar para o web app
- [ ] 2.7 Engine de Prompt Mestre (`utils/prompt-engine.ts`):
  - Template que combina: frame base + titulo + descricao + tags
  - Prompt sera definido posteriormente (decisao adiada)
  - Variaveis: `{{title}}`, `{{description}}`, `{{tags}}`, `{{category}}`

**Arquivos:** `extensions/rocketube/` (nova pasta na raiz do monorepo)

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
  - Ao receber thumb, atualiza o video correspondente (match por `youtubeId` ou `title`)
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
| Qualidade | Nano Banana, Imagen 4 | Varia por modelo |
| Controle | Automacao via browser | API direta |
| Escalabilidade | Limitado a 1 usuario por vez | Ilimitado (com pagamento) |

### Por que o usuario e redirecionado ao Flow?
O usuario ja esta logado no Google no proprio navegador. A extensao abre o Flow na tab do usuario, e o content script automatiza os cliques. Isso:
- Nao exige API keys
- Nao expoe contas Google
- Usa a sessaodo proprio usuario
- Funciona enquanto o Flow for gratuito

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
// {{frame_base}} - primeiro frame do video como referencia visual

// Exemplo de estrutura:
"Criar thumbnail para YouTube.
Video: {{title}}
Categoria: {{category}}
Estilo: [a definir]
Incluir texto na thumbnail: {{title}}
Referencia visual: [frame_base]"
```

---

## Fluxo Completo (User Journey)

```
1. Usuario navega no YouTube / TikTok
2. Extensao detecta o video automaticamente
3. Popup mostra "Video detectado! Gerar thumbnail?"
4. Usuario clica "Gerar"
5. Extensao:
   a. Extrai frame base + metadados
   b. Abre labs.google/fx/pt/tools/flow em nova tab
   c. Content script injeta prompt + frame
   d. Flow gera a thumbnail
   e. Content script baixa o resultado
6. Extensao envia thumb para o RocketTube Editor
7. Editor atualiza a grade com a nova thumbnail
8. Usuario revisa e publica o video
```

---

## Backup da Estrategia

Este documento e o registro oficial da estrategia de thumbnails do RocketTube.
Copias sincronizadas:
- `agent/memory/thumbnail-flow-strategy.md` (local)
- `MvK Brain/.../RocketTube/thumbnail-flow-strategy.md` (vault, apos sync)

---

*Ultima atualizacao: 28/07/2026*