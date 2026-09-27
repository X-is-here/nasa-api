import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { AxiosResponse, AxiosHeaders } from 'axios';
import { NasaApiService } from './nasa-api.service';

describe('NasaApiService', () => {
  let service: NasaApiService;
  let httpService: jest.Mocked<HttpService>;
  let configService: jest.Mocked<ConfigService>;

  const mockApiKey = 'TEST_NASA_API_KEY';

  beforeEach(async () => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => {});

    const mockHttpService = {
      get: jest.fn(),
    };

    const mockConfigService = {
      getOrThrow: jest.fn().mockReturnValue(mockApiKey),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NasaApiService,
        { provide: HttpService, useValue: mockHttpService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<NasaApiService>(NasaApiService);
    httpService = module.get(HttpService);
    configService = module.get(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('fetchApod', () => {
    it('should successfully fetch APOD data with date parameter', async () => {
      const mockData = { date: '2026-03-31', title: 'Cosmic Rays' };
      const mockResponse: AxiosResponse = {
        data: mockData,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      httpService.get.mockReturnValue(of(mockResponse));

      const result = await service.fetchApod('2026-03-31');

      expect(configService.getOrThrow).toHaveBeenCalledWith('NASA_API_KEY');
      expect(httpService.get).toHaveBeenCalledWith('/planetary/apod', {
        params: {
          api_key: mockApiKey,
          date: '2026-03-31',
        },
      });
      expect(result).toEqual(mockData);
    });

    it('should successfully fetch APOD data without date parameter', async () => {
      const mockData = { date: '2026-03-31', title: 'Cosmic Rays' };
      const mockResponse: AxiosResponse = {
        data: mockData,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      httpService.get.mockReturnValue(of(mockResponse));

      const result = await service.fetchApod();

      expect(httpService.get).toHaveBeenCalledWith('/planetary/apod', {
        params: {
          api_key: mockApiKey,
        },
      });
      expect(result).toEqual(mockData);
    });

    it('should handle API errors and throw HttpException with original status', async () => {
      const axiosError = {
        message: 'Request failed with status code 404',
        response: {
          status: HttpStatus.NOT_FOUND,
          data: 'APOD resource not found',
        },
      };

      httpService.get.mockReturnValue(throwError(() => axiosError));

      await expect(service.fetchApod('2026-03-31')).rejects.toThrow(
        HttpException,
      );

      await service.fetchApod('2026-03-31').catch((err: HttpException) => {
        expect(err.getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect(err.getResponse()).toBe('APOD resource not found');
      });
    });
  });

  describe('fetchAstroids', () => {
    it('should fetch NEO asteroids payload with converted snake_case query params', async () => {
      const mockData = { element_count: 5, near_earth_objects: {} };
      const mockResponse: AxiosResponse = {
        data: mockData,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      httpService.get.mockReturnValue(of(mockResponse));

      const result = await service.fetchAstroids('2026-03-01', '2026-03-07');

      expect(httpService.get).toHaveBeenCalledWith('/neo/rest/v1/feed', {
        params: {
          api_key: mockApiKey,
          start_date: '2026-03-01',
          end_date: '2026-03-07',
        },
      });
      expect(result).toEqual(mockData);
    });

    it('should default to INTERNAL_SERVER_ERROR if error response object is missing', async () => {
      const unexpectedError = new Error('Network Connection Failed');

      httpService.get.mockReturnValue(throwError(() => unexpectedError));

      await service.fetchAstroids('2026-03-01', '2026-03-07').catch((err: HttpException) => {
        expect(err.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
        expect(err.getResponse()).toBe('Failed to fetch data from Nasa API');
      });
    });
  });
});