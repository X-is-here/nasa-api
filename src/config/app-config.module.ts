import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './env.validation.js';
import { PrismaModule } from '@src/prisma/prisma.module.js';
import { NasaApiModule } from '@src/nasa-api/nasa-api.module.js';
import { ApodModule } from '@src/apod/apod.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: validateEnv,
    }),
  ],
  exports: [ConfigModule]
})
export class AppConfigModule {}