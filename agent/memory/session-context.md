# Session Context - RocketTube

> Snapshot local do contexto da sessão atual
> Sync com: `D:\DevExperiences\MvK Brain\IA Software House Builder\MvK Devs\Projects\RocketTube\agent-memory.md`

---

## Sessão Atual

| Campo | Valor |
|-------|-------|
| **Data** | 22/05/2026 - 13:30 |
| **Agente** | OpenCode |
| **Foco** | Fase 2 ativa — App Web Dashboard |
| **Próximo passo** | Configurar GOOGLE_CLIENT_SECRET e testar login OAuth |

---

## Estado Atual do Projeto

| Aspecto | Status |
|---------|--------|
| **Fase 0 (Setup Monorepo)** | ✅ Concluída (`023124a`) |
| **Fase 1 (API NestJS)** | ✅ Concluída (`7231862` → `4299b2d`) |
| **Fase 2 (App Web Next.js)** | 🟡 Ativa (4/9 tasks, `a19b1cc` → `5bd0ace`) |
| **Fase 3 (Landing Page)** | ⏳ Pendente |

---

## Últimos Commits

| Commit | Descrição |
|--------|-----------|
| `5bd0ace` | fix: migrar Google Auth de One Tap para fluxo OAuth com PKCE |
| `093cb80` | fix: migrar Google Auth de One Tap para OAuth popup |
| `a19b1cc` | feat: Fase 2 - App Web Dashboard (Next.js + shadcn/ui) |
| `9731161` | docs: formato dd/MM/aaaa - hh:mm:ss + adiar 1.9 e 1.10 |
| `c1f36d7` | docs: sincronizar backlog e todo com timestamps |
| `4299b2d` | feat: modulo Videos (CRUD + upload + signed-urls) |
| `3ff2e27` | feat: modulo Auth, API Keys (BYOK) e TypeORM |
| `7231862` | feat: scaffold NestJS API em code/api |
| `b57d1ee` | refactor: agrupar codigo em code/ |
| `023124a` | feat: setup monorepo + Turborepo |

---

## Google Auth State

- Fluxo atual: `initCodeClient` (PKCE) → `POST /api/auth/google/code` → JWT
- Backend precisa de `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` em `code/api/.env`
- Frontend precisa de `NEXT_PUBLIC_GOOGLE_CLIENT_ID` em `code/web/.env`
- Erro atual: `invalid_request: client_secret is missing` — falta o secret no .env
- OAuth redirect URI: `postmessage` (popup mode, sem redirect explícito)

---

## Comandos Úteis

```powershell
# Sincronizar com o vault
.\agent\sync\sync-vault.ps1

# Verificar estado do projeto
type agent\memory\project-state.md
```

---

*Última atualização: 22/05/2026 - 13:30:00*
