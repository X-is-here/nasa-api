import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ApodService } from './apod.service';
import { PrismaService } from '@src/prisma/prisma.service';
import { NasaApiService } from '@src/nasa-api/nasa-api.service';

describe('ApodService', () => {
  let service: ApodService;
  let prismaService: jest.Mocked<PrismaService>;
  let nasaApiService: jest.Mocked<NasaApiService>;

  const mockApodRecord = {
    id: '1',
    date: '2026-03-31',
    title: 'Cosmic Rays Over Earth',
    explanation: 'A vivid capture of cosmic rays.',
    url: 'https://example.com/apod.jpg',
    hdUrl: 'https://example.com/apod-hd.jpg',
    mediaType: 'image',
    copyright: 'NASA User',
    serviceVersion: 'v1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockNasaApiResponse = {
    date: '2026-03-31',
    title: 'Cosmic Rays Over Earth',
    explanation: 'A vivid capture of cosmic rays.',
    url: 'https://example.com/apod.jpg',
    hdUrl: 'https://example.com/apod-hd.jpg',
    media_type: 'image',
    copyright: 'NASA User',
    service_version: 'v1',
  };

  beforeEach(async () => {
    const mockPrisma = {
      apod: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        upsert: jest.fn(),
      },
    };

    const mockNasaApi = {
      fetchApod: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApodService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: NasaApiService, useValue: mockNasaApi },
      ],
    }).compile();

    service = module.get<ApodService>(ApodService);
    prismaService = module.get(PrismaService);
    nasaApiService = module.get(NasaApiService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getByDate', () => {
    it('should return cached record if APOD exists in the database', async () => {
      (prismaService.apod.findUnique as jest.Mock).mockResolvedValue(mockApodRecord);

      const result = await service.getByDate('2026-03-31');

      expect(prismaService.apod.findUnique).toHaveBeenCalledWith({
        where: { date: '2026-03-31' },
      });
      expect(nasaApiService.fetchApod).not.toHaveBeenCalled();
      expect(result).toEqual(mockApodRecord);
    });

    it('should fetch from NASA API and save to DB if record is not found in database', async () => {
      (prismaService.apod.findUnique as jest.Mock).mockResolvedValue(null);
      (nasaApiService.fetchApod as jest.Mock).mockResolvedValue(mockNasaApiResponse);
      (prismaService.apod.upsert as jest.Mock).mockResolvedValue(mockApodRecord);

      const result = await service.getByDate('2026-03-31');

      expect(prismaService.apod.findUnique).toHaveBeenCalledWith({
        where: { date: '2026-03-31' },
      });
      expect(nasaApiService.fetchApod).toHaveBeenCalledWith('2026-03-31');
      expect(prismaService.apod.upsert).toHaveBeenCalledWith({
        where: { date: '2026-03-31' },
        update: {},
        create: {
          date: mockNasaApiResponse.date,
          title: mockNasaApiResponse.title,
          explanation: mockNasaApiResponse.explanation,
          url: mockNasaApiResponse.url,
          hdUrl: mockNasaApiResponse.hdUrl,
          mediaType: mockNasaApiResponse.media_type,
          copyright: mockNasaApiResponse.copyright,
          serviceVersion: mockNasaApiResponse.service_version,
        },
      });
      expect(result).toEqual(mockApodRecord);
    });

    it('should throw NotFoundException if NASA API yields no data', async () => {
      (prismaService.apod.findUnique as jest.Mock).mockResolvedValue(null);
      (nasaApiService.fetchApod as jest.Mock).mockResolvedValue(null);

      await expect(service.getByDate('2026-03-31')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getTodayApod', () => {
    it('should request today date in YYYY-MM-DD format', async () => {
      const todayString = new Date().toISOString().split('T')[0];
      (prismaService.apod.findUnique as jest.Mock).mockResolvedValue(mockApodRecord);

      const result = await service.getTodayApod();

      expect(prismaService.apod.findUnique).toHaveBeenCalledWith({
        where: { date: todayString },
      });
      expect(result).toEqual(mockApodRecord);
    });
  });

  describe('findAll', () => {
    it('should return paginated APOD items with metadata', async () => {
      const mockItems = [mockApodRecord];
      (prismaService.apod.findMany as jest.Mock).mockResolvedValue(mockItems);
      (prismaService.apod.count as jest.Mock).mockResolvedValue(15);

      const result = await service.findAll(1, 10);

      expect(prismaService.apod.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 10,
        orderBy: { date: 'desc' },
      });
      expect(prismaService.apod.count).toHaveBeenCalled();
      expect(result).toEqual({
        data: mockItems,
        meta: {
          total: 15,
          page: 1,
          limit: 10,
          totalPage: 2,
        },
      });
    });
  });
});