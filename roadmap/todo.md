# TODO - RocketTube

> Tarefas da fase de implementação atual
> **Fase ativa:** Fase 1 — API (NestJS)

---

## Fase Concluída: Setup do Monorepo ✅

**Início:** 2026-05-22 11:49:29 | **Término:** 2026-05-22 11:49:29 | **Commit:** `023124a`

---

## Fase Atual: API (NestJS)

**Início:** 2026-05-22 12:00:10
**Progresso:** 45% (5/11 tarefas)

**Nota:** Supabase, Prisma, Redis e BullMQ serão adicionados após validação da funcionalidade principal.

### Tasks
| # | Tarefa | Status | Início | Término | Commit | Obs |
|---|--------|--------|--------|---------|--------|-----|
| 1.1 | `nest new code/api` | ✅ | 2026-05-22 11:49:29 | 2026-05-22 12:00:10 | `7231862` | |
| 1.2 | ~~Supabase~~ *(adiado)* | ⏳ | — | — | — | |
| 1.3 | ~~Prisma~~ *(adiado)* | ⏳ | — | — | — | |
| 1.4 | ~~Redis + BullMQ~~ *(adiado)* | ⏳ | — | — | — | |
| 1.5 | Módulo Auth (Google OAuth + JWT guard) | ✅ | 2026-05-22 12:00:10 | 2026-05-22 12:08:17 | `3ff2e27` | 🔧 Criar projeto Google Cloud + configurar `GOOGLE_CLIENT_ID` em `code/api/.env` |
| 1.6 | Módulo API Keys (BYOK - criptografia + validação) | ✅ | 2026-05-22 12:00:10 | 2026-05-22 12:08:17 | `3ff2e27` | |
| 1.7 | TypeORM config (entidades prontas, DB inativo) | ✅ | 2026-05-22 12:00:10 | 2026-05-22 12:08:17 | `3ff2e27` | |
| 1.8 | Módulo Videos (CRUD + Signed URLs) | ✅ | 2026-05-22 12:08:17 | 2026-05-22 12:12:47 | `4299b2d` | Upload local em `uploads/`, servido por sendFile. Signed URL real exige storage provider. |
| 1.9 | Módulo Queue (BullMQ worker YouTube API) | Pendente | — | — | — | |
| 1.10 | Tratamento erro 403 (quotaExceeded) + expurgo | Pendente | — | — | — | |
| 1.11 | Testes unitários e de integração | Pendente | — | — | — | |

---

### Observações importantes

| # | Observação |
|---|------------|
| 1.5 | Para o Google OAuth funcionar, crie um projeto no [Google Cloud Console](https://console.cloud.google.com), habilite a **Google+ API** / **Identity Services**, crie um **OAuth 2.0 Client ID** (Web Application) e coloque o Client ID em `code/api/.env` como `GOOGLE_CLIENT_ID`. O frontend também precisará desse Client ID. |
| 1.6 | O BYOK valida a chave contra `https://www.googleapis.com/youtube/v3/channels`. O usuário precisa de uma chave com **YouTube Data API v3** habilitada. |
| 1.8 | Signed URLs requerem um bucket de armazenamento (ex: Supabase Storage, S3, R2). Atualmente, os uploads são apenas representações em memória/arquivo local — o Signed URL real só funciona com um provider configurado. |

---

## Legenda

| Símbolo | Significado |
|---------|-------------|
| `Pendente` | Aguardando execução |
| `▶️ Em andamento` | Sendo trabalhada agora |
| `✅` | Concluída |
| `⏳` | Adiado (será retomado depois) |
| `🔧` | Requer ação manual do desenvolvedor |

---

*Última atualização: 2026-05-22*
