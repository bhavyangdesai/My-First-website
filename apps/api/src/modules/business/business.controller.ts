import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { BusinessService } from './business.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@cafe/shared-types';

@Controller('business')
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @Get('settings')
  async getSettings() {
    return this.businessService.getSettings();
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Put('settings')
  async updateSettings(@Body() body: any) {
    return this.businessService.updateSettings(body);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Get('analytics')
  async getAnalytics() {
    return this.businessService.getAnalytics();
  }
}
