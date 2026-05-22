import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class CreateApiKeyDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  youtubeApiKey!: string;
}

export class ApiKeyResponseDto {
  id!: string;
  keyPrefix!: string;
  isActive!: boolean;
  createdAt!: Date;
}

export class ValidateKeyDto {
  isValid!: boolean;
  channelId?: string;
  channelName?: string;
  error?: string;
}
