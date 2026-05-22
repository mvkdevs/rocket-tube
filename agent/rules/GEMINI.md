# Gemini Rules - RocketTube

> Regras do agente Gemini para este projeto
> Fonte: `D:\DevExperiences\MvK Brain\IA Software House Builder\agent\rules\GEMINI.md`

---

## 1. Stack Obrigatória

- **Backend:** NestJS (TypeScript) com BullMQ (Redis)
- **Frontend:** Next.js (App Router) com shadcn/ui + Tailwind CSS
- **Banco:** Supabase (PostgreSQL) com RLS
- **Auth:** Google OAuth via NextAuth.js
- **Storage:** Supabase Storage com Signed URLs
- **API Externa:** YouTube Data API v3

## 2. Arquitetura

- **BYOK obrigatório** — cada usuário fornece própria YouTube API Key
- **NUNCA expor chaves** no frontend ou em commits
- **Upload via Signed URLs** — nunca pelo backend como proxy
- **Fila BullMQ** — toda operação de upload passa pela fila
- **RLS obrigatório** — toda tabela tem policy filtrando por user_id

## 3. Código

- **TypeScript estrito** — `strict: true` no tsconfig
- **Clean Code** — nomes descritivos, funções pequenas, sem comentários óbvios
- **NestJS modular** — separar por domínio (auth, videos, queue, channels)
- **Commits em português** — mensagens claras por funcionalidade

## 4. Documentação

- Documents no MvK Brain vault são a **source of truth**
- `agent/memory/` local é cópia de trabalho sincronizada via `sync-vault.ps1`
- Decisões arquiteturais registradas em `decisions-log.md` (ADRs)

## 5. Skills do MvK Brain

- Carregar skills do Agent Kit conforme necessidade da tarefa
- Skills prioritárias: `clean-code` (sempre), `api-patterns`, `nextjs-react-expert`, `database-design`
- Skills NÃO aplicáveis: `mobile-design`, `game-development`, `rust-pro`, `python-patterns`

---

*Última atualização: 2026-05-22*
