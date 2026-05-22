'use client';

export default function QuotaPage() {
  const sections = [
    {
      resource: 'Canais',
      rows: [
        { method: 'GET', endpoint: 'channels.list', cost: 1 },
        { method: 'PUT', endpoint: 'channels.update', cost: 50 },
      ],
    },
    {
      resource: 'Vídeos',
      rows: [
        { method: 'GET', endpoint: 'videos.list', cost: 1 },
        { method: 'POST', endpoint: 'videos.insert (upload)', cost: 1600 },
        { method: 'PUT', endpoint: 'videos.update', cost: 50 },
        { method: 'POST', endpoint: 'videos.rate', cost: 50 },
        { method: 'GET', endpoint: 'videos.getRating', cost: 1 },
        { method: 'POST', endpoint: 'videos.reportAbuse', cost: 50 },
        { method: 'DELETE', endpoint: 'videos.delete', cost: 50 },
      ],
    },
    {
      resource: 'Search',
      rows: [
        { method: 'GET', endpoint: 'search.list', cost: 100 },
      ],
    },
    {
      resource: 'Playlists',
      rows: [
        { method: 'GET', endpoint: 'playlists.list', cost: 1 },
        { method: 'POST', endpoint: 'playlists.insert', cost: 50 },
        { method: 'PUT', endpoint: 'playlists.update', cost: 50 },
        { method: 'DELETE', endpoint: 'playlists.delete', cost: 50 },
      ],
    },
    {
      resource: 'PlaylistItems',
      rows: [
        { method: 'GET', endpoint: 'playlistItems.list', cost: 1 },
        { method: 'POST', endpoint: 'playlistItems.insert', cost: 50 },
        { method: 'PUT', endpoint: 'playlistItems.update', cost: 50 },
        { method: 'DELETE', endpoint: 'playlistItems.delete', cost: 50 },
      ],
    },
    {
      resource: 'Comentários',
      rows: [
        { method: 'GET', endpoint: 'comments.list', cost: 1 },
        { method: 'POST', endpoint: 'comments.insert', cost: 50 },
        { method: 'PUT', endpoint: 'comments.update', cost: 50 },
        { method: 'POST', endpoint: 'comments.setModerationStatus', cost: 50 },
        { method: 'DELETE', endpoint: 'comments.delete', cost: 50 },
      ],
    },
    {
      resource: 'CommentThreads',
      rows: [
        { method: 'GET', endpoint: 'commentThreads.list', cost: 1 },
        { method: 'POST', endpoint: 'commentThreads.insert', cost: 50 },
        { method: 'PUT', endpoint: 'commentThreads.update', cost: 50 },
      ],
    },
    {
      resource: 'Legendas',
      rows: [
        { method: 'GET', endpoint: 'captions.list', cost: 50 },
        { method: 'POST', endpoint: 'captions.insert', cost: 400 },
        { method: 'PUT', endpoint: 'captions.update', cost: 450 },
        { method: 'DELETE', endpoint: 'captions.delete', cost: 50 },
      ],
    },
    {
      resource: 'Miniaturas',
      rows: [
        { method: 'POST', endpoint: 'thumbnails.set', cost: 50 },
      ],
    },
    {
      resource: 'ChannelBanners',
      rows: [
        { method: 'POST', endpoint: 'channelBanners.insert', cost: 50 },
      ],
    },
    {
      resource: 'ChannelSections',
      rows: [
        { method: 'GET', endpoint: 'channelSections.list', cost: 1 },
        { method: 'POST', endpoint: 'channelSections.insert', cost: 50 },
        { method: 'PUT', endpoint: 'channelSections.update', cost: 50 },
        { method: 'DELETE', endpoint: 'channelSections.delete', cost: 50 },
      ],
    },
    {
      resource: 'Inscrições',
      rows: [
        { method: 'GET', endpoint: 'subscriptions.list', cost: 1 },
        { method: 'POST', endpoint: 'subscriptions.insert', cost: 50 },
        { method: 'DELETE', endpoint: 'subscriptions.delete', cost: 50 },
      ],
    },
    {
      resource: 'Membros',
      rows: [
        { method: 'GET', endpoint: 'members.list', cost: 1 },
      ],
    },
    {
      resource: 'MembershipsLevels',
      rows: [
        { method: 'GET', endpoint: 'membershipsLevels.list', cost: 1 },
      ],
    },
    {
      resource: 'Atividades',
      rows: [
        { method: 'GET', endpoint: 'activities.list', cost: 1 },
      ],
    },
    {
      resource: 'Outros',
      rows: [
        { method: 'GET', endpoint: 'guideCategories.list', cost: 1 },
        { method: 'GET', endpoint: 'i18nLanguages.list', cost: 1 },
        { method: 'GET', endpoint: 'i18nRegions.list', cost: 1 },
        { method: 'GET', endpoint: 'videoCategories.list', cost: 1 },
        { method: 'GET', endpoint: 'videoAbuseReportReasons.list', cost: 1 },
        { method: 'POST', endpoint: 'watermarks.set', cost: 50 },
        { method: '—', endpoint: 'watermarks.unset', cost: 50 },
      ],
    },
  ];

  const totalCost = sections.reduce((acc, s) => acc + s.rows.reduce((r, c) => r + c.cost, 0), 0);

  return (
    <div className="p-6 space-y-6">
      <header className="mb-4">
        <h2 className="font-heading text-3xl text-text-primary mb-1">Custos de Cota da API YouTube</h2>
        <p className="text-on-surface-variant text-sm">
          Cada chamada à YouTube Data API v3 consome unidades da sua cota diária (padrão: 10.000 unidades/dia).
          Abaixo estão os custos documentados por recurso e método.
        </p>
      </header>

      {/* Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
          <p className="text-[10px] font-mono uppercase text-text-muted">Cota Diária Padrão</p>
          <p className="font-heading text-2xl text-primary">10.000</p>
          <p className="text-xs text-text-muted">unidades por projeto</p>
        </div>
        <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
          <p className="text-[10px] font-mono uppercase text-text-muted">Upload de Vídeo</p>
          <p className="font-heading text-2xl text-warning">1.600</p>
          <p className="text-xs text-text-muted">unidades por upload</p>
        </div>
        <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
          <p className="text-[10px] font-mono uppercase text-text-muted">Search</p>
          <p className="font-heading text-2xl text-info">100</p>
          <p className="text-xs text-text-muted">unidades por pesquisa</p>
        </div>
      </div>

      {/* Tabela completa */}
      <div className="space-y-6">
        {sections.map((section) => (
          <div key={section.resource} className="bg-surface-card border border-border-subtle rounded-xl overflow-hidden">
            <div className="px-5 py-3 bg-surface-container-low border-b border-border-subtle">
              <h3 className="font-heading text-lg flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg">folder</span>
                {section.resource}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-text-muted text-[11px] font-mono uppercase tracking-wider">
                    <th className="text-left px-5 py-3 font-normal">Método</th>
                    <th className="text-left px-5 py-3 font-normal">Endpoint</th>
                    <th className="text-right px-5 py-3 font-normal">Custo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/50">
                  {section.rows.map((row, i) => (
                    <tr key={i} className="hover:bg-surface-container/50 transition-colors">
                      <td className="px-5 py-2.5">
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                          row.method === 'GET' ? 'bg-info/10 text-info' :
                          row.method === 'POST' ? 'bg-success/10 text-success' :
                          row.method === 'PUT' ? 'bg-warning/10 text-warning' :
                          row.method === 'DELETE' ? 'bg-error/10 text-error' :
                          'bg-surface-container-high text-text-muted'
                        }`}>
                          {row.method}
                        </span>
                      </td>
                      <td className="px-5 py-2.5 text-sm font-mono text-text-muted">{row.endpoint}</td>
                      <td className="px-5 py-2.5 text-right">
                        <span className={`font-bold text-sm ${
                          row.cost >= 1000 ? 'text-error' :
                          row.cost >= 100 ? 'text-warning' :
                          row.cost >= 50 ? 'text-info' :
                          'text-text-muted'
                        }`}>
                          {row.cost}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* Nota */}
      <div className="bg-surface-card border border-border-subtle rounded-xl p-5 flex gap-4">
        <span className="material-symbols-outlined text-info shrink-0">info</span>
        <div className="text-sm text-text-muted space-y-1">
          <p className="font-bold text-on-surface">Como o RocketTube gerencia sua cota?</p>
          <p>
            O sistema rastreia automaticamente o custo de cada chamada à API YouTube feita durante a sessão.
            O custo é salvo no IndexedDB e persiste entre recarregamentos. A cota é resetada diariamente.
          </p>
          <p>
            <strong>Upload de vídeo</strong> custa 1.600 unidades — o maior custo individual.
            Com a cota padrão de 10.000 unidades, é possível fazer até <strong>6 uploads</strong> por dia
            (considerando os custos das chamadas auxiliares como channels.list e search).
          </p>
        </div>
      </div>
    </div>
  );
}
