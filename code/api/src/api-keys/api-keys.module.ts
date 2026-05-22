import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiKeysController } from './api-keys.controller';
import { ApiKeysService } from './api-keys.service';
import { CryptoService } from '../common/encryption/crypto.service';
import { ApiKey } from '../entities/api-key.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ApiKey])],
  controllers: [ApiKeysController],
  providers: [ApiKeysService, CryptoService],
  exports: [ApiKeysService],
})
export class ApiKeysModule {}
