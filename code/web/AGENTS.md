<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# RocketTube — Memória de Sessão (2026-05-22)

## Status do Projeto
Status dos vídeos: `draft` (Rascunho), `ready` (Pronto p/ Envio), `uploaded` (Enviado), `public` (Público), `queued` (Em Fila), `quota_waiting` (Aguardando Cota), `failed` (Falhou)

## Fluxo de Publicação
- **Botão "Enviar / Atualizar no YouTube"**: sem `youtubeUrl` → upload (custa 1600); com `youtubeUrl` → update via API (custa 1)
- **Agendamento**: `privacyStatus: 'public'` + `publishAt` (YouTube gerencia)
- **Sem agendamento**: `privacyStatus: 'private'`

## Analytics API
- `youtube.getDailyViews()` — views/dia (últimos 90d)
- `youtube.getSubscriberGrowth()` — inscritos ganhos/perdidos/dia
- `youtube.getVideoRetention(id)` — averageViewDuration + averageViewPercentage
- API usa formato `YYYY-MM-DD` (não aceita `90daysAgo`)
- Fallback se API não ativada

## Dashboard
- Gráficos SVG inline: visualizações + crescimento de inscritos
- Ordenação: data, views, likes, comentários
- Modal de edição (título, descrição, tags) com `youtube.updateVideo()`
- Coluna de retenção (Analytics API ou fallback curtidas/views)
- Mini KPIs, cards de canal, alertas

## Pendências
- Ativar YouTube Analytics API no Google Cloud Console
- Tratar refresh token expirado
- Limpar arquivos NestJS legados
- Cota excedida — continuar em 2026-05-23
