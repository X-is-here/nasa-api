import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import { ConfigService } from '@nestjs/config';
import { connect } from 'http2';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy{

    constructor(configService : ConfigService){
        const connectionString = configService.get('DATABASE_URL') || process.env.DATABASE_URL;

        if (!connectionString) {
      throw new Error('DATABASE_URL is not defined in environment variables.');
    }

        const pool = new pg.Pool({
            connectionString,
            ssl: connectionString.includes('supabase')
            ? {rejectUnauthorized: false}
            : false,
        })

        const adapter = new PrismaPg(pool)
        super({adapter})
    }

    async onModuleInit() {
        await this.$connect();
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }
}
