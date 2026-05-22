import { IsString, IsOptional, IsArray, IsDateString, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateVideoDto {
  @IsString()
  @MaxLength(100)
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsDateString()
  @IsOptional()
  scheduledAt?: string;
}

export class UpdateVideoDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsDateString()
  @IsOptional()
  scheduledAt?: string;
}

export class BatchCreateDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateVideoDto)
  videos!: CreateVideoDto[];
}

export class BatchUpdateItem {
  @IsString()
  id!: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}

export class BatchUpdateDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BatchUpdateItem)
  videos!: BatchUpdateItem[];
}

export class VideoResponseDto {
  id!: string;
  title!: string;
  description!: string;
  tags!: string[];
  filename!: string;
  fileSize!: number;
  mimeType!: string;
  status!: string;
  youtubeVideoId!: string;
  signedUrl!: string;
  scheduledAt!: string;
  uploadedAt!: string;
  createdAt!: string;
  updatedAt!: string;
}
