import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus, FunnelStage } from '@prisma/client';

const STATUS_VALUES: BookingStatus[] = ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'];

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findByEventType(eventTypeId: string) {
    return this.prisma.booking.findMany({
      where: { eventTypeId },
      orderBy: { startsAt: 'desc' },
      include: {
        assignedMember: { include: { user: { select: { name: true } } } },
        answers: { include: { question: { select: { id: true, title: true, type: true, position: true } } } },
      },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        eventType: { select: { id: true, title: true, durationMin: true } },
        assignedMember: { include: { user: { select: { name: true } } } },
        answers: { include: { question: true } },
      },
    });
    if (!item) throw new NotFoundException('Randevu bulunamadı');
    return item;
  }

  async updateStatus(id: string, status: string) {
    if (!STATUS_VALUES.includes(status as BookingStatus)) {
      throw new BadRequestException('Geçersiz randevu durumu.');
    }
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { eventType: { select: { organizationId: true } } },
    });
    if (!booking) throw new NotFoundException('Randevu bulunamadı');

    const updated = await this.prisma.booking.update({
      where: { id },
      data: { status: status as BookingStatus },
    });
    await this.prisma.auditLog.create({
      data: {
        organizationId: booking.eventType.organizationId,
        action: `booking.${status}`,
        entityType: 'Booking',
        entityId: id,
        metadata: JSON.stringify({ invitee: booking.anonymized ? '(anonim)' : booking.inviteeName }),
      },
    });
    return updated;
  }

  // Mutation #3: stage-based booking conversion funnel / drop-off analytics.
  async funnel(eventTypeId: string) {
    const eventType = await this.prisma.eventType.findUnique({ where: { id: eventTypeId } });
    if (!eventType) throw new NotFoundException('Etkinlik türü bulunamadı');

    const stages: FunnelStage[] = ['viewed', 'slot_selected', 'details', 'confirmed'];
    const labels: Record<FunnelStage, string> = {
      viewed: 'Sayfa görüntülendi',
      slot_selected: 'Saat seçildi',
      details: 'Bilgiler girildi',
      confirmed: 'Randevu onaylandı',
    };

    const grouped = await this.prisma.funnelEvent.groupBy({
      by: ['stage'],
      where: { eventTypeId },
      _count: { _all: true },
    });
    const countByStage = new Map(grouped.map((g) => [g.stage, g._count._all]));

    const steps = stages.map((stage) => ({
      stage,
      label: labels[stage],
      count: countByStage.get(stage) ?? 0,
    }));

    const top = steps[0].count || 0;
    const withRates = steps.map((s, i) => {
      const prev = i === 0 ? s.count : steps[i - 1].count;
      return {
        ...s,
        conversionFromStart: top > 0 ? Math.round((s.count / top) * 100) : 0,
        conversionFromPrev: prev > 0 ? Math.round((s.count / prev) * 100) : 0,
        droppedFromPrev: Math.max(0, prev - s.count),
      };
    });

    let biggestDropOff: string | null = null;
    let worst = 0;
    for (let i = 1; i < withRates.length; i += 1) {
      if (withRates[i].droppedFromPrev > worst) {
        worst = withRates[i].droppedFromPrev;
        biggestDropOff = withRates[i].label;
      }
    }

    const [confirmed, total] = await Promise.all([
      this.prisma.booking.count({ where: { eventTypeId, status: 'confirmed' } }),
      this.prisma.booking.count({ where: { eventTypeId } }),
    ]);

    return {
      eventTypeId,
      totalBookings: total,
      confirmedBookings: confirmed,
      bookingRate: top > 0 ? Math.round(((countByStage.get('confirmed') ?? 0) / top) * 100) : 0,
      biggestDropOff,
      steps: withRates,
    };
  }

  async export(eventTypeId: string) {
    const [questions, bookings] = await Promise.all([
      this.prisma.question.findMany({ where: { eventTypeId }, orderBy: { position: 'asc' } }),
      this.prisma.booking.findMany({
        where: { eventTypeId },
        orderBy: { startsAt: 'desc' },
        include: { answers: true },
      }),
    ]);

    const rows = bookings.map((b) => {
      const byQuestion: Record<string, string> = {};
      for (const a of b.answers) byQuestion[a.questionId] = a.value;
      return {
        id: b.id,
        startsAt: b.startsAt,
        status: b.status,
        invitee: b.anonymized ? '(anonim)' : b.inviteeName,
        email: b.anonymized ? '(anonim)' : b.inviteeEmail,
        values: questions.map((q) => byQuestion[q.id] ?? ''),
      };
    });

    return { columns: questions.map((q) => ({ id: q.id, title: q.title })), rows };
  }

  // Mutation #2 + KVKK: invitee anonymization with audit trail.
  async anonymize(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { eventType: { select: { organizationId: true } } },
    });
    if (!booking) throw new NotFoundException('Randevu bulunamadı');

    await this.prisma.booking.update({
      where: { id },
      data: {
        anonymized: true,
        inviteeName: '(anonim)',
        inviteeEmail: '',
        inviteePhone: '',
        notes: '',
        metadata: '{}',
      },
    });
    await this.prisma.bookingAnswer.updateMany({
      where: { bookingId: id },
      data: { value: '(anonim)' },
    });

    await this.prisma.auditLog.create({
      data: {
        organizationId: booking.eventType.organizationId,
        action: 'booking.anonymized',
        entityType: 'Booking',
        entityId: id,
        metadata: JSON.stringify({ reason: 'KVKK veri sahibi talebi' }),
      },
    });

    return { id, anonymized: true };
  }

  async remove(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { eventType: { select: { organizationId: true, id: true } } },
    });
    if (!booking) throw new NotFoundException('Randevu bulunamadı');
    await this.prisma.booking.delete({ where: { id } });
    await this.prisma.eventType.update({
      where: { id: booking.eventTypeId },
      data: { bookingCount: { decrement: 1 } },
    });
    await this.prisma.auditLog.create({
      data: {
        organizationId: booking.eventType.organizationId,
        action: 'booking.deleted',
        entityType: 'Booking',
        entityId: id,
        metadata: '{}',
      },
    });
    return { id, deleted: true };
  }
}
