'use client';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#0f131d] text-slate-300">
      <div className="max-w-3xl mx-auto px-6 py-16 md:py-24">
        <button onClick={() => window.history.length > 1 ? window.history.back() : window.location.href = '/'} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-500 mb-12 hover:text-rose-400 transition-colors">
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Voltar
        </button>

        <h1 className="text-3xl md:text-4xl font-black text-white mb-4 leading-tight">Política de Privacidade</h1>
        <p className="text-xs text-slate-500 font-mono mb-12">Última atualização: 26 de junho de 2026</p>

        <div className="space-y-10 text-sm leading-relaxed">
          <Section title="1. Introdução">
            <p>A RocketTube (&ldquo;nós&rdquo;, &ldquo;nosso&rdquo; ou &ldquo;Plataforma&rdquo;) leva a sua privacidade a sério. Esta Política de Privacidade descreve como coletamos, usamos, armazenamos e protegemos suas informações pessoais quando você utiliza nossa plataforma de automação de fluxo de trabalho para o YouTube.</p>
            <p>Ao utilizar a Plataforma, você concorda com as práticas descritas nesta política.</p>
          </Section>

          <Section title="2. Dados que Coletamos">
            <p>Coletamos apenas os dados estritamente necessários para o funcionamento da Plataforma:</p>
            <h3 className="text-white font-bold mt-4 mb-2">2.1 Dados fornecidos por você</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Informações da conta Google:</strong> nome, e-mail e foto do perfil, obtidos através do Google OAuth (PKCE) para autenticação;</li>
              <li><strong>Chaves de API do YouTube (BYOK):</strong> armazenadas de forma criptografada (AES-256-GCM) para autenticar requisições à API do YouTube;</li>
              <li><strong>Metadados de vídeo:</strong> títulos, descrições, tags, agendamentos e thumbnails que você cria ou gerencia através da Plataforma;</li>
              <li><strong>Arquivos de vídeo:</strong> armazenados exclusivamente no navegador (IndexedDB) — nós nunca recebemos ou armazenamos seus arquivos em servidores.</li>
            </ul>
            <h3 className="text-white font-bold mt-4 mb-2">2.2 Dados coletados automaticamente</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Dados de uso:</strong> estatísticas anônimas de acesso às páginas da Plataforma;</li>
              <li><strong>Informações do navegador:</strong> agente do usuário, idioma e preferências de tema (dark mode).</li>
            </ul>
          </Section>

          <Section title="3. Como Utilizamos seus Dados">
            <p>Seus dados são utilizados exclusivamente para:</p>
            <ul className="list-disc pl-5 space-y-2 mt-3">
              <li>Autenticar e autorizar seu acesso à Plataforma;</li>
              <li>Interagir com a API do YouTube em seu nome (publicar, editar, agendar vídeos);</li>
              <li>Exibir métricas e estatísticas dos seus vídeos no painel;</li>
              <li>Melhorar a experiência do usuário e corrigir erros;</li>
              <li>Cumprir obrigações legais e regulatórias.</li>
            </ul>
          </Section>

          <Section title="4. Armazenamento e Segurança">
            <p>Adotamos as seguintes medidas de segurança para proteger seus dados:</p>
            <ul className="list-disc pl-5 space-y-2 mt-3">
              <li><strong>Criptografia:</strong> chaves de API são criptografadas com AES-256-GCM antes do armazenamento;</li>
              <li><strong>Armazenamento local:</strong> arquivos de vídeo e metadados sensíveis ficam no IndexedDB do seu navegador, não em servidores remotos;</li>
              <li><strong>Autenticação segura:</strong> utilizamos o fluxo OAuth PKCE do Google, sem expor tokens em URLs ou logs;</li>
              <li><strong>HTTPS obrigatório:</strong> todas as comunicações entre seu navegador e nossos servidores são criptografadas via TLS.</li>
            </ul>
          </Section>

          <Section title="5. Compartilhamento com Terceiros">
            <p>Não vendemos, alugamos ou compartilhamos suas informações pessoais com terceiros, exceto:</p>
            <ul className="list-disc pl-5 space-y-2 mt-3">
              <li><strong>Google/YouTube:</strong> quando você utiliza a Plataforma para interagir com o YouTube, as requisições são feitas através da sua própria chave de API (BYOK) diretamente para a API do YouTube;</li>
              <li><strong>Provedores de infraestrutura:</strong> a Plataforma pode ser hospedada em serviços de terceiros (ex.: Vercel), que processam dados exclusivamente sob nossas instruções e com contratos de proteção de dados;</li>
              <li><strong>Obrigações legais:</strong> quando exigido por lei, ordem judicial ou autoridade regulatória competente.</li>
            </ul>
          </Section>

          <Section title="6. Cookies">
            <p>Utilizamos cookies estritamente necessários para o funcionamento da autenticação Google OAuth. Nenhum cookie é utilizado para rastreamento, publicidade ou análise de comportamento. Você pode configurar seu navegador para recusar cookies, mas isso pode impedir o funcionamento da autenticação.</p>
          </Section>

          <Section title="7. Seus Direitos (LGPD)">
            <p>Se você está no Brasil, a Lei Geral de Proteção de Dados (Lei 13.709/2018) garante a você os seguintes direitos:</p>
            <ul className="list-disc pl-5 space-y-2 mt-3">
              <li><strong>Confirmação e acesso:</strong> saber se tratamos seus dados e acessá-los;</li>
              <li><strong>Correção:</strong> solicitar a correção de dados incompletos, inexatos ou desatualizados;</li>
              <li><strong>Exclusão:</strong> solicitar a exclusão dos dados armazenados em nossos servidores (exceto quando a lei exigir a manutenção);</li>
              <li><strong>Portabilidade:</strong> solicitar a portabilidade dos dados a outro fornecedor;</li>
              <li><strong>Revogação do consentimento:</strong> retirar seu consentimento a qualquer momento, sem prejuízo da legalidade do tratamento anterior.</li>
            </ul>
            <p className="mt-3">Para exercer seus direitos, entre em contato pelo e-mail abaixo.</p>
          </Section>

          <Section title="8. Retenção de Dados">
            <p>Mantemos seus dados apenas pelo tempo necessário para fornecer a Plataforma. Ao desconectar sua conta ou remover suas chaves de API, os dados associados deixam de ser acessíveis. Os dados armazenados localmente no navegador (IndexedDB) podem ser removidos por você a qualquer momento através das ferramentas do navegador.</p>
          </Section>

          <Section title="9. Alterações nesta Política">
            <p>Podemos atualizar esta Política de Privacidade periodicamente. Notificaremos sobre alterações significativas através da Plataforma ou por e-mail. Recomendamos revisar esta página regularmente. O uso continuado da Plataforma após alterações constitui aceitação da política revisada.</p>
          </Section>

          <Section title="10. Contato">
            <p>Para dúvidas, solicitações ou reclamações sobre esta Política de Privacidade ou sobre o tratamento de seus dados, entre em contato:</p>
            <div className="mt-4 p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
              <p className="text-slate-300"><strong className="text-white">E-mail:</strong> <a href="mailto:contato@rockettube.app" className="text-rose-500 hover:underline">contato@rockettube.app</a></p>
              <p className="text-slate-300"><strong className="text-white">Encarregado (DPO):</strong> <a href="mailto:dpo@rockettube.app" className="text-rose-500 hover:underline">dpo@rockettube.app</a></p>
            </div>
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
