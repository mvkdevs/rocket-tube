'use client';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0f131d] text-[#dfe2f1] overflow-x-hidden font-sans">
      <style jsx>{`
        .hero-gradient { background: linear-gradient(135deg, #E11D48 0%, #F97316 100%); }
        .mesh-bg {
          background-image:
            radial-gradient(at 0% 0%, rgba(225,29,72,0.1) 0, transparent 50%),
            radial-gradient(at 100% 100%, rgba(249,115,22,0.1) 0, transparent 50%);
        }
      `}</style>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0f131d]/80 backdrop-blur-md border-b border-[#2D3748] h-16 flex items-center px-6">
        <div className="max-w-[1280px] w-full mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#e11d48] text-3xl" style={{ fontVariationSettings: '"FILL" 1' }}>rocket_launch</span>
            <span className="font-heading text-2xl font-bold text-[#F1F5F9] tracking-tight">RocketTube</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a className="text-[#e5bdbe] hover:text-[#ffb3b6] transition-colors font-medium" href="#features">Recursos</a>
            <a className="text-[#e5bdbe] hover:text-[#ffb3b6] transition-colors font-medium" href="#testimonials">Depoimentos</a>
            <a className="text-[#e5bdbe] hover:text-[#ffb3b6] transition-colors font-medium" href="#">Preços</a>
          </nav>
          <div className="flex items-center gap-4">
            <a href="/login" className="hidden sm:block text-[#dfe2f1] hover:text-[#e11d48] transition-colors font-medium">Entrar</a>
            <button className="bg-[#e11d48] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#BE123C] transition-all active:scale-95">Começar Grátis</button>
          </div>
        </div>
      </header>

      <main className="pt-16">
        {/* Hero */}
        <section className="relative min-h-[921px] flex items-center overflow-hidden mesh-bg">
          <div className="max-w-[1280px] mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center relative z-10">
            <div className="space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#e11d48]/10 border border-[#e11d48]/20 text-[#e11d48] font-medium text-sm">
                <span className="flex h-2 w-2 rounded-full bg-[#e11d48] animate-pulse" />
                O Futuro da Edição de Vídeo
              </div>
              <h1 className="font-heading text-5xl md:text-6xl leading-tight text-[#F1F5F9]">
                Recupere <span className="hero-gradient bg-clip-text text-transparent">10 horas</span> da sua semana.
              </h1>
              <p className="text-lg text-[#CBD5E1] max-w-xl mx-auto lg:mx-0">
                Transforme um mês inteiro de conteúdo bruto em 15 minutos de vídeos prontos para postar. RocketTube automatiza o upload, edição e agendamento para que você foque no que importa: criar.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <button className="hero-gradient text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg shadow-[#e11d48]/20 hover:scale-105 transition-transform w-full sm:w-auto">
                  Transformar meu Conteúdo
                </button>
                <div className="flex -space-x-3">
                  <div className="w-10 h-10 rounded-full border-2 border-[#0f131d] bg-gradient-to-br from-purple-500 to-pink-500" />
                  <div className="w-10 h-10 rounded-full border-2 border-[#0f131d] bg-gradient-to-br from-blue-500 to-cyan-500" />
                  <div className="w-10 h-10 rounded-full border-2 border-[#0f131d] bg-gradient-to-br from-orange-500 to-yellow-500" />
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-2 border-[#0f131d] bg-[#313540] text-xs font-bold">+2k</div>
                </div>
              </div>
            </div>
            {/* Hero mockup */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-[#e11d48] to-[#ec6a06] rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000" />
              <div className="relative bg-[#1A1F2E] border border-[#2D3748] rounded-2xl overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between px-4 py-3 bg-[#1c1f2a] border-b border-[#2D3748]">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-[#EF4444]/40" />
                    <div className="w-3 h-3 rounded-full bg-[#F59E0B]/40" />
                    <div className="w-3 h-3 rounded-full bg-[#22C55E]/40" />
                  </div>
                  <div className="text-[10px] font-mono text-[#CBD5E1] uppercase tracking-widest">Dashboard de Processamento</div>
                </div>
                <div className="aspect-video bg-gradient-to-br from-[#1c1f2a] to-[#0f131d] flex items-center justify-center">
                  <span className="material-symbols-outlined text-6xl text-[#e11d48]/30" style={{ fontVariationSettings: '"FILL" 1' }}>rocket_launch</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 bg-[#0a0e18]" id="features">
          <div className="max-w-[1280px] mx-auto px-6">
            <div className="text-center mb-16 space-y-4">
              <h2 className="font-heading text-4xl text-[#F1F5F9]">Produtividade de outro planeta</h2>
              <p className="text-[#CBD5E1] max-w-2xl mx-auto">Tudo que você precisa para escalar sua produção de vídeo sem contratar uma equipe de 10 pessoas.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {/* Feature 1 */}
              <div className="bg-[#1A1F2E] p-8 rounded-2xl border border-[#2D3748] transition-all duration-300 group hover:shadow-[0_0_20px_rgba(225,29,72,0.15)] hover:border-[#e11d48]">
                <div className="w-14 h-14 bg-[#e11d48]/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#e11d48] transition-colors duration-300">
                  <span className="material-symbols-outlined text-[#e11d48] group-hover:text-white text-3xl">cloud_upload</span>
                </div>
                <h3 className="font-heading text-2xl text-[#F1F5F9] mb-3">Upload em Lote</h3>
                <p className="text-[#CBD5E1] text-sm leading-relaxed">Arraste 50 gigabytes de arquivos de uma vez. Nossa infraestrutura paralela processa tudo simultaneamente em nuvem.</p>
              </div>
              {/* Feature 2 */}
              <div className="bg-[#1A1F2E] p-8 rounded-2xl border border-[#2D3748] transition-all duration-300 group hover:shadow-[0_0_20px_rgba(225,29,72,0.15)] hover:border-[#f97316]">
                <div className="w-14 h-14 bg-[#ec6a06]/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#ec6a06] transition-colors duration-300">
                  <span className="material-symbols-outlined text-[#ec6a06] group-hover:text-white text-3xl">magic_button</span>
                </div>
                <h3 className="font-heading text-2xl text-[#F1F5F9] mb-3">Edição em Massa</h3>
                <p className="text-[#CBD5E1] text-sm leading-relaxed">Aplique color grade, remova silêncios e adicione legendas automáticas em centenas de vídeos com apenas um clique.</p>
              </div>
              {/* Feature 3 */}
              <div className="bg-[#1A1F2E] p-8 rounded-2xl border border-[#2D3748] transition-all duration-300 group hover:shadow-[0_0_20px_rgba(225,29,72,0.15)] hover:border-[#8354ee]">
                <div className="w-14 h-14 bg-[#8354ee]/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#8354ee] transition-colors duration-300">
                  <span className="material-symbols-outlined text-[#8354ee] group-hover:text-white text-3xl">event_upcoming</span>
                </div>
                <h3 className="font-heading text-2xl text-[#F1F5F9] mb-3">Agendamento</h3>
                <p className="text-[#CBD5E1] text-sm leading-relaxed">Distribua seu conteúdo no YouTube, TikTok e Reels automaticamente nos horários de maior engajamento da sua audiência.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-20 bg-[#0f131d]">
          <div className="max-w-[1280px] mx-auto px-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { num: '1M+', label: 'Vídeos Processados' },
                { num: '85%', label: 'Tempo Economizado' },
                { num: '12k', label: 'Criadores Ativos' },
                { num: '4.9/5', label: 'Avaliação Média' },
              ].map((s, i) => (
                <div key={i} className="text-center space-y-2">
                  <div className="text-4xl font-heading text-[#e11d48] font-bold">{s.num}</div>
                  <div className="text-[#CBD5E1] font-mono text-[10px] uppercase tracking-widest">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonial */}
        <section className="py-24 relative overflow-hidden" id="testimonials">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#e11d48]/5 blur-[120px] rounded-full" />
          <div className="max-w-[1280px] mx-auto px-6 relative z-10">
            <div className="bg-[#1c1f2a] p-12 rounded-3xl border border-[#2D3748] flex flex-col lg:flex-row gap-12 items-center">
              <div className="lg:w-1/3">
                <div className="w-full h-80 bg-gradient-to-br from-[#e11d48]/20 to-[#ec6a06]/20 rounded-2xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-6xl text-[#e11d48]/40" style={{ fontVariationSettings: '"FILL" 1' }}>person</span>
                </div>
              </div>
              <div className="lg:w-2/3 space-y-6">
                <div className="flex text-[#F59E0B]">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1' }}>star</span>
                  ))}
                </div>
                <blockquote className="text-2xl font-heading text-[#F1F5F9] italic leading-relaxed">
                  &ldquo;O RocketTube mudou completamente meu jogo. Eu costumava passar todo o final de semana editando e agendando. Agora, eu subo tudo na sexta de manhã e às 11h já estou livre para curtir minha família. É o melhor investimento que fiz no meu canal.&rdquo;
                </blockquote>
                <div>
                  <p className="text-[#F1F5F9] font-bold text-lg">Mariana Silva</p>
                  <p className="text-[#e11d48] font-medium">Tech Reviewer @ Canal Futuro (850k Subs)</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24">
          <div className="max-w-4xl mx-auto px-6 text-center space-y-8">
            <h2 className="font-heading text-5xl text-[#F1F5F9]">Pronto para decolar sua produtividade?</h2>
            <p className="text-lg text-[#CBD5E1]">Junte-se a milhares de criadores que já automatizaram seu fluxo de trabalho. Comece hoje mesmo seu teste gratuito de 14 dias.</p>
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center">
              <button className="bg-[#e11d48] text-white px-10 py-5 rounded-xl font-bold text-xl hover:bg-[#BE123C] transition-all active:scale-95 shadow-xl shadow-[#e11d48]/30">
                Criar Minha Conta Grátis
              </button>
              <button className="border border-[#2D3748] text-[#dfe2f1] px-10 py-5 rounded-xl font-bold text-xl hover:bg-[#1c1f2a] transition-colors">
                Falar com Consultor
              </button>
            </div>
            <p className="text-[#CBD5E1] text-sm italic">Não é necessário cartão de crédito. Cancele quando quiser.</p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#0a0e18] border-t border-[#2D3748] py-16">
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12">
          <div className="col-span-2 md:col-span-1 space-y-6">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#e11d48] text-3xl" style={{ fontVariationSettings: '"FILL" 1' }}>rocket_launch</span>
              <span className="font-heading text-2xl font-bold text-[#F1F5F9] tracking-tight">RocketTube</span>
            </div>
            <p className="text-[#CBD5E1] text-sm">A plataforma líder em automação de conteúdo para a nova economia criativa.</p>
            <div className="flex gap-4">
              <a className="w-10 h-10 rounded-full bg-[#1c1f2a] flex items-center justify-center text-[#e5bdbe] hover:text-[#e11d48] transition-colors" href="#">
                <span className="material-symbols-outlined">public</span>
              </a>
              <a className="w-10 h-10 rounded-full bg-[#1c1f2a] flex items-center justify-center text-[#e5bdbe] hover:text-[#e11d48] transition-colors" href="#">
                <span className="material-symbols-outlined">alternate_email</span>
              </a>
            </div>
          </div>
          {[
            { title: 'Produto', links: ['Funcionalidades', 'API de Automação', 'Integrações', 'Preços'] },
            { title: 'Suporte', links: ['Central de Ajuda', 'Comunidade', 'Status', 'Contato'] },
            { title: 'Legal', links: ['Privacidade', 'Termos de Uso', 'Cookies'] },
          ].map((col, i) => (
            <div key={i} className="space-y-4">
              <h4 className="text-[#dfe2f1] font-bold">{col.title}</h4>
              <ul className="space-y-2 text-[#CBD5E1] text-sm">
                {col.links.map((link, j) => (
                  <li key={j}><a className="hover:text-[#e11d48]" href="#">{link}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-[1280px] mx-auto px-6 mt-16 pt-8 border-t border-[#2D3748] flex flex-col md:flex-row justify-between items-center gap-4 text-[#CBD5E1] text-xs">
          <p>&copy; 2024 RocketTube Automation Suite. Todos os direitos reservados.</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
            Sistemas operacionais: 100% de uptime
          </div>
        </div>
      </footer>
    </div>
  );
}
