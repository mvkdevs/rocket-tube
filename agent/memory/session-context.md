# Session Context - RocketTube

> Snapshot local do contexto da sessão atual
> Sync com: `D:\DevExperiences\MvK Brain\IA Software House Builder\MvK Devs\Projects\RocketTube\agent-memory.md`

---

## Sessão Atual

| Campo | Valor |
|-------|-------|
| **Data** | 29/07/2026 |
| **Agente** | OpenCode |
| **Foco** | Correção: thumbnail personalizada não era enviada no upload inicial. Auditoria completa de progresso. |
| **Próximo passo** | Implementar Editor de Thumbnail (2.20) |

---

## Estado Atual do Projeto

| Aspecto | Status |
|---------|--------|
| **Fase 0 (Setup Monorepo)** | ✅ Concluída |
| **Fase 1 (API NestJS)** | ✅ Concluída |
| **Fase 2 (App Web Next.js)** | 🟡 ~83% (Frame Picker implementado, setThumbnail corrigido no upload) |
| **Fase 3 (Landing Page)** | ⏳ Pendente |

---

## Últimos Commits

| Commit | Descrição |
|--------|-----------|
| `1330b24` | docs: estrategia thumbnail flow documentada - frame picker, extensao chrome, automacao google flow |
| `696da31` | docs: atualiza session-context, backlog e todo - wizard concluido, tasks de thumbnail adicionadas |
| `d73c095` | feat: tiktok auth v2 (PKCE + proxy), wizard redesign, dashboards separados, multi-provider auth |
| `f870bb7` | feat: tiktok integration - auth, api module, settings, cross-publish editor |
| `88326ca` | feat: legal/public pages (terms, privacy, features, pricing) + visibility field + fix voltar links |
| `79fdc39` | feat: session 26/06 - dashboard pagination, calendar view, portuguese translate, hero-gradient fix |
| `5973bce` | feat: replace hero-gradient with tailwind native gradient classes |

## Uncommitted Changes (sessão atual)

- `editor/page.tsx`: Adicionado `setThumbnail()` no branch de upload inicial (antes só existia no update)
- Arquivos de memória/documentação atualizados

---

## Stack Atual

| Camada | Tecnologia | Versão |
|--------|------------|--------|
| Backend | NestJS | 11.1.22 |
| ORM | TypeORM + SQLite | 1.0.0 |
| Frontend | Next.js (App Router) | 16.2.6 |
| UI | shadcn/ui (Base UI) | v4 |
| Auth | Google OAuth (PKCE) + TikTok OAuth (PKCE) | GIS library + TikTok API |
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

### Sessão 29/07/2026
- **Bugfix: Thumbnail personalizada não era enviada no upload inicial** — `setThumbnail()` estava ausente no branch `needsYTUpload` do `editor/page.tsx`, fazendo o YouTube usar thumbnail auto-gerada. Corrigido adicionando chamada após `uploadVideo()`.
- **Auditoria completa de progresso** — Verificação de todas as 47 tasks do projeto. Discrepâncias encontradas:
  - Frame Picker Dialog já estava implementado mas documentado como pendente ✅
  - `.env` no git já havia sido removido mas ainda constava como risco 🔴
  - Progresso real é ~83% (não 91% como documentado)
- **Correção da estratégia da extensão** — Documentação incorreta dizia que a extensão detecta YouTube/TikTok. Na verdade, ela lê vídeos do IndexedDB do próprio RocketTube e automatiza apenas o Google Flow. Documento `thumbnail-flow-strategy.md` reescrito.

### Sessão 28/07/2026
- **Estratégia Thumbnail Flow documentada:** `agent/memory/thumbnail-flow-strategy.md`
  - Frame Picker (seletor de frames com resolução dinâmica)
  - Extensão Chrome com WXT (detecção YouTube/TikTok)
  - Automação Google Flow (labs.google/fx/pt/tools/flow)
  - Integração extensão ↔ Editor web
