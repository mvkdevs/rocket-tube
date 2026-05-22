import { IsString, IsOptional, IsArray, IsDateString, MaxLength } from 'class-validator';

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
