import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventTypeDto } from './dto/create-event-type.dto';
import { UpdateEventTypeDto } from './dto/update-event-type.dto';

function slugify(input: string): string {
  const map: Record<string, string> = {
    ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u',
    Ç: 'c', Ğ: 'g', İ: 'i', Ö: 'o', Ş: 's', Ü: 'u',
  };
  return input
    .replace(/[çğıöşüÇĞİÖŞÜ]/g, (c) => map[c] ?? c)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'etkinlik';
}

const DEFAULT_AVAILABILITY = [1, 2, 3, 4, 5].map((dayOfWeek) => ({
  dayOfWeek,
  startMinutes: 9 * 60,
  endMinutes: 17 * 60,
}));

@Injectable()
export class EventTypesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.eventType.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        organization: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true } },
        _count: { select: { questions: true, bookings: true, availabilityRules: true } },
      },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.eventType.findUnique({
      where: { id },
      include: {
        organization: { select: { id: true, name: true, brandingRemoved: true, timezone: true } },
        questions: { orderBy: { position: 'asc' } },
        availabilityRules: { orderBy: [{ dayOfWeek: 'asc' }, { startMinutes: 'asc' }] },
        assignments: { include: { teamMember: { include: { user: { select: { name: true } } } } } },
        _count: { select: { bookings: true } },
      },
    });
    if (!item) throw new NotFoundException('Etkinlik türü bulunamadı');
    return item;
  }

  private async enforceEventTypeLimit(organizationId: string) {
    const org = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!org) return;
    const count = await this.prisma.eventType.count({ where: { organizationId } });
    if (count >= org.maxEventTypes) {
      throw new ForbiddenException(
        `${org.planTier.toUpperCase()} planınızın etkinlik türü limitine (${org.maxEventTypes}) ulaştınız. Planınızı yükseltin.`,
      );
    }
  }

  private async uniqueSlug(base: string): Promise<string> {
    const root = slugify(base);
    let candidate = root;
    let n = 1;
    // eslint-disable-next-line no-await-in-loop
    while (await this.prisma.eventType.findUnique({ where: { slug: candidate } })) {
      candidate = `${root}-${n}`;
      n += 1;
    }
    return candidate;
  }

  async create(dto: CreateEventTypeDto) {
    await this.enforceEventTypeLimit(dto.organizationId);
    const slug = await this.uniqueSlug(dto.slug || dto.title);
    const eventType = await this.prisma.eventType.create({
      data: {
        ...dto,
        slug,
        availabilityRules: { create: DEFAULT_AVAILABILITY },
      },
    });
    await this.prisma.auditLog.create({
      data: {
        organizationId: dto.organizationId,
        userId: dto.createdById ?? null,
        action: 'eventType.created',
        entityType: 'EventType',
        entityId: eventType.id,
        metadata: JSON.stringify({ title: eventType.title }),
      },
    });
    return eventType;
  }

  async update(id: string, dto: UpdateEventTypeDto) {
    const existing = await this.findOneBare(id);
    const data: UpdateEventTypeDto & { slug?: string } = { ...dto };
    if (dto.slug && dto.slug !== existing.slug) {
      data.slug = await this.uniqueSlug(dto.slug);
    }
    const eventType = await this.prisma.eventType.update({ where: { id }, data });
    if (dto.status && dto.status !== existing.status) {
      await this.prisma.auditLog.create({
        data: {
          organizationId: existing.organizationId,
          action: `eventType.${dto.status}`,
          entityType: 'EventType',
          entityId: id,
          metadata: JSON.stringify({ title: eventType.title }),
        },
      });
    }
    return eventType;
  }

  async duplicate(id: string) {
    const src = await this.prisma.eventType.findUnique({
      where: { id },
      include: { questions: true, availabilityRules: true },
    });
    if (!src) throw new NotFoundException('Etkinlik türü bulunamadı');
    await this.enforceEventTypeLimit(src.organizationId);
    const slug = await this.uniqueSlug(`${src.title}-kopya`);
    const clone = await this.prisma.eventType.create({
      data: {
        organizationId: src.organizationId,
        createdById: src.createdById,
        title: `${src.title} (Kopya)`,
        description: src.description,
        slug,
        status: 'draft',
        durationMin: src.durationMin,
        locationType: src.locationType,
        locationDetail: src.locationDetail,
        schedulingType: src.schedulingType,
        color: src.color,
        bufferBeforeMin: src.bufferBeforeMin,
        bufferAfterMin: src.bufferAfterMin,
        minNoticeHours: src.minNoticeHours,
        dailyLimit: src.dailyLimit,
        slotIntervalMin: src.slotIntervalMin,
        requiresDeposit: src.requiresDeposit,
        depositAmount: src.depositAmount,
        reminderHours: src.reminderHours,
        welcomeMessage: src.welcomeMessage,
        confirmationMessage: src.confirmationMessage,
        kvkkRequired: src.kvkkRequired,
        kvkkConsentText: src.kvkkConsentText,
        retentionDays: src.retentionDays,
        questions: {
          create: src.questions
            .sort((a, b) => a.position - b.position)
            .map((q) => ({
              type: q.type, title: q.title, description: q.description,
              placeholder: q.placeholder, required: q.required, position: q.position,
              options: q.options,
            })),
        },
        availabilityRules: {
          create: src.availabilityRules.map((r) => ({
            dayOfWeek: r.dayOfWeek, startMinutes: r.startMinutes, endMinutes: r.endMinutes,
          })),
        },
      },
    });
    return clone;
  }

  async remove(id: string) {
    const existing = await this.findOneBare(id);
    const eventType = await this.prisma.eventType.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        organizationId: existing.organizationId,
        action: 'eventType.deleted',
        entityType: 'EventType',
        entityId: id,
        metadata: JSON.stringify({ title: existing.title }),
      },
    });
    return eventType;
  }

  // Mutation #1: ücretsiz ekip planlama — round-robin/collective atama yönetimi.
  async setAssignments(id: string, teamMemberIds: string[]) {
    await this.findOneBare(id);
    await this.prisma.eventTypeAssignment.deleteMany({ where: { eventTypeId: id } });
    if (teamMemberIds.length > 0) {
      await this.prisma.eventTypeAssignment.createMany({
        data: teamMemberIds.map((teamMemberId) => ({ eventTypeId: id, teamMemberId })),
        skipDuplicates: true,
      });
    }
    return this.prisma.eventTypeAssignment.findMany({
      where: { eventTypeId: id },
      include: { teamMember: { include: { user: { select: { name: true } } } } },
    });
  }

  private async findOneBare(id: string) {
    const item = await this.prisma.eventType.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Etkinlik türü bulunamadı');
    return item;
  }
}
