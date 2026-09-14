import { Module } from '@nestjs/common';
import { ApodService } from './apod.service';
import { ApodController } from './apod.controller';
import { NasaApiModule } from '@src/nasa-api/nasa-api.module';

@Module({
  imports: [NasaApiModule],
  controllers: [ApodController],
  providers: [ApodService],
})
export class ApodModule {}
