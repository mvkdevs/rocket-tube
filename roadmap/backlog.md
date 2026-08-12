# Backlog - RocketTube

> Planejamento completo do produto, fase por fase
> **Ordem de build:** Fase 0 → Fase 1 (API) → Fase 2 (App Web) → Fase 3 (Landing Page) → Fases 4-5 (Expansão)

---

## Rationale: Landing Page por último

1. **Screenshots reais** do dashboard em vez de mockups genéricos
2. **Features validadas** — o que está no código é o que está na landing
3. **URLs reais** para o CTA "Ver Demo" apontar para o app funcional
4. **Mensagem precisa** — baseada na experiência real do usuário
5. **Testemunhais** de beta testers enriquecem a página

---

## Arquitetura do Sistema

```
┌────────────────────────────────────────────────────────────┐
│                    code/web (Vercel)                        │

│                    code/landing (Vercel) — Fase 3           │

│  (criada por último, com screenshots reais do web)          │
└────────────────────────────────────────────────────────────┘
```

### Estrutura do Monorepo

```
rocket-tube/
├── packages/
│   ├── shared/          # Tipos, schemas, utils compartilhados
│   ├── ui/              # Componentes de UI (shadcn + custom)
│   └── config/          # ESLint, TypeScript, Tailwind configs
├── code/
│   ├── api/             # Backend NestJS (Fase 1)
│   ├── web/             # App principal Next.js (Fase 2)
│   └── landing/         # Landing page Next.js (Fase 3)
├── agent/               # Memória local e sync com vault
├── mvkBrain/            # Design system
├── roadmap/             # Backlog e TODO ativo
└── turbo.json           # Turborepo config
```

---

## Fase 0: Setup do Monorepo
**Ordem de build:** 0º — Base técnica do projeto

**Status:** ✅ Concluída (22/05/2026 - 11:49:29) — commit `023124a`

### Tecnologias
| Ferramenta | Versão | Uso |
|------------|--------|-----|
| Node.js | 20 LTS | Runtime |
| pnpm | 9+ | Package manager |
| Turborepo | 2+ | Monorepo |
| TypeScript | 5+ | Linguagem |
| ESLint | 9+ | Lint |
| Prettier | 3+ | Formatação |

### Tasks
| # | Tarefa | Status | Início | Término | Commit |
|---|--------|--------|--------|---------|--------|
| 0.1 | Inicializar monorepo com Turborepo | ✅ | 22/05/2026 - 11:49:29 | 22/05/2026 - 11:49:29 | `023124a` |
| 0.2 | Configurar TypeScript compartilhado | ✅ | 22/05/2026 - 11:49:29 | 22/05/2026 - 11:49:29 | `023124a` |
| 0.3 | Configurar ESLint + Prettier | ✅ | 22/05/2026 - 11:49:29 | 22/05/2026 - 11:49:29 | `023124a` |
| 0.4 | Configurar pacote `shared` (tipos YouTube API, schemas) | ✅ | 22/05/2026 - 11:49:29 | 22/05/2026 - 11:49:29 | `023124a` |
| 0.5 | Configurar pacote `ui` (shadcn/ui + tokens de design) | ✅ | 22/05/2026 - 11:49:29 | 22/05/2026 - 11:49:29 | `023124a` |

---

## Fase 1: API (NestJS + TypeORM + YouTube Data API)
**Ordem de build:** 1º — Backend do sistema

**Status:** ✅ Concluída

### Stack
| Tecnologia | Uso |
|------------|-----|
| NestJS | Framework backend |
| TypeORM 1.0.0 + SQLite | ORM (dev); PostgreSQL em produção |
| YouTube Data API v3 | API externa |
| JWT + Google OAuth | Autenticação (PKCE flow) |
| AES-256-GCM | Criptografia BYOK |
| ~~Supabase~~ | *(adiado)* |
| ~~Prisma ORM~~ | *(adiado)* |
| ~~Redis + BullMQ~~ | *(adiado)* |

### Módulos
```
api/src/
├── auth/           # Google OAuth + JWT (POST /auth/google, POST /auth/google/code)
├── api-keys/       # BYOK (CRUD, validação YouTube, criptografia AES-256-GCM)
├── videos/         # CRUD vídeos + upload multer + file serve
├── database/       # TypeORM SQLite config
├── entities/       # User, ApiKey, Video
└── common/         # CryptoService (encriptação)
```

