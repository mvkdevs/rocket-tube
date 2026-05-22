# AGENTS.md - RocketTube

> Instruções do agente para o projeto RocketTube

---

## Sobre o Projeto

**RocketTube** é uma plataforma de automação de fluxo de trabalho para YouTube.
Criadores de alto volume usam o sistema para fazer upload, editar metadados e agendar vídeos em massa.

- **Stack:** NestJS + Next.js + Supabase + BullMQ
- **Modelo:** BYOK (Bring Your Own Key) — cada usuário usa própria chave de API
- **Público:** Canais Dark, Cortes, Sim Racing

---

## Acesso ao MvK Brain (Cérebro Virtual)

Seu cérebro virtual está em:

```
D:\DevExperiences\MvK Brain\IA Software House Builder\
```

### Estrutura do Agent Kit

| Pasta | Conteúdo |
|-------|----------|
| `agent-kit/agents/` | 20 agentes especializados (backend, frontend, db, etc.) |
| `agent-kit/skills/` | 36 skills modulares (api-patterns, database-design, etc.) |
| `agent-kit/workflows/` | 11 workflows (`/plan`, `/create`, `/debug`, etc.) |
| `agent-kit/rules/` | Regras globais |
| `agent-kit/scripts/` | Scripts de validação |

### Projeto RocketTube no Vault

```
MvK Devs\Projects\RocketTube\
├── project-profile.md           ← Perfil completo do projeto
├── documentacao_geral.md        ← Visão de negócio
├── documentacao_tecnica.md      ← Arquitetura técnica
├── identidade-visual.md         ← Design system e identidade visual
├── backlog.md                   ← Backlog completo fase por fase
├── todo.md                      ← TODO da fase atual
├── RocketTube - Indice.md       ← Índice navegável
├── decisions-log.md             ← ADRs
├── project-state.md             ← Snapshot do estado
└── agent-memory.md              ← Persistência de contexto entre sessões
```

---

## Estrutura Local (RocketTube/)

```
RocketTube/
├── api/                ← Backend NestJS (Fase 1)
├── app_web/            ← Dashboard Next.js (Fase 2)
├── landing_page/       ← Landing page (Fase 3)
├── roadmap/
│   ├── backlog.md      ← Planejamento completo fase por fase
│   └── todo.md         ← Tarefas da implementação atual
├── agent/              ← Memória, referências e sync
└── mvkBrain/           ← Design system e identidade visual
```

## Estrutura Local (RocketTube/agent/)

| Caminho | Conteúdo | Sync |
|---------|----------|------|
| `memory/session-context.md` | Contexto da sessão atual | → vault/agent-memory.md |
| `memory/decisions-log.md` | ADRs (decisões arquiteturais) | ↔ vault/decisions-log.md |
| `memory/project-state.md` | Estado do projeto | → vault/project-state.md |
| `references/mvk-brain.md` | Índice de referências ao vault | → vault/mvk-brain-references.md |
| `sync/sync-config.json` | Config de mapeamento | — |
| `sync/sync-vault.ps1` | Script de sincronização | — |
| `rules/GEMINI.md` | Regras do agente | — |

---

## Fluxo de Trabalho

1. **Antes de começar:** Leia `agent/memory/project-state.md` para saber onde parou
2. **Consulte:** `agent/references/mvk-brain.md` para skills e agentes do vault
3. **Trabalhe:** Edite arquivos em `agent/memory/` conforme necessário
4. **Sincronize:** Execute `.\agent\sync\sync-vault.ps1` para refletir mudanças no vault
5. **Registre:** Atualize `agent-memory.md` no vault com progresso da sessão

---

## Skills Prioritárias (do MvK Brain)

Sempre disponíveis:
- `clean-code` — padrão global de código limpo

Carregar quando relevante:
- `api-patterns` — endpoints REST, YouTube API
- `nextjs-react-expert` — Next.js, React, Server Components
- `nodejs-best-practices` — NestJS, TypeScript
- `database-design` — PostgreSQL, RLS, índices
- `tailwind-patterns` — Tailwind CSS
- `testing-patterns` — Testes unitários
- `systematic-debugging` — Debug

---

*Última atualização: 2026-05-22*
