# RocketTube — Sessão 2026-05-25

## Resumo do dia
- **Cache de API no IndexedDB**: nova tabela `cache` no Dexie com `&key` único
- **`withCache()`**: wrapper genérico com TTL — busca no cache antes de chamar a YouTube API; upsert automático no IndexedDB via `db.cache.put()`
- **TTLs**: `channelStats`/`videoList` = 5 min, `dailyViews`/`subGrowth` = 30 min, `videoRetention` = 1 h
- **Parâmetro `force`**: todos os métodos que consomem cota (`getChannelStats`, `listVideos`, `getDailyViews`, `getSubscriberGrowth`, `getVideoRetention`) aceitam `force?: boolean` — se `true`, pula o cache
- **Dashboard**: `load(force?)` propaga `force` para todas as chamadas; botão "Recarregar" chama `load(true)`
- **Economia esperada**: de ~102 unidades/refresh para **0** (enquanto cache válido). Refresh a cada 1 minuto na prática faz 1 chamada real a cada 5 min = redução de ~80%

## Commits
- `feat: cache das chamadas YouTube API no IndexedDB com TTL e parametro force para refresh manual`

## Pendências
- YouTube Analytics API precisa ser ativada manualmente no Google Cloud Console
- Refresh token quando access token expirar
- Limpar arquivos legados do NestJS (decidido manter para futuro backend multiclient)
