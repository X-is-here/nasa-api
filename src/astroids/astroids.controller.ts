import { Controller, Get, ParseIntPipe, Query } from '@nestjs/common';
import { AstroidsService } from './astroids.service';

@Controller('astroids')
export class AstroidsController {
  constructor( private readonly astroidsService: AstroidsService) {}

  @Get('feed')
  getFeed(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ){
    return this.astroidsService.getFeed(startDate, endDate);
  }

  @Get('hazardous')
  getHazardous(
    @Query('page', new ParseIntPipe({optional: true})) page = 1,
    @Query('limit', new ParseIntPipe({optional: true})) limit=10,
  )
  {
    return this.astroidsService.getHazardous(page, limit);
    
  }
}