# Backlog - RocketTube

> Planejamento completo do produto, fase por fase
> **Ordem de build:** Fase 0 → Fase 1 (API) → Fase 2 (App Web) → Fase 3 (Landing Page) → Fases 4-5 (Expansão)

---

## Rationale: Landing Page por último

1. **Screenshots reais** do dashboard em vez de mockups genéricos
2. **Features validadas** — o que está no código é o que está na landing
3. **URLs reais** para o CTA "Ver Demo" apontar para o app funcional
4. **Mensagem precisa** — baseada na experiência real do usuário
5. **Testemunhais** de beta testers enriquecem a página

---

## Arquitetura do Sistema

```
┌────────────────────────────────────────────────────────────┐
│                    app_web (Vercel)                         │
│  Next.js App Router + React Query + Zustand                │
│  app.rocket-tube.com                                       │
└──────────────────────┬─────────────────────────────────────┘
                       │ API Calls
┌──────────────────────▼─────────────────────────────────────┐
│                    api (Render/Railway)                     │
│  NestJS + BullMQ + Supabase SDK                            │
│  api.rocket-tube.com                                       │
└──────────────────────┬─────────────────────────────────────┘
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
     Supabase     Redis         YouTube
     (DB +        (BullMQ)      Data API
      Storage)
```
```
┌────────────────────────────────────────────────────────────┐
│                    landing_page (Vercel) — Fase 3           │
│  Next.js + shadcn/ui + Tailwind                            │
│  rocket-tube.com                                            │
│  (criada por último, com screenshots reais do app_web)      │
└────────────────────────────────────────────────────────────┘
```

### Estrutura do Monorepo

```
rocket-tube/
├── packages/
│   ├── shared/          # Tipos, schemas, utils compartilhados
│   ├── ui/              # Componentes de UI (shadcn + custom)
│   └── config/          # ESLint, TypeScript, Tailwind configs
├── apps/
│   ├── api/             # Backend NestJS (Fase 1)
│   ├── web/             # App principal Next.js (Fase 2)
│   └── landing/         # Landing page Next.js (Fase 3)
├── agent/               # Memória local e sync com vault
├── mvkBrain/            # Design system
├── roadmap/             # Backlog e TODO ativo
└── turbo.json           # Turborepo config
```

---

## Fase 0: Setup do Monorepo
**Ordem de build:** 0º — Base técnica do projeto

**Status:** 🟡 Ativa (fase atual)

### Tecnologias
| Ferramenta | Versão | Uso |
|------------|--------|-----|
| Node.js | 20 LTS | Runtime |
| pnpm | 9+ | Package manager |
| Turborepo | 2+ | Monorepo |
| TypeScript | 5+ | Linguagem |
| ESLint | 9+ | Lint |
| Prettier | 3+ | Formatação |

### Tasks
| # | Tarefa | Status | Data | Commit |
|---|--------|--------|------|--------|
| 0.1 | Inicializar monorepo com Turborepo | Pendente | — | — |
| 0.2 | Configurar TypeScript compartilhado | Pendente | — | — |
| 0.3 | Configurar ESLint + Prettier | Pendente | — | — |
| 0.4 | Configurar pacote `shared` (tipos YouTube API, schemas) | Pendente | — | — |
| 0.5 | Configurar pacote `ui` (shadcn/ui + tokens de design) | Pendente | — | — |

---

## Fase 1: API (NestJS + Supabase + BullMQ)
**Ordem de build:** 1º — Backend do sistema

**Status:** ⏳ Não iniciada

### Stack
| Tecnologia | Uso |
|------------|-----|
| NestJS | Framework backend |
| Supabase | Banco (PostgreSQL) + Storage + Auth |
| Prisma ORM | Schema e migrations |
| Redis + BullMQ | Fila de processamento |
| YouTube Data API v3 | API externa |
| JWT + Google OAuth | Autenticação |

### Módulos
```
api/src/
├── auth/           # Google OAuth + JWT
├── api-keys/       # BYOK (cadastro, validação, criptografia)
├── videos/         # CRUD vídeos + Signed URLs
├── queue/          # BullMQ worker + jobs
├── channels/       # Múltiplos canais do YouTube
└── dashboard/      # Métricas e status
```

### Tasks
| # | Tarefa | Status | Data | Commit |
|---|--------|--------|------|--------|
| 1.1 | `nest new apps/api` | Pendente | — | — |
| 1.2 | Configurar Supabase (projeto, schema) | Pendente | — | — |
| 1.3 | Configurar Prisma ORM + migrations | Pendente | — | — |
| 1.4 | Configurar Redis + BullMQ | Pendente | — | — |
| 1.5 | Módulo Auth (Google OAuth + JWT guard) | Pendente | — | — |
| 1.6 | Módulo API Keys (BYOK - criptografia + validação YouTube API) | Pendente | — | — |
| 1.7 | Módulo Videos (CRUD + geração Signed URLs) | Pendente | — | — |
| 1.8 | Módulo Queue (BullMQ worker para YouTube API) | Pendente | — | — |
| 1.9 | Tratamento de erro 403 (quotaExceeded) com reagendamento | Pendente | — | — |
| 1.10 | Política de expurgo (deletar do storage pós-upload YouTube) | Pendente | — | — |
| 1.11 | Testes unitários e de integração | Pendente | — | — |

