import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import { CreateScheduleRuleDto, UpdateScheduleRuleDto, ApplyRuleDto } from './dto/schedule-rule.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('schedule-rules')
@UseGuards(JwtAuthGuard)
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateScheduleRuleDto) {
    return this.scheduleService.create(user.id, dto);
  }

  @Get()
  findAll(@CurrentUser() user: { id: string }) {
    return this.scheduleService.findAll(user.id);
  }

  @Get(':id')
  findOne(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.scheduleService.findOne(id, user.id);
  }

  @Patch(':id')
  update(@CurrentUser() user: { id: string }, @Param('id') id: string, @Body() dto: UpdateScheduleRuleDto) {
    return this.scheduleService.update(id, user.id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.scheduleService.remove(id, user.id);
  }

  @Post(':id/apply')
  apply(@CurrentUser() user: { id: string }, @Param('id') id: string, @Body() dto: ApplyRuleDto) {
    return this.scheduleService.apply(id, user.id, dto);
  }

  @Get('timeline')
  getTimeline(@CurrentUser() user: { id: string }) {
    return this.scheduleService.getTimeline(user.id);
  }
}
