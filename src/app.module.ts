import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { NasaApiModule } from './nasa-api/nasa-api.module';
import { ApodModule } from './apod/apod.module';
import { AppConfigModule } from './config/app-config.module';

@Module({
  imports: [AppConfigModule ,PrismaModule, NasaApiModule, ApodModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
