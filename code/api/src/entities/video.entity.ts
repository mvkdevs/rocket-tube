import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum VideoStatus {
  DRAFT = 'draft',
  QUEUED = 'queued',
  UPLOADING = 'uploading',
  PROCESSING = 'processing',
  READY = 'ready',
  SCHEDULED = 'scheduled',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Entity('videos')
export class Video {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @Column()
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ type: 'simple-array', nullable: true })
  tags!: string[];

  @Column({ type: 'text', nullable: true })
  filename!: string;

  @Column({ type: 'text', nullable: true })
  filePath!: string;

  @Column({ nullable: true })
  fileSize!: number;

  @Column({ type: 'text', nullable: true })
  mimeType!: string;

  @Column({
    type: 'text',
    default: VideoStatus.DRAFT,
  })
  status!: string;

  @Column({ type: 'text', nullable: true })
  youtubeVideoId!: string;

  @Column({ type: 'text', nullable: true })
  signedUrl!: string;

  @Column({ type: 'datetime', nullable: true })
  scheduledAt!: Date;

  @Column({ type: 'datetime', nullable: true })
  uploadedAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
