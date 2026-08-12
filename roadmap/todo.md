# TODO - RocketTube

> Tarefas da fase de implementação atual
> **Fase ativa:** Fase 2 — App Web Dashboard (Next.js)

---

## Fase Concluída: Setup do Monorepo ✅

**Início:** 22/05/2026 - 11:49:29 | **Término:** 22/05/2026 - 11:49:29 | **Commit:** `023124a`

---

## Fase Concluída: API (NestJS) ✅

**Início:** 22/05/2026 - 12:00:10 | **Término:** 22/05/2026 - 12:12:47

**Nota:** Supabase, Prisma, Redis, BullMQ e tratamento de erros adiados — serão retomados quando houver múltiplos usuários.

### Tasks
| # | Tarefa | Status | Início | Término | Commit | Obs |
|---|--------|--------|--------|---------|--------|-----|
| 1.1 | `nest new code/api` | ✅ | 22/05/2026 - 11:49:29 | 22/05/2026 - 12:00:10 | `7231862` | |
| 1.2 | ~~Supabase~~ *(adiado)* | ⏳ | — | — | — | |
| 1.3 | ~~Prisma~~ *(adiado)* | ⏳ | — | — | — | |
| 1.4 | ~~Redis + BullMQ~~ *(adiado)* | ⏳ | — | — | — | |
| 1.5 | Módulo Auth (Google OAuth + JWT guard) | ✅ | 22/05/2026 - 12:00:10 | 22/05/2026 - 13:27:00 | `3ff2e27` + `5bd0ace` | 🔧 Fluxo PKCE. Exige `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` |
| 1.6 | Módulo API Keys (BYOK - criptografia + validação) | ✅ | 22/05/2026 - 12:00:10 | 22/05/2026 - 12:08:17 | `3ff2e27` | |
| 1.7 | TypeORM config (SQLite + entidades User/ApiKey/Video + ScheduleRule) | ✅ | 22/05/2026 - 12:00:10 | 22/05/2026 - 12:08:17 | `3ff2e27` | TypeORM 1.0.0 |
| 1.8 | Módulo Videos (CRUD + upload multer + file serve + batch) | ✅ | 22/05/2026 - 12:08:17 | 22/05/2026 - 13:50:00 | `4299b2d` + `6e32653` | Upload local em `uploads/`. Signed URL exige storage provider |
| 1.9 | ~~Módulo Queue (BullMQ)~~ *(adiado)* | ⏳ | — | — | — | |
| 1.10 | ~~Erro 403 + expurgo~~ *(adiado com Queue)* | ⏳ | — | — | — | |
| 1.11 | Testes unitários e de integração | Pendente | — | — | — | |

---

## Fase Atual: App Web Dashboard (Next.js)

**Início:** 22/05/2026 - 12:12:47
**Progresso:** 83% (19/23 tarefas)

**Nota:** Upload, edição e agendamento funcionando localmente. YouTube publish feito do frontend via API Key do usuário. Módulo Queue (BullMQ) adiado.

### Tasks
| # | Tarefa | Status | Início | Término | Commit | Obs |
|---|--------|--------|--------|---------|--------|-----|
| 2.1 | Scaffold Next.js 16 App Router + shadcn/ui v4 | ✅ | 22/05/2026 - 12:12:47 | 22/05/2026 - 12:53:00 | `a19b1cc` | |
| 2.2 | Auth context + Google OAuth (lazy init, JWT) | ✅ | 22/05/2026 - 12:12:47 | 22/05/2026 - 13:45:00 | `a19b1cc` + `5bd0ace` | Login funcional com PKCE |
| 2.3 | API client + pages (login, dashboard, api-keys, upload) | ✅ | 22/05/2026 - 12:12:47 | 22/05/2026 - 13:00:00 | `a19b1cc` | |
| 2.4 | Design system CSS vars (Rocket Red, Blast Orange, Cosmic Purple) | ✅ | 22/05/2026 - 12:12:47 | 22/05/2026 - 13:00:00 | `a19b1cc` | |
| 2.5 | Setup Wizard (tutorial + formulário API Key) | ✅ | 11/07/2026 | 28/07/2026 | `d73c095` | |
| 2.6 | Grade de Edição (tabela editável: título, descrição, tags) | ✅ | 22/05/2026 - 13:40:00 | 06/06/2026 | `6e32653` + (uncommitted) | Redesenhada: 5 colunas, thumbnail, categoria inline |
| 2.7 | Agendamento (regra "postar X a cada Y dias") | ✅ | 22/05/2026 - 13:40:00 | 22/05/2026 - 13:50:00 | `6e32653` | ScheduleRule entity + CRUD + apply + timeline |
| 2.8 | Upload multi-arquivo (drag & drop múltiplos) | ✅ | 22/05/2026 - 13:40:00 | 22/05/2026 - 13:50:00 | `6e32653` | Fila com progresso, edição de título por arquivo |
| 2.9 | Testes E2E com Playwright | Pendente | — | — | — | |

