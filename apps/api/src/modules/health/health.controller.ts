import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async getHealth() {
    let dbStatus = 'healthy';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      dbStatus = 'disconnected_or_starting';
    }

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'cafe-commerce-api',
      version: '1.0.0',
      database: dbStatus,
      uptime: process.uptime(),
    };
  }
}
