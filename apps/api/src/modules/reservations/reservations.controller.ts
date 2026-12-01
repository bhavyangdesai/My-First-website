import { Controller, Post, Get, Patch, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto, ReservationStatus, UserRole } from '@cafe/shared-types';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Post()
  async create(@Body() dto: CreateReservationDto, @Request() req: any) {
    const userId = req.user?.id;
    return this.reservationsService.create(dto, userId);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Get()
  async getAll(@Query('date') date?: string, @Query('status') status?: ReservationStatus) {
    return this.reservationsService.findAll(date, status);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() body: { status: ReservationStatus }) {
    return this.reservationsService.updateStatus(id, body.status);
  }
}
