# Identidade Visual - RocketTube

> Guia de identidade visual, design system e brand guidelines

---

## 1. Conceito da Marca

**RocketTube** une dois conceitos:
- **🚀 Rocket** → velocidade, potência, decolagem, laranja/vermelho energético
- **📺 Tube** → YouTube, conteúdo, vídeo, vermelho

**Personalidade da marca:** Energética, moderna, tech, confiável, direta.

**Tom de voz:** Informal mas profissional. "Sem enrolação" — direto ao ponto.

---

## 2. Paleta de Cores

Inspirado pelo [ui-ux-pro-max](../../../agent-kit/shared/ui-ux-pro-max/data/colors.csv) do MvK Brain.
Categoria base: Creator Economy Platform + SaaS.

### Cores Primárias

| Token | Cor | Hex | Uso |
|-------|-----|-----|-----|
| `--color-primary` | 🎨 | **#ffb3b6** (Rocket Pink) | Texto destacado, ícones ativos, links, destaque |
| `--color-primary-container` | 🎨 | **#E11D48** (Rocket Red) | Botões de ação, badges, "New Mission", notificações |
| `--color-rocket-red-hover` | 🎨 | **#BE123C** | Hover de elementos Rocket Red |
| `--color-secondary` | 🎨 | **#ec6a06** (Blast Orange) | Elementos secundários, tags, CTAs |
| `--color-tertiary` | 🎨 | **#d0bcff** (Cosmic Purple) | Elementos terciários, gráficos |

### Cores Neutras (Dark Mode — App)

| Token | Cor | Hex | Uso |
|-------|-----|-----|-----|
| `--background` / `--surface-dim` | ⬛ | **#0f131d** | Background principal |
| `--surface-container-lowest` | ⬛ | **#0a0e18** | Superfície mais profunda |
| `--surface-container-low` | ⬛ | **#171b26** | Cards secundários, áreas de fundo |
| `--surface-container` | ⬛ | **#1c1f2a** | Header, footer, containers |
| `--surface-container-high` | ⬛ | **#262a35** | Cabeçalho do grid, hover |
| `--surface-container-highest` | ⬛ | **#313540** | Hover forte, scrollbar thumb |
| `--surface-card` | ⬛ | **#1A1F2E** | Linhas do grid, cards |
| `--foreground` / `--on-surface` | ⬜ | **#dfe2f1** | Texto principal |
| `--text-muted` / `--muted-foreground` | ⬜ | **#CBD5E1** | Texto secundário, labels |
| `--border` / `--border-subtle` | ⬛ | **#2D3748** | Bordas e separadores |

### Cores Funcionais

| Token | Cor | Hex | Uso |
|-------|-----|-----|-----|
| `--success` | 🟢 | **#22C55E** | Upload concluído, publicado, quota OK |
| `--warning` | 🟡 | **#F59E0B** | Agendado, pendente, modified |
| `--error` | 🔴 | **#EF4444** | Erro, falha, deletar |
| `--info` | 🔵 | **#3B82F6** | Informações, processando |

### Gradientes

```css
/* Hero da Landing Page */
--gradient-hero: linear-gradient(135deg, #E11D48 0%, #F97316 50%, #8B5CF6 100%);

/* Dashboard Header */
--gradient-header: linear-gradient(135deg, #0B0F19 0%, #1A1F2E 100%);

/* Card Glow */
--gradient-glow: linear-gradient(135deg, rgba(225,29,72,0.1) 0%, rgba(139,92,246,0.1) 100%);
```

---

## 3. Tipografia

