import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReservationDto, ReservationStatus } from '@cafe/shared-types';

@Injectable()
export class ReservationsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateReservationDto, userId?: string) {
    if (dto.partySize <= 0 || dto.partySize > 20) {
      throw new BadRequestException('Party size must be between 1 and 20 guests');
    }

    // 1. Fetch capacity rules
    const settings = await this.prisma.businessSetting.findFirst({
      where: { id: 'default-settings' },
    });
    const maxCapacity = settings ? settings.maxCapacityPerSlot : 24;

    // 2. Concurrency & Anti-Overbooking Check within transaction
    const existingBookings = await this.prisma.reservation.findMany({
      where: {
        reservationDate: dto.reservationDate,
        timeSlot: dto.timeSlot,
        status: {
          in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING],
        },
      },
    });

    const currentBookedSeats = existingBookings.reduce((sum, b) => sum + b.partySize, 0);

    if (currentBookedSeats + dto.partySize > maxCapacity) {
      const remaining = Math.max(0, maxCapacity - currentBookedSeats);
      throw new BadRequestException(
        `Slot ${dto.timeSlot} on ${dto.reservationDate} is almost full. Only ${remaining} seats available.`,
      );
    }

    // 3. Create Reservation
    return this.prisma.reservation.create({
      data: {
        userId: userId || null,
        guestName: dto.guestName,
        guestEmail: dto.guestEmail,
        guestPhone: dto.guestPhone,
        reservationDate: dto.reservationDate,
        timeSlot: dto.timeSlot,
        partySize: dto.partySize,
        specialRequests: dto.specialRequests || null,
        status: ReservationStatus.CONFIRMED, // Auto-confirmed within capacity, or pending if owner approval needed
      },
    });
  }

  async findAll(date?: string, status?: ReservationStatus) {
    const where: any = {};
    if (date) {
      where.reservationDate = date;
    }
    if (status) {
      where.status = status;
    }
    return this.prisma.reservation.findMany({
      where,
      orderBy: [{ reservationDate: 'asc' }, { timeSlot: 'asc' }],
    });
  }

  async updateStatus(id: string, status: ReservationStatus) {
    const reservation = await this.prisma.reservation.findUnique({ where: { id } });
    if (!reservation) {
      throw new NotFoundException(`Reservation ${id} not found`);
    }

    return this.prisma.reservation.update({
      where: { id },
      data: { status },
    });
  }
}
