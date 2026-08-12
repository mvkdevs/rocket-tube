export interface VideoInfo {
  id: number;
  title: string;
  description: string;
  tags: string[];
  thumbnailUrl?: string;
  thumbnailTimestamp?: number;
  videoWidth?: number;
  videoHeight?: number;
  status: string;
  hasFile: boolean;
  fileName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetVideosMessage {
  type: 'GET_VIDEOS';
}

export interface VideosResponseMessage {
  type: 'VIDEOS_RESPONSE';
  videos: VideoInfo[];
}

// ─── Task 01: Flow automation types ───────────────────────────────

export type GenerationStep =
  | 'queue_waiting'
  | 'capturing_frame'
  | 'opening_flow'
  | 'uploading_frame'
  | 'filling_prompt'
  | 'selecting_model'
  | 'generating'
  | 'downloading'
  | 'saving'
  | 'complete'
  | 'error';

export interface GenerationState {
  videoId: number;
  status: GenerationStep;
  error?: string;
  progress: number;
  startedAt: number;
}

export interface GenerateThumbnailMessage {
  type: 'GENERATE_THUMBNAIL';
  videoId: number;
}

export interface StartGenerationMessage {
  type: 'START_GENERATION';
  videoId: number;
  title: string;
  description: string;
  tags: string[];
  category?: string;
  thumbnailTimestamp: number;
  frameDataUrl: string;
  videoWidth: number;
  videoHeight: number;
}

export interface GenerationCompleteMessage {
  type: 'GENERATION_COMPLETE';
  videoId: number;
  thumbnailDataUrl: string;
}

export interface GenerationErrorMessage {
  type: 'GENERATION_ERROR';
  videoId: number;
  error: string;
  step: string;
}

export interface StatusUpdateMessage {
  type: 'STATUS_UPDATE';
  state: GenerationState;
}

export interface GetStatusMessage {
  type: 'GET_STATUS';
}

// ─── Setup de Projeto ─────────────────────────────────────────────

export interface CheckProjectMessage {
  type: 'CHECK_PROJECT';
}

export interface CheckProjectResponse {
  type: 'CHECK_PROJECT_RESPONSE';
  hasProject: boolean;
  projectId?: string;
}

export interface SetupNewProjectMessage {
  type: 'SETUP_NEW_PROJECT';
}

/** Enviado do background para o flow.ts para iniciar criacao de projeto */
export interface StartSetupMessage {
  type: 'START_SETUP';
}

/** Enviado do flow.ts ao background quando a navegacao para novo projeto ocorrer */
export interface SetupNavigatingMessage {
  type: 'SETUP_NAVIGATING';
}

/** Resultado do setup enviado do background ao side panel */
export interface ProjectSetupResultMessage {
  type: 'PROJECT_SETUP_RESULT';
  success: boolean;
  projectId?: string;
  error?: string;
}

/** Side panel pede para capturar project ID da aba ativa do Flow */
export interface CaptureExistingProjectMessage {
  type: 'CAPTURE_EXISTING_PROJECT';
}

/** Remove o vinculo com o projeto */
export interface UnlinkProjectMessage {
  type: 'UNLINK_PROJECT';
}

export type Message =
  | GetVideosMessage
  | VideosResponseMessage
  | GenerateThumbnailMessage
  | StartGenerationMessage
  | GenerationCompleteMessage
  | GenerationErrorMessage
  | StatusUpdateMessage
  | GetStatusMessage
  | CheckProjectMessage
  | CheckProjectResponse
  | SetupNewProjectMessage
  | StartSetupMessage
  | SetupNavigatingMessage
  | ProjectSetupResultMessage
  | CaptureExistingProjectMessage
  | UnlinkProjectMessage;
