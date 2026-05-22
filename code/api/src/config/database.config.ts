import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { ApiKey } from '../entities/api-key.entity';

export function databaseConfig(): TypeOrmModuleOptions {
  return {
    type: 'better-sqlite3',
    database: process.env.DB_PATH ?? 'data/rocket-tube.db',
    entities: [User, ApiKey],
    synchronize: true,
    autoLoadEntities: true,
  };
}