### Tasks
| # | Tarefa | Status | Início | Término | Commit |
|---|--------|--------|--------|---------|--------|
| 1.1 | `nest new code/api` | ✅ | 22/05/2026 - 11:49:29 | 22/05/2026 - 12:00:10 | `7231862` |
| 1.2 | ~~Supabase~~ *(adiado)* | ⏳ | — | — | — |
| 1.3 | ~~Prisma~~ *(adiado)* | ⏳ | — | — | — |
| 1.4 | ~~Redis + BullMQ~~ *(adiado)* | ⏳ | — | — | — |
| 1.5 | Módulo Auth (Google OAuth + JWT guard) | ✅ | 22/05/2026 - 12:00:10 | 22/05/2026 - 13:27:00 | `3ff2e27` + `5bd0ace` |
| 1.6 | Módulo API Keys (BYOK - criptografia + validação YouTube API) | ✅ | 22/05/2026 - 12:00:10 | 22/05/2026 - 12:08:17 | `3ff2e27` |
| 1.7 | TypeORM config (SQLite + entidades User/ApiKey/Video) | ✅ | 22/05/2026 - 12:00:10 | 22/05/2026 - 12:08:17 | `3ff2e27` |
| 1.8 | Módulo Videos (CRUD + upload multer + file serve) | ✅ | 22/05/2026 - 12:08:17 | 22/05/2026 - 12:12:47 | `4299b2d` |
| 1.9 | ~~Módulo Queue (BullMQ)~~ *(adiado)* | ⏳ | — | — | — |
| 1.10 | ~~Erro 403 + expurgo~~ *(adiado)* | ⏳ | — | — | — |
| 1.11 | Testes unitários e de integração | Pendente | — | — | — |

### Critérios de Sucesso
- Upload de 6+ vídeos em lote via API
- Reagendamento automático ao estourar cota
- Chave BYOK validada contra YouTube Data API
- RLS funcionando por usuário

---

## Fase 2: App Web (Next.js + Dashboard)
**Ordem de build:** 2º — O produto que o usuário vai usar

**Status:** 🟡 Ativa (fase atual)

### Stack
| Tecnologia | Uso |
|------------|-----|
| Next.js 16.2.6 (App Router) | Framework |
| shadcn/ui v4 (Base UI) | Componentes |
| Tailwind CSS v4 | Estilização |
| Google Identity Services | OAuth (initCodeClient PKCE) |
| JWT (via API) | Autenticação |

### Páginas
```
code/web/src/app/
├── page.tsx         # Login Google OAuth
├── dashboard/       # Status: total, prontos, agendados, API Keys
├── upload/          # Upload multi-arquivo drag & drop
├── editor/          # Grade de Edição (⭐ feature principal)
├── schedule/        # Agendamento com regras + timeline
└── api-keys/        # CRUD API Keys BYOK
```

### Tasks
| # | Tarefa | Status | Início | Término | Commit |
|---|--------|--------|--------|---------|--------|
| 2.1 | Scaffold Next.js 16 + shadcn/ui v4 | ✅ | 22/05/2026 - 12:12:47 | 22/05/2026 - 12:53:00 | `a19b1cc` |
| 2.2 | Auth context + Google OAuth (lazy init, JWT) | ✅ | 22/05/2026 - 12:12:47 | 22/05/2026 - 13:00:00 | `a19b1cc` + `5bd0ace` |
| 2.3 | API client + pages (login, dashboard, api-keys, upload) | ✅ | 22/05/2026 - 12:12:47 | 22/05/2026 - 13:00:00 | `a19b1cc` |
| 2.4 | Design system CSS vars (Rocket Red, Blast Orange, Cosmic Purple) | ✅ | 22/05/2026 - 12:12:47 | 22/05/2026 - 13:00:00 | `a19b1cc` |
| 2.5 | Setup Wizard (tutorial + formulário API Key) | ✅ | 11/07/2026 | 28/07/2026 | `d73c095` |
| 2.6 | Grade de Edição (tabela editável: título, descrição, tags) | ✅ | 22/05/2026 - 13:40:00 | 22/05/2026 - 13:50:00 | `6e32653` |
| 2.7 | Agendamento (regra "postar X a cada Y dias") | ✅ | 22/05/2026 - 13:40:00 | 22/05/2026 - 13:50:00 | `6e32653` |
| 2.8 | Upload multi-arquivo (drag & drop múltiplos) | ✅ | 22/05/2026 - 13:40:00 | 22/05/2026 - 13:50:00 | `6e32653` |
| 2.9 | Testes E2E com Playwright | Pendente | — | — | — |
| 2.10 | **Bug: preview de vídeo redireciona ao YouTube** — Player embed falhando; implementar fallback com video nativo + youtube-nocookie | Pendente | — | — | — |

