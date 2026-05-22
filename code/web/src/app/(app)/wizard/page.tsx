'use client';

import { useState } from 'react';

export default function WizardPage() {
  const [step, setStep] = useState(1);
  const [apiKey, setApiKey] = useState('');
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<'success' | 'error' | null>(null);

  const goToStep = (s: number) => {
    setStep(s);
    if (s !== 3) {
      setValidationResult(null);
      setValidating(false);
    }
  };

  const validateKey = () => {
    if (!apiKey.trim()) return;
    setValidating(true);
    setValidationResult(null);
    goToStep(3);
    setTimeout(() => {
      setValidating(false);
      setValidationResult(apiKey.length > 10 ? 'success' : 'error');
    }, 2500);
  };

  const progressPercent = (step / 3) * 100;

  return (
    <div className="min-h-screen bg-background text-on-background flex items-center justify-center font-sans overflow-hidden relative">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-primary-container/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-tertiary-container/5 blur-[120px] rounded-full" />
      </div>

      <main className="relative w-full max-w-2xl px-4 md:px-0 z-10">
        <div className="bg-surface-card border border-border-subtle rounded-xl overflow-hidden shadow-2xl">
          {/* Progress Bar */}
          <div className="flex h-1 bg-surface-container-highest">
            <div
              className="h-full bg-primary-container transition-all duration-500 ease-in-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="p-6 md:p-12">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>rocket_launch</span>
                <span className="font-heading text-2xl tracking-tight">RocketTube</span>
              </div>
              <div className="flex gap-2">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`h-1.5 w-4 rounded-full transition-all duration-300 ${s <= step ? 'bg-primary active' : 'bg-surface-container-highest'}`}
                    style={s <= step ? { backgroundColor: '#ffb3b6', width: '2rem' } : {}}
                  />
                ))}
              </div>
            </div>

            {/* Step 1: Welcome */}
            {step === 1 && (
              <section className="flex flex-col">
                <h1 className="font-heading text-3xl mb-4">Bem-vindo à Automação</h1>
                <p className="text-text-muted mb-8">Vamos configurar sua API do YouTube para que o RocketTube possa gerenciar suas missões. Assista ao guia rápido abaixo.</p>
                <div className="relative group rounded-lg overflow-hidden border border-border-subtle aspect-video mb-8 cursor-pointer">
                  <div className="w-full h-full bg-gradient-to-br from-surface-container to-surface-card flex items-center justify-center">
                    <div className="w-16 h-16 bg-primary-container text-on-primary-container rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                    </div>
                  </div>
                </div>
                <button
                  className="w-full py-4 bg-primary-container hover:bg-rocket-red-hover text-on-primary-container font-bold rounded-lg transition-all flex items-center justify-center gap-2 group"
                  onClick={() => goToStep(2)}
                >
                  Iniciar Configuração
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </button>
              </section>
            )}

            {/* Step 2: API Key */}
            {step === 2 && (
              <section className="flex flex-col">
                <h1 className="font-heading text-3xl mb-4">Insira sua API Key</h1>
                <p className="text-text-muted mb-6">
                  Cole sua chave gerada no Google Cloud Console.{' '}
                  <a className="text-primary hover:underline font-medium inline-flex items-center gap-1" href="#">
                    Ver guia visual de 2min <span className="material-symbols-outlined text-sm">open_in_new</span>
                  </a>
                </p>
                <div className="space-y-6 mb-8">
                  <div className="space-y-2">
                    <label className="font-mono text-[11px] uppercase text-primary">YouTube Data API v3 Key</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-text-muted">key</span>
                      <input
                        className="w-full bg-surface-container border border-border-subtle rounded-lg py-4 pl-12 pr-4 text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-mono"
                        placeholder="AIzaSy..."
                        type="text"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="p-4 bg-surface-container-low border-l-4 border-warning rounded-r-lg flex gap-4">
                    <span className="material-symbols-outlined text-warning">security</span>
                    <p className="text-sm text-text-muted">Sua chave é armazenada localmente com criptografia de ponta a ponta e nunca sai do seu ambiente RocketTube.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button className="flex-1 py-4 border border-border-subtle hover:bg-surface-container text-on-surface font-medium rounded-lg transition-all" onClick={() => goToStep(1)}>Voltar</button>
                  <button
                    className="flex-[2] py-4 bg-primary-container hover:bg-rocket-red-hover text-on-primary-container font-bold rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={validateKey}
                    disabled={!apiKey.trim()}
                  >
                    Validar Chave
                  </button>
                </div>
              </section>
            )}

            {/* Step 3: Validation */}
            {step === 3 && (
              <section className="flex flex-col items-center text-center">
                {validating && (
                  <div className="py-12">
                    <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                    <p className="mt-6 font-mono text-primary animate-pulse">VERIFICANDO CREDENCIAIS...</p>
                  </div>
                )}
                {!validating && validationResult === 'success' && (
                  <div className="py-8">
                    <div className="w-20 h-20 bg-success/20 text-success rounded-full flex items-center justify-center mb-6 mx-auto">
                      <span className="material-symbols-outlined text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                    </div>
                    <h2 className="font-heading text-3xl mb-2">Conexão Estabelecida!</h2>
                    <p className="text-text-muted mb-8">Sua API Key foi validada com sucesso. O RocketTube agora tem acesso total ao YouTube Data API.</p>
                    <button className="w-full py-4 bg-primary-container hover:bg-rocket-red-hover text-on-primary-container font-bold rounded-lg transition-all">Acessar Dashboard</button>
                  </div>
                )}
                {!validating && validationResult === 'error' && (
                  <div className="py-8">
                    <div className="w-20 h-20 bg-error/20 text-error rounded-full flex items-center justify-center mb-6 mx-auto">
                      <span className="material-symbols-outlined text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>error</span>
                    </div>
                    <h2 className="font-heading text-3xl mb-2">Chave Inválida</h2>
                    <p className="text-text-muted mb-8">Não foi possível conectar com o servidor do YouTube. Verifique se a chave está correta ou se possui as permissões necessárias.</p>
                    <button className="w-full py-4 border border-error/50 text-error hover:bg-error/10 font-medium rounded-lg transition-all" onClick={() => goToStep(2)}>Tentar Novamente</button>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 flex justify-between items-center text-sm text-text-muted px-4">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-success" /> API Status: Online</span>
            <span className="h-4 w-px bg-border-subtle" />
            <span>v2.4.0-alpha</span>
          </div>
          <a className="hover:text-primary transition-colors" href="#">Precisa de suporte?</a>
        </footer>
      </main>
    </div>
  );
}
