import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { PlanTier } from '@prisma/client';

const PLAN_CATALOG: Record<
  PlanTier,
  {
    label: string;
    maxEventTypes: number;
    monthlyBookingLimit: number;
    seats: number;
    monthlyPrice: number;
    brandingRemoved: boolean;
    analyticsEnabled: boolean;
    features: string[];
  }
> = {
  free: {
    label: 'Ücretsiz',
    maxEventTypes: 3,
    monthlyBookingLimit: 150,
    seats: 1,
    monthlyPrice: 0,
    brandingRemoved: false,
    analyticsEnabled: false,
    features: [
      'Sınırsız etkinlik türü saati',
      'Ekip planlama: round-robin + ortak uygunluk (ücretsiz!)',
      'Aylık 150 randevu',
      'KVKK onay kutusu',
    ],
  },
  pro: {
    label: 'Pro',
    maxEventTypes: 25,
    monthlyBookingLimit: 5000,
    seats: 5,
    monthlyPrice: 490,
    brandingRemoved: true,
    analyticsEnabled: true,
    features: [
      'Aylık 5.000 randevu + kredi paketleri',
      'Randevu dönüşüm hunisi analitiği',
      'No-show koruması: ön ödeme & hatırlatma kadansı',
      'Marka kaldırma',
      'KVKK denetim izi & anonimleştirme',
    ],
  },
  business: {
    label: 'Kurumsal',
    maxEventTypes: 500,
    monthlyBookingLimit: 100000,
    seats: 50,
    monthlyPrice: 1490,
    brandingRemoved: true,
    analyticsEnabled: true,
    features: [
      'Aylık 100.000 randevu',
      'Ekip yönetimi & roller',
      'Gelişmiş veri analitiği lisansı',
      'Öncelikli destek & SLA',
      'API erişimi (yakında)',
    ],
  },
};

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings() {
    const org = await this.prisma.organization.findFirst();
    if (!org) throw new NotFoundException('Organizasyon kaydı bulunamadı');

    const [eventTypes, teamMembers, bookings] = await Promise.all([
      this.prisma.eventType.count({ where: { organizationId: org.id } }),
      this.prisma.teamMember.count({ where: { organizationId: org.id } }),
      this.prisma.booking.count({ where: { eventType: { organizationId: org.id } } }),
    ]);

    return {
      organization: org,
      usage: {
        eventTypes,
        teamMembers,
        bookings,
        eventTypeLimit: org.maxEventTypes,
        bookingsThisMonth: org.bookingsThisMonth,
        monthlyBookingLimit: org.monthlyBookingLimit,
        bookingCredits: org.bookingCredits,
      },
      plans: Object.entries(PLAN_CATALOG).map(([key, value]) => ({ tier: key, ...value })),
      currentPlan: { tier: org.planTier, ...PLAN_CATALOG[org.planTier] },
    };
  }

  async update(dto: UpdateSettingsDto) {
    const org = await this.prisma.organization.findFirst();
    if (!org) throw new NotFoundException('Organizasyon kaydı bulunamadı');

    const data: UpdateSettingsDto & {
      maxEventTypes?: number;
      monthlyBookingLimit?: number;
      analyticsEnabled?: boolean;
      brandingRemoved?: boolean;
    } = { ...dto };

    if (dto.planTier && dto.planTier !== org.planTier) {
      const plan = PLAN_CATALOG[dto.planTier];
      data.maxEventTypes = plan.maxEventTypes;
      data.monthlyBookingLimit = plan.monthlyBookingLimit;
      data.analyticsEnabled = plan.analyticsEnabled;
      data.brandingRemoved = plan.brandingRemoved;
    }

    return this.prisma.organization.update({ where: { id: org.id }, data });
  }

  async addCredits(amount: number) {
    const org = await this.prisma.organization.findFirst();
    if (!org) throw new NotFoundException('Organizasyon kaydı bulunamadı');
    const updated = await this.prisma.organization.update({
      where: { id: org.id },
      data: { bookingCredits: { increment: amount } },
    });
    return { bookingCredits: updated.bookingCredits };
  }
}
