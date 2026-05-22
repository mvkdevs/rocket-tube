# TODO - RocketTube

> Tarefas da fase de implementação atual
> **Fase ativa:** Fase 1 — API (NestJS)

---

## Fase Concluída: Setup do Monorepo ✅

**Início:** 22/05/2026 - 11:49:29 | **Término:** 22/05/2026 - 11:49:29 | **Commit:** `023124a`

---

## Fase Atual: API (NestJS)

**Início:** 22/05/2026 - 12:00:10
**Progresso:** 62% (5/8 tarefas)

**Nota:** Supabase, Prisma, Redis, BullMQ e tratamento de erros adiados — serão retomados quando houver múltiplos usuários.

### Tasks
| # | Tarefa | Status | Início | Término | Commit | Obs |
|---|--------|--------|--------|---------|--------|-----|
| 1.1 | `nest new code/api` | ✅ | 22/05/2026 - 11:49:29 | 22/05/2026 - 12:00:10 | `7231862` | |
| 1.2 | ~~Supabase~~ *(adiado)* | ⏳ | — | — | — | |
| 1.3 | ~~Prisma~~ *(adiado)* | ⏳ | — | — | — | |
| 1.4 | ~~Redis + BullMQ~~ *(adiado)* | ⏳ | — | — | — | |
| 1.5 | Módulo Auth (Google OAuth + JWT guard) | ✅ | 22/05/2026 - 12:00:10 | 22/05/2026 - 12:08:17 | `3ff2e27` | 🔧 Criar projeto Google Cloud + configurar `GOOGLE_CLIENT_ID` em `code/api/.env` |
| 1.6 | Módulo API Keys (BYOK - criptografia + validação) | ✅ | 22/05/2026 - 12:00:10 | 22/05/2026 - 12:08:17 | `3ff2e27` | |
| 1.7 | TypeORM config (entidades prontas, DB inativo) | ✅ | 22/05/2026 - 12:00:10 | 22/05/2026 - 12:08:17 | `3ff2e27` | |
| 1.8 | Módulo Videos (CRUD + Signed URLs) | ✅ | 22/05/2026 - 12:08:17 | 22/05/2026 - 12:12:47 | `4299b2d` | Upload local em `uploads/`, servido por sendFile. Signed URL real exige storage provider. |
| 1.9 | ~~Módulo Queue (BullMQ)~~ *(adiado)* | ⏳ | — | — | — | |
| 1.10 | ~~Erro 403 + expurgo~~ *(adiado com Queue)* | ⏳ | — | — | — | |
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
| `✅` | Concluída |
| `⏳` | Adiado (será retomado depois) |
| `🔧` | Requer ação manual do desenvolvedor |

---

*Última atualização: 22/05/2026*
