import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAvailabilityRuleDto } from './dto/create-availability-rule.dto';
import { UpdateAvailabilityRuleDto } from './dto/update-availability-rule.dto';

@Injectable()
export class AvailabilityService {
  constructor(private readonly prisma: PrismaService) {}

  findByEventType(eventTypeId: string) {
    return this.prisma.availabilityRule.findMany({
      where: { eventTypeId },
      orderBy: [{ dayOfWeek: 'asc' }, { startMinutes: 'asc' }],
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.availabilityRule.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Uygunluk kuralı bulunamadı');
    return item;
  }

  private validateRange(start?: number, end?: number) {
    if (start === undefined || end === undefined) return;
    if (end <= start) {
      throw new BadRequestException('Bitiş saati başlangıç saatinden sonra olmalıdır.');
    }
  }

  create(dto: CreateAvailabilityRuleDto) {
    this.validateRange(dto.startMinutes, dto.endMinutes);
    return this.prisma.availabilityRule.create({ data: dto });
  }

  async update(id: string, dto: UpdateAvailabilityRuleDto) {
    const existing = await this.findOne(id);
    this.validateRange(
      dto.startMinutes ?? existing.startMinutes,
      dto.endMinutes ?? existing.endMinutes,
    );
    return this.prisma.availabilityRule.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.availabilityRule.delete({ where: { id } });
  }
}
