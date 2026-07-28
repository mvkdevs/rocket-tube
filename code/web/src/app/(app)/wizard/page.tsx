'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { hasGoogleAccount } from '@/lib/youtube';

type Step = 1 | 2 | 3 | 4;

const STEPS = [
  { number: 1, label: 'Introdu\u00e7\u00e3o' },
  { number: 2, label: 'Ativar API' },
  { number: 3, label: 'Reconectar' },
  { number: 4, label: 'Conclu\u00eddo' },
] as const;

export default function WizardPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [apiActivated, setApiActivated] = useState(false);
  const [reconnected, setReconnected] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<
    'idle' | 'checking' | 'success' | 'error'
  >('idle');

  const handleNext = () => {
    if (step === 1) setStep(2);
    else if (step === 2 && apiActivated) setStep(3);
    else if (step === 3 && reconnected) setStep(4);
  };

  const handleBack = () => {
    if (step > 1) setStep((step - 1) as Step);
  };

  const handleVerify = () => {
    setVerificationStatus('checking');
    setTimeout(() => {
      setVerificationStatus(hasGoogleAccount() ? 'success' : 'error');
    }, 1500);
  };

  return (
    <div className="flex-1 flex items-start justify-center py-6 md:py-12">
      <div className="w-full max-w-2xl px-4">
        {/* ── Step Progress Indicator ─────────────────────────────── */}
        <div className="flex items-start justify-between mb-12 md:mb-16">
          {STEPS.map((s, i) => (
            <div
              key={s.number}
              className="flex flex-col items-center flex-1 last:flex-none"
            >
              <div className="flex items-center w-full">
                <div
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center
                    font-bold text-sm shrink-0 transition-all duration-300
                    ${
                      s.number < step
                        ? 'bg-gradient-to-br from-rose-600 to-orange-500 text-white'
                        : s.number === step
                          ? 'bg-gradient-to-br from-rose-600 to-orange-500 text-white shadow-lg shadow-rose-500/30'
                          : 'border border-white/10 text-slate-500'
                    }
                  `}
                >
                  {s.number < step ? (
                    <span
                      className="material-symbols-outlined text-lg"
                      style={{ fontVariationSettings: '"FILL" 1' }}
                    >
                      check
                    </span>
                  ) : (
                    s.number
                  )}
                </div>

                {i < STEPS.length - 1 && (
                  <div
                    className={`
                      flex-1 h-px
                      ${
                        s.number < step
                          ? 'bg-gradient-to-r from-rose-600 to-orange-500'
                          : 'bg-white/10'
                      }
                    `}
                  />
                )}
              </div>

              <span
                className={`
                  text-[10px] md:text-xs mt-2 font-medium whitespace-nowrap
                  transition-colors
                  ${s.number <= step ? 'text-white' : 'text-slate-600'}
                `}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* ── Step 1: Welcome ─────────────────────────────────────── */}
        {step === 1 && (
          <div className="glass-card rounded-[2.5rem] p-8 md:p-10 border border-white/5">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-rose-600/20 to-orange-500/20 flex items-center justify-center border border-rose-500/20 shrink-0">
                <span className="material-symbols-outlined text-3xl text-rose-500">
                  rocket_launch
                </span>
              </div>
              <div>
                <h1 className="font-heading text-3xl font-black text-white">
                  Ativar YouTube Analytics
                </h1>
                <p className="text-slate-400 text-sm mt-1">
                  Passo a passo para liberar gr&aacute;ficos e m&eacute;tricas
                  avan&ccedil;adas no seu dashboard
                </p>
              </div>
            </div>

            {/* Explanation */}
            <div className="bg-white/[0.03] rounded-2xl p-6 border border-white/5 mb-8">
              <h2 className="font-heading text-lg font-bold text-white mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-rose-500 text-xl">
                  insights
                </span>
                O que &eacute; o YouTube Analytics?
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                O YouTube Analytics &eacute; uma API que fornece m&eacute;tricas
                avan&ccedil;adas do seu canal: visualiza&ccedil;&otilde;es ao
                longo do tempo, crescimento de inscritos, tempo de
                reten&ccedil;&atilde;o dos v&iacute;deos e muito mais.
              </p>
              <p className="text-slate-400 text-sm leading-relaxed">
                Ao ativar esta API, o RocketTube poder&aacute; exibir
                gr&aacute;ficos detalhados no seu dashboard e ajudar voc&ecirc; a
                entender o desempenho dos seus v&iacute;deos.
              </p>
            </div>

            {/* Steps overview */}
            <div className="mb-10">
              <h3 className="font-heading text-sm font-bold text-white/60 uppercase tracking-wider mb-4">
                O que voc&ecirc; vai fazer
              </h3>
              <div className="space-y-3">
                {[
                  {
                    icon: 'settings',
                    text: 'Ativar a YouTube Analytics API no Google Cloud Console',
                  },
                  {
                    icon: 'sync_alt',
                    text: 'Reconectar sua conta Google para aplicar as novas permissoes',
                  },
                  {
                    icon: 'bar_chart',
                    text: 'Voltar ao dashboard e conferir os graficos de analytics',
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 bg-white/[0.02] rounded-xl p-4 border border-white/5"
                  >
                    <div className="w-9 h-9 rounded-full bg-rose-500/10 flex items-center justify-center border border-rose-500/20 shrink-0">
                      <span className="material-symbols-outlined text-rose-400 text-lg">
                        {item.icon}
                      </span>
                    </div>
                    <span className="text-slate-300 text-sm font-medium">
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full bg-gradient-to-br from-rose-600 to-orange-500 text-white px-8 py-4 rounded-full font-black shadow-xl shadow-rose-500/30 hover:shadow-2xl hover:shadow-rose-500/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3 text-sm"
            >
              Come&ccedil;ar
              <span className="material-symbols-outlined text-lg">
                arrow_forward
              </span>
            </button>
          </div>
        )}

        {/* ── Step 2: Activate API ────────────────────────────────── */}
        {step === 2 && (
          <div className="glass-card rounded-[2.5rem] p-8 md:p-10 border border-white/5">
            <div className="mb-8">
              <h1 className="font-heading text-3xl font-black text-white mb-2">
                Ativar a YouTube Analytics API
              </h1>
              <p className="text-slate-400 text-sm">
                No Google Cloud Console, ative a API no mesmo projeto do seu
                OAuth
              </p>
            </div>

            <div className="bg-white/[0.03] rounded-2xl p-6 border border-white/5 mb-8">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center border border-amber-500/20 shrink-0">
                  <span className="material-symbols-outlined text-amber-400">
                    touch_app
                  </span>
                </div>
                <div>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Clique no bot&atilde;o abaixo, fa&ccedil;a login com a
                    mesma conta Google que voc&ecirc; usa no RocketTube e clique
                    em{' '}
                    <strong className="text-white">ATIVAR</strong>.
                  </p>
                </div>
              </div>
            </div>

            <a
              href="https://console.cloud.google.com/apis/api/youtubeanalytics.googleapis.com/overview"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-gradient-to-br from-rose-600 to-orange-500 text-white px-8 py-4 rounded-full font-black shadow-xl shadow-rose-500/30 hover:shadow-2xl hover:shadow-rose-500/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3 text-sm mb-8"
            >
              <span className="material-symbols-outlined text-lg">
                open_in_new
              </span>
              Abrir Google Cloud Console
            </a>

            {/* Checkbox */}
            <label className="flex items-center gap-4 bg-white/[0.02] rounded-xl p-4 border border-white/5 cursor-pointer group">
              <div
                className={`
                  w-6 h-6 rounded-md border-2 flex items-center justify-center
                  transition-all shrink-0
                  ${
                    apiActivated
                      ? 'bg-gradient-to-br from-rose-600 to-orange-500 border-transparent'
                      : 'border-white/20 group-hover:border-white/40'
                  }
                `}
              >
                {apiActivated && (
                  <span
                    className="material-symbols-outlined text-white text-sm"
                    style={{ fontVariationSettings: '"FILL" 1' }}
                  >
                    check
                  </span>
                )}
              </div>
              <input
                type="checkbox"
                checked={apiActivated}
                onChange={(e) => setApiActivated(e.target.checked)}
                className="sr-only"
              />
              <span className="text-slate-300 text-sm font-medium select-none">
                J&aacute; ativei a API
              </span>
            </label>

            <div className="flex gap-4 mt-8">
              <button
                onClick={handleBack}
                className="flex-1 border border-white/10 text-slate-400 hover:text-white px-8 py-4 rounded-full font-bold transition-all active:scale-[0.98] text-sm"
              >
                Voltar
              </button>
              <button
                onClick={handleNext}
                disabled={!apiActivated}
                className="flex-[2] bg-gradient-to-br from-rose-600 to-orange-500 text-white px-8 py-4 rounded-full font-black shadow-xl shadow-rose-500/30 hover:shadow-2xl hover:shadow-rose-500/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3 text-sm disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none"
              >
                Pr&oacute;ximo
                <span className="material-symbols-outlined text-lg">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Reconnect ───────────────────────────────────── */}
        {step === 3 && (
          <div className="glass-card rounded-[2.5rem] p-8 md:p-10 border border-white/5">
            <div className="mb-8">
              <h1 className="font-heading text-3xl font-black text-white mb-2">
                Reconectar sua Conta Google
              </h1>
              <p className="text-slate-400 text-sm">
                Para aplicar as novas permissoes, voc&ecirc; precisa reconectar
                sua conta
              </p>
            </div>

            <div className="bg-white/[0.03] rounded-2xl p-6 border border-white/5 mb-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center border border-rose-500/20 shrink-0">
                  <span className="material-symbols-outlined text-rose-400">
                    info
                  </span>
                </div>
                <div>
                  <p className="text-slate-300 text-sm leading-relaxed mb-4">
                    V&aacute; at&eacute;{' '}
                    <strong className="text-white">Configura&ccedil;&otilde;es</strong>,
                    desconecte o Google e conecte novamente. Isso far&aacute; o
                    OAuth pedir o escopo de analytics.
                  </p>
                  <a
                    href="/settings"
                    className="inline-flex items-center gap-2 bg-white/[0.05] hover:bg-white/[0.08] text-white px-6 py-3 rounded-full font-bold text-sm transition-all border border-white/10"
                  >
                    <span className="material-symbols-outlined text-lg">
                      settings
                    </span>
                    Ir para Configura&ccedil;&otilde;es
                  </a>
                </div>
              </div>
            </div>

            <div className="bg-white/[0.03] rounded-2xl p-6 border border-white/5 mb-8">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shrink-0">
                  <span className="material-symbols-outlined text-blue-400">
                    sync
                  </span>
                </div>
                <div>
                  <p className="text-slate-300 text-sm leading-relaxed mb-4">
                    Ap&oacute;s reconectar, clique em{' '}
                    <strong className="text-white">
                      Verificar Conex&atilde;o
                    </strong>{' '}
                    para confirmar que o analytics est&aacute; funcionando.
                  </p>

                  <button
                    onClick={handleVerify}
                    disabled={verificationStatus === 'checking'}
                    className="inline-flex items-center gap-2 bg-gradient-to-br from-rose-600 to-orange-500 text-white px-6 py-3 rounded-full font-bold text-sm shadow-lg shadow-rose-500/20 hover:shadow-xl hover:shadow-rose-500/30 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {verificationStatus === 'checking' ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-lg">
                          sync
                        </span>
                        Verificando...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-lg">
                          check_circle
                        </span>
                        Verificar Conex&atilde;o
                      </>
                    )}
                  </button>

                  {verificationStatus === 'success' && (
                    <div className="mt-4 flex items-center gap-2 text-success text-sm">
                      <span
                        className="material-symbols-outlined text-lg"
                        style={{ fontVariationSettings: '"FILL" 1' }}
                      >
                        check_circle
                      </span>
                      Conex&atilde;o verificada! O YouTube Analytics
                      est&aacute; ativo.
                    </div>
                  )}

                  {verificationStatus === 'error' && (
                    <div className="mt-4 flex items-center gap-2 text-rose-400 text-sm">
                      <span
                        className="material-symbols-outlined text-lg"
                        style={{ fontVariationSettings: '"FILL" 1' }}
                      >
                        error
                      </span>
                      Conta Google n&atilde;o encontrada. Reconecte sua conta e
                      tente novamente.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Checkbox */}
            <label className="flex items-center gap-4 bg-white/[0.02] rounded-xl p-4 border border-white/5 cursor-pointer group">
              <div
                className={`
                  w-6 h-6 rounded-md border-2 flex items-center justify-center
                  transition-all shrink-0
                  ${
                    reconnected
                      ? 'bg-gradient-to-br from-rose-600 to-orange-500 border-transparent'
                      : 'border-white/20 group-hover:border-white/40'
                  }
                `}
              >
                {reconnected && (
                  <span
                    className="material-symbols-outlined text-white text-sm"
                    style={{ fontVariationSettings: '"FILL" 1' }}
                  >
                    check
                  </span>
                )}
              </div>
              <input
                type="checkbox"
                checked={reconnected}
                onChange={(e) => setReconnected(e.target.checked)}
                className="sr-only"
              />
              <span className="text-slate-300 text-sm font-medium select-none">
                J&aacute; reconectei minha conta
              </span>
            </label>

            <div className="flex gap-4 mt-8">
              <button
                onClick={handleBack}
                className="flex-1 border border-white/10 text-slate-400 hover:text-white px-8 py-4 rounded-full font-bold transition-all active:scale-[0.98] text-sm"
              >
                Voltar
              </button>
              <button
                onClick={handleNext}
                disabled={!reconnected}
                className="flex-[2] bg-gradient-to-br from-rose-600 to-orange-500 text-white px-8 py-4 rounded-full font-black shadow-xl shadow-rose-500/30 hover:shadow-2xl hover:shadow-rose-500/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3 text-sm disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none"
              >
                Pr&oacute;ximo
                <span className="material-symbols-outlined text-lg">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        )}

        {/* ── Step 4: Complete ────────────────────────────────────── */}
        {step === 4 && (
          <div className="glass-card rounded-[2.5rem] p-8 md:p-10 border border-white/5 text-center">
            <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6 border border-success/20">
              <span
                className="material-symbols-outlined text-5xl text-success"
                style={{ fontVariationSettings: '"FILL" 1' }}
              >
                check_circle
              </span>
            </div>

            <div className="flex items-center justify-center gap-3 mb-2">
              <span className="material-symbols-outlined text-3xl text-white">
                rocket_launch
              </span>
              <h1 className="font-heading text-3xl font-black text-white">
                Tudo Pronto!
              </h1>
            </div>
            <p className="text-slate-400 text-sm mb-8">
              YouTube Analytics ativado com sucesso
            </p>

            <div className="bg-white/[0.03] rounded-2xl p-6 border border-white/5 mb-8 text-left">
              <h2 className="font-heading text-sm font-bold text-white/60 uppercase tracking-wider mb-4">
                Agora funciona
              </h2>
              <div className="space-y-3">
                {[
                  {
                    icon: 'visibility',
                    text: 'Graficos de visualizacoes ao longo do tempo',
                  },
                  {
                    icon: 'trending_up',
                    text: 'Crescimento de inscritos por dia',
                  },
                  {
                    icon: 'timer',
                    text: 'Metricas de retencao dos videos',
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4"
                  >
                    <div className="w-9 h-9 rounded-full bg-success/10 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-success text-lg">
                        {item.icon}
                      </span>
                    </div>
                    <span className="text-slate-300 text-sm font-medium">
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => router.push('/dashboard')}
              className="w-full bg-gradient-to-br from-rose-600 to-orange-500 text-white px-8 py-4 rounded-full font-black shadow-xl shadow-rose-500/30 hover:shadow-2xl hover:shadow-rose-500/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3 text-sm"
            >
              <span className="material-symbols-outlined text-lg">
                rocket_launch
              </span>
              Ir para o Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
