import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Video, VideoStatus } from '../entities/video.entity';
import { CreateVideoDto, UpdateVideoDto } from './dto/video.dto';
import * as fs from 'fs/promises';

@Injectable()
export class VideosService {
  constructor(
    @InjectRepository(Video)
    private readonly videoRepository: Repository<Video>,
  ) {}

  async create(
    userId: string,
    dto: CreateVideoDto,
  ): Promise<Video> {
    const video = this.videoRepository.create({
      userId,
      title: dto.title,
      description: dto.description ?? '',
      tags: dto.tags ?? [],
      status: VideoStatus.DRAFT,
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
    });

    return this.videoRepository.save(video);
  }

  async findAll(userId: string): Promise<Video[]> {
    return this.videoRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Video> {
    const video = await this.videoRepository.findOne({
      where: { id, userId },
    });
    if (!video) throw new NotFoundException('Video not found');
    return video;
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateVideoDto,
  ): Promise<Video> {
    const video = await this.findOne(id, userId);

    Object.assign(video, {
      ...dto,
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : video.scheduledAt,
    });

    return this.videoRepository.save(video);
  }

  async remove(id: string, userId: string): Promise<void> {
    const video = await this.findOne(id, userId);

    if (video.filePath) {
      await fs.unlink(video.filePath).catch(() => {});
    }

    await this.videoRepository.remove(video);
  }

  async uploadFile(
    id: string,
    userId: string,
    file: Express.Multer.File,
  ): Promise<Video> {
    const video = await this.findOne(id, userId);

    if (video.status !== VideoStatus.DRAFT) {
      throw new BadRequestException(
        'Only draft videos can accept file uploads',
      );
    }

    video.filename = file.originalname;
    video.filePath = file.path;
    video.fileSize = file.size;
    video.mimeType = file.mimetype;
    video.status = VideoStatus.QUEUED;

    return this.videoRepository.save(video);
  }

  async getSignedUrl(id: string, userId: string): Promise<{ url: string }> {
    const video = await this.findOne(id, userId);

    if (!video.filePath) {
      throw new BadRequestException('No file uploaded for this video');
    }

    const url = `/api/videos/${id}/file`;
    await this.videoRepository.update(id, { signedUrl: url });

    return { url };
  }
}
