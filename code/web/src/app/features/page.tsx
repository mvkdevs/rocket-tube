'use client';

const colorClass: Record<string, string> = {
  rose: 'text-rose-500',
  orange: 'text-orange-500',
  indigo: 'text-indigo-500',
  purple: 'text-purple-500',
};

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#0f131d] text-slate-300">
      <div className="max-w-5xl mx-auto px-6 py-16 md:py-24">
        <button onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-500 mb-12 hover:text-rose-400 transition-colors">
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Voltar
        </button>

        <h1 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight">Recursos</h1>
        <p className="text-lg text-slate-400 font-light max-w-2xl mb-16">Tudo que você precisa para escalar seu canal no YouTube sem perder tempo com tarefas repetitivas.</p>

        <div className="space-y-20">
          {features.map((f, i) => (
            <section key={i} className="grid md:grid-cols-5 gap-10 items-start">
              <div className="md:col-span-2">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 bg-white/5 border border-white/5">
                  <span className={`material-symbols-outlined text-3xl ${colorClass[f.color]}`}>{f.icon}</span>
                </div>
                <h2 className="text-2xl font-bold text-white mb-3">{f.title}</h2>
                <p className="text-slate-400 text-sm leading-relaxed">{f.subtitle}</p>
              </div>
              <div className="md:col-span-3 space-y-6">
                {f.items.map((item, j) => (
                  <div key={j} className="bg-white/5 rounded-2xl p-6 border border-white/5">
                    <h3 className="text-white font-bold text-base mb-2">{item.title}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}

          <section className="bg-gradient-to-br from-rose-600/10 to-orange-500/10 rounded-[2.5rem] p-10 md:p-16 border border-white/5 text-center space-y-6">
            <h2 className="text-3xl font-bold text-white">Pronto para escalar?</h2>
            <p className="text-slate-400 max-w-xl mx-auto">Comece grátis hoje e leve seu canal para o próximo nível.</p>
            <a href="/pricing" className="inline-block bg-gradient-to-br from-rose-600 to-orange-500 text-white px-8 py-4 rounded-xl font-bold shadow-xl shadow-rose-500/20 hover:scale-105 transition-transform">
              Ver Planos
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}

const features = [
  {
    title: 'Upload em Lote',
    subtitle: 'Envie dezenas de vídeos simultaneamente com processamento paralelo.',
    icon: 'cloud_upload',
    color: 'rose',
    items: [
      { title: 'Upload Massivo', desc: 'Arraste e solte quantos arquivos quiser. O RocketTube organiza a fila e processa cada vídeo em paralelo, com barra de progresso individual.' },
      { title: 'Pré-edição por Arquivo', desc: 'Antes de enviar, edite título, descrição e tags de cada vídeo individualmente. O metadado viaja junto com o arquivo.' },
      { title: 'Compatibilidade Total', desc: 'Suporte a MP4, MOV, AVI e WEBM. Conversão automática para formatos otimizados para o YouTube.' },
    ],
  },
  {
    title: 'Metadados em Massa',
    subtitle: 'Gerencie títulos, descrições e tags de centenas de vídeos de uma só vez.',
    icon: 'edit_square',
    color: 'orange',
    items: [
      { title: 'Grade de Edição', desc: 'Visualize e edite todos os seus vídeos em uma grade tipo planilha. Altere títulos, descrições e tags inline, com atalhos de teclado.' },
      { title: 'Save em Lote', desc: 'Modifique dezenas de vídeos e salve tudo de uma vez com um único clique. O sistema aplica as alterações em lote via API.' },
      { title: 'Sugestão de Tags IA', desc: 'Receba sugestões automáticas de tags baseadas no título e descrição do vídeo, ajudando a rankear melhor nas buscas.' },
    ],
  },
  {
    title: 'Agendamento Inteligente',
    subtitle: 'Planeje seu calendário de postagens para o mês inteiro.',
    icon: 'event_upcoming',
    color: 'indigo',
    items: [
      { title: 'Calendário Visual', desc: 'Veja todos os seus vídeos agendados em uma visão mensal. Arraste e solte para reagendar. Limite de 2 vídeos por dia para evitar canibalização.' },
      { title: 'Regras de Agendamento', desc: 'Crie regras como "publicar toda segunda, quarta e sexta às 14h" ou "a cada 3 dias". O sistema distribui automaticamente os vídeos nos slots disponíveis.' },
      { title: 'Smart Schedule', desc: 'Otimize o cronograma de postagens baseado nos melhores horários de engajamento do seu canal. Agende centenas de vídeos em segundos.' },
    ],
  },
  {
    title: 'Painel Analítico',
    subtitle: 'Acompanhe métricas reais do seu canal em tempo real.',
    icon: 'analytics',
    color: 'purple',
    items: [
      { title: 'Métricas do Canal', desc: 'Visualizações diárias, crescimento de inscritos, tempo de retenção e muito mais em gráficos SVG inline e responsivos.' },
      { title: 'Desempenho por Vídeo', desc: 'Comparação lado a lado de views, curtidas, comentários e retenção. Identifique quais formatos funcionam melhor.' },
      { title: 'Exportação de Dados', desc: 'Exporte relatórios de desempenho em CSV para análises externas ou apresentações para sua equipe.' },
    ],
  },
];
