import { Module } from '@nestjs/common';
import { AstroidsService } from './astroids.service';
import { AstroidsController } from './astroids.controller';
import { NasaApiModule } from '@src/nasa-api/nasa-api.module';
import { NasaApiService } from '@src/nasa-api/nasa-api.service';

@Module({
  imports: [NasaApiModule],
  controllers: [AstroidsController],
  providers: [AstroidsService],
  exports: [AstroidsService]
})
export class AstroidsModule {}
