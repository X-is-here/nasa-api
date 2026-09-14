import { plainToInstance } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUrl, validateSync } from 'class-validator';

export enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

export class EnvironmentVariables {
  @IsEnum(Environment)
  @IsOptional()
  NODE_ENV: Environment = Environment.Development;

  @IsNumber()
  @IsOptional()
  PORT: number = 3000;

  // Supabase PostgreSQL Connections
  @IsString()
  @IsNotEmpty()
  DATABASE_URL!: string;

  @IsString()
  DIRECT_URL!: string;

  // Supabase Auth Settings
  @IsUrl({ require_tld: false })
  SUPABASE_URL!: string;

  @IsString()
  SUPABASE_PUBLISHABLE_KEY!: string;

  @IsUrl({ require_tld: false })
  SUPABASE_JWKS_URL!: string;

  // JWT Authentication Secrets & Expirations
  @IsString()
  JWT_ACCESS_TOKEN!: string;

  @IsString()
  JWT_REFRESH_TOKEN!: string;

  @IsString()
  @IsOptional()
  JWT_ACCESS_EXPIRES_IN: string = '15m';

  @IsString()
  @IsOptional()
  JWT_REFRESH_EXPIRES_IN: string = '7d';

  // NASA Open API
  @IsString()
  @IsNotEmpty()
  NASA_API_KEY!: string;

  @IsUrl({ require_tld: false })
  @IsOptional()
  NASA_API_BASE_URL: string = 'https://api.nasa.gov';

  // Upstash Redis Connection String
  @IsUrl({
    protocols: ['redis', 'rediss'],
    require_protocol: true, 
    require_tld: false 
  })
  REDIS_URL?: string;
}

export function validateEnv(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(`Environment validation failed:\n${errors.toString()}`);
  }

  return validatedConfig;
}