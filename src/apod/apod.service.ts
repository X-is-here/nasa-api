import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateApodDto } from './dto/create-apod.dto';
import { UpdateApodDto } from './dto/update-apod.dto';
import { PrismaService } from '@src/prisma/prisma.service';
import { NasaApiService } from '@src/nasa-api/nasa-api.service';

@Injectable()
export class ApodService {

  constructor(
    private readonly prisma: PrismaService,
    private readonly nasaApi: NasaApiService
  ){}

  async getTodayApod(){
    const today = new Date().toISOString().split('T')[0];
    return this.getOrFetchApod(today)
  }

  async getByDate(date: string){
    return this.getOrFetchApod(date)
  }

  async findAll(page=1, limit=10){
    const skip = (page - 1) * limit;
    const [item, total] = await Promise.all([
      this.prisma.apod.findMany({
        skip,
        take: limit,
        orderBy: {date: 'desc'}
      }),
      this.prisma.apod.count()
    ])

    return {
      data: item,
      meta: {
        total,
        page,
        limit,
        totalPage: Math.ceil(total/limit)
      }
    }
  }

  private async getOrFetchApod(date: string){
    const existing = await this.prisma.apod.findUnique(
      { where: {date}, }
    );
    if(existing) return existing

    const data = await this.nasaApi.fetchApod(date)
    if(!data){
      throw new NotFoundException(`APOD data from ${date} is not found `)
    }
    return this.saveApod(data)

  }

  private async saveApod(data: any){
    return this.prisma.apod.upsert(
    {
      where: {date: data.date},
      update: {},
      create: {
        date: data.date,
        title: data.title,
        explanation: data.explanation,
        url: data.url,
        hdUrl: data.hdUrl || null,
        mediaType: data.media_type,
        copyright: data.copyright || null,
        serviceVersion: data.service_version || null
      },
    });
  }
  
}
