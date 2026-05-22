# Session Context - RocketTube

> Snapshot local do contexto da sessão atual
> Sync com: `D:\DevExperiences\MvK Brain\IA Software House Builder\MvK Devs\Projects\RocketTube\agent-memory.md`

---

## Sessão Atual

| Campo | Valor |
|-------|-------|
| **Data** | 22/05/2026 - 13:50 |
| **Agente** | OpenCode |
| **Foco** | Fase 2 — 78% concluída (7/9 tasks) |
| **Próximo passo** | Aguardando discussão com usuário |

---

## Estado Atual do Projeto

| Aspecto | Status |
|---------|--------|
| **Fase 0 (Setup Monorepo)** | ✅ Concluída |
| **Fase 1 (API NestJS)** | ✅ Concluída |
| **Fase 2 (App Web Next.js)** | 🟡 78% (upload multi, grade edição, agendamento, identidade visual) |
| **Fase 3 (Landing Page)** | ⏳ Pendente |

---

## Últimos Commits

| Commit | Descrição |
|--------|-----------|
| `6e32653` | feat: grade de edicao, upload multi-arquivo, agendamento e identidade visual |
| `1669126` | docs: atualizar todo, backlog, project-state, decisions-log e sync vault |
| `5bd0ace` | fix: migrar Google Auth de One Tap para fluxo OAuth com PKCE |
| `093cb80` | fix: migrar Google Auth de One Tap para OAuth popup |
| `a19b1cc` | feat: Fase 2 - App Web Dashboard (Next.js + shadcn/ui) |
| `4299b2d` | feat: modulo Videos (CRUD + upload + signed-urls) |
| `3ff2e27` | feat: modulo Auth, API Keys (BYOK) e TypeORM |

---

## Stack Atual

| Camada | Tecnologia | Versão |
|--------|------------|--------|
| Backend | NestJS | 11.1.22 |
| ORM | TypeORM + SQLite | 1.0.0 |
| Frontend | Next.js (App Router) | 16.2.6 |
| UI | shadcn/ui (Base UI) | v4 |
| Auth | Google OAuth (PKCE) | GIS library |
| Mono | Turborepo | 2.9.14 |
| Runtime | Node.js | 24.11.0 |

---

## Identidade Visual — Atualizada

Paleta migrada para Material Design 3 dark mode:
- **Primary:** `#ffb3b6` (Rocket Pink — texto/icons ativos)
- **Primary Container:** `#e11d48` (Rocket Red — botões)
- **Secondary:** `#ec6a06` (Blast Orange — tags/secundários)
- **Tertiary:** `#d0bcff` (Cosmic Purple)
- **Surface:** `#0f131d` (background), `#1c1f2a` (container), `#1A1F2E` (card)
- **Border:** `#2D3748`, **Text:** `#dfe2f1` / `#CBD5E1`
- Tipografia: DM Sans (body), Space Grotesk (headings), JetBrains Mono (labels/mono)
- Ícones: Material Symbols Outlined (substituiu Lucide)
- Scrollbar customizada (dark, bordas arredondadas)

---

## Últimas Features Implementadas

- **Upload multi-arquivo** — drag & drop, fila com progresso, edição de título por arquivo antes de enviar
- **Grade de Edição** — `/editor` com edição inline de título/descrição/tags, save em lote via `PATCH /videos/batch`
- **Agendamento** — `/schedule` com ScheduleRule (daily/weekly/weekdays/interval), `POST /schedule-rules/:id/apply`, timeline 30 dias
- **Batch API endpoints** — `POST /videos/batch` e `PATCH /videos/batch`
- **Dashboard reformulado** — cards (total, prontos, agendados, API Keys) + ações rápidas
- **Visual identity** — dark mode ativo, Rocket Red / Blast Orange / Cosmic Purple, badges com cores por status

---

## Pontos-Chave

- Upload + edição + agendamento são **100% locais** (SQLite + disco)
- Nada é publicado no YouTube — depende do módulo Queue (BullMQ), adiado
- Pendências Fase 2: Setup Wizard (2.5) e Testes E2E (2.9)

---

## Comandos Úteis

```powershell
# Sincronizar com o vault
.\agent\sync\sync-vault.ps1

# Rodar servidores
pnpm --filter @rocket-tube/api dev
pnpm --filter @rocket-tube/web dev
```

---

*Última atualização: 22/05/2026 - 13:50:00*
