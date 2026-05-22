import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ScheduleRule } from '../entities/schedule-rule.entity';
import { Video, VideoStatus } from '../entities/video.entity';
import { CreateScheduleRuleDto, UpdateScheduleRuleDto, ApplyRuleDto } from './dto/schedule-rule.dto';

@Injectable()
export class ScheduleService {
  constructor(
    @InjectRepository(ScheduleRule)
    private readonly ruleRepository: Repository<ScheduleRule>,
    @InjectRepository(Video)
    private readonly videoRepository: Repository<Video>,
  ) {}

  async create(userId: string, dto: CreateScheduleRuleDto): Promise<ScheduleRule> {
    const rule = this.ruleRepository.create({ userId, ...dto });
    return this.ruleRepository.save(rule);
  }

  async findAll(userId: string): Promise<ScheduleRule[]> {
    return this.ruleRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<ScheduleRule> {
    const rule = await this.ruleRepository.findOne({ where: { id, userId } });
    if (!rule) throw new NotFoundException('Schedule rule not found');
    return rule;
  }

  async update(id: string, userId: string, dto: UpdateScheduleRuleDto): Promise<ScheduleRule> {
    const rule = await this.findOne(id, userId);
    Object.assign(rule, dto);
    return this.ruleRepository.save(rule);
  }

  async remove(id: string, userId: string): Promise<void> {
    const rule = await this.findOne(id, userId);
    await this.ruleRepository.remove(rule);
  }

  async apply(id: string, userId: string, dto: ApplyRuleDto): Promise<Video[]> {
    const rule = await this.findOne(id, userId);
    const count = dto.count ?? 10;

    const videos = await this.videoRepository.find({
      where: { userId, status: VideoStatus.QUEUED },
      order: { createdAt: 'ASC' },
      take: count,
    });

    if (!videos.length) return [];

    const slots = this.generateSlots(rule, videos.length);

    videos.forEach((video, i) => {
      (video as any).scheduledAt = slots[i] ?? null;
      (video as any).status = VideoStatus.SCHEDULED;
    });

    return this.videoRepository.save(videos);
  }

  private generateSlots(rule: ScheduleRule, count: number): Date[] {
    const slots: Date[] = [];
    const timeParts = rule.time.split(':');
    const hours = Number(timeParts[0]) || 10;
    const minutes = Number(timeParts[1]) || 0;
    let current = new Date();
    current.setSeconds(0, 0);

    while (slots.length < count) {
      current.setHours(hours, minutes, 0, 0);

      if (this.matchesRule(rule, current)) {
        if (current > new Date()) {
          slots.push(new Date(current));
        }
      }

      current.setDate(current.getDate() + 1);
    }

    return slots;
  }

  private matchesRule(rule: ScheduleRule, date: Date): boolean {
    switch (rule.frequency) {
      case 'daily':
        return true;

      case 'weekdays':
        return date.getDay() >= 1 && date.getDay() <= 5;

      case 'weekly': {
        if (!rule.weekDays) return false;
        const days = rule.weekDays.split(',').map(Number);
        return days.includes(date.getDay());
      }

      case 'interval': {
        if (!rule.intervalDays) return false;
        const diff = Math.floor((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        return diff % rule.intervalDays === 0;
      }

      default:
        return false;
    }
  }

  async getTimeline(userId: string, days: number = 30): Promise<{ date: string; videos: Video[] }[]> {
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + days);

    const videos = await this.videoRepository.find({
      where: { userId },
      order: { scheduledAt: 'ASC' },
    });

    const timeline: { date: string; videos: Video[] }[] = [];
    const current = new Date(start);

    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0];
      const dayVideos = videos.filter((v) => {
        if (!v.scheduledAt) return false;
        return new Date(v.scheduledAt).toISOString().split('T')[0] === dateStr;
      });

      if (dayVideos.length > 0) {
        timeline.push({ date: dateStr ?? '', videos: dayVideos });
      }

      current.setDate(current.getDate() + 1);
    }

    return timeline;
  }
}
