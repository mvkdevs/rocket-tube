export interface YouTubeApiKey {
  id: string;
  userId: string;
  keyEncrypted: string;
  isValid: boolean;
  lastValidatedAt: string | null;
  quotaUsed: number;
  quotaLimit: number;
  quotaResetsAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Video {
  id: string;
  userId: string;
  title: string;
  description: string;
  tags: string[];
  categoryId: string;
  filePath: string;
  thumbnailPath: string | null;
  status: VideoStatus;
  scheduledAt: string | null;
  youtubeVideoId: string | null;
  createdAt: string;
  updatedAt: string;
}

export type VideoStatus =
  | 'pending_upload'
  | 'uploading'
  | 'uploaded'
  | 'queued'
  | 'processing'
  | 'published'
  | 'failed'
  | 'quota_exceeded';

export interface Channel {
  id: string;
  userId: string;
  youtubeChannelId: string;
  title: string;
  thumbnail: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface QueueJob {
  id: string;
  videoId: string;
  status: JobStatus;
  retryCount: number;
  maxRetries: number;
  errorMessage: string | null;
  nextAttemptAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type JobStatus =
  | 'waiting'
  | 'active'
  | 'completed'
  | 'failed'
  | 'delayed'
  | 'paused';

export interface UploadSignedUrlResponse {
  signedUrl: string;
  fileId: string;
  userId: string;
  expiresAt: number;
}

export interface UploadSignedUrlRequest {
  fileName: string;
  contentType: string;
  fileSize: number;
}

export interface CascadeScheduleRule {
  interval: number;
  intervalUnit: 'days' | 'hours';
  startAt: string;
  timeOfDay: string;
  videosPerInterval: number;
}

export interface DashboardMetrics {
  quotaUsedToday: number;
  quotaLimit: number;
  videosPublishedToday: number;
  videosInQueue: number;
  videosFailed: number;
  totalVideos: number;
}
