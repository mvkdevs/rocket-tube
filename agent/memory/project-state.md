# Project State - RocketTube

> Snapshot do estado atual do projeto
> Sync com: `D:\DevExperiences\MvK Brain\IA Software House Builder\MvK Devs\Projects\RocketTube\project-state.md`

---

## Fase Atual: App Web Dashboard (Fase 2) — 89%

### Fase 1 — API (NestJS) ✅ Concluída
- [x] Scaffold NestJS em `code/api/`
- [x] Auth Module: Google OAuth + JWT guard + PKCE flow
- [x] API Keys Module: BYOK com AES-256-GCM + validação YouTube
- [x] TypeORM + SQLite (entidades User, ApiKey, Video, ScheduleRule)
- [x] Videos Module: CRUD + upload multer + file serve + batch
- [x] Schedule Module: ScheduleRule entity + CRUD + apply + timeline

### Fase 2 — App Web Dashboard (Next.js) 🟡 90%
- [x] Scaffold Next.js 16 App Router + shadcn/ui v4
- [x] Auth context + Google OAuth (PKCE)
- [x] API client + pages (login, dashboard, api-keys, upload, editor, schedule)
- [x] Design system CSS vars (Rocket Red, Blast Orange, Cosmic Purple)
- [x] Upload multi-arquivo drag & drop
- [x] Grade de Edição (⭐) — 5 colunas, inline editing, batch save
- [x] Agendamento com regras + timeline
- [x] Sidebar colapsável (desktop w-64/w-16, mobile drawer)
- [x] Top bar responsivo (hamburger, search collapse)
- [x] YouTube API error handling + retry with exponential backoff
- [x] Quota tracking system removido completamente
- [x] Multi-resolution thumbnail fallback chain
- [x] CATEGORY_IDS mapping (gaming→20, technology→28, etc.)
- [x] Video thumbnail generation from first frame
- [x] publishAt support with privacyStatus: 'private'
- [x] Real thumbnail URL fetch após upload via getVideoStats()
- [x] Custom thumbnail upload (setThumbnail())
- [x] Agendamento Inteligente em lote (SmartScheduleDialog + generateSmartSlots)
- [x] Schedule module refatorado (schedule.ts) + API route api-keys
- [ ] 🔴 **Segurança: `.env` com `GOOGLE_CLIENT_SECRET` trackeado no git**
- [ ] Config Vercel (root vercel.json + .vercelignore + web/vercel.json)
- [ ] Setup Wizard
- [ ] Testes E2E

### Fase 3 — Landing Page ⏳ Pendente
- Aguardando Fase 2 completa para screenshots reais

---

## Métricas de Progresso

| Métrica | Valor |
|---------|-------|
| **Commits** | 23+ (de `023124a` a `2ee78d4`) |
| **Arquivos de código** | ~75+ (API + Web + pacotes) |
| **Código escrito** | ~7.5k+ linhas (TypeScript) |
| **Fase atual** | Fase 2 — App Web Dashboard (~89%) |
| **Pacotes** | api, web, shared, ui, config |
| **DB** | SQLite (`code/api/data/rocket-tube.db`) + IndexedDB (navegador) |
| **Entidades** | User, ApiKey, Video, ScheduleRule |

---

## Riscos Atuais

| Risco | Impacto | Mitigação |
|-------|---------|-----------|
| Dependência de Redis/BullMQ adiada | Médio | Upload/edição/agendamento funcionam localmente, publish YouTube feito do frontend |
| Sem testes automatizados | Médio | E2E pendente na Fase 2.9 |
| IndexedDB como storage primário | Médio | Dados persistem no navegador; sem sync entre dispositivos |

---

*Última atualização: 17/06/2026*