### Tasks extras — Sessão 06/06/2026
| # | Tarefa | Status | Início | Término | Obs |
|---|--------|--------|--------|---------|-----|
| 2.10 | Quota YouTube removida (código + UI) | ✅ | 06/06/2026 | 06/06/2026 | `QUOTA_LIMIT`, UI badges, settings removidos |
| 2.11 | YouTube API error handling + retry | ✅ | 06/06/2026 | 06/06/2026 | `YouTubeError` class, retry 429/5xx |
| 2.12 | Sidebar colapsável (desktop + mobile drawer) | ✅ | 06/06/2026 | 06/06/2026 | w-64/w-16 toggle, backdrop overlay |
| 2.13 | Top bar responsivo (hamburger, recolhimento) | ✅ | 06/06/2026 | 06/06/2026 | Hamburger só mobile, search/button collapse |
| 2.14 | Thumbnail fallback multi-resolução | ✅ | 06/06/2026 | 06/06/2026 | maxres→hq→mq→default com onError |
| 2.15 | CATEGORY_IDS mapping | ✅ | 06/06/2026 | 06/06/2026 | gaming→20, technology→28, etc. |
| 2.16 | publishAt + setThumbnail + thumbnail real pós-upload | ✅ | 06/06/2026 | 06/06/2026 | privacyStatus: 'private' c/ data futura |
| 2.17 | Geração de thumbnail do primeiro frame | ✅ | 06/06/2026 | 06/06/2026 | generateVideoThumbnail() via video+canvas |

### Tasks extras — Sessão 09/06/2026
| # | Tarefa | Status | Início | Término | Obs |
|---|--------|--------|--------|---------|-----|
| 2.18 | Agendamento Inteligente em lote | ✅ | 09/06/2026 | 09/06/2026 | `generateSmartSlots()` + `SmartScheduleDialog` + botão no Editor |

### Tasks pendentes — Alta Prioridade
| # | Tarefa | Status | Prioridade | Obs |
|---|--------|--------|------------|-----|
| 2.19 | Extração de frames do vídeo para thumbnail | ✅ | 🔴 Alta | `frame-picker-dialog.tsx` com scrubber + canvas + orientation detection |
| 2.20 | Editor básico de thumbnail (texto, filtros, recorte) | Pendente | 🔴 Alta | Canvas API |
| 2.21 | Sistema de templates de thumbnail | Pendente | 🔴 Alta | Templates em IndexedDB |
| 2.22 | Geração de thumbnail via IA | Pendente | 🔴 Alta | Google Flow (estratégia documentada) |
| 2.23 | Salvamento local + envio da thumbnail junto ao vídeo | ✅ | 🔴 Alta | Blob no IndexedDB + `setThumbnail()` via YouTube API |
| 2.24 | Bugfix: `setThumbnail()` não era chamado no upload inicial | ✅ | 🔴 Alta | Corrigido em 29/07/2026 — `setThumbnail()` adicionado após `uploadVideo()` |

---

## Observações importantes

| # | Observação |
|---|------------|
| 1.5 | Google OAuth: `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` em `code/api/.env`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID` em `code/web/.env`. JS origins: `http://localhost:3000`. |
| 1.6 | BYOK valida chave contra `https://www.googleapis.com/youtube/v3/channels`. Precisa de YouTube Data API v3 habilitada. |
| 2.x | Upload, edição e agendamento são 100% locais (IndexDB). YouTube publish feito do frontend. |
| 2.10 | YouTube API `categoryId` precisa ser string numérica (`"20"`), não label. |
| 2.11 | `publishAt` exige `privacyStatus: 'private'` e data futura. |
| 2.12 | Sidebar usa estado `expanded` com CSS diferente por breakpoint. |
| 2.TT | **⚠️ WORKAROUND TEMPORÁRIO — TikTok OAuth via ngrok.** Enquanto testamos via ngrok, o redirect URI do TikTok foi forçado para `http://localhost:3000/auth/tiktok/callback` via `.env` (`NEXT_PUBLIC_TIKTOK_REDIRECT_URI`). Usa o parâmetro `state` do OAuth para redirecionar o popup de volta ao ngrok com os tokens. **Rollback:** remover as linhas `TIKTOK_REDIRECT_URI` do `.env` e reverter `lib/tiktok.ts` para usar `window.location.origin`. 🔧 |

---

## Legenda

| Símbolo | Significado |
|---------|-------------|
| `Pendente` | Aguardando execução |
| `✅` | Concluída |
| `⏳` | Adiado (será retomado depois) |
| `🔧` | Requer ação manual do desenvolvedor |

---

*Última atualização: 29/07/2026*
