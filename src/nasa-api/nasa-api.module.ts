import { Module } from '@nestjs/common';
import { NasaApiService } from './nasa-api.service';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppConfigModule } from '@src/config/app-config.module';

@Module({
  imports: [
    ConfigModule,
    HttpModule.registerAsync({
      imports: [AppConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get<string>('NASA_API_BASE_URL'),
        timeout: 100000,
      })
    })
  ],
  providers: [NasaApiService],
  exports: [NasaApiService]
})
export class NasaApiModule {}
