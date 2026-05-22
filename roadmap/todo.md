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
| 1.5 | Módulo Auth (Google OAuth + JWT guard) | ✅ | 22/05/2026 - 12:00:10 | 22/05/2026 - 13:27:00 | `3ff2e27` + `5bd0ace` | 🔧 Fluxo migrado para PKCE (initCodeClient). Exige `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` em `code/api/.env` |
| 1.6 | Módulo API Keys (BYOK - criptografia + validação) | ✅ | 22/05/2026 - 12:00:10 | 22/05/2026 - 12:08:17 | `3ff2e27` | |
| 1.7 | TypeORM config (SQLite + entidades User/ApiKey/Video) | ✅ | 22/05/2026 - 12:00:10 | 22/05/2026 - 12:08:17 | `3ff2e27` | TypeORM 1.0.0 |
| 1.8 | Módulo Videos (CRUD + upload multer + file serve) | ✅ | 22/05/2026 - 12:08:17 | 22/05/2026 - 12:12:47 | `4299b2d` | Upload local em `uploads/`. Signed URL real exige storage provider |
| 1.9 | ~~Módulo Queue (BullMQ)~~ *(adiado)* | ⏳ | — | — | — | |
| 1.10 | ~~Erro 403 + expurgo~~ *(adiado com Queue)* | ⏳ | — | — | — | |
| 1.11 | Testes unitários e de integração | Pendente | — | — | — | |

---

## Fase Atual: App Web Dashboard (Next.js)

**Início:** 22/05/2026 - 12:12:47
**Progresso:** 44% (4/9 tarefas)

**Nota:** Google OAuth frontend: Google Identity Services → backend `POST /api/auth/google/code` → JWT. Sem NextAuth.js.

### Tasks
| # | Tarefa | Status | Início | Término | Commit | Obs |
|---|--------|--------|--------|---------|--------|-----|
| 2.1 | Scaffold Next.js 16 App Router + shadcn/ui v4 | ✅ | 22/05/2026 - 12:12:47 | 22/05/2026 - 12:53:00 | `a19b1cc` | |
| 2.2 | Auth context + Google OAuth (lazy init, JWT) | ✅ | 22/05/2026 - 12:12:47 | 22/05/2026 - 13:45:00 | `a19b1cc` + `5bd0ace` | Login funcional com PKCE + GOOGLE_CLIENT_SECRET |
| 2.3 | API client + pages (login, dashboard, api-keys, upload) | ✅ | 22/05/2026 - 12:12:47 | 22/05/2026 - 13:00:00 | `a19b1cc` | |
| 2.4 | Design system CSS vars (Rocket Red, Blast Orange, Cosmic Purple) | ✅ | 22/05/2026 - 12:12:47 | 22/05/2026 - 13:00:00 | `a19b1cc` | |
| 2.5 | Setup Wizard (tutorial + formulário API Key) | Pendente | — | — | — | |
| 2.6 | Grade de Edição (tabela editável: título, tags, descrição, capa) | Pendente | — | — | — | ⭐ Feature principal |
| 2.7 | Agendamento (regra "postar X a cada Y dias") | Pendente | — | — | — | |
| 2.8 | Aplicar identidade visual completa (dark mode dashboard) | Pendente | — | — | — | |
| 2.9 | Testes E2E com Playwright | Pendente | — | — | — | |

---

## Observações importantes

| # | Observação |
|---|------------|
| 1.5 | Para o Google OAuth funcionar, crie um OAuth 2.0 Client ID (Web Application) no Google Cloud Console e coloque `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` em `code/api/.env`, e `NEXT_PUBLIC_GOOGLE_CLIENT_ID` em `code/web/.env`. Authorized JS origins: `http://localhost:3000`. |
| 1.6 | O BYOK valida a chave contra `https://www.googleapis.com/youtube/v3/channels`. O usuário precisa de uma chave com **YouTube Data API v3** habilitada. |
| 2.2 | Auth usa `google.accounts.oauth2.initCodeClient()` (PKCE) no frontend e `POST /api/auth/google/code` no backend. Diferente do fluxo inicial (One Tap). |

---

## Legenda

| Símbolo | Significado |
|---------|-------------|
| `Pendente` | Aguardando execução |
| `✅` | Concluída |
| `⏳` | Adiado (será retomado depois) |
| `🔧` | Requer ação manual do desenvolvedor |

---

*Última atualização: 22/05/2026 - 13:30:00*
