import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiKey } from '../entities/api-key.entity';
import { CryptoService } from '../common/encryption/crypto.service';
import { CreateApiKeyDto, ValidateKeyDto } from './dto/api-key.dto';

@Injectable()
export class ApiKeysService {
  constructor(
    @InjectRepository(ApiKey)
    private readonly apiKeyRepository: Repository<ApiKey>,
    private readonly cryptoService: CryptoService,
  ) {}

  async create(
    userId: string,
    dto: CreateApiKeyDto,
  ): Promise<ApiKey> {
    const { encrypted, iv, authTag } = this.cryptoService.encrypt(
      dto.youtubeApiKey,
    );

    const apiKey = this.apiKeyRepository.create({
      userId,
      keyPrefix: dto.youtubeApiKey.slice(0, 8),
      encryptedKey: encrypted,
      iv,
      authTag,
    });

    return this.apiKeyRepository.save(apiKey);
  }

  async findAll(userId: string): Promise<ApiKey[]> {
    return this.apiKeyRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<ApiKey> {
    const key = await this.apiKeyRepository.findOne({
      where: { id, userId },
    });
    if (!key) throw new NotFoundException('API key not found');
    return key;
  }

  async remove(id: string, userId: string): Promise<void> {
    const result = await this.apiKeyRepository.delete({ id, userId });
    if (result.affected === 0) {
      throw new NotFoundException('API key not found');
    }
  }

  async validate(
    id: string,
    userId: string,
  ): Promise<ValidateKeyDto> {
    const apiKey = await this.findOne(id, userId);

    const rawKey = this.cryptoService.decrypt(
      apiKey.encryptedKey,
      apiKey.iv,
      apiKey.authTag,
    );

    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true&key=${rawKey}`,
      );

      const json = await response.json() as Record<string, unknown>;

      if (response.status === 403) {
        const err = json as { error?: { errors?: Array<{ reason: string }>; message?: string } };
        if (err.error?.errors?.[0]?.reason === 'quotaExceeded') {
          return { isValid: false, error: 'Quota exceeded for this key' };
        }
        return { isValid: false, error: err.error?.message ?? 'API key rejected' };
      }

      if (!response.ok) {
        return { isValid: false, error: 'Invalid API key' };
      }

      const success = json as {
        items?: Array<{ id: string; snippet?: { title: string } }>;
      };

      return {
        isValid: true,
        channelId: success.items?.[0]?.id,
        channelName: success.items?.[0]?.snippet?.title,
      };
    } catch {
      throw new BadRequestException('Failed to validate API key');
    }
  }
}
