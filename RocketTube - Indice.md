# RocketTube - Índice

> Navegação entre todos os documentos do projeto RocketTube

---

## Documentos do Projeto

| # | Documento | Descrição | Status |
|---|-----------|-----------|--------|
| 1 | [[mvkBrain/project-profile.md]] | Stack, skills, agentes e restrições | ✅ |
| 2 | [[mvkBrain/documentacao_geral.md]] | Visão de negócio e pilares estratégicos | ✅ |
| 3 | [[mvkBrain/documentacao_tecnica.md]] | Arquitetura, fluxos e segurança | ✅ |
| 4 | [[roadmap/backlog.md]] | Backlog completo fase por fase | ✅ |
| 5 | [[roadmap/todo.md]] | TODO da fase de implementação atual | ✅ |
| 6 | [[mvkBrain/identidade-visual.md]] | Design system, cores, tipografia, UI | ✅ |
| 7 | [[agent/memory/agent-memory.md]] | Persistência de contexto do agente | ✅ |
| 8 | [[mvkBrain/decisions-log.md]] | ADRs (decisões arquiteturais) | ✅ |
| 9 | [[mvkBrain/project-state.md]] | Snapshot do estado do projeto | ✅ |

---

## Pastas do Projeto

| Pasta | Função |
|-------|--------|
| [[code/landing/]] | Landing page de marketing (Next.js) — Fase 3 |
| [[code/web/]] | Aplicação web principal (Next.js Dashboard) — Fase 2 |
| [[api/]] | Backend API (NestJS + BullMQ) — Fase 1 |
| [[roadmap/]] | Backlog e TODO da implementação |
| [[agent/]] | Memória local, referências e sync com vault |
| [[mvkBrain/]] | Design system e identidade visual |

---

## Design & Identidade Visual

| Documento | Descrição |
|-----------|-----------|
| [[mvkBrain/identidade-visual.md]] | Guia completo de identidade visual |
| **Cores:** | Rocket Red `#E11D48`, Blast Orange `#F97316`, Cosmic Purple `#8B5CF6` |
| **Tipografia:** | Space Grotesk (headings) + DM Sans (body) |
| **Estilo:** | Dark mode dashboard + Landing light mode |

---

## Skills do Agent Kit (MvK Brain)

| Skill | Uso no Projeto |
|-------|----------------|
| [[../../agent-kit/skills/api-patterns]] | Endpoints REST, YouTube API wrapper |
| [[../../agent-kit/skills/nextjs-react-expert]] | Next.js App Router, Server Components |
| [[../../agent-kit/skills/nodejs-best-practices]] | NestJS modules, decorators, BullMQ |
| [[../../agent-kit/skills/database-design]] | Schema Supabase, RLS policies |
| [[../../agent-kit/skills/clean-code]] | Padrão global de código |
| [[../../agent-kit/skills/testing-patterns]] | Testes unitários e E2E |
| [[../../agent-kit/skills/tailwind-patterns]] | Estilização com Tailwind |
| [[../../agent-kit/skills/deployment-procedures]] | CI/CD e deploy |
| [[../../agent-kit/skills/systematic-debugging]] | Debug de issues |
| [[../../agent-kit/skills/plan-writing]] | Task planning |

---

## Agentes do Agent Kit

| Agente | Responsabilidade no Projeto |
|--------|----------------------------|
| [[../../agent-kit/agents/orchestrator]] | Coordenação multi-agente |
| [[../../agent-kit/agents/project-planner]] | Task planning e discovery |
| [[../../agent-kit/agents/backend-specialist]] | NestJS, BullMQ, YouTube API |
| [[../../agent-kit/agents/frontend-specialist]] | Next.js, grade de edição |
| [[../../agent-kit/agents/database-architect]] | Schema e RLS |
| [[../../agent-kit/agents/security-auditor]] | BYOK e OAuth |
| [[../../agent-kit/agents/devops-engineer]] | Deploy e infraestrutura |
| [[../../agent-kit/agents/test-engineer]] | Testes e qualidade |
| [[../../agent-kit/agents/debugger]] | Análise de bugs |

---

## Fluxo de Navegação

```mermaid
graph TD
    A["🚀 RocketTube - Índice"] --> B["📋 project-profile.md"]
    A --> C["📖 documentacao_geral.md"]
    A --> D["⚙️ documentacao_tecnica.md"]
    A --> E["📋 roadmap/backlog.md"]
    A --> F["✅ roadmap/todo.md"]
    A --> G["🎨 identidade-visual.md"]
    A --> H["🧠 agent/memory/agent-memory.md"]
    A --> I["📁 api/ (Fase 1)"]
    A --> J["📁 code/web/ (Fase 2)"]
    A --> K["📁 code/landing/ (Fase 3)"]

    E --> M["Fase 0: Setup Monorepo"]
    E --> N["Fase 1: API NestJS"]
    E --> O["Fase 2: App Web"]
    E --> P["Fase 3: Landing Page"]
```

---

## Referências Externas

| Recurso | Link |
|---------|------|
| YouTube Data API v3 | https://developers.google.com/youtube/v3 |
| Supabase Docs | https://supabase.com/docs |
| BullMQ | https://bullmq.io/ |
| Next.js | https://nextjs.org/docs |
| NestJS | https://docs.nestjs.com/ |
| shadcn/ui | https://ui.shadcn.com/ |
| Tailwind CSS | https://tailwindcss.com/ |
| Framer Motion | https://www.framer.com/motion/ |

---

> **Status do Projeto:**
> - 📌 Fase Atual: **Fase 0 — Setup do Monorepo**
> - 🎯 Próximo passo: Inicializar Turborepo
> - 🎨 Design: Guia de identidade visual criado
> - 📋 Planejamento consolidado em `roadmap/backlog.md`
> - ✅ TODO ativo em `roadmap/todo.md`

---

*Última atualização: 2026-05-22*
