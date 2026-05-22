# Decisions Log - RocketTube

> Architecture Decision Records (ADR) do projeto
> Sync com: `D:\DevExperiences\MvK Brain\IA Software House Builder\MvK Devs\Projects\RocketTube\`

---

## ADR-001: Stack Tecnológica

| Campo | Valor |
|-------|-------|
| **Data** | 2026-05-22 |
| **Decisão** | NestJS + Next.js + Supabase + BullMQ |
| **Status** | ✅ Aceita |

**Contexto:** Projeto precisa de backend robusto com fila de processamento, frontend moderno e banco gerenciado.

**Opções consideradas:**
- Django + React (rejeitado: equipe MvK tem mais expertise em Node.js)
- FastAPI + Vue (rejeitado: ecossistema NestJS/Next.js mais maduro para o caso)
- NestJS + Next.js + Supabase (escolhido)

**Consequências:**
- Dependência de Redis para BullMQ
- Node.js runtime
- Supabase abstrai PostgreSQL, RLS e Storage

---

## ADR-002: Modelo BYOK (Bring Your Own Key)

| Campo | Valor |
|-------|-------|
| **Data** | 2026-05-22 |
| **Decisão** | Cada usuário fornece própria YouTube API Key |
| **Status** | ✅ Aceita |

**Contexto:** YouTube Data API tem limite de 10.000 unidades de cota/dia (~6 uploads). Com chave central, escalar seria inviável.

**Opções consideradas:**
- Chave centralizada (rejeitado: gargalo de cota)
- BYOK (escolhido: escala horizontalmente com cada usuário)

**Consequências:**
- Necessário Setup Wizard para cadastro de chave
- Validação de chave contra YouTube API
- Criptografia das chaves no banco

---

## ADR-003: Supabase Storage com Signed URLs

| Campo | Valor |
|-------|-------|
| **Data** | 2026-05-22 |
| **Decisão** | Upload direto do navegador via Signed URLs |
| **Status** | ✅ Aceita |

**Contexto:** Evitar que o backend seja intermediário no upload de arquivos grandes (vídeos).

**Consequências:**
- Menor consumo de banda no servidor
- Maior segurança (credenciais nunca expostas)
- Política de expurgo necessária para gerenciar storage

---

## ADR-004: Estrutura de Documentação

| Campo | Valor |
|-------|-------|
| **Data** | 2026-05-22 |
| **Decisão** | Documentação no MvK Brain vault + agente local sincronizado |
| **Status** | ✅ Aceita |

**Contexto:** Centralizar docs no ecossistema MvK Brain mantendo contexto local no projeto.

**Consequências:**
- Script de sync necessário (sync-vault.ps1)
- Vault como source of truth
- Cópia local para contexto rápido do agente

---

## ADR-005: Sincronização PowerShell

| Campo | Valor |
|-------|-------|
| **Data** | 2026-05-22 |
| **Decisão** | Script PowerShell manual para sync local ↔ vault |
| **Status** | ✅ Aceita |

**Contexto:** Necessário manter consistência entre arquivos locais do projeto e o vault do MvK Brain.

**Opções consideradas:**
- Symlinks do Windows (rejeitado: requer admin, complexo)
- Python watchdog (rejeitado: dependência adicional)
- PowerShell manual (escolhido: zero dependências, controle explícito)

**Consequências:**
- Sync manual via comando
- Log de sync para auditoria
- Mapeamento configurável via JSON

---

## ADR-006: Google OAuth com PKCE (initCodeClient)

| Campo | Valor |
|-------|-------|
| **Data** | 22/05/2026 |
| **Decisão** | Usar `google.accounts.oauth2.initCodeClient` (PKCE) em vez de One Tap ou initTokenClient |
| **Status** | ✅ Aceita |

**Contexto:** One Tap (FedCM) retornava 403 no `gsi/status` devido a bloqueio de cookies de terceiro. `initTokenClient` não retornava `id_token` para web apps, apenas `access_token`.

**Opções consideradas:**
- One Tap (`google.accounts.id.prompt()`) — rejeitado: FedCM bloqueado pelo browser
- `initTokenClient` (implicit grant) — rejeitado: não retornava `id_token`
- `initCodeClient` (PKCE auth code) — escolhido: fluxo moderno, retorna código que o backend troca por tokens

**Consequências:**
- Backend precisa de `GOOGLE_CLIENT_SECRET` para trocar o code
- `redirect_uri` configurado como `postmessage` (popup mode)
- Frontend manda `{ code }` para `POST /api/auth/google/code`
- Backend usa `google-auth-library` para exchange

---

## ADR-007: TypeORM 1.0.0 + SQLite para desenvolvimento

| Campo | Valor |
|-------|-------|
| **Data** | 22/05/2026 |
| **Decisão** | TypeORM 1.0.0 com SQLite em dev; PostgreSQL em produção adiado |
| **Status** | ✅ Aceita |

**Contexto:** TypeORM 1.0.0 tem breaking changes na API de `Repository.create()`. SQLite é suficiente para validação funcional inicial.

**Opções consideradas:**
- Prisma ORM — rejeitado: adiado junto com Supabase
- TypeORM 0.3.x + SQLite — rejeitado: TypeORM 1.0.0 já instalado pelo NestJS
- TypeORM 1.0.0 + SQLite — escolhido: zero-config, funcional

**Consequências:**
- `create()` recebe `DeepPartial<T>` mas com overloads diferentes de 0.3.x
- Solução: usar `new User()` + `save()` em vez de `create()`
- DB fica em `code/api/data/rocket-tube.db`
- Futuramente: migrar para PostgreSQL com migrations

---

## ADR-008: Cliente-side storage + YouTube upload direto (Pendente)

**Data:** 22/05/2026  
**Status:** ⏳ Pendente — documentado para decisão futura

**Problema:** Vercel Hobby não suporta NestJS, SQLite persistente nem upload de arquivos grandes.

**Decisão proposta:**
- Backend NestJS → migrar para Next.js API Routes (serverless, cabe no Hobby)
- SQLite → substituir por IndexedDB no navegador (dados do usuário ficam no dispositivo)
- Upload YouTube → direto do frontend via `fetch()` para YouTube Data API, sem passar pelo backend
- Token de acesso Google → armazenado no `localStorage` (nunca enviado ao servidor)
- Backend reduzido a uma única função: trocar código OAuth por token (`POST /api/auth/google/code`)

**Por que:**
- Plano Hobby da Vercel não permite execução contínua nem filesystem persistente
- Modelo BYOK + dados no dispositivo elimina necessidade de servidor de aplicação
- YouTube Data API chamada diretamente do navegador usando o token do próprio usuário

**Blocos:**
- IndexedDB (ou Dexie.js) para armazenar vídeos, agendamentos, regras
- YouTube Data API v3 `videos.insert` com upload direto do browser
- Refresh token para YouTube quando o access token expirar

---

*Registro iniciado em: 2026-05-22*