### Tasks futuras — Sistema de Thumbnails 🖼️ (Prioridade: 🔴 Máxima)
> Estratégia completa documentada em `agent/memory/thumbnail-flow-strategy.md`

Este sistema substitui as tasks 2.11-2.16 anteriores. O novo escopo integra:
- **Frame Picker** no editor web (Fase 1)
- **Extensão Chrome** com WXT (Fase 2)
- **Automação Google Flow** para geração via IA (Fase 3)
- **Integração extensão ↔ editor** (Fase 4)

| # | Tarefa | Status | Obs |
|---|--------|--------|-----|
| **Fase 1 — Frame Picker** | | |
| 2.11 | Componente FramePickerDialog (modal + slider + canvas) | Pendente | Substitui generateVideoThumbnail() atual |
| 2.12 | Detecção de orientação do vídeo + resolução correta | Pendente | 16:9 → 1280x720, 9:16 → 720x1280, 1:1 → 720x720 |
| 2.13 | Salvar thumbnailFile + thumbnailTimestamp no IndexedDB | Pendente | Nova versão do db.ts |
| 2.14 | Botão "Escolher Frame" na grade + fallback para 1s | Pendente | |
| **Fase 2 — Extensão Chrome** | | |
| 2.15 | Scaffold WXT + background lê IndexedDB do web app | ✅ | chrome.scripting.executeScript |
| 2.16 | Side Panel UI (lista de vídeos + status + botão placeholder) | ✅ | React + WXT |
| 2.17 | Build + Instalador (PowerShell + .bat) | ✅ | |
| 2.18 | API Bridge no web app (`/api/extension/[...path]`) | ✅ | |
| 2.19 | Content script flow.ts (automação Google Flow) | Pendente | labs.google/fx/pt/tools/flow |
| 2.20 | Botão "Gerar Thumbnail" funcional (abrir Flow + pipeline) | Pendente | |
| 2.21 | Fila de geração no background | Pendente | |
| 2.22 | Engine de Prompt Mestre | Pendente | |
| | **Nota:** A extensão NÃO detecta YouTube/TikTok. Os vídeos são lidos do IndexedDB do próprio RocketTube. | | |
| **Fase 3 — Google Flow Automation** | | |
| 2.19 | Content script flow.ts para labs.google/fx/pt/tools/flow | Pendente | Automatiza UI do Flow |
| 2.20 | Engine de Prompt Mestre (template) | Pendente | A definir em sessão futura |
| 2.21 | Pipeline: upload frame → prompt → gerar → download | Pendente | |
| **Fase 4 — Integração** | | |
| 2.22 | Bridge extensão ↔ web app (postMessage / chrome.runtime) | Pendente | |
| 2.23 | Hook useThumbnailReceiver + auto-incorporação no IndexedDB | Pendente | |
| 2.24 | Badge "IA" na grade para thumbs geradas por IA | Pendente | |

### Tasks futuras — Editor de Vídeo 🎬 (Prioridade: 🔴 Alta)
> Documento mestre detalhado: `.opencode/agent-memory/tasks/task-04-video-editor.md`
> **Engine:** FFmpeg.wasm no browser (100% local) | **Alvo:** Shorts/Clipes ≤3min
> **Legendas:** duplo caminho — soft (YouTube `captions.insert`) ou queimada (TikTok/Shorts)

