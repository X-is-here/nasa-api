import { HttpService } from '@nestjs/axios';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class NasaApiService {
    private readonly logger = new Logger(NasaApiService.name);

    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService
    ){}

    private get apiKey(): string{
        return this.configService.getOrThrow<string>('NASA_API_KEY')
    }

    async fetchApod(date?:string){
        try{
            const response = await firstValueFrom(
                this.httpService.get('/planetary/apod', {
                    params: {
                        api_key : this.apiKey,
                        ...(date && {date}),
                    },
                }),
            );
            return response.data
        }catch (error: any) {
            this.handleError("Error fatching APOD from Nasa API service", error);
        }
    }

    async fetchAstroids(startDate: string, endDate: string){
        try{
            const response = await firstValueFrom(
                this.httpService.get('/neo/rest/v1/feed', {
                    params: {
                        api_key: this.apiKey,
                        start_date: startDate,
                        end_date: endDate,
                    },
                }),
            );
            return response.data

        }catch (error: any){
            this.handleError("Error fatching Astroids data from Nasa API service", error)
        }
    }


    private handleError(contextMessage: string, error: any){
        this.logger.error(`${contextMessage}: ${error?.message || error}`);
        const status = error?.response?.status || HttpStatus.INTERNAL_SERVER_ERROR;
        const message = error?.response?.data || "Failed to fetch data from Nasa API";
        throw new HttpException(message, status);     
    }
}
