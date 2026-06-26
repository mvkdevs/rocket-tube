'use client';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0f131d] text-slate-300">
      <div className="max-w-3xl mx-auto px-6 py-16 md:py-24">
        <button onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-500 mb-12 hover:text-rose-400 transition-colors">
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Voltar
        </button>

        <h1 className="text-3xl md:text-4xl font-black text-white mb-4 leading-tight">Termos de Serviço</h1>
        <p className="text-xs text-slate-500 font-mono mb-12">Última atualização: 26 de junho de 2026</p>

        <div className="space-y-10 text-sm leading-relaxed">
          <Section title="1. Aceitação dos Termos">
            <p>Ao acessar ou utilizar a plataforma RocketTube (&ldquo;Plataforma&rdquo;), você confirma que leu, entendeu e concorda em ficar vinculado a estes Termos de Serviço (&ldquo;Termos&rdquo;). Se você não concordar com qualquer parte destes Termos, não utilize a Plataforma.</p>
          </Section>

          <Section title="2. Descrição do Serviço">
            <p>O RocketTube é uma plataforma de automação de fluxo de trabalho para o YouTube que permite aos usuários gerenciar, editar, agendar e publicar conteúdo em seus canais do YouTube de forma centralizada. A Plataforma opera sob o modelo BYOK (&ldquo;Bring Your Own Key&rdquo;), utilizando as credenciais de API fornecidas pelo próprio usuário para interagir com a API do YouTube.</p>
          </Section>

          <Section title="3. Elegibilidade">
            <p>Para utilizar a Plataforma, você declara que:</p>
            <ul className="list-disc pl-5 space-y-2 mt-3">
              <li>Tem 18 anos ou mais, ou a maioridade legal em sua jurisdição;</li>
              <li>Possui uma conta Google ativa;</li>
              <li>Não está localizado em região sujeita a sanções ou embargos internacionais;</li>
              <li>Não viola as leis locais ao utilizar ferramentas de automação de terceiros.</li>
            </ul>
          </Section>

          <Section title="4. Conta do Usuário">
            <p>O acesso à Plataforma é feito exclusivamente via Google OAuth (PKCE). Você é responsável por:</p>
            <ul className="list-disc pl-5 space-y-2 mt-3">
              <li>Manter a confidencialidade do acesso à sua conta Google;</li>
              <li>Todas as atividades realizadas através da sua conta;</li>
              <li>Garantir que suas chaves de API do YouTube (BYOK) sejam válidas e não excedam cotas;</li>
              <li>Notificar imediatamente sobre qualquer uso não autorizado.</li>
            </ul>
          </Section>

          <Section title="5. Chaves de API (BYOK)">
            <p>O RocketTube armazena suas chaves de API de forma criptografada utilizando AES-256-GCM. As chaves são utilizadas exclusivamente para autenticar requisições à API do YouTube em seu nome. Nós não compartilhamos, vendemos ou utilizamos suas chaves para qualquer outra finalidade. Você pode revogar ou remover suas chaves a qualquer momento através do painel de configurações.</p>
          </Section>

          <Section title="6. Armazenamento de Dados">
            <p>Todo o conteúdo de vídeo (arquivos, metadados, thumbnails, descrições e agendamentos) é armazenado localmente no navegador do usuário através de IndexedDB. Nós não armazenamos cópias dos seus arquivos de vídeo em nossos servidores. Os metadados dos vídeos publicados no YouTube são obtidos via API e podem ser armazenados localmente para fins de exibição no painel.</p>
          </Section>

          <Section title="7. Uso da API do YouTube">
            <p>Ao utilizar a Plataforma, você concorda em cumprir os <a href="https://developers.google.com/youtube/terms/api-services-terms-of-service" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline">Termos de Serviço da API do YouTube</a> e a <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-rose-500 hover:underline">Política de Privacidade do Google</a>. Você é o único responsável por garantir que seu uso da API do YouTube esteja em conformidade com as políticas aplicáveis.</p>
          </Section>

          <Section title="8. Limitação de Responsabilidade">
            <p>O RocketTube é fornecido &ldquo;no estado em que se encontra&rdquo; (&ldquo;as is&rdquo;) e &ldquo;conforme disponível&rdquo;. Nós não garantimos que a Plataforma será ininterrupta, livre de erros ou segura. Em nenhuma circunstância o RocketTube será responsável por danos indiretos, incidentais, especiais, consequenciais ou punitivos decorrentes do uso ou da impossibilidade de uso da Plataforma.</p>
          </Section>

          <Section title="9. Rescisão">
            <p>Podemos suspender ou encerrar seu acesso à Plataforma a qualquer momento, sem aviso prévio, se você violar estes Termos ou se houver suspeita de uso indevido. Você pode encerrar o uso da Plataforma a qualquer momento simplesmente deixando de acessá-la. O conteúdo armazenado localmente em seu navegador permanece sob seu controle.</p>
          </Section>

          <Section title="10. Alterações nos Termos">
            <p>Reservamo-nos o direito de modificar estes Termos a qualquer momento. As alterações entram em vigor imediatamente após a publicação na Plataforma. O uso continuado da Plataforma após tais alterações constitui aceitação dos novos Termos. Recomendamos revisar periodicamente esta página.</p>
          </Section>

          <Section title="11. Lei Aplicável">
            <p>Estes Termos são regidos pelas leis da República Federativa do Brasil. Qualquer disputa decorrente destes Termos será resolvida nos tribunais da comarca de São Paulo, SP.</p>
          </Section>

          <Section title="12. Contato">
            <p>Para dúvidas, reclamações ou solicitações relacionadas a estes Termos, entre em contato através do e-mail: <a href="mailto:contato@rockettube.app" className="text-rose-500 hover:underline">contato@rockettube.app</a></p>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-bold text-white mb-3">{title}</h2>
      <div className="text-slate-400 space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}