Inspirado pelo [ui-ux-pro-max](../../../agent-kit/shared/ui-ux-pro-max/data/typography.csv).
**Font pairing escolhido:** Tech Startup (#3 - Space Grotesk + DM Sans)

### Font Stack

```css
/* Headings: Space Grotesk (tech, modern, bold) */
--font-heading: 'Space Grotesk', sans-serif;

/* Body: DM Sans (clean, legível) */
--font-body: 'DM Sans', sans-serif;

/* Mono: JetBrains Mono (código, dados) */
--font-mono: 'JetBrains Mono', monospace;
```

### Import (Google Fonts)

```html
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
```

### Escala Tipográfica

| Nível | Tamanho | Weight | Font | Uso |
|-------|---------|--------|------|-----|
| **Hero** | clamp(3rem, 8vw, 6rem) | 700 | Space Grotesk | Landing hero headline |
| **H1** | 2.5rem / 40px | 700 | Space Grotesk | Título de página |
| **H2** | 2rem / 32px | 600 | Space Grotesk | Seções |
| **H3** | 1.5rem / 24px | 600 | Space Grotesk | Cards, features |
| **H4** | 1.25rem / 20px | 600 | DM Sans | Subtítulos |
| **Body** | 1rem / 16px | 400 | DM Sans | Parágrafos |
| **Small** | 0.875rem / 14px | 400 | DM Sans | Labels, captions |
| **Caption** | 0.75rem / 12px | 400 | DM Sans | Metadados |

---

## 4. Logo Guidelines

### Construção do Logo
```
┌─────────────────────┐
│  🚀                 │
│   RocketTube        │  ← Space Grotesk Bold
│   by MvK Devs       │  ← DM Sans (small caps)
└─────────────────────┘
```

- **Símbolo:** Foguete (emoji ou ícone customizado) na cor Rocket Red #E11D48
- **Logotipo:** "RocketTube" em Space Grotesk Bold
- **Tagline:** "by MvK Devs" em DM Sans, tamanho reduzido, cor secundária

### Variações

| Variação | Fundo | Cores | Uso |
|----------|-------|-------|-----|
| Full color | Claro | Rocket Red + Dark | Landing page, site |
| Light | Escuro | White + Rocket Red | Dashboard dark mode |
| Monochrome | Qualquer | Single color | Favicon, prints |
| Icon only | Qualquer | Rocket Red | App icon, favicon |

### Espaçamento Mínimo
- Ao redor do logo: altura do "R" em cada lado
- Não distorcer proporções

---

## 5. UI Components (Design System)

### Botões

| Variante | Bg | Text | Border | Uso |
|----------|----|------|--------|-----|
| **Primary** | #E11D48 | White | — | CTA principal |
| **Secondary** | — | #E11D48 | 1px #E11D48 | Ação secundária |
| **Ghost** | transparent | #E11D48 | — | Ação terciária |
| **Success** | #22C55E | White | — | Upload concluído |
| **Danger** | #EF4444 | White | — | Excluir, erro |
| **Disabled** | #E2E8F0 | #94A3B8 | — | Desabilitado |

### Cards

```css
.card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  transition: box-shadow 0.2s, transform 0.2s;
}
.card:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  transform: translateY(-2px);
}
```

### Inputs

```css
.input {
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 0.75rem 1rem;
  font-family: var(--font-body);
  font-size: 1rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(225,29,72,0.1);
  outline: none;
}
```

### Grade de Edição (MvK Style — Feature Principal)

```css
.editor-grid {
  display: grid;
  grid-template-columns: 48px 2fr 1fr 1fr 80px;
  gap: 1px;
  background: var(--border);
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: hidden;
}
.editor-cell {
  background: var(--bg-card);
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  border-bottom: 1px solid var(--border);
}
.editor-cell input {
  width: 100%;
  border: none;
  background: transparent;
  font-family: var(--font-body);
  font-size: 0.875rem;
}
.editor-cell input:focus {
  outline: none;
  background: rgba(225,29,72,0.05);
}
```

---

## 6. Ícones

| Conceito | Ícone | Uso |
|----------|-------|-----|
| Upload | ↑ | Upload de vídeos |
| Fila | ☰ | Fila de missões |
| Grade | ⊞ | Grade de edição |
| Agendar | 📅 | Agendamento |
| YouTube | ▶ | YouTube API |
| Chave | 🔑 | API Key / BYOK |
| Foguete | 🚀 | Marca |
| Config | ⚙ | Configurações |
| Dashboard | 📊 | Métricas |

---

## 7. Ilustrações e Imagens

### Estilo
- **Ilustrações:** Flat com gradientes, usando as cores da marca
- **Mockups:** Dispositivos com bordas arredondadas, sombras suaves
- **Backgrounds:** Gradientes sutis ou padrões geométricos leves

### Assets da Landing Page
1. Hero illustration: Foguete decolando com grade de vídeos ao fundo
2. Feature illustrations: Fluxo de upload, grade de edição, dashboard
3. Dashboard preview: Screenshot do app em dark mode

---

## 8. Exemplos de Aplicação

### Landing Page (Light Mode)
```
Fundo: #FAFAFA
Hero: Gradiente E11D48 → F97316
Texto hero: White
Botão CTA: White bg, Rocket Red text
Cards features: White com sombra suave
```

### Dashboard (Dark Mode)
```
Fundo: #0B0F19
Sidebar: #1A1F2E
Cards: #1A1F2E com borda sutil
Texto primário: #F1F5F9
Texto secundário: #CBD5E1
Destaques: Rocket Red + Cosmic Purple
```

### Setup Wizard
```
Passo 1: Boas-vindas + vídeo tutorial (fundo gradiente)
Passo 2: Formulário API Key (card centralizado)
Passo 3: Validação + confirmação (animação de sucesso)
```

---

*Baseado nos dados do [ui-ux-pro-max](../../../agent-kit/shared/ui-ux-pro-max/data/) do MvK Brain*
*Categoria: Creator Economy Platform + SaaS | Video Streaming*
*Última atualização: 2026-05-22*