| # | Tarefa | Status | Deps | Obs |
|---|--------|--------|------|-----|
| 2.25 | Setup deps (`@ffmpeg/ffmpeg` + `@ffmpeg/core`) + loader lazy `lib/ffmpeg.ts` + checkpoint filtro `subtitles` | Pendente | — | Validar libass; fallback drawtext/canvas+overlay |
| 2.26 | Rota `/video-editor` + shell da página + ffmpeg-loader (progresso WASM) | Pendente | 2.25 | `dynamic ssr:false` obrigatório |
| 2.27 | Timeline + trim (marcadores I/O, alças in/out, preview loop) | Pendente | 2.26 | |
| 2.28 | Transformações: velocidade (0.5–4x), rotação, mirror, crop 9:16 | Pendente | 2.27 | atempo em cascata >2x |
| 2.29 | Painel de áudio: mudo + volume | Pendente | 2.27 | |
| 2.30 | Pipeline de export (filter_complex → concat → IndexedDB) + progresso real | Pendente | 2.28, 2.29 | Substitui `file`, regenera thumb, status→draft |
| 2.31 | Editor SRT (grid, import/export .srt, preview ao vivo) | Pendente | 2.27 | |
| 2.32 | Legenda soft (`captions.insert` no youtube.ts) + queimada (subtitles/drawtext) | Pendente | 2.30, 2.31 | Não bloqueia publish em erro |
| 2.33 | Integração: botão "✂️ Editar vídeo" na grade + publish dispara captions | Pendente | 2.30, 2.32 | |
| 2.34 | Testes manuais completos + correções | Pendente | 2.33 | Script no task doc §6 |
| 2.35 | Docs (session-context, todo, backlog) | Pendente | 2.34 | |

### Critérios de Sucesso
- Setup Wizard concluído em < 5 minutos
- Grade de edição: 20+ vídeos editados em < 5 minutos
- Thumbnail criada em < 30 segundos (template ou IA)
- Upload + agendamento funcionando de ponta a ponta

---

## Fase 3: Landing Page (por último)
**Ordem de build:** 3º — Página de marketing com assets reais

**Status:** ⏳ Aguardando Fase 2

### Por que por último?
- ✅ Screenshots reais do dashboard (em vez de mockups)
- ✅ URLs funcionais para "Ver Demo" e "Experimentar"
- ✅ Features validadas pelo código
- ✅ Testemunhais de beta testers (se houver)
- ✅ Design consistente com o produto real

### Stack
| Tecnologia | Uso |
|------------|-----|
| Next.js 15+ | Framework |
| shadcn/ui | Componentes |
| Tailwind CSS v4 | Estilização |
| Framer Motion | Animações |
| Lucide Icons | Ícones |

### Seções
```
1. NAVBAR
   ├── Logo RocketTube
   ├── Links: Features → Preço → Contato
    └── CTA: "Iniciar Gratuito" (link para web real)

2. HERO
   ├── Headline: baseada no valor real entregue
   ├── Screenshot real do dashboard (não mockup)
   ├── CTA Principal: "Começar Agora →"
   ├── CTA Secundário: "Ver Demo" (link para app.web real)
   └── Status: "N users ativos | X vídeos publicados"

3. FEATURES (3 cards com screenshots reais)
   ├── 🚀 Upload em Lote
   ├── ✏️ Grade de Edição
   └── 📅 Agendamento Inteligente

4. HOW IT WORKS (3 passos, com prints reais)
   ├── 1. Conecte sua API Key
   ├── 2. Selecione e edite em massa
   └── 3. Agende e publique

5. PRICING (baseado em dados reais de uso)
   ├── Free, Creator, Pro

6. FAQ (baseada em dúvidas reais de usuários)
   ├── "É seguro usar minha API Key?"
   ├── "O YouTube pode me banir?"
   └── "Preciso de conhecimentos técnicos?"

7. FOOTER
```

### Identidade Visual
| Elemento | Aplicação |
|----------|-----------|
| **Cores** | Hero: Gradiente `#E11D48 → #F97316`. Fundo: `#FAFAFA`. CTAs: `#E11D48` |
| **Tipografia** | Headlines: Space Grotesk. Body: DM Sans |
| **Animações** | Fade-in no scroll, hover lift nos cards, CTA pulse |
| **Assets** | Screenshots REAIS do dashboard (não mockups) |
| **Modo escuro** | Opcional (toggle) |

### Tasks
| # | Tarefa | Status | Início | Término | Commit |
|---|--------|--------|--------|---------|--------|
| 3.1 | `npx create-next-app@latest code/landing` | Pendente | — | — | — |
| 3.2 | Capturar screenshots reais do dashboard | Pendente | — | — | — |
| 3.3 | Configurar shadcn/ui + fontes + tokens | Pendente | — | — | — |
| 3.4 | Navbar + Hero (com screenshot real) | Pendente | — | — | — |
| 3.5 | Features (com prints reais de cada funcionalidade) | Pendente | — | — | — |
| 3.6 | How It Works + Pricing + FAQ | Pendente | — | — | — |
| 3.7 | Animações (Framer Motion) | Pendente | — | — | — |
| 3.8 | SEO (meta tags, Open Graph) | Pendente | — | — | — |
| 3.9 | Deploy na Vercel | Pendente | — | — | — |