- **TikTok OAuth v2:** Migrado para PKCE com code_challenge (S256) + proxy API em `/api/tiktok/proxy`
- **TikTok Upload:** Usando Inbox Upload (`/post/publish/inbox/video/init/`) com suporte a chunking
- **TikTok Callback:** Movido de API Route para SPA em `/auth/tiktok/callback` com postMessage
- **Login Multi-Provider:** Dois botões (Google + TikTok), auth context com `provider: 'google' | 'tiktok'`
- **Dashboards Separados:** `youtube-dashboard.tsx` e `tiktok-dashboard.tsx` com cards independentes
- **Wizard Redesign:** Fluxo completo de 4 etapas com verificação de conexão Google + checkbox de confirmação
- **Sidebar:** Toggle "Recolher" estilizado com divisor visual
- **Editor Cross-Publish:** Coluna de plataforma alvo (YouTube / TikTok / Ambos)
- **Backlog Atualizado:** Tasks de thumbnail system, publicação dupla, TikTok Business API, extensão navegador

### Sessão 26/06/2026
- **Dashboard:** Paginação (10 itens/página) com navegação rosa
- **Dashboard:** Modal de preview/detalhes do vídeo com player embed + metadados
- **Dashboard:** Ícones de visibilidade nos vídeos (globo, olho cortado, link cortado, lápis)
- **Dashboard:** Estilo premium glass-card + hero-gradient (agora nativo Tailwind)
- **Calendário:** Página de calendário mensal com filtros tipo/visibilidade
- **Calendário:** Limite de 2 vídeos/dia com botão "+N mais" para expandir
- **Calendário:** Modal de detalhes com player, visibilidade, data, ações
- **Tradução:** Todos os textos do sistema migrados para português (PT-BR)
- **Hero-gradient:** Substituído classe custom por `bg-gradient-to-br from-rose-600 to-orange-500` (32 ocorrências em 8 arquivos)
- **Páginas públicas:** `/terms`, `/privacy`, `/features`, `/pricing` criadas
- **Visibility:** Novo campo `Video.visibility` separado de `status` para YouTube privacyStatus
- **Footer:** Removido API Docs; Depoimentos scrolla `#testimonials`; Suporte → mailto
- **Login:** Link "Termos de Uso" corrigido para `/terms`
- **Botões Voltar:** Todos agora usam `history.back()` com fallback para `/`

### Sessões Anteriores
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
- Pendências Fase 2: ~~Setup Wizard (2.5)~~ ✅, ~~Frame Picker (2.19)~~ ✅, ~~Salvamento local + envio (2.23)~~ ✅, Editor Thumbnail (2.20), Templates (2.21), IA (2.22), Testes E2E (2.9)
- Estratégia Thumbnail Flow: documentada em `agent/memory/thumbnail-flow-strategy.md` — 4 fases (Frame Picker → Extensão → Flow Automation → Integração)
- **Bug conhecido:** Preview de vídeo com youtubeId abre player nativo vs iframe (issue #2.10)
- TikTok integração: parcial — aguardando validação da plataforma para finalizar
- TikTok OAuth usa PKCE + proxy em `/api/tiktok/proxy` (contorna CORS + expõe tokens do server-side)
- YouTube API `categoryId` precisa ser string numérica (`"20"`), não label
- `publishAt` exige `privacyStatus: 'private'` e data futura
- `hero-gradient` substituído por `bg-gradient-to-br from-rose-600 to-orange-500` (Tailwind v4 nativo) devido a problemas de especificidade com `@layer utilities`

## Deploy Vercel — Planejado

### Pendências para publicar
1. ~~Remover `.env` do git~~ ✅ Já resolvido (não está mais trackeado)
2. Configurar variáveis de ambiente no dashboard da Vercel
3. Adicionar domínio Vercel nos redirect URIs do Google Cloud Console + TikTok Dev Portal
4. Push pro GitHub + conectar na Vercel
5. 🚨 **`vercel.json` está vazio** — precisa de build commands e config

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

*Última atualização: 29/07/2026*
