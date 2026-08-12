# Project State - RocketTube

> Snapshot do estado atual do projeto
> Sync com: `D:\DevExperiences\MvK Brain\IA Software House Builder\MvK Devs\Projects\RocketTube\project-state.md`

---

## Fase Atual: App Web Dashboard (Fase 2) — 83%

### Fase 1 — API (NestJS) ✅ Concluída
- [x] Scaffold NestJS em `code/api/`
- [x] Auth Module: Google OAuth + JWT guard + PKCE flow
- [x] API Keys Module: BYOK com AES-256-GCM + validação YouTube
- [x] TypeORM + SQLite (entidades User, ApiKey, Video, ScheduleRule)
- [x] Videos Module: CRUD + upload multer + file serve + batch
- [x] Schedule Module: ScheduleRule entity + CRUD + apply + timeline

### Fase 2 — App Web Dashboard (Next.js) 🟡 83%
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
- [x] Custom thumbnail upload (setThumbinal())
- [x] Agendamento Inteligente em lote (SmartScheduleDialog + generateSmartSlots)
- [x] Schedule module refatorado (schedule.ts) + API route api-keys
- [x] **Dashboard: Paginação (10 itens/página) com navegação rosa**
- [x] **Dashboard: Modal de preview/detalhes com player embed + metadados**
- [x] **Dashboard: Ícones de visibilidade (globo, olho cortado, link cortado, lápis)**
- [x] **Dashboard: Estilo premium glass-card + hero-gradient nativo Tailwind**
- [x] **Calendário: Página de calendário mensal com filtros**
- [x] **Calendário: Limite 2 vídeos/dia com botão expandir "+N mais"**
- [x] **Tradução: Sistema completamente em português (PT-BR)**
- [x] **Hero-gradient: Substituído por bg-gradient-to-br nativo (32 ocorrências)**
- [x] **Auth multi-provider: Google + TikTok (PKCE)**
- [x] **Dashboards separados: YouTube + TikTok**
- [x] **Editor Cross-Publish: YouTube / TikTok / Ambos**
- [x] **Setup Wizard: 4 etapas completo**
- [x] **Frame Picker Dialog: Seletor de frames com scrubber + canvas + orientation detection**
- [x] **Bugfix: setThumbnail() no upload inicial** (29/07)
- [ ] Editor de Thumbnail (texto, filtros, recorte)
- [ ] Sistema de Templates de Thumbnail
- [ ] Geração de Thumbnail via IA (Google Flow)
- [ ] Testes E2E
- [ ] Bug: preview de vídeo com youtubeId redireciona ao YouTube em vez de usar iframe
- [ ] Config Vercel (vercel.json vazio)

### Fase 3 — Landing Page ⏳ Pendente
- Aguardando Fase 2 completa para screenshots reais

---

## Métricas de Progresso

| Métrica | Valor |
|---------|-------|
| **Commits** | 28+ (de `023124a` a `1330b24`) |
| **Arquivos de código** | ~90+ (API + Web + pacotes) |
| **Código escrito** | ~9.5k+ linhas (TypeScript) |
| **Fase atual** | Fase 2 — App Web Dashboard (83%) |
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
| `vercel.json` vazio | Alto | Deploy quebrado — precisa de build commands |
| TikTok métricas são placeholders | Baixo | Business API não integrada |

---

*Última atualização: 29/07/2026*
