# Task 03 — Side Panel + Web App: Integração e Feedback

## Objetivo

Conectar o botão "Gerar Thumbnail" do Side Panel ao pipeline, exibir feedback de progresso em tempo real, e implementar o receiver no web app para incorporar thumbs geradas na grade com badge "IA".

---

## Arquivos envolvidos

| Arquivo | Ação |
|---------|------|
| `extensions/rocketube/entrypoints/sidepanel/main.tsx` | **REESCREVER** — Botão funcional, status por vídeo, polling |
| `extensions/rocketube/entrypoints/sidepanel/style.css` | Adicionar estilos de status |
| `code/web/src/components/frame-picker-dialog.tsx` | Adicionar listener de evento `rocketube-thumbnail-update` |
| `code/web/src/app/(app)/editor/page.tsx` | Adicionar efeito para escutar evento customizado + badge IA |
| `code/web/src/lib/db.ts` | Adicionar campo `aiGenerated?: boolean` no schema Video |

---

## 1. Schema do IndexedDB (`db.ts`)

Adicionar campo ao `Video`:

```typescript
export interface Video {
  // ... existing fields ...
  aiGenerated?: boolean; // true se foi gerada pelo Google Flow
}
```

Atualizar versão do Dexie se necessário (no caso, version 5 já inclui isso — TypeScript apenas):

```typescript
// db.ts — apenas adicionar ao type, Dexie aceita campos extras
```

---

## 2. Side Panel (`main.tsx`)

### 2.1 Estado por vídeo

```typescript
interface VideoStatus {
  step: GenerationStep;
  progress: number;
  error?: string;
}

const [videoStatuses, setVideoStatuses] = useState<Record<number, VideoStatus>>({});
```

### 2.2 Listener de STATUS_UPDATE

```typescript
useEffect(() => {
  const handler = (message: any) => {
    if (message.type === 'STATUS_UPDATE') {
      const { videoId, status, progress, error } = message.state;
      setVideoStatuses(prev => ({
        ...prev,
        [videoId]: { step: status, progress, error },
      }));

      // Remover após 5s se concluído ou erro
      if (status === 'complete' || status === 'error') {
        setTimeout(() => {
          setVideoStatuses(prev => {
            const next = { ...prev };
            delete next[videoId];
            return next;
          });
        }, 5000);
      }
    }
  };
  chrome.runtime.onMessage.addListener(handler);
  return () => chrome.runtime.onMessage.removeListener(handler);
}, []);
```

### 2.3 Botão "Gerar Thumbnail" funcional

Substituir o placeholder no `VideoCard`:

```tsx
<button
  className={`btn ${getStatusClass(video.id) ? 'btn-secondary' : 'btn-primary'}`}
  onClick={() => handleGenerate(video.id)}
  disabled={getStatusClass(video.id) === 'generating'}
>
  {getButtonLabel(video.id)}
</button>
```

```typescript
function handleGenerate(videoId: number) {
  chrome.runtime.sendMessage({ type: 'GENERATE_THUMBNAIL', videoId });
}

function getStatusClass(videoId: number): string {
  const s = videoStatuses[videoId];
  if (!s) return '';
  if (s.step === 'complete') return 'done';
  if (s.step === 'error') return 'error';
  return 'generating';
}

function getButtonLabel(videoId: number): string {
  const s = videoStatuses[videoId];
  if (!s) return 'Gerar Thumbnail';
  if (s.step === 'complete') return '✔ Pronto';
  if (s.step === 'error') return '✖ Erro';
  return `⏳ ${s.progress}%`;
}
```

### 2.4 Barra de progresso

Adicionar ao `VideoCard`:

```tsx
{videoStatuses[video.id]?.step && videoStatuses[video.id]?.step !== 'complete' && videoStatuses[video.id]?.step !== 'error' && (
  <div className="progress-bar">
    <div className="progress-fill" style={{ width: `${videoStatuses[video.id]?.progress || 0}%` }} />
  </div>
)}
{videoStatuses[video.id]?.error && (
  <div className="error-msg" title={videoStatuses[video.id]?.error}>
    {videoStatuses[video.id]?.error?.substring(0, 40)}...
  </div>
)}
```

---

## 3. CSS do Side Panel (`style.css`)

Adicionar:

