import { IsString, IsOptional, IsBoolean, IsNumber, IsIn, Min, Max, MaxLength } from 'class-validator';

export class CreateScheduleRuleDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsString()
  @IsIn(['daily', 'weekdays', 'weekly', 'interval'])
  frequency!: 'daily' | 'weekdays' | 'weekly' | 'interval';

  @IsString()
  @IsOptional()
  weekDays?: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(365)
  intervalDays?: number;

  @IsString()
  time!: string;

  @IsString()
  @IsOptional()
  timezone?: string;
}

export class UpdateScheduleRuleDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  name?: string;

  @IsString()
  @IsIn(['daily', 'weekdays', 'weekly', 'interval'])
  @IsOptional()
  frequency?: 'daily' | 'weekdays' | 'weekly' | 'interval';

  @IsString()
  @IsOptional()
  weekDays?: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(365)
  intervalDays?: number;

  @IsString()
  @IsOptional()
  time?: string;

  @IsString()
  @IsOptional()
  timezone?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class ApplyRuleDto {
  @IsNumber()
  @IsOptional()
  count?: number;
}
