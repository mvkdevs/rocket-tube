'use client';

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#0f131d] text-slate-300">
      <div className="max-w-5xl mx-auto px-6 py-16 md:py-24">
        <button onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-500 mb-12 hover:text-rose-400 transition-colors">
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Voltar
        </button>

        <h1 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight">Preços</h1>
        <p className="text-lg text-slate-400 font-light max-w-2xl mb-16">Escolha o plano ideal para o seu momento. Todos os planos incluem 7 dias de teste grátis.</p>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {plans.map((p, i) => (
            <div key={i} className={`p-10 rounded-[2.5rem] border flex flex-col ${p.popular ? 'bg-rose-500/5 border-rose-500/30' : 'bg-white/5 border-white/5'}`}>
              {p.popular && (
                <div className="text-center -mt-16 mb-6">
                  <span className="inline-block bg-rose-500 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full">Mais Popular</span>
                </div>
              )}
              <h3 className="text-white text-xl font-bold mb-2">{p.name}</h3>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-4xl font-bold text-white tracking-tighter">{p.price}</span>
                {p.period && <span className="text-slate-500 text-sm">{p.period}</span>}
              </div>
              <p className="text-slate-400 text-sm mb-8 font-light">{p.desc}</p>
              <ul className="space-y-4 mb-10 flex-grow">
                {p.features.map((f, j) => (
                  <li key={j} className="flex items-center gap-3 text-sm text-slate-300">
                    <span className="material-symbols-outlined text-rose-500 text-lg">check_circle</span>
                    {f}
                  </li>
                ))}
              </ul>
              <button className={`w-full py-4 rounded-xl font-bold transition-all active:scale-95 ${p.popular ? 'bg-gradient-to-br from-rose-600 to-orange-500 text-white shadow-xl shadow-rose-500/20' : 'bg-white/5 text-white hover:bg-white/10'}`}>
                {p.cta}
              </button>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <section className="space-y-8">
          <h2 className="text-2xl font-bold text-white text-center mb-12">Perguntas Frequentes</h2>
          {faq.map((item, i) => (
            <details key={i} className="group bg-white/5 rounded-2xl border border-white/5 open:border-rose-500/20 open:bg-rose-500/5 transition-all">
              <summary className="flex items-center justify-between p-6 cursor-pointer text-white font-bold text-sm list-none">
                {item.q}
                <span className="material-symbols-outlined text-slate-500 group-open:text-rose-500 group-open:rotate-180 transition-all">expand_more</span>
              </summary>
              <p className="px-6 pb-6 text-slate-400 text-sm leading-relaxed">{item.a}</p>
            </details>
          ))}
        </section>
      </div>
    </div>
  );
}

const plans = [
  {
    name: 'Iniciante',
    price: 'R$ 0',
    period: null,
    desc: 'Para criadores que estão começando.',
    features: [
      '1 Canal YouTube',
      '10 Uploads/mês',
      'Edição básica de metadados',
      'Agendamento manual',
    ],
    cta: 'Começar Agora',
    popular: false,
  },
  {
    name: 'Pro',
    price: 'R$ 97',
    period: '/mês',
    desc: 'Para criadores que levam a sério.',
    features: [
      '5 Canais YouTube',
      'Uploads ilimitados',
      'Agendamento inteligente',
      'Tags sugeridas por IA',
      'Suporte prioritário',
    ],
    cta: 'Assinar Pro',
    popular: true,
  },
  {
    name: 'Agency',
    price: 'R$ 297',
    period: '/mês',
    desc: 'Para redes de canais e agências.',
    features: [
      'Canais ilimitados',
      'Uploads ilimitados',
      'API de Automação',
      'Relatórios customizados',
      'Suporte 24h dedicado',
    ],
    cta: 'Falar com Vendas',
    popular: false,
  },
];

const faq = [
  {
    q: 'Posso cancelar a qualquer momento?',
    a: 'Sim. Você pode cancelar sua assinatura quando quiser. O período já pago continua válido até o final do ciclo de faturamento.',
  },
  {
    q: 'O que acontece no período de teste?',
    a: 'Nos 7 dias de teste grátis você tem acesso completo a todos os recursos do plano escolhido. Seu cartão só é cobrado ao final do período.',
  },
  {
    q: 'Preciso ter uma chave de API do YouTube?',
    a: 'Sim. O RocketTube opera sob o modelo BYOK (Bring Your Own Key). Você fornece sua própria chave de API do YouTube, que é armazenada de forma criptografada.',
  },
  {
    q: 'Os vídeos são armazenados nos servidores de vocês?',
    a: 'Não. Os arquivos de vídeo ficam armazenados localmente no navegador (IndexedDB). Nós nunca recebemos ou armazenamos seus arquivos de vídeo em servidores.',
  },
  {
    q: 'Posso gerenciar múltiplos canais?',
    a: 'Sim. O plano Pro permite até 5 canais, e o plano Agency permite canais ilimitados. Cada canal precisa de sua própria chave de API.',
  },
];
