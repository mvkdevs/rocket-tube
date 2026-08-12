import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import type { VideoInfo, GenerationState, GenerationStep } from '../../types';

const statusLabel: Record<string, string> = {
  draft: 'Rascunho', ready: 'Pronto', uploaded: 'Enviado', public: 'Público',
  queued: 'Em Fila', quota_waiting: 'Aguardando', failed: 'Falhou',
};

const GENERATING_STEPS: GenerationStep[] = [
  'queue_waiting', 'capturing_frame', 'opening_flow', 'uploading_frame',
  'filling_prompt', 'selecting_model', 'generating', 'downloading', 'saving',
];

const STEP_LABELS: Record<GenerationStep, string> = {
  queue_waiting: '⏳ Na fila',
  capturing_frame: '⏳ Capturando frame',
  opening_flow: '⏳ Abrindo fluxo',
  uploading_frame: '⏳ Enviando frame',
  filling_prompt: '⏳ Preenchendo prompt',
  selecting_model: '⏳ Selecionando modelo',
  generating: '⏳ Gerando',
  downloading: '⏳ Baixando',
  saving: '⏳ Salvando',
  complete: '✔ Pronto',
  error: '✖ Erro',
};

// ─── Componente: Card de Vídeo ──────────────────────────────────────

function VideoCard({
  video,
  status,
  onGenerate,
}: {
  video: VideoInfo;
  status?: GenerationState;
  onGenerate: (videoId: number) => void;
}) {
  const isGenerating = status && GENERATING_STEPS.includes(status.status);
  const isComplete = status?.status === 'complete';
  const isError = status?.status === 'error';

  let btnLabel = 'Gerar Thumbnail';
  let btnClass = 'btn btn-primary';
  let disabled = false;

  if (status) {
    disabled = isGenerating || isComplete || isError;
    btnLabel = STEP_LABELS[status.status] || 'Gerar Thumbnail';

    if (isGenerating) {
      btnClass = 'btn btn-secondary';
      btnLabel = `⏳ ${status.progress}%`;
    } else if (isComplete) {
      btnClass = 'btn btn-secondary done';
    } else if (isError) {
      btnClass = 'btn btn-secondary error';
    }
  }

  const cardClass = `video-card${isGenerating ? ' generating' : ''}`;

  return (
    <div className={cardClass}>
      <div className="video-thumb-wrapper">
        {video.thumbnailUrl ? (
          <img
            className="video-thumb"
            src={video.thumbnailUrl}
            alt={video.title}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="video-thumb-file">
            <span className="material-symbols-outlined">movie</span>
          </div>
        )}
      </div>
      <div className="video-info">
        <div className="video-title" title={video.title}>
          {video.title || 'Sem título'}
        </div>
        <div className="video-meta">
          <span className={`status-badge ${video.status}`}>
            {statusLabel[video.status] || video.status}
          </span>
          {video.fileName && (
            <>
              <span className="file-label">Arquivo:</span>
              <span className="file-name">{video.fileName}</span>
            </>
          )}
        </div>
        <div className="video-actions">
          <button
            className={btnClass}
            disabled={disabled}
            onClick={() => onGenerate(video.id)}
          >
            {btnLabel}
          </button>
        </div>
        {isGenerating && status && (
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${status.progress}%` }} />
          </div>
        )}
        {isError && status?.error && (
          <div className="error-msg">{status.error.substring(0, 50)}</div>
        )}
      </div>
    </div>
  );
}

// ─── Componente: Setup de Projeto ───────────────────────────────────

type SetupMode = 'idle' | 'creating' | 'capturing' | 'done' | 'error';

function ProjectSetup({
  projectId,
  onLinked,
  onUnlink,
}: {
  projectId: string | null;
  onLinked: (id: string) => void;
  onUnlink: () => void;
}) {
  const [mode, setMode] = useState<SetupMode>('idle');
  const [feedback, setFeedback] = useState('');

  if (projectId) {
    return (
      <div className="setup-status">
        <div className="setup-header">
          <span className="material-symbols-outlined" style={{ color: '#22c55e' }}>check_circle</span>
          <span className="setup-title">Projeto vinculado</span>
        </div>
        <div className="setup-project-id" title={projectId}>
          ID: {projectId.substring(0, 18)}...
        </div>
        <button
          className="btn btn-secondary"
          style={{ marginTop: 8, fontSize: 11, width: '100%' }}
          onClick={onUnlink}
        >
          Desvincular projeto
        </button>
      </div>
    );
  }

  return (
    <div className="setup-status">
      <div className="setup-header">
        <span className="material-symbols-outlined" style={{ color: '#f59e0b' }}>link</span>
        <span className="setup-title">Vincular Projeto do Flow</span>
      </div>
      <div className="setup-desc">
        Para gerar thumbnails, vincule um projeto do Google Flow.
      </div>

      {mode === 'creating' && (
        <div className="setup-feedback">
          <div className="setup-spinner" />
          <span>Criando novo projeto...</span>
        </div>
      )}
      {mode === 'capturing' && (
        <div className="setup-feedback">
          <span>Navegue até o projeto desejado no Google Flow...</span>
        </div>
      )}
      {mode === 'error' && (
        <div className="setup-feedback error">
          <span>{feedback}</span>
        </div>
      )}
      {mode === 'done' && (
        <div className="setup-feedback">
          <span style={{ color: '#22c55e' }}>✔ Projeto vinculado!</span>
        </div>
      )}

      <div className="setup-actions">
        <button
          className="btn btn-primary"
          disabled={mode === 'creating' || mode === 'capturing'}
          onClick={async () => {
            setMode('creating');
            setFeedback('');
            try {
              const result = await chrome.runtime.sendMessage({ type: 'SETUP_NEW_PROJECT' });
              if (result?.success && result?.projectId) {
                setMode('done');
                onLinked(result.projectId);
              } else {
                setMode('error');
                setFeedback(result?.error || 'Falha ao criar projeto');
              }
            } catch (err) {
              setMode('error');
              setFeedback(String(err));
            }
          }}
        >
          Criar Novo Projeto
        </button>
        <div className="setup-divider">ou</div>
        <button
          className="btn btn-secondary"
          disabled={mode === 'creating' || mode === 'capturing'}
          onClick={async () => {
            setMode('capturing');
            setFeedback('');
            try {
              const result = await chrome.runtime.sendMessage({ type: 'CAPTURE_EXISTING_PROJECT' });
              if (result?.success && result?.projectId) {
                setMode('done');
                onLinked(result.projectId);
              } else {
                setMode('error');
                setFeedback(result?.error || 'Projeto nao encontrado');
              }
            } catch (err) {
              setMode('error');
              setFeedback(String(err));
            }
          }}
        >
          Usar Projeto Existente
        </button>
      </div>
    </div>
  );
}

// ─── Componente: Side Panel ─────────────────────────────────────────

const EXT_VERSION = chrome.runtime.getManifest().version;

function SidePanel() {
  const [videos, setVideos] = useState<VideoInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [videoStatuses, setVideoStatuses] = useState<Record<number, GenerationState>>({});

  // Estado do projeto
  const [projectId, setProjectId] = useState<string | null>(null);
  const [checkingProject, setCheckingProject] = useState(true);

  // Titulo da janela com versao
  useEffect(() => {
    document.title = `RocketTube v${EXT_VERSION}`;
  }, []);

  // Verificar project ID ao abrir
  useEffect(() => {
    chrome.runtime.sendMessage({ type: 'CHECK_PROJECT' }, (response: any) => {
      setCheckingProject(false);
      if (response?.hasProject && response?.projectId) {
        setProjectId(response.projectId);
      }
    });
  }, []);

  // Carregar videos (só quando tem projeto)
  useEffect(() => {
    if (!projectId) return;

    chrome.runtime.sendMessage({ type: 'GET_VIDEOS' }, (response: any) => {
      setLoading(false);
      if (!response) {
        setError('Sem resposta da extensão');
      } else if (response.error) {
        setError(response.error);
        if (response.error === 'RocketTube não está aberto' && retryCount < 3) {
          setTimeout(() => setRetryCount(r => r + 1), 2000);
        }
      } else if (Array.isArray(response)) {
        setVideos(response);
        setError(null);
      } else {
        setError('Resposta inválida');
      }
    });
  }, [projectId, retryCount]);

  // Listener de status update
  useEffect(() => {
    const handler = (message: any) => {
      if (message.type === 'STATUS_UPDATE') {
        setVideoStatuses(prev => ({ ...prev, [message.state.videoId]: message.state }));
      }
    };
    chrome.runtime.onMessage.addListener(handler);
    return () => chrome.runtime.onMessage.removeListener(handler);
  }, []);

  function handleGenerate(videoId: number) {
    chrome.runtime.sendMessage({ type: 'GENERATE_THUMBNAIL', videoId });
  }

  function handleProjectLinked(id: string) {
    setProjectId(id);
    setLoading(true);
  }

  function handleUnlink() {
    chrome.runtime.sendMessage({ type: 'UNLINK_PROJECT' }, () => {
      setProjectId(null);
    });
  }

  return (
    <div className="container">
      <div className="header">
        <span className="logo">RocketTube</span>
        <span style={{ marginLeft: 'auto', fontSize: 10, color: '#475569' }}>v{EXT_VERSION}</span>
      </div>

      {/* Setup de projeto */}
      {!checkingProject && (
        <ProjectSetup
          projectId={projectId}
          onLinked={handleProjectLinked}
          onUnlink={handleUnlink}
        />
      )}

      {/* Lista de vídeos (só quando tem projeto) */}
      {projectId && (
        loading ? (
          <div className="empty">
            <div className="empty-icon">
              <span className="material-symbols-outlined" style={{ fontSize: 28 }}>hourglass_empty</span>
            </div>
            <div className="empty-text">Carregando...</div>
          </div>
        ) : error ? (
          <div className="empty">
            <div className="empty-icon">
              <span className="material-symbols-outlined" style={{ fontSize: 28 }}>chrome_reader_mode</span>
            </div>
            <div className="empty-text">RocketTube não detectado</div>
            <div style={{ marginTop: 8, fontSize: 11, color: '#475569', lineHeight: 1.5, textAlign: 'center' }}>
              {error === 'RocketTube não está aberto' ? (
                <>
                  Abra o RocketTube no navegador.
                  {retryCount > 0 && <div style={{ marginTop: 4, color: '#f59e0b' }}>Tentando novamente...</div>}
                </>
              ) : error}
            </div>
          </div>
        ) : videos.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">
              <span className="material-symbols-outlined" style={{ fontSize: 28 }}>video_library</span>
            </div>
            <div className="empty-text">Nenhum vídeo encontrado</div>
            <div style={{ marginTop: 8, fontSize: 11, color: '#475569' }}>
              Faça upload no Editor do RocketTube
            </div>
          </div>
        ) : (
          <div className="video-list">
            {videos.map(video => (
              <VideoCard
                key={video.id}
                video={video}
                status={videoStatuses[video.id]}
                onGenerate={handleGenerate}
              />
            ))}
          </div>
        )
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SidePanel />
  </React.StrictMode>
);
