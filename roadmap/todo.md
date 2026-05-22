# TODO - RocketTube

> Tarefas da fase de implementação atual
> **Fase ativa:** Fase 1 — API (NestJS + Supabase + BullMQ)

---

## Fase Concluída: Setup do Monorepo ✅

**Início:** 2026-05-22 | **Término:** 2026-05-22 | **Commit:** `023124a`

- ✅ **0.1** Inicializar monorepo com Turborepo
- ✅ **0.2** Configurar TypeScript compartilhado
- ✅ **0.3** Configurar ESLint + Prettier
- ✅ **0.4** Configurar pacote `shared` (tipos YouTube API)
- ✅ **0.5** Configurar pacote `ui` (cn utility + tokens)

---

## Fase Atual: API (NestJS + Supabase + BullMQ)

**Início:** 2026-05-22
**Progresso:** 9% (1/11 tarefas)

### Tasks
| # | Tarefa | Status | Início | Término | Commit |
|---|--------|--------|--------|---------|--------|
| 1.1 | `nest new code/api` | ✅ | 2026-05-22 | 2026-05-22 | |
| 1.2 | Configurar Supabase (projeto, schema) | Pendente | — | — | — |
| 1.3 | Configurar Prisma ORM + migrations | Pendente | — | — | — |
| 1.4 | Configurar Redis + BullMQ | Pendente | — | — | — |
| 1.5 | Módulo Auth (Google OAuth + JWT guard) | Pendente | — | — | — |
| 1.6 | Módulo API Keys (BYOK - criptografia + validação) | Pendente | — | — | — |
| 1.7 | Módulo Videos (CRUD + Signed URLs) | Pendente | — | — | — |
| 1.8 | Módulo Queue (BullMQ worker YouTube API) | Pendente | — | — | — |
| 1.9 | Tratamento erro 403 (quotaExceeded) | Pendente | — | — | — |
| 1.10 | Política de expurgo (deletar pós-upload) | Pendente | — | — | — |
| 1.11 | Testes unitários e de integração | Pendente | — | — | — |

---

## Legenda

| Símbolo | Significado |
|---------|-------------|
| `Pendente` | Aguardando execução |
| `Em andamento` | Sendo trabalhada agora |
| `Concluído` | Finalizada |

---

*Última atualização: 2026-05-22*
