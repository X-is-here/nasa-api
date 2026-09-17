import { BadRequestException, Injectable } from '@nestjs/common';
import { NasaApiService } from '@src/nasa-api/nasa-api.service';
import { PrismaService } from '@src/prisma/prisma.service';

@Injectable()
export class AstroidsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly nasaApi: NasaApiService
    ){}

    async getFeed(startDate: string, endDate: string){
        await this.validateDates(startDate, endDate)

        const rawData = await this.nasaApi.fetchAstroids(startDate, endDate)
        const objects = rawData?.near_earth_objects || {};

        const rawAstroids = Object.values(objects).flat() as any[];

        const processed = await Promise.all(
            rawAstroids.map( async(item)=>{
                const approach = item.close_approach_data?.[0] || {};

                const data = {
                  id: String(item.id),
                  neoReferenceId: String(item.neo_reference_id ?? item.id),
                  name: item.name ?? 'Unknown Asteroid',
                  nasaJplUrl: item.nasa_jpl_url ?? '',
                  absoluteMagnitude: item.absolute_magnitude_h ?? 0,
                  estimatedDiameterMinKm: item.estimated_diameter?.kilometers?.estimated_diameter_min ?? 0,
                  estimatedDiameterMaxKm: item.estimated_diameter?.kilometers?.estimated_diameter_max ?? 0,
                  isPotentiallyHazardous: item.is_potentially_hazardous_asteroid ?? false,
                  isSentryObject: item.is_sentry_object ?? false,
                  closeApproachDate: approach.close_approach_date || startDate,
                  closeApproachDateFull: approach.close_approach_date_full || null,
                  epochDateCloseApproach: approach.epoch_date_close_approach ? BigInt(approach.epoch_date_close_approach) : null,
                  relativeVelocityKmS: parseFloat(approach.relative_velocity?.kilometers_per_second || '0'),
                  relativeVelocityKmh: parseFloat(approach.relative_velocity?.kilometers_per_hour || '0'),
                  missDistanceAstronomical: parseFloat(approach.miss_distance?.astronomical || '0'),
                  missDistanceLunar: parseFloat(approach.miss_distance?.lunar || '0'),
                  missDistanceKm: parseFloat(approach.miss_distance?.kilometers || '0'),
                  orbitingBody: approach.orbiting_body || 'Earth',
                };

                const saved = await this.prisma.asteroid.upsert(
                    {
                        where: {id: data.id},
                        update: data,
                        create: data,
                    }
                )

                return this.formatBigInt(saved)
            })
            
        )

        return{
            elementCount: rawData?.element_count || processed.length,
            data: processed
        }
    }

    async getHazardous(page=1, limit=10){

        const skip = (page -1) * limit;
        const where = {isPotentiallyHazardous: true}

        const [data, total] = await Promise.all([
            this.prisma.asteroid.findMany({
                where,
                skip,
                take: limit,
                orderBy: {closeApproachDate: 'desc'}
            }),
            this.prisma.asteroid.count({where}),
        ])

        return {
            data: data.map(item => this.formatBigInt(item)),
            meta: {
                total,
                page,
                limit,
                totalPage: Math.ceil(total / limit)
            }
        }
    }

    formatBigInt(entity: any){
        return{
            ...entity,
            epochDateCloseApproach : entity.epochDateCloseApproach
                ? Number(entity.epochDateCloseApproach)
                : null,
        }
    }

    validateDates(startDate:string, endDate: string){
        const dataRegex = /^\d{4}-\d{2}-\d{2}$/

        if(!dataRegex.test(startDate) || !dataRegex.test(endDate)){
            throw new BadRequestException('The date must be in YYYY-MM-DD format')
        }

        const diffDays= (new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000*3600*24);
        if(diffDays < 0 || diffDays > 7){
            throw new BadRequestException("The date range must be between 0 to 7 days")
        }
    }
}
