import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OrderStatus } from '@cafe/shared-types';

@Injectable()
export class BusinessService {
  constructor(private prisma: PrismaService) {}

  async getSettings() {
    return this.prisma.businessSetting.findFirst({
      where: { id: 'default-settings' },
    });
  }

  async updateSettings(data: any) {
    return this.prisma.businessSetting.upsert({
      where: { id: 'default-settings' },
      update: data,
      create: {
        id: 'default-settings',
        ...data,
      },
    });
  }

  async getAnalytics() {
    const totalOrders = await this.prisma.order.count();
    const completedOrders = await this.prisma.order.count({
      where: { status: OrderStatus.COMPLETED },
    });
    const pendingOrders = await this.prisma.order.count({
      where: {
        status: {
          in: [OrderStatus.PLACED, OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.READY],
        },
      },
    });

    const revenueResult = await this.prisma.order.aggregate({
      where: { status: OrderStatus.COMPLETED },
      _sum: { grandTotal: true },
    });

    const recentOrders = await this.prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    });

    const activeReservationsCount = await this.prisma.reservation.count({
      where: { status: 'CONFIRMED' },
    });

    return {
      totalRevenue: revenueResult._sum.grandTotal || 0,
      totalOrders,
      completedOrders,
      pendingOrders,
      activeReservationsCount,
      recentOrders,
    };
  }
}
