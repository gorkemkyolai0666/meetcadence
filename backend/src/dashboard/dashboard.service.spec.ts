import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import { PrismaService } from '../prisma/prisma.service';

describe('DashboardService', () => {
  let service: DashboardService;

  const mockPrisma = {
    organization: { findFirst: jest.fn() },
    eventType: { count: jest.fn(), findMany: jest.fn() },
    booking: { count: jest.fn(), groupBy: jest.fn(), findMany: jest.fn() },
    teamMember: { count: jest.fn() },
    auditLog: { findMany: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DashboardService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
    jest.clearAllMocks();
  });

  it('should return dashboard stats with confirmation rate', async () => {
    mockPrisma.organization.findFirst.mockResolvedValue({
      planTier: 'pro',
      analyticsEnabled: true,
      bookingsThisMonth: 1240,
      monthlyBookingLimit: 5000,
      bookingCredits: 480,
    });
    mockPrisma.eventType.count
      .mockResolvedValueOnce(8) // totalEventTypes
      .mockResolvedValueOnce(5); // activeEventTypes
    mockPrisma.booking.count
      .mockResolvedValueOnce(200) // totalBookings
      .mockResolvedValueOnce(180) // confirmedBookings
      .mockResolvedValueOnce(40); // upcomingBookings
    mockPrisma.teamMember.count.mockResolvedValue(4);

    const stats = await service.getStats();

    expect(stats).toMatchObject({
      totalEventTypes: 8,
      activeEventTypes: 5,
      totalBookings: 200,
      confirmedBookings: 180,
      upcomingBookings: 40,
      confirmationRate: 90,
      teamSize: 4,
      bookingsThisMonth: 1240,
      organization: { planTier: 'pro', analyticsEnabled: true },
    });
  });
});
