import {
  Injectable, NotFoundException, ForbiddenException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitBookingDto } from './dto/submit-booking.dto';
import { TrackFunnelDto } from './dto/track-funnel.dto';

const TZ_OFFSET = '+03:00'; // Europe/Istanbul (UTC+3, no DST)

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function slotDate(dateStr: string, minutes: number): Date {
  return new Date(`${dateStr}T${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:00${TZ_OFFSET}`);
}

function weekday(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function isValidDate(dateStr: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && !Number.isNaN(Date.parse(`${dateStr}T00:00:00${TZ_OFFSET}`));
}

interface PublicEventType {
  id: string;
  durationMin: number;
  bufferBeforeMin: number;
  bufferAfterMin: number;
  minNoticeHours: number;
  dailyLimit: number;
  slotIntervalMin: number;
  status: string;
  availabilityRules: { dayOfWeek: number; startMinutes: number; endMinutes: number }[];
}

@Injectable()
export class PublicService {
  constructor(private readonly prisma: PrismaService) {}

  async getEventType(slug: string) {
    const eventType = await this.prisma.eventType.findUnique({
      where: { slug },
      include: {
        organization: { select: { name: true, brandingRemoved: true, timezone: true } },
        questions: { orderBy: { position: 'asc' } },
        availabilityRules: { orderBy: [{ dayOfWeek: 'asc' }, { startMinutes: 'asc' }] },
      },
    });
    if (!eventType) throw new NotFoundException('Etkinlik türü bulunamadı');
    if (eventType.status !== 'active') {
      throw new ForbiddenException('Bu etkinlik türü şu anda randevu kabul etmiyor.');
    }
    return eventType;
  }

  async getSlots(slug: string, dateStr: string) {
    if (!isValidDate(dateStr)) throw new BadRequestException('Geçersiz tarih (YYYY-MM-DD bekleniyor).');
    const eventType = await this.prisma.eventType.findUnique({
      where: { slug },
      include: { availabilityRules: true },
    });
    if (!eventType) throw new NotFoundException('Etkinlik türü bulunamadı');
    if (eventType.status !== 'active') {
      throw new ForbiddenException('Bu etkinlik türü şu anda randevu kabul etmiyor.');
    }
    const slots = await this.computeSlots(eventType, dateStr);
    return { date: dateStr, durationMin: eventType.durationMin, slots: slots.map((s) => s.toISOString()) };
  }

  private async computeSlots(eventType: PublicEventType, dateStr: string): Promise<Date[]> {
    const dow = weekday(dateStr);
    const rules = eventType.availabilityRules.filter((r) => r.dayOfWeek === dow);
    if (rules.length === 0) return [];

    const dayStart = slotDate(dateStr, 0);
    const dayEnd = slotDate(dateStr, 1440);

    const existing = await this.prisma.booking.findMany({
      where: {
        eventTypeId: eventType.id,
        status: { in: ['confirmed', 'pending'] },
        startsAt: { gte: dayStart, lt: dayEnd },
      },
      select: { startsAt: true, endsAt: true },
    });

    if (eventType.dailyLimit > 0 && existing.length >= eventType.dailyLimit) return [];

    const blocked = existing.map((b) => ({
      start: b.startsAt.getTime() - eventType.bufferBeforeMin * 60000,
      end: b.endsAt.getTime() + eventType.bufferAfterMin * 60000,
    }));

    const minStart = Date.now() + eventType.minNoticeHours * 3600000;
    const interval = Math.max(5, eventType.slotIntervalMin);
    const out: Date[] = [];

    for (const rule of rules) {
      for (let m = rule.startMinutes; m + eventType.durationMin <= rule.endMinutes; m += interval) {
        const start = slotDate(dateStr, m);
        const end = new Date(start.getTime() + eventType.durationMin * 60000);
        if (start.getTime() < minStart) continue;
        const candStart = start.getTime() - eventType.bufferBeforeMin * 60000;
        const candEnd = end.getTime() + eventType.bufferAfterMin * 60000;
        const conflict = blocked.some((b) => candStart < b.end && candEnd > b.start);
        if (!conflict) out.push(start);
      }
    }
    return out.sort((a, b) => a.getTime() - b.getTime());
  }

  async track(slug: string, dto: TrackFunnelDto) {
    const eventType = await this.prisma.eventType.findUnique({ where: { slug }, select: { id: true } });
    if (!eventType) throw new NotFoundException('Etkinlik türü bulunamadı');
    await this.prisma.funnelEvent.create({
      data: { eventTypeId: eventType.id, stage: dto.stage, sessionId: dto.sessionId ?? '' },
    });
    return { tracked: true };
  }

  async book(slug: string, dto: SubmitBookingDto) {
    const eventType = await this.prisma.eventType.findUnique({
      where: { slug },
      include: {
        organization: true,
        questions: true,
        availabilityRules: true,
        assignments: { include: { teamMember: { include: { user: { select: { name: true } } } } } },
      },
    });
    if (!eventType) throw new NotFoundException('Etkinlik türü bulunamadı');
    if (eventType.status !== 'active') {
      throw new ForbiddenException('Bu etkinlik türü şu anda randevu kabul etmiyor.');
    }

    if (eventType.kvkkRequired && !dto.kvkkConsent) {
      throw new BadRequestException('KVKK onayı zorunludur.');
    }

    const start = new Date(dto.startsAt);
    if (Number.isNaN(start.getTime())) throw new BadRequestException('Geçersiz randevu zamanı.');
    const dateStr = new Date(start.getTime() + 3 * 3600000).toISOString().slice(0, 10);

    const validSlots = await this.computeSlots(eventType, dateStr);
    if (!validSlots.some((s) => s.getTime() === start.getTime())) {
      throw new BadRequestException('Seçilen saat artık uygun değil. Lütfen başka bir saat seçin.');
    }
    const end = new Date(start.getTime() + eventType.durationMin * 60000);

    const answerMap = new Map((dto.answers ?? []).map((a) => [a.questionId, (a.value ?? '').trim()]));
    for (const q of eventType.questions) {
      if (q.required && !answerMap.get(q.id)) {
        throw new BadRequestException(`"${q.title}" alanı zorunludur.`);
      }
    }

    const org = eventType.organization;
    let creditConsumed = false;
    if (org.bookingsThisMonth >= org.monthlyBookingLimit) {
      if (org.bookingCredits <= 0) {
        throw new ForbiddenException(
          'Bu hesabın aylık randevu kotası ve kredisi tükendi. Lütfen daha sonra tekrar deneyin.',
        );
      }
      creditConsumed = true;
    }

    let assignedMemberId: string | null = null;
    if (eventType.schedulingType === 'round_robin' && eventType.assignments.length > 0) {
      const counts = await Promise.all(
        eventType.assignments.map(async (a) => ({
          id: a.teamMemberId,
          count: await this.prisma.booking.count({
            where: { assignedMemberId: a.teamMemberId, startsAt: { gte: new Date() } },
          }),
        })),
      );
      counts.sort((a, b) => a.count - b.count);
      assignedMemberId = counts[0].id;
    }

    const locationLabels: Record<string, string> = {
      in_person: eventType.locationDetail || 'Yüz yüze',
      phone: eventType.locationDetail || 'Telefon görüşmesi',
      video: eventType.locationDetail || 'Video görüşme',
      google_meet: 'Google Meet',
      custom: eventType.locationDetail || 'Özel',
    };

    const booking = await this.prisma.booking.create({
      data: {
        eventTypeId: eventType.id,
        status: 'confirmed',
        inviteeName: dto.inviteeName,
        inviteeEmail: dto.inviteeEmail,
        inviteePhone: dto.inviteePhone ?? '',
        startsAt: start,
        endsAt: end,
        location: locationLabels[eventType.locationType] ?? '',
        notes: dto.notes ?? '',
        assignedMemberId,
        kvkkConsent: dto.kvkkConsent ?? false,
        depositPaid: false,
        source: dto.source ?? 'web',
        answers: {
          create: (dto.answers ?? [])
            .filter((a) => answerMap.get(a.questionId))
            .map((a) => ({ questionId: a.questionId, value: answerMap.get(a.questionId) ?? '' })),
        },
      },
    });

    await this.prisma.eventType.update({
      where: { id: eventType.id },
      data: { bookingCount: { increment: 1 } },
    });
    await this.prisma.organization.update({
      where: { id: org.id },
      data: {
        bookingsThisMonth: { increment: 1 },
        ...(creditConsumed ? { bookingCredits: { decrement: 1 } } : {}),
      },
    });
    await this.prisma.funnelEvent.create({
      data: { eventTypeId: eventType.id, stage: 'confirmed', sessionId: dto.sessionId ?? '' },
    });

    const assignedName = eventType.assignments.find((a) => a.teamMemberId === assignedMemberId)?.teamMember.user.name;

    return {
      id: booking.id,
      startsAt: booking.startsAt.toISOString(),
      endsAt: booking.endsAt.toISOString(),
      location: booking.location,
      assignedTo: assignedName ?? null,
      requiresDeposit: eventType.requiresDeposit,
      depositAmount: eventType.depositAmount,
      confirmationMessage: eventType.confirmationMessage,
      color: eventType.color,
    };
  }
}
