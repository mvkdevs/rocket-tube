# Session Context - RocketTube

> Snapshot local do contexto da sessão atual
> Sync com: `D:\DevExperiences\MvK Brain\IA Software House Builder\MvK Devs\Projects\RocketTube\agent-memory.md`

---

## Sessão Atual

| Campo | Valor |
|-------|-------|
| **Data** | 17/06/2026 |
| **Agente** | OpenCode |
| **Foco** | Planejamento de deploy Vercel |
| **Próximo passo** | Publicar web app na Vercel (Next.js) |

---

## Estado Atual do Projeto

| Aspecto | Status |
|---------|--------|
| **Fase 0 (Setup Monorepo)** | ✅ Concluída |
| **Fase 1 (API NestJS)** | ✅ Concluída |
| **Fase 2 (App Web Next.js)** | 🟡 88% (editor+collapsible sidebar+responsive+YouTube API refinements+CATEGORY_IDS) |
| **Fase 3 (Landing Page)** | ⏳ Pendente |

---

## Últimos Commits

| Commit | Descrição |
|--------|-----------|
| `012100d` | fix: hydration error no nome do usuario no SideNav |
| `34ae498` | fix: corrige ConstraintError no cache + status uploading invalido |
| `fac56e1` | fix: permite IPv4 externos no dev via allowedDevOrigins dinamico |
| `4a4c18a` | fix: permite origens externas no dev com allowedDevOrigins |
| `8f293b5` | fix: expoe dev server na rede com --hostname 0.0.0.0 |
| `9ee13ff` | feat: cache das chamadas YouTube API no IndexedDB com TTL e parametro force para refresh manual |

## Uncommitted Changes (sessão atual)

### Agora (17/06)
- `code/web/src/lib/schedule.ts` (novo) — módulo de schedule refatorado
- `code/web/src/app/api/api-keys/` (novo) — API route server-side para validar chaves
- `code/web/src/lib/api.ts` **deletado** — substituído pelo schedule.ts
- `code/web/src/app/(app)/schedule/page.tsx` — refatorado para usar novo schedule.ts
- `code/web/src/app/(app)/editor/page.tsx` — modificado
- `code/web/src/app/(app)/api-keys/page.tsx` — modificado
- `code/web/src/lib/youtube.ts` — modificado
- `code/web/vercel.json` (novo) — config Vercel para o web
- `.vercelignore` (novo) — raiz
- `vercel.json` (raiz) — modificado
- `code/web/package-lock.json` — atualizado
- `pnpm-lock.yaml` — atualizado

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

- **Cota YouTube removida** — `QUOTA_LIMIT`, `quotaUsed`, `loadQuota`, `saveQuota`, `costForPath`, `getQuota` eliminados
- **YouTube API error handling** — `YouTubeError` class + retry com exponential backoff (429, 5xx)
- **Grade de Edição redesenhada** — 5 colunas com sub-grid (thumb/título, categoria/agendamento), textarea descrição
- **Sidebar colapsável** — desktop `w-64` ↔ `w-16` com toggle; mobile drawer com backdrop
- **Top bar responsivo** — hamburger só mobile, search e "Nova Missão" recolhem
- **Miniatura de vídeo** — `generateVideoThumbnail()` captura primeiro frame via `<video>` + `<canvas>`
- **Fallback de thumbnail** — cadeia `maxresdefault` → `hqdefault` → `mqdefault` → `default` com `onError`
- **CATEGORY_IDS** — mapeamento (gaming→20, technology→28, entertainment→24, education→27, music→10)
- **publishAt** — suporte em `updateVideo()` com `privacyStatus: 'private'`; só envia se data futura
- **setThumbnail()** — upload de thumbnail customizada via YouTube API
- **Thumbnail real após upload** — busca URL via `youtube.getVideoStats()` em vez de montar manualmente

---

## Pontos-Chave

- Upload + edição + agendamento são **100% locais** (IndexedDB)
- Nada é publicado no YouTube diretamente do frontend (depende de confirmação do usuário)
- Pendências Fase 2: Setup Wizard (2.5) e Testes E2E (2.9)
- YouTube API `categoryId` precisa ser string numérica (`"20"`), não label
- `publishAt` exige `privacyStatus: 'private'` e data futura

## Deploy Vercel — Planejado (17/06)

### Pendências para publicar
1. 🚨 **Remover `code/web/.env` do git** — contém `GOOGLE_CLIENT_SECRET` e está trackeado
2. Commitar mudanças pendentes (schedule.ts, api-keys route, etc.)
3. Configurar variáveis de ambiente no dashboard da Vercel
4. Adicionar domínio Vercel nos redirect URIs do Google Cloud Console
5. Push pro GitHub + conectar na Vercel

### Config atual
- `vercel.json` raiz: `rootDirectory: "code/web"`, `installCommand: "pnpm install --filter @rocket-tube/web"`
- `.vercelignore` ignora `packages/`, `code/api/` — OK (web não depende de workspace packages)
- Web app é standalone (dados no IndexedDB, YouTube API direto do browser)
- Backend NestJS (code/api) **não incluso no deploy** por enquanto

---

## Comandos Úteis

```powershell
# Rodar servidores
pnpm --filter @rocket-tube/web dev

# Verificar changes não commitados
git status
```

---

*Última atualização: 17/06/2026*
