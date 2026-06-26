'use client';

import Image from 'next/image';

export default function LandingPage() {
  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 overflow-x-hidden font-sans selection:bg-rose-500/30">
      <style jsx>{`
        .text-gradient { background: linear-gradient(135deg, #f43f5e 0%, #fb923c 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .mesh-bg {
          background-image: 
            radial-gradient(at 0% 0%, rgba(225, 29, 72, 0.15) 0px, transparent 50%),
            radial-gradient(at 100% 0%, rgba(249, 115, 22, 0.1) 0px, transparent 50%),
            radial-gradient(at 50% 100%, rgba(99, 102, 241, 0.05) 0px, transparent 50%);
        }
        .glow-btn:hover { box-shadow: 0 0 25px rgba(225, 29, 72, 0.4); }
        .glass-card { background: rgba(30, 41, 59, 0.4); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.05); }
        .pricing-card { transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1); }
        .pricing-card:hover { transform: translateY(-10px); }
      `}</style>

      {/* Background Decorative Glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-rose-600/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-orange-600/10 blur-[100px] rounded-full" />
      </div>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#020617]/70 backdrop-blur-xl border-b border-white/5 h-20 flex items-center px-6">
        <div className="max-w-7xl w-full mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 bg-gradient-to-br from-rose-600 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/20">
              <span className="material-symbols-outlined text-white text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>rocket_launch</span>
            </div>
            <span className="font-heading text-2xl font-bold text-white tracking-tight">RocketTube</span>
          </div>
          <nav className="hidden lg:flex items-center gap-10">
            <button onClick={() => scrollTo('features')} className="text-slate-400 hover:text-rose-400 transition-colors font-medium text-sm">Recursos</button>
            <button onClick={() => scrollTo('testimonials')} className="text-slate-400 hover:text-rose-400 transition-colors font-medium text-sm">Depoimentos</button>
            <button onClick={() => scrollTo('pricing')} className="text-slate-400 hover:text-rose-400 transition-colors font-medium text-sm">Preços</button>
          </nav>
          <div className="flex items-center gap-6">
            <a href="/login" className="hidden sm:block text-slate-300 hover:text-white transition-colors font-medium text-sm">Entrar</a>
            <button className="glow-btn bg-gradient-to-br from-rose-600 to-orange-500 text-white px-6 py-2.5 rounded-full font-bold text-sm transition-all active:scale-95 shadow-lg shadow-rose-500/20">
              Começar Grátis
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero */}
        <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 mesh-bg">
          <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 font-medium text-xs tracking-wider uppercase">
                <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                Automação para Pro-Creators
              </div>
              <h1 className="font-heading text-6xl md:text-7xl font-extrabold leading-[1.1] text-white">
                Escale seu Canal <br />
                <span className="text-gradient">Sem Burocracia.</span>
              </h1>
              <p className="text-xl text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed font-light">
                Gerencie títulos, descrições e agendamentos de centenas de vídeos em minutos. Foque no conteúdo enquanto o RocketTube cuida da logística de publicação.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-6 justify-center lg:justify-start pt-4">
                <button className="glow-btn bg-gradient-to-br from-rose-600 to-orange-500 text-white px-10 py-5 rounded-2xl font-bold text-lg shadow-2xl shadow-rose-500/40 hover:scale-105 transition-transform w-full sm:w-auto">
                  Automatizar meu Canal
                </button>
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className={`w-12 h-12 rounded-full border-4 border-[#020617] bg-slate-800 flex items-center justify-center overflow-hidden`}>
                        <img src={`https://i.pravatar.cc/100?u=${i}`} alt="User" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all cursor-pointer" />
                      </div>
                    ))}
                  </div>
                  <div className="text-sm">
                    <p className="text-white font-bold">+4,000</p>
                    <p className="text-slate-500 text-xs text-nowrap">canais escalando</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Hero mockup */}
            <div className="relative group perspective-1000">
              <div className="absolute -inset-4 bg-gradient-to-r from-rose-500 to-orange-500 rounded-[2rem] blur-2xl opacity-20 group-hover:opacity-30 transition duration-1000" />
              <div className="relative bg-[#020617] border border-white/10 rounded-2xl overflow-hidden shadow-2xl transform lg:group-hover:rotate-y-[-5deg] lg:group-hover:rotate-x-[2deg] transition-all duration-700">
                <div className="flex items-center justify-between px-5 py-4 bg-white/5 border-b border-white/5">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500/50" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/50" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em]">Metadata Management</div>
                </div>
                <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                  <Image 
                    src="/rockettube_dashboard_mockup_1782392898826.png" 
                    alt="RocketTube Dashboard Preview" 
                    fill
                    className="object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-32 bg-transparent" id="features">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-24 space-y-4">
              <h2 className="font-heading text-4xl md:text-5xl font-bold text-white tracking-tight">Potência em Escala</h2>
              <p className="text-slate-400 max-w-2xl mx-auto text-lg font-light">Assuma o controle total do seu fluxo de publicação sem precisar de uma planilha para cada vídeo.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { 
                  title: 'Upload em Lote', 
                  desc: 'Mande dezenas de vídeos de uma vez para nossos servidores. Processamento paralelo ultra rápido.',
                  icon: 'cloud_upload',
                  color: 'rose'
                },
                { 
                  title: 'Metadados em Massa', 
                  desc: 'Edite Títulos, Descrições e Tags de centenas de vídeos simultaneamente com precisão cirúrgica.',
                  icon: 'edit_square',
                  color: 'orange'
                },
                { 
                  title: 'Agendamento Direto', 
                  desc: 'Planeje seu calendário de postagens para o mês inteiro diretamente na API do YouTube.',
                  icon: 'event_upcoming',
                  color: 'indigo'
                }
              ].map((f, i) => (
                <div key={i} className="glass-card p-10 rounded-[2.5rem] group hover:border-white/10 transition-all duration-500 relative overflow-hidden">
                  <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-rose-500/5 blur-3xl rounded-full" />
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-8 border border-white/5 bg-white/5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                    <span className={`material-symbols-outlined text-3xl text-${f.color}-500`}>{f.icon}</span>
                  </div>
                  <h3 className="font-heading text-2xl font-bold text-white mb-4 tracking-tight">{f.title}</h3>
                  <p className="text-slate-400 text-base leading-relaxed font-light">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-32 bg-transparent" id="pricing">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-24 space-y-4">
              <h2 className="font-heading text-4xl md:text-5xl font-bold text-white tracking-tight">Planos para todo Tamanho</h2>
              <p className="text-slate-400 max-w-2xl mx-auto text-lg font-light">Comece grátis e escale conforme seu canal cresce.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  name: 'Iniciante',
                  price: 'R$ 0',
                  desc: 'Para criadores que estão começando.',
                  features: ['1 Canal YouTube', '10 Uploads/mês', 'Edição básica de metadados'],
                  cta: 'Começar Agora',
                  popular: false
                },
                {
                  name: 'Pro',
                  price: 'R$ 97',
                  period: '/mês',
                  desc: 'Para criadores que levam a sério.',
                  features: ['5 Canais YouTube', 'Uploads ilimitados', 'Agendamento em massa', 'Tags Sugeridas'],
                  cta: 'Assinar Pro',
                  popular: true
                },
                {
                  name: 'Agency',
                  price: 'R$ 297',
                  period: '/mês',
                  desc: 'Para redes de canais e agências.',
                  features: ['Canais ilimitados', 'Suporte prioritário', 'API de Automação', 'Relatórios customizados'],
                  cta: 'Falar com Vendas',
                  popular: false
                }
              ].map((p, i) => (
                <div key={i} className={`pricing-card glass-card p-10 rounded-[2.5rem] relative flex flex-col ${p.popular ? 'border-rose-500/30 bg-rose-500/5' : ''}`}>
                  {p.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-rose-500 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full">
                      Mais Popular
                    </div>
                  )}
                  <div className="mb-8">
                    <h3 className="text-white text-xl font-bold mb-2">{p.name}</h3>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-white tracking-tighter">{p.price}</span>
                      {p.period && <span className="text-slate-500 text-sm">{p.period}</span>}
                    </div>
                    <p className="text-slate-400 text-sm mt-4 font-light leading-relaxed">{p.desc}</p>
                  </div>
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
          </div>
        </section>

        {/* Stats */}
        <section className="py-24 border-y border-white/5 bg-slate-900/30">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-12">
              {[
                { num: '1.2M', label: 'Uploads Realizados' },
                { num: '92%', label: 'Fluxo Simplificado' },
                { num: '15min', label: 'Setup de Campanha' },
                { num: '4.8/5', label: 'Taxa de Conversão' },
              ].map((s, i) => (
                <div key={i} className="text-center space-y-3">
                  <div className="text-5xl font-heading font-extrabold text-gradient">{s.num}</div>
                  <div className="text-slate-500 font-mono text-[10px] uppercase tracking-[0.3em] font-medium">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonial Big Card */}
        <section className="py-32 relative" id="testimonials">
          <div className="max-w-7xl mx-auto px-6">
            <div className="glass-card p-8 md:p-16 rounded-[3rem] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-10 opacity-[0.03]">
                <span className="material-symbols-outlined text-[15rem]">format_quote</span>
              </div>
              <div className="flex flex-col lg:flex-row gap-16 items-center relative z-10">
                <div className="lg:w-2/5">
                  <div className="relative group">
                    <div className="absolute -inset-4 bg-gradient-to-r from-rose-500 to-orange-500 rounded-[2rem] blur-xl opacity-20" />
                    <div className="relative w-full aspect-square rounded-[2rem] overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                      <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=800" alt="Creator" className="w-full h-full object-cover shadow-2xl" />
                    </div>
                  </div>
                </div>
                <div className="lg:w-3/5 space-y-10">
                  <div className="flex gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: '"FILL" 1' }}>star</span>
                    ))}
                  </div>
                  <p className="text-3xl md:text-4xl font-heading text-white font-medium italic !leading-[1.4] tracking-tight">
                    &ldquo;O RocketTube devolveu minha liberdade. Eu costumava passar o domingo inteiro configurando títulos e tags para a semana. Agora o upload e agendamento em massa resolvem tudo em 10 minutos.&rdquo;
                  </p>
                  <div>
                    <h4 className="text-white font-bold text-2xl">Mariana Silveira</h4>
                    <p className="text-rose-500 font-medium tracking-wide">YouTube Creator • 1.2M Subs</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-40 relative">
          <div className="max-w-4xl mx-auto px-6 text-center space-y-12">
            <h2 className="font-heading text-6xl md:text-7xl font-extrabold text-white leading-tight">Escala real. <br /> Esforço mínimo.</h2>
            <p className="text-xl text-slate-400 font-light max-w-2xl mx-auto">Coloque sua publicação no piloto automático. Teste grátis hoje, cancele quando quiser.</p>
            <div className="flex flex-col sm:flex-row items-center gap-6 justify-center">
              <button className="glow-btn bg-gradient-to-br from-rose-600 to-orange-500 text-white px-12 py-6 rounded-2xl font-bold text-xl shadow-2xl shadow-rose-500/40 hover:scale-105 transition-transform w-full sm:w-auto">
                Começar agora mesmo
              </button>
              <button className="border border-white/10 bg-white/5 backdrop-blur-md text-white px-12 py-6 rounded-2xl font-bold text-xl hover:bg-white/10 transition-all w-full sm:w-auto">
                 Ver Demonstração
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Modern */}
      <footer className="bg-transparent border-t border-white/5 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-20">
          <div className="col-span-2 md:col-span-1 space-y-10">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="w-8 h-8 bg-gradient-to-br from-rose-600 to-orange-500 rounded-lg flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-lg" style={{ fontVariationSettings: '"FILL" 1' }}>rocket_launch</span>
              </div>
              <span className="font-heading text-xl font-bold text-white">RocketTube</span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed font-light">Escalando criadores de conteúdo com gestão massiva de metadados e agendamento.</p>
            <div className="flex gap-4">
              {['public', 'alternate_email', 'video_camera_front'].map((icon, i) => (
                <a key={i} className="w-10 h-10 rounded-full border border-white/5 bg-white/5 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-500/30 transition-all" href="#">
                  <span className="material-symbols-outlined text-xl">{icon}</span>
                </a>
              ))}
            </div>
          </div>
          {[
            { title: 'Plataforma', links: [{ label: 'Recursos', href: '/features' }, { label: 'Preços', href: '/pricing' }] },
            { title: 'Comunidade', links: [{ label: 'Depoimentos', onClick: 'testimonials' }, { label: 'Suporte', href: 'mailto:mvk.devs@gmail.com?subject=ROCKET%20TUBE%20SUPPORT' }] },
            { title: 'Legal', links: [{ label: 'Privacidade', href: '/privacy' }, { label: 'Termos', href: '/terms' }] },
          ].map((col, i) => (
            <div key={i} className="space-y-8">
              <h4 className="text-white font-bold tracking-tight">{col.title}</h4>
              <ul className="space-y-4 text-slate-500 text-sm font-light">
                {col.links.map((link, j) => (
                  <li key={j}>
                    {link.onClick ? (
                      <button onClick={() => scrollTo(link.onClick!)} className="hover:text-rose-500 transition-colors text-sm font-light text-slate-500">{link.label}</button>
                    ) : (
                      <a className="hover:text-rose-500 transition-colors" href={link.href}>{link.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-32 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-600 text-[10px] font-mono tracking-[0.2em] uppercase font-medium">
          <p>&copy; 2026 RocketTube Suite. Built for the Content Economy.</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Service Status: Operational
          </div>
        </div>
      </footer>
    </div>
  );
}
