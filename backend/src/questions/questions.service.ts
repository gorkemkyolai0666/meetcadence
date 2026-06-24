import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QuestionType } from '@prisma/client';

const PREMIUM_TYPES: QuestionType[] = ['file_upload', 'payment'];

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  findByEventType(eventTypeId: string) {
    return this.prisma.question.findMany({
      where: { eventTypeId },
      orderBy: { position: 'asc' },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.question.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Soru bulunamadı');
    return item;
  }

  private async enforcePremiumType(eventTypeId: string, type?: QuestionType) {
    if (!type || !PREMIUM_TYPES.includes(type)) return;
    const eventType = await this.prisma.eventType.findUnique({
      where: { id: eventTypeId },
      include: { organization: { select: { planTier: true } } },
    });
    if (eventType && eventType.organization.planTier === 'free') {
      throw new ForbiddenException(
        'Dosya yükleme ve ön ödeme alanları yalnızca Pro ve Kurumsal planlarda kullanılabilir.',
      );
    }
  }

  private validateOptions(options?: string) {
    if (!options) return;
    try {
      const parsed = JSON.parse(options);
      if (!Array.isArray(parsed)) throw new Error('not array');
    } catch {
      throw new BadRequestException('Seçenekler geçerli bir JSON dizisi olmalıdır.');
    }
  }

  async create(dto: CreateQuestionDto) {
    await this.enforcePremiumType(dto.eventTypeId, dto.type);
    this.validateOptions(dto.options);
    const count = await this.prisma.question.count({ where: { eventTypeId: dto.eventTypeId } });
    const position = dto.position ?? count;
    return this.prisma.question.create({ data: { ...dto, position } });
  }

  async update(id: string, dto: UpdateQuestionDto) {
    const existing = await this.findOne(id);
    await this.enforcePremiumType(existing.eventTypeId, dto.type);
    this.validateOptions(dto.options);
    return this.prisma.question.update({ where: { id }, data: dto });
  }

  async reorder(eventTypeId: string, orderedIds: string[]) {
    await this.prisma.$transaction(
      orderedIds.map((id, index) =>
        this.prisma.question.update({ where: { id }, data: { position: index } }),
      ),
    );
    return this.findByEventType(eventTypeId);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.question.delete({ where: { id } });
  }
}
