# RocketTube — Sessão 2026-06-06

## Resumo do dia
- **Cota YouTube removida**: eliminado `QUOTA_LIMIT`, `quotaUsed`, `loadQuota`, `saveQuota`, `costForPath`, `getQuota` de `youtube.ts`; removido UI de cota do editor, settings, header e top-bar
- **Error handling YouTube API**: `YouTubeError` class com `code`; retry com exponential backoff (429, 5xx)
- **Grade de Edição redesenhada**: de 8 para 5 colunas com sub-grid (thumb/título, categoria/agendamento), textarea para descrição
- **Sidebar colapsável**: desktop `w-64` ↔ `w-16` com botão toggle; mobile drawer overlay com backdrop
- **Top bar responsivo**: hamburger menu só mobile, search e "Nova Missão" recolhem em tela pequena
- **Layout**: migrado para `'use client'` com estado `expanded` + margem dinâmica (`md:ml-64` / `md:ml-16`)
- **Miniatura de vídeo**: `generateVideoThumbnail()` captura primeiro frame via `<video>` + `<canvas>`
- **Fallback de thumbnail**: cadeia `maxresdefault` → `hqdefault` → `mqdefault` → `default` com `onError`
- **CATEGORY_IDS**: mapeamento (gaming→20, technology→28, entertainment→24, education→27, music→10) aplicado em upload e update
- **publishAt**: suporte em `updateVideo()` exige `privacyStatus: 'private'`; só envia se data futura
- **setThumbnail()**: novo método em `youtube.ts` para upload de thumbnail customizada
- **Thumbnail real após upload**: busca URL real via `youtube.getVideoStats()` em vez de montar manualmente
- **Dev server**: exposto na rede com `--hostname 0.0.0.0` e `allowedDevOrigins` dinâmico
- **Bug fixes**: hydration error no SideNav; `ConstraintError` no cache + status uploading inválido; link "Abrir no YouTube" corrigido; `handlePublish` agora checa `youtubeId`

## Commits
- `8f293b5` fix: expoe dev server na rede com --hostname 0.0.0.0
- `4a4c18a` fix: permite origens externas no dev com allowedDevOrigins
- `fac56e1` fix: permite IPv4 externos no dev via allowedDevOrigins dinamico
- `34ae498` fix: corrige ConstraintError no cache + status uploading invalido
- `012100d` fix: hydration error no nome do usuario no SideNav

## Pendências
- Setup Wizard (task 2.5)
- Testes E2E com Playwright (task 2.9)
- Módulo Queue (BullMQ) para publish real no YouTube permanece adiado