---

## Fase 4: Expansão Multicanal (TikTok & Reels)
**Ordem de build:** 4º — Hub de distribuição total

**Status:** 🔵 Futuro

### Entregáveis
- [ ] **Integração TikTok API** — Upload + agendamento inteligente em lote (réplica do fluxo YouTube)
- [ ] **Instagram Reels via Meta API** — Fluxo OAuth 2.0 para contas profissionais
- [ ] **Repostagem Inteligente** — Botão "Invasão Digital" que replica vídeo em todas as redes

### Tasks TikTok
| # | Tarefa | Status | Obs |
|---|--------|--------|-----|
| 4.1 | Camada de abstração `PlatformClient` (interface comum upload/publish) | Pendente | Desacoplar youtube.ts |
| 4.2 | Cliente `tiktok.ts` (upload, publish, status, OAuth) | Pendente | ~200 linhas |
| 4.3 | Backend: módulo auth TikTok (OAuth PKCE) no NestJS | Pendente | Novo endpoint `/auth/tiktok` |
| 4.4 | DB: migração IndexedDB para `platform`, `platformId`, `platformUrl` | Pendente | Version 4 do Dexie |
| 4.5 | UI: seletor de plataforma no upload + coluna na grade de edição | Pendente | Editor + upload pages |
| 4.6 | UI: botão "Publicar no TikTok" + status por plataforma | Pendente | Replicar fluxo YouTube |
| 4.7 | Agendamento Inteligente replicado para TikTok | Pendente | Reuso do SmartScheduleDialog |

### Tasks — Publicação Dupla (YouTube + TikTok) 🔁 (Prioridade: Alta)
| # | Tarefa | Status | Obs |
|---|--------|--------|-----|
| 4.8 | Modal de envio com checkboxes de plataforma (YouTube / TikTok) | Pendente | Usuário seleciona para quais plataformas publicar |
| 4.9 | Upload sequencial (YouTube → TikTok ou TikTok → YouTube) | Pendente | Feedback de progresso independente por plataforma |
| 4.10 | Barra de progresso individual por plataforma no modal | Pendente | Indicador visual de etapa atual + % concluído |
| 4.11 | Tratamento de erros por plataforma (falha em uma não cancela a outra) | Pendente | Isolar falhas; exibir status individual pós-envio |

### Tasks — TikTok Business API 📊 (Prioridade: Média)
| # | Tarefa | Status | Obs |
|---|--------|--------|-----|
| 4.12 | Solicitar acesso à TikTok Business API | Pendente | Necessário cadastro no TikTok Business Developer Portal |
| 4.13 | Módulo de autenticação Business (OAuth + tokens de acesso) | Pendente | Escopo `user.info.basic`, `video.upload`, `video.publish` |
| 4.14 | endpoint `/analytics/tiktok` no NestJS | Pendente | Proxy para Business API; cache de métricas |
| 4.15 | Dashboard TikTok com dados reais (views, followers, engagement) | Pendente | Substituir placeholders atuais por dados da API |
| 4.16 | Histórico de métricas por vídeo publicado | Pendente | Armazenar snapshots periódicos no IndexedDB |

### Critérios de Sucesso
- Publicação simultânea em 3 plataformas
- Agendamento em lote funcionando no TikTok (igual ao YouTube)
- Upload duplo com progresso individual por plataforma
- Dashboard TikTok exibindo métricas reais (não placeholders)
- Legendas otimizadas por plataforma

---

## Fase 5: Growth e Viralização
**Ordem de build:** 5º — Marketing de resultados

**Status:** 🔵 Futuro

### Entregáveis
- [ ] **Programa de Indicação "Combustível Extra"** — Recompensas por referral
- [ ] **Selo "Powered by MvK RocketTube"** — Inserção opcional em descrições
- [ ] **Dashboard de Métricas de Crescimento** — Dias de trabalho economizados

### Critérios de Sucesso
- NPS > 50
- Taxa de ativação > 60%

---

## Fase 6: Extensão de Navegador 🧩
**Ordem de build:** 6º — Automação via Browser Extension

**Status:** 🔵 Futuro

**Prioridade:** Média

### Stack
| Tecnologia | Uso |
|------------|-----|
| Manifest V3 (Chrome/Edge) | Plataforma da extensão |
| TypeScript | Linguagem |
| WebApp API (existente) | Comunicação com backend |
| IndexedDB (local) | Cache e armazenamento local |

