import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const org = await this.prisma.organization.findFirst();

    const now = new Date();
    const [
      totalEventTypes,
      activeEventTypes,
      totalBookings,
      confirmedBookings,
      upcomingBookings,
      teamSize,
    ] = await Promise.all([
      this.prisma.eventType.count(),
      this.prisma.eventType.count({ where: { status: 'active' } }),
      this.prisma.booking.count(),
      this.prisma.booking.count({ where: { status: 'confirmed' } }),
      this.prisma.booking.count({ where: { status: 'confirmed', startsAt: { gte: now } } }),
      this.prisma.teamMember.count(),
    ]);

    const confirmationRate =
      totalBookings > 0 ? Math.round((confirmedBookings / totalBookings) * 100) : 0;

    return {
      totalEventTypes,
      activeEventTypes,
      totalBookings,
      confirmedBookings,
      upcomingBookings,
      confirmationRate,
      teamSize,
      bookingsThisMonth: org?.bookingsThisMonth ?? 0,
      monthlyBookingLimit: org?.monthlyBookingLimit ?? 0,
      bookingCredits: org?.bookingCredits ?? 0,
      organization: org ? { planTier: org.planTier, analyticsEnabled: org.analyticsEnabled } : null,
    };
  }

  async getAnalytics() {
    const org = await this.prisma.organization.findFirst();
    if (org && !org.analyticsEnabled) {
      throw new ForbiddenException(
        'Gelişmiş analitik yalnızca Pro ve Kurumsal planlarda kullanılabilir. Planınızı yükseltin.',
      );
    }

    const [bookingsByStatus, topEventTypes, recentBookings, recentAuditLogs, noShows] =
      await Promise.all([
        this.prisma.booking.groupBy({ by: ['status'], _count: { _all: true } }),
        this.prisma.eventType.findMany({
          orderBy: { bookingCount: 'desc' },
          take: 5,
          select: { id: true, title: true, slug: true, status: true, bookingCount: true },
        }),
        this.prisma.booking.findMany({
          orderBy: { createdAt: 'desc' },
          take: 90,
          select: { createdAt: true },
        }),
        this.prisma.auditLog.findMany({
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { user: { select: { name: true, email: true } } },
        }),
        this.prisma.booking.count({ where: { status: 'no_show' } }),
      ]);

    const days: { date: string; count: number }[] = [];
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const count = recentBookings.filter((r) => r.createdAt.toISOString().slice(0, 10) === key).length;
      days.push({ date: key, count });
    }

    const total = bookingsByStatus.reduce((acc, g) => acc + g._count._all, 0);

    return {
      bookingsByStatus: bookingsByStatus.map((g) => ({ status: g.status, count: g._count._all })),
      topEventTypes,
      bookingsByDay: days,
      noShowRate: total > 0 ? Math.round((noShows / total) * 100) : 0,
      recentAuditLogs,
    };
  }
}
