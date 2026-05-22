# Project State - RocketTube

> Snapshot do estado atual do projeto
> Sync com: `D:\DevExperiences\MvK Brain\IA Software House Builder\MvK Devs\Projects\RocketTube\project-state.md`

---

## Fase Atual: App Web Dashboard (Fase 2)

### Fase 1 — API (NestJS) ✅ Concluída
- [x] Scaffold NestJS em `code/api/` (commit `7231862`)
- [x] Auth Module: Google OAuth + JWT guard + PKCE flow (commits `3ff2e27`, `5bd0ace`)
- [x] API Keys Module: BYOK com AES-256-GCM + validação YouTube (commit `3ff2e27`)
- [x] TypeORM + SQLite config (entidades User, ApiKey, Video) (commit `3ff2e27`)
- [x] Videos Module: CRUD + upload multer + file serve (commit `4299b2d`)

### Fase 2 — App Web Dashboard (Next.js) 🟡 Em andamento
- [x] Scaffold Next.js 16 App Router + shadcn/ui v4 (commit `a19b1cc`)
- [x] Auth context + Google OAuth (lazy init, JWT) (commits `a19b1cc`, `5bd0ace`)
- [x] API client + páginas (login, dashboard, api-keys, upload) (commit `a19b1cc`)
- [x] Design system CSS variables (commit `a19b1cc`)
- [ ] Setup Wizard
- [ ] Grade de Edição (⭐)
- [ ] Agendamento
- [ ] Identidade visual completa
- [ ] Testes E2E

---

## Métricas de Progresso

| Métrica | Valor |
|---------|-------|
| **Commits** | 9 (de `023124a` a `5bd0ace`) |
| **Arquivos de código** | ~50+ (API + Web + pacotes) |
| **Código escrito** | ~3k+ linhas (TypeScript) |
| **Fase atual** | Fase 2 — App Web Dashboard (~44%) |
| **Pacotes** | api, web, shared, ui, config |
| **DB** | SQLite (`code/api/data/rocket-tube.db`) |

---

## Riscos Atuais

| Risco | Impacto | Mitigação |
|-------|---------|-----------|
| Google OAuth 403 sem GOOGLE_CLIENT_SECRET | Alto | Adicionar secret no .env da API |
| Dependência de Redis/BullMQ adiada | Médio | Upload manual por enquanto |
| Cota YouTube API por usuário | Médio | BYOK resolve, mas validação é crítica |

---

*Última atualização: 22/05/2026 - 13:30:00*