### Critérios de Sucesso
- Upload de 6+ vídeos em lote via API
- Reagendamento automático ao estourar cota
- Chave BYOK validada contra YouTube Data API
- RLS funcionando por usuário

---

## Fase 2: App Web (Next.js + Dashboard)
**Ordem de build:** 2º — O produto que o usuário vai usar

**Status:** ⏳ Não iniciada

### Stack
| Tecnologia | Uso |
|------------|-----|
| Next.js 15+ (App Router) | Framework |
| shadcn/ui | Componentes |
| Tailwind CSS v4 | Estilização |
| React Query | Cache e estado servidor |
| Zustand | Estado global |
| NextAuth.js | Autenticação |

### Páginas
```
web/app/
├── auth/            # Login Google OAuth
├── wizard/          # Setup Wizard (tutorial + API Key)
├── dashboard/       # Status da fila, quota do dia
├── upload/          # Drag & drop + progresso
├── editor/          # Grade de edição em massa (⭐ feature principal)
└── schedule/        # Agendamento em cascata
```

### Tasks
| # | Tarefa | Status | Data | Commit |
|---|--------|--------|------|--------|
| 2.1 | `npx create-next-app@latest apps/web` | Pendente | — | — |
| 2.2 | Setup NextAuth.js (Google OAuth) | Pendente | — | — |
| 2.3 | Setup Wizard (vídeo tutorial + formulário API Key) | Pendente | — | — |
| 2.4 | Dashboard (status da fila, quota "4/6 usados hoje") | Pendente | — | — |
| 2.5 | Upload page (drag & drop, progresso, Signed URLs) | Pendente | — | — |
| 2.6 | Grade de Edição (tabela editável: título, tags, descrição, capa) | Pendente | — | — |
| 2.7 | Agendamento (regra "postar X a cada Y dias") | Pendente | — | — |
| 2.8 | Aplicar identidade visual (dark mode dashboard) | Pendente | — | — |
| 2.9 | Testes E2E com Playwright | Pendente | — | — |

### Critérios de Sucesso
- Setup Wizard concluído em < 5 minutos
- Grade de edição: 20+ vídeos editados em < 5 minutos
- Upload + agendamento funcionando de ponta a ponta

---

## Fase 3: Landing Page (por último)
**Ordem de build:** 3º — Página de marketing com assets reais

**Status:** ⏳ Aguardando Fase 2

### Por que por último?
- ✅ Screenshots reais do dashboard (em vez de mockups)
- ✅ URLs funcionais para "Ver Demo" e "Experimentar"
- ✅ Features validadas pelo código
- ✅ Testemunhais de beta testers (se houver)
- ✅ Design consistente com o produto real

### Stack
| Tecnologia | Uso |
|------------|-----|
| Next.js 15+ | Framework |
| shadcn/ui | Componentes |
| Tailwind CSS v4 | Estilização |
| Framer Motion | Animações |
| Lucide Icons | Ícones |

### Seções
```
1. NAVBAR
   ├── Logo RocketTube
   ├── Links: Features → Preço → Contato
   └── CTA: "Iniciar Gratuito" (link para app_web real)

2. HERO
   ├── Headline: baseada no valor real entregue
   ├── Screenshot real do dashboard (não mockup)
   ├── CTA Principal: "Começar Agora →"
   ├── CTA Secundário: "Ver Demo" (link para app.web real)
   └── Status: "N users ativos | X vídeos publicados"

3. FEATURES (3 cards com screenshots reais)
   ├── 🚀 Upload em Lote
   ├── ✏️ Grade de Edição
   └── 📅 Agendamento Inteligente

4. HOW IT WORKS (3 passos, com prints reais)
   ├── 1. Conecte sua API Key
   ├── 2. Selecione e edite em massa
   └── 3. Agende e publique

5. PRICING (baseado em dados reais de uso)
   ├── Free, Creator, Pro

6. FAQ (baseada em dúvidas reais de usuários)
   ├── "É seguro usar minha API Key?"
   ├── "O YouTube pode me banir?"
   └── "Preciso de conhecimentos técnicos?"

7. FOOTER
```