```css
/* Progress bar */
.progress-bar {
  width: 100%;
  height: 3px;
  background: rgba(255,255,255,0.05);
  border-radius: 2px;
  overflow: hidden;
  margin-top: 6px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #e11d48, #f97316);
  border-radius: 2px;
  transition: width 0.3s ease;
}

/* Status button states */
.btn-done {
  background: rgba(34,197,94,0.15);
  color: #22c55e;
  cursor: default;
}

.btn-error {
  background: rgba(239,68,68,0.15);
  color: #ef4444;
  cursor: default;
}

/* Error message */
.error-msg {
  font-size: 9px;
  color: #ef4444;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Generating state */
.video-card.generating {
  border-color: rgba(233, 29, 72, 0.2);
}
```

---

## 4. Web App Receiver

### 4.1 Event Listener no Editor (`editor/page.tsx`)

Adicionar useEffect que escuta evento customizado `rocketube-thumbnail-update`:

```typescript
useEffect(() => {
  const handler = (e: CustomEvent) => {
    const { videoId, source } = e.detail;
    // Recarregar vídeos para mostrar nova thumbnail
    loadVideos();
    if (source === 'ai') {
      setAlerts(prev => [...prev, `🤖 Thumbnail gerada por IA para o vídeo #${videoId}!`]);
    }
  };
  window.addEventListener('rocketube-thumbnail-update', handler as EventListener);
  return () => window.removeEventListener('rocketube-thumbnail-update', handler as EventListener);
}, [loadVideos]);
```

### 4.2 Badge "IA" na grade

No `editor/page.tsx`, dentro do `thumbSrc` rendering:

```tsx
<div className="w-32 rounded-xl bg-slate-900 shrink-0 relative overflow-hidden group/thumb border border-white/5 cursor-pointer"
  style={{ aspectRatio: '...' }}
  onClick={() => openPreview(video)}>
  
  {/* Existing thumbnail logic */}
  
  {/* Badge IA */}
  {video.aiGenerated && (
    <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-gradient-to-r from-rose-600 to-orange-500 rounded text-[8px] font-black text-white uppercase tracking-wider shadow-lg">
      IA
    </div>
  )}
</div>
```

### 4.3 Atualizar ao salvar AI thumbnail

No script injetado pelo background (Task 02), ao salvar no IndexedDB:

```typescript
video.aiGenerated = true;
video.thumbnailFile = file;
video.thumbnailUrl = '';
video.updatedAt = new Date();
// ... save and dispatch event
```

---

## 5. Tratamento de Estados

| Estado | Side Panel | Web App |
|--------|------------|---------|
| `queue_waiting` | Botão desabilitado "Na fila..." | N/A |
| `capturing_frame` | Barra 5% "Capturando frame..." | N/A |
| `opening_flow` | Barra 10% "Abrindo Flow..." | N/A |
| `uploading_frame` | Barra 20% "Enviando frame..." | N/A |
| `filling_prompt` | Barra 30% "Preparando prompt..." | N/A |
| `generating` | Barra 30-80% "Gerando..." | N/A |
| `downloading` | Barra 85% "Baixando..." | N/A |
| `saving` | Barra 95% "Salvando..." | N/A |
| `complete` | Badge verde "✔ Pronto" (5s) | Thumbnail atualizada + badge "IA" |
| `error` | Badge vermelho "✖ Erro" (5s) | N/A |

---

## 6. Dependências

- Chrome Extension APIs: `runtime`, `storage`
- Web App: nenhuma dependência externa

---

## 7. Teste Manual

1. Abrir RocketTube em `localhost:3000` com vídeos no Editor
2. Abrir Side Panel da extensão
3. Clicar "Gerar Thumbnail"
4. Verificar:
   - Botão muda para "⏳ 0%" e barra de progresso aparece
   - Durante geração, botão fica desabilitado
   - Ao concluir: botão fica verde "✔ Pronto" por 5s
   - Web App: thumbnail atualiza automaticamente na grade
   - Badge "IA" aparece na thumbnail gerada
   - Alerta "🤖 Thumbnail gerada por IA" aparece no editor

---

## 8. Critérios de Aceitação

- [ ] Botão "Gerar Thumbnail" envia `GENERATE_THUMBNAIL` ao background
- [ ] Status de progresso é exibido em tempo real no botão
- [ ] Barra de progresso animada visível durante geração
- [ ] Estados "complete" e "error" são exibidos por 5s
- [ ] Web App escuta `rocketube-thumbnail-update` e recarrega vídeos
- [ ] Badge "IA" aparece nas thumbs geradas por IA
- [ ] Alerta é mostrado no editor quando thumb chega
- [ ] `aiGenerated: true` é salvo no IndexedDB