### Entregáveis
- [ ] **Extensão Chrome/Edge Manifest V3** — Integração com o ecossistema RocketTube
- [ ] **Comunicação com WebApp via API** — Autenticação compartilhada (JWT)
- [ ] **Detecção de páginas de vídeo** — Identificar URLs de plataformas de vídeo
- [ ] **Extração de metadados** — Título, descrição, tags a partir da página detectada
- [ ] **Upload simplificado** — Botão de ação rápida para enviar vídeo ao RocketTube

### Tasks
| # | Tarefa | Status | Obs |
|---|--------|--------|-----|
| 6.1 | Scaffold do projeto da extensão (Manifest V3 + bundler) | Pendente | Usar WXT ou Plasmo framework |
| 6.2 | Autenticação compartilhada (JWT via WebApp) | Pendente | Reuso do fluxo OAuth existente |
| 6.3 | Content script: detecção de páginas de vídeo (YouTube, TikTok) | Pendente | Pattern matching de URL + DOM |
| 6.4 | Content script: extração de metadados da página | Pendente | Título, descrição, tags, thumbnail URL |
| 6.5 | Popup UI com botão "Enviar para RocketTube" | Pendente | Interface minimalista com status |
| 6.6 | API de comunicação com a WebApp (background script) | Pendente | fetch para API RocketTube com JWT |
| 6.7 | Fluxo de upload simplificado a partir da extensão | Pendente | Envio do vídeo para fila de processamento |
| 6.8 | Publicação na Chrome Web Store + Edge Add-ons | Pendente | Processo de review e distribuição |

### Critérios de Sucesso
- Upload de vídeo em 2 cliques a partir de qualquer página de vídeo
- Autenticação fluida entre extensão e WebApp
- Publicação na Chrome Web Store aprovada

---

## DevOps

| # | Tarefa | Fase | Status | Início | Término | Commit |
|---|--------|------|--------|--------|---------|--------|
| D.1 | Configurar CI/CD (GitHub Actions) | Transversal | Pendente | — | — | — |
| D.2 | Deploy API (Render / Railway) | Fase 1 | Pendente | — | — | — |
| D.3 | Deploy App Web (Vercel) | Fase 2 | Pendente | — | — | — |
| D.4 | Deploy Landing (Vercel) | Fase 3 | Pendente | — | — | — |
| D.5 | Configurar domínio e SSL | Fase 3 | Pendente | — | — | — |

---

## Cronograma Estimado

| Fase | Duração | Depende de |
|------|---------|------------|
| **Setup Monorepo** | 1 dia | — |
| **API - Auth + BYOK** | 3 dias | Setup |
| **API - Upload + Queue** | 5 dias | Auth |
| **App Web - Auth + Wizard** | 3 dias | API Auth |
| **App Web - Dashboard + Upload** | 5 dias | API Upload |
| **App Web - Grade + Agendamento** | 5 dias | Dashboard |
| **Landing Page** | 3-5 dias | App Web pronto |
| **Expansão Multicanal (TikTok, Reels, Dupla publicação)** | 10-15 dias | App Web + API |
| **Browser Extension** | 8-12 dias | App Web + API |
| **Deploy + Testes Finais** | 2 dias | Tudo |

**Total estimado:** ~45-60 dias úteis (9-12 semanas)

---

## KPIs Globais

| KPI | Meta | Frequência |
|-----|------|------------|
| **Custo por Vídeo (CPV)** | < R$ 0,50 | Mensal |
| **Taxa de Ativação** | > 60% | Semanal |
| **LTV (Lifetime Value)** | > 6 meses | Trimestral |
| **Conversão de Setup** | > 70% | Semanal |
| **Eficiência de Storage** | < R$ 0,10/vídeo | Mensal |
| **Churn Técnico** | < 5% falhas | Diário |
| **API disponível** | 99.9% uptime | Monitoramento |
| **Upload em lote** | 6+ vídeos | Teste funcional |
| **Setup Wizard** | < 5 minutos | UX test |
| **Grade de edição** | 20+ vídeos em < 5 min | UX test |
| **Lighthouse Landing** | > 95 todos | Lighthouse |
| **CTR Landing** | > 5% | Analytics |

---

*Consolidado dos documentos: roadmap.md, plano-de-execucao.md, TODO.md*
*Baseado nos .docx: "🚀 Roadmap_ MvK RocketTube.docx" e "🚀 Plano de Produto_ MvK YouTube Rocket.docx"*
*Última atualização: 11/07/2026*
