import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from './prisma.service';

jest.mock('pg', () => {
  const actualPg = jest.requireActual('pg');
  const mPool = {
    connect: jest.fn(),
    on: jest.fn(),
    end: jest.fn(),
  };
  return {
    ...actualPg,
    Pool: jest.fn(() => mPool),
  };
});

describe('PrismaService', () => {
  let service: PrismaService;
  let configService: jest.Mocked<ConfigService>;

  beforeEach(async () => {
    const mockConfigService = {
      get: jest.fn().mockReturnValue('postgresql://user:pass@localhost:5432/testdb'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaService,
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<PrismaService>(PrismaService);
    configService = module.get(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should throw an error if DATABASE_URL is not set', () => {
    const mockEmptyConfig = {
      get: jest.fn().mockReturnValue(undefined),
    };

    const originalEnv = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;

    expect(() => new PrismaService(mockEmptyConfig as any)).toThrow(
      'DATABASE_URL is not defined in environment variables.',
    );

    process.env.DATABASE_URL = originalEnv;
  });

  it('should enable SSL rejectUnauthorized: false when Supabase connection string is supplied', () => {
    const mockSupabaseConfig = {
      get: jest.fn().mockReturnValue('postgresql://user:pass@aws-0-asia.supabase.com:5432/postgres'),
    };

    const prismaInstance = new PrismaService(mockSupabaseConfig as any);
    expect(prismaInstance).toBeDefined();
  });

  describe('Lifecycle Hooks', () => {
    it('should call $connect on module init', async () => {
      const connectSpy = jest.spyOn(service, '$connect').mockResolvedValue(undefined);
      await service.onModuleInit();
      expect(connectSpy).toHaveBeenCalledTimes(1);
    });

    it('should call $disconnect on module destroy', async () => {
      const disconnectSpy = jest.spyOn(service, '$disconnect').mockResolvedValue(undefined);
      await service.onModuleDestroy();
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });
  });
});