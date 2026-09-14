import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { ApodService } from './apod.service';
import { CreateApodDto } from './dto/create-apod.dto';
import { UpdateApodDto } from './dto/update-apod.dto';

@Controller('apods')
export class ApodController {
  constructor(private readonly apodService: ApodService) {}

  @Get('today')
  getToday(){
    return this.apodService.getTodayApod()
  }

  @Get('data/:date')
  getByDate(@Param('date') date:string){
    return this.apodService.getByDate(date)
  }

  @Get()
  findAll(
    @Query('page', new ParseIntPipe({optional: true})) page=1,
    @Query('limit', new ParseIntPipe({optional: true})) limit=10,
  ){
    return this.apodService.findAll(page, limit)
  }
}