### Identidade Visual
| Elemento | Aplicação |
|----------|-----------|
| **Cores** | Hero: Gradiente `#E11D48 → #F97316`. Fundo: `#FAFAFA`. CTAs: `#E11D48` |
| **Tipografia** | Headlines: Space Grotesk. Body: DM Sans |
| **Animações** | Fade-in no scroll, hover lift nos cards, CTA pulse |
| **Assets** | Screenshots REAIS do dashboard (não mockups) |
| **Modo escuro** | Opcional (toggle) |

### Tasks
| # | Tarefa | Status | Data | Commit |
|---|--------|--------|------|--------|
| 3.1 | `npx create-next-app@latest apps/landing` | Pendente | — | — |
| 3.2 | Capturar screenshots reais do dashboard | Pendente | — | — |
| 3.3 | Configurar shadcn/ui + fontes + tokens | Pendente | — | — |
| 3.4 | Navbar + Hero (com screenshot real) | Pendente | — | — |
| 3.5 | Features (com prints reais de cada funcionalidade) | Pendente | — | — |
| 3.6 | How It Works + Pricing + FAQ | Pendente | — | — |
| 3.7 | Animações (Framer Motion) | Pendente | — | — |
| 3.8 | SEO (meta tags, Open Graph) | Pendente | — | — |
| 3.9 | Deploy na Vercel | Pendente | — | — |

---

## Fase 4: Expansão Multicanal (TikTok & Reels)
**Ordem de build:** 4º — Hub de distribuição total

**Status:** 🔵 Futuro

### Entregáveis
- [ ] **Integração TikTok API** — Upload de vídeos curtos
- [ ] **Instagram Reels via Meta API** — Fluxo OAuth 2.0 para contas profissionais
- [ ] **Repostagem Inteligente** — Botão "Invasão Digital" que replica vídeo em todas as redes

### Critérios de Sucesso
- Publicação simultânea em 3 plataformas
- Legendas otimizadas por plataforma

---

## Fase 5: Growth e Viralização
**Ordem de build:** 5º — Marketing de resultados

**Status:** 🔵 Futuro

### Entregáveis
- [ ] **Programa de Indicação "Combustível Extra"** — Recompensas por referral
- [ ] **Selo "Powered by MvK RocketTube"** — Inserção opcional em descrições
- [ ] **Dashboard de Métricas de Crescimento** — Dias de trabalho economizados

### Critérios de Sucesso
- NPS > 50
- Taxa de ativação > 60%

---

## DevOps

| # | Tarefa | Fase | Status | Data | Commit |
|---|--------|------|--------|------|--------|
| D.1 | Configurar CI/CD (GitHub Actions) | Transversal | Pendente | — | — |
| D.2 | Deploy API (Render / Railway) | Fase 1 | Pendente | — | — |
| D.3 | Deploy App Web (Vercel) | Fase 2 | Pendente | — | — |
| D.4 | Deploy Landing (Vercel) | Fase 3 | Pendente | — | — |
| D.5 | Configurar domínio e SSL | Fase 3 | Pendente | — | — |

---

## Cronograma Estimado

| Fase | Duração | Depende de |
|------|---------|------------|
| **Setup Monorepo** | 1 dia | — |
| **API - Auth + BYOK** | 3 dias | Setup |
| **API - Upload + Queue** | 5 dias | Auth |
| **App Web - Auth + Wizard** | 3 dias | API Auth |
| **App Web - Dashboard + Upload** | 5 dias | API Upload |
| **App Web - Grade + Agendamento** | 5 dias | Dashboard |
| **Landing Page** | 3-5 dias | App Web pronto |
| **Deploy + Testes Finais** | 2 dias | Tudo |

**Total estimado:** ~25-30 dias úteis (5-6 semanas)

---

## KPIs Globais

| KPI | Meta | Frequência |
|-----|------|------------|
| **Custo por Vídeo (CPV)** | < R$ 0,50 | Mensal |
| **Taxa de Ativação** | > 60% | Semanal |
| **LTV (Lifetime Value)** | > 6 meses | Trimestral |
| **Conversão de Setup** | > 70% | Semanal |
| **Eficiência de Storage** | < R$ 0,10/vídeo | Mensal |
| **Churn Técnico** | < 5% falhas | Diário |
| **API disponível** | 99.9% uptime | Monitoramento |
| **Upload em lote** | 6+ vídeos | Teste funcional |
| **Setup Wizard** | < 5 minutos | UX test |
| **Grade de edição** | 20+ vídeos em < 5 min | UX test |
| **Lighthouse Landing** | > 95 todos | Lighthouse |
| **CTR Landing** | > 5% | Analytics |

---

*Consolidado dos documentos: roadmap.md, plano-de-execucao.md, TODO.md*
*Baseado nos .docx: "🚀 Roadmap_ MvK RocketTube.docx" e "🚀 Plano de Produto_ MvK YouTube Rocket.docx"*
*Última atualização: 2026-05-22*
