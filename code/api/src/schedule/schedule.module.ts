import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleController } from './schedule.controller';
import { ScheduleService } from './schedule.service';
import { ScheduleRule } from '../entities/schedule-rule.entity';
import { Video } from '../entities/video.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ScheduleRule, Video])],
  controllers: [ScheduleController],
  providers: [ScheduleService],
  exports: [ScheduleService],
})
export class ScheduleModule {}
