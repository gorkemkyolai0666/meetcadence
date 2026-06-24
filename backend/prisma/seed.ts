import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function offsetDate(days: number, hour = 11, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function weekdayRules(eventTypeId: string, ranges: [number, number, number][]) {
  return ranges.map(([dayOfWeek, startMinutes, endMinutes]) => ({
    eventTypeId, dayOfWeek, startMinutes, endMinutes,
  }));
}

async function main() {
  const demoEmail = 'demo@randevumerkezi.com.tr';

  const org = await prisma.organization.upsert({
    where: { id: 'org-meetcadence-demo' },
    update: {},
    create: {
      id: 'org-meetcadence-demo',
      name: 'Atlas Danışmanlık & Hukuk Ofisi',
      slug: 'atlas-danismanlik',
      address: 'Nispetiye Cad. No:24, Etiler / İstanbul',
      phone: '0212 444 27 27',
      email: 'merhaba@randevumerkezi.com.tr',
      timezone: 'Europe/Istanbul',
      planTier: 'pro',
      maxEventTypes: 25,
      monthlyBookingLimit: 5000,
      bookingCredits: 460,
      bookingsThisMonth: 312,
      brandingRemoved: true,
      analyticsEnabled: true,
    },
  });

  const passwordHash = await bcrypt.hash('demo123456', 12);

  const demoUser = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: { email: demoEmail, password: passwordHash, name: 'Selin Aydın', role: 'admin' },
  });
  const editorUser = await prisma.user.upsert({
    where: { email: 'danisman@randevumerkezi.com.tr' },
    update: {},
    create: { email: 'danisman@randevumerkezi.com.tr', password: passwordHash, name: 'Mert Çelik', role: 'editor' },
  });
  const analystUser = await prisma.user.upsert({
    where: { email: 'analist@randevumerkezi.com.tr' },
    update: {},
    create: { email: 'analist@randevumerkezi.com.tr', password: passwordHash, name: 'Deniz Korkmaz', role: 'analyst' },
  });
  const viewerUser = await prisma.user.upsert({
    where: { email: 'asistan@randevumerkezi.com.tr' },
    update: {},
    create: { email: 'asistan@randevumerkezi.com.tr', password: passwordHash, name: 'Ece Demir', role: 'viewer' },
  });

  const memberDefs = [
    { id: 'tm-selin', user: demoUser, role: 'admin' as const, joined: 200 },
    { id: 'tm-mert', user: editorUser, role: 'editor' as const, joined: 140 },
    { id: 'tm-deniz', user: analystUser, role: 'analyst' as const, joined: 90 },
    { id: 'tm-ece', user: viewerUser, role: 'viewer' as const, joined: 25 },
  ];
  for (const m of memberDefs) {
    await prisma.teamMember.upsert({
      where: { organizationId_userId: { organizationId: org.id, userId: m.user.id } },
      update: {},
      create: { id: m.id, organizationId: org.id, userId: m.user.id, role: m.role, joinedAt: offsetDate(-m.joined) },
    });
  }

  // ── Event Type 1: 30 dk tanışma görüşmesi (solo, video) ───────────────────
  const intro = await prisma.eventType.upsert({
    where: { id: 'et-intro' },
    update: {},
    create: {
      id: 'et-intro',
      organizationId: org.id,
      createdById: demoUser.id,
      title: '30 Dakika Tanışma Görüşmesi',
      description: 'İhtiyaçlarınızı dinleyip nasıl yardımcı olabileceğimizi konuşuyoruz.',
      slug: 'tanisma-gorusmesi',
      status: 'active',
      durationMin: 30,
      locationType: 'video',
      locationDetail: 'Google Meet bağlantısı onay e-postasıyla paylaşılır',
      schedulingType: 'solo',
      color: '#0E9F6E',
      bufferAfterMin: 10,
      minNoticeHours: 4,
      slotIntervalMin: 30,
      reminderHours: 24,
      welcomeMessage: 'Sizi tanımak için sabırsızlanıyoruz. Uygun bir saat seçin.',
      confirmationMessage: 'Tanışma görüşmeniz onaylandı. Görüşmek üzere!',
      kvkkRequired: true,
      bookingCount: 0,
    },
  });

  // ── Event Type 2: 60 dk strateji danışmanlığı (round-robin, ön ödemeli) ────
  const strategy = await prisma.eventType.upsert({
    where: { id: 'et-strategy' },
    update: {},
    create: {
      id: 'et-strategy',
      organizationId: org.id,
      createdById: editorUser.id,
      title: '60 Dakika Strateji Danışmanlığı',
      description: 'Ekibinizden uygun bir danışmanla derinlemesine strateji oturumu (round-robin atama).',
      slug: 'strateji-danismanligi',
      status: 'active',
      durationMin: 60,
      locationType: 'video',
      schedulingType: 'round_robin',
      color: '#6366F1',
      bufferBeforeMin: 5,
      bufferAfterMin: 15,
      minNoticeHours: 12,
      dailyLimit: 4,
      slotIntervalMin: 60,
      requiresDeposit: true,
      depositAmount: 500,
      reminderHours: 48,
      welcomeMessage: 'Strateji oturumunuz için 50 ₺ kapora ile yerinizi garantileyin.',
      confirmationMessage: 'Strateji oturumunuz onaylandı. Hazırlık notları e-postanızda!',
      kvkkRequired: true,
      bookingCount: 0,
    },
  });

  // ── Event Type 3: yüz yüze hukuki danışma (taslak) ────────────────────────
  const legal = await prisma.eventType.upsert({
    where: { id: 'et-legal' },
    update: {},
    create: {
      id: 'et-legal',
      organizationId: org.id,
      createdById: demoUser.id,
      title: 'Yüz Yüze Hukuki Danışma',
      description: 'Ofisimizde 45 dakikalık birebir hukuki danışmanlık.',
      slug: 'hukuki-danisma',
      status: 'draft',
      durationMin: 45,
      locationType: 'in_person',
      locationDetail: 'Nispetiye Cad. No:24, Etiler / İstanbul',
      schedulingType: 'solo',
      color: '#B45309',
      bufferAfterMin: 15,
      minNoticeHours: 24,
      slotIntervalMin: 45,
      reminderHours: 24,
      kvkkRequired: true,
      bookingCount: 0,
    },
  });

  // Availability rules (Pzt-Cuma) — Mutation #1 görsel uygunluk ızgarası
  await prisma.availabilityRule.deleteMany({
    where: { eventTypeId: { in: [intro.id, strategy.id, legal.id] } },
  });
  await prisma.availabilityRule.createMany({
    data: [
      ...weekdayRules(intro.id, [[1, 540, 1020], [2, 540, 1020], [3, 540, 1020], [4, 540, 1020], [5, 540, 780]]),
      ...weekdayRules(strategy.id, [[2, 600, 960], [4, 600, 960]]),
      ...weekdayRules(legal.id, [[1, 600, 900], [3, 600, 900]]),
    ],
  });

  // Intake questions
  const qTopic = await prisma.question.upsert({
    where: { id: 'q-intro-topic' },
    update: {},
    create: {
      id: 'q-intro-topic', eventTypeId: intro.id, type: 'long_text',
      title: 'Görüşmede hangi konuyu ele almak istersiniz?',
      placeholder: 'Kısaca yazın...', required: true, position: 0,
    },
  });
  const qCompany = await prisma.question.upsert({
    where: { id: 'q-intro-company' },
    update: {},
    create: {
      id: 'q-intro-company', eventTypeId: intro.id, type: 'short_text',
      title: 'Şirket / Kurum', required: false, position: 1,
    },
  });
  await prisma.question.upsert({
    where: { id: 'q-strategy-budget' },
    update: {},
    create: {
      id: 'q-strategy-budget', eventTypeId: strategy.id, type: 'dropdown',
      title: 'Aylık bütçe aralığınız', required: true, position: 0,
      options: JSON.stringify(['0 - 25.000 ₺', '25.000 - 100.000 ₺', '100.000 ₺ +']),
    },
  });

  // Round-robin atamaları (Selin + Mert)
  await prisma.eventTypeAssignment.upsert({
    where: { eventTypeId_teamMemberId: { eventTypeId: strategy.id, teamMemberId: 'tm-selin' } },
    update: {},
    create: { id: 'eta-strategy-selin', eventTypeId: strategy.id, teamMemberId: 'tm-selin' },
  });
  await prisma.eventTypeAssignment.upsert({
    where: { eventTypeId_teamMemberId: { eventTypeId: strategy.id, teamMemberId: 'tm-mert' } },
    update: {},
    create: { id: 'eta-strategy-mert', eventTypeId: strategy.id, teamMemberId: 'tm-mert' },
  });

  // Bookings (geçmiş + gelecek, çeşitli durumlar)
  const bookingSeeds = [
    { id: 'bk-1', et: intro.id, name: 'Ahmet Yılmaz', email: 'ahmet@acme.com.tr', phone: '0532 111 22 33', status: 'completed' as const, days: -5, hour: 10, dur: 30, member: null },
    { id: 'bk-2', et: intro.id, name: 'Zeynep Kaya', email: 'zeynep@nova.com.tr', phone: '0533 222 33 44', status: 'no_show' as const, days: -3, hour: 14, dur: 30, member: null },
    { id: 'bk-3', et: intro.id, name: 'Burak Şahin', email: 'burak@example.com', phone: '', status: 'confirmed' as const, days: 2, hour: 11, dur: 30, member: null },
    { id: 'bk-4', et: strategy.id, name: 'Elif Demir', email: 'elif@scaleup.com.tr', phone: '0535 444 55 66', status: 'completed' as const, days: -7, hour: 10, dur: 60, member: 'tm-selin', deposit: true },
    { id: 'bk-5', et: strategy.id, name: 'Cem Aksoy', email: 'cem@growth.com.tr', phone: '0536 555 66 77', status: 'confirmed' as const, days: 4, hour: 10, dur: 60, member: 'tm-mert', deposit: true },
    { id: 'bk-6', et: strategy.id, name: 'Derya Toprak', email: 'derya@example.com', phone: '', status: 'cancelled' as const, days: -2, hour: 16, dur: 60, member: 'tm-selin' },
  ];
  for (const b of bookingSeeds) {
    const start = offsetDate(b.days, b.hour, 0);
    const end = new Date(start.getTime() + b.dur * 60000);
    await prisma.booking.upsert({
      where: { id: b.id },
      update: {},
      create: {
        id: b.id, eventTypeId: b.et, status: b.status,
        inviteeName: b.name, inviteeEmail: b.email, inviteePhone: b.phone,
        startsAt: start, endsAt: end, kvkkConsent: true,
        assignedMemberId: b.member ?? null, depositPaid: (b as { deposit?: boolean }).deposit ?? false,
        createdAt: offsetDate(b.days - 1, 9, 0),
      },
    });
  }
  await prisma.bookingAnswer.upsert({
    where: { id: 'ba-1' }, update: {},
    create: { id: 'ba-1', bookingId: 'bk-1', questionId: qTopic.id, value: 'Yeni ürün lansmanı için pazarlama stratejisi.' },
  });
  await prisma.bookingAnswer.upsert({
    where: { id: 'ba-2' }, update: {},
    create: { id: 'ba-2', bookingId: 'bk-1', questionId: qCompany.id, value: 'Acme Yazılım' },
  });

  await prisma.eventType.update({ where: { id: intro.id }, data: { bookingCount: 3 } });
  await prisma.eventType.update({ where: { id: strategy.id }, data: { bookingCount: 3 } });

  // Funnel events (Mutation #3) — gerçekçi drop-off
  await prisma.funnelEvent.deleteMany({ where: { eventTypeId: { in: [intro.id, strategy.id] } } });
  const funnelData: { eventTypeId: string; stage: 'viewed' | 'slot_selected' | 'details' | 'confirmed' }[] = [];
  const push = (et: string, stage: 'viewed' | 'slot_selected' | 'details' | 'confirmed', n: number) => {
    for (let i = 0; i < n; i += 1) funnelData.push({ eventTypeId: et, stage });
  };
  push(intro.id, 'viewed', 120);
  push(intro.id, 'slot_selected', 64);
  push(intro.id, 'details', 41);
  push(intro.id, 'confirmed', 30);
  push(strategy.id, 'viewed', 88);
  push(strategy.id, 'slot_selected', 35);
  push(strategy.id, 'details', 22);
  push(strategy.id, 'confirmed', 14);
  await prisma.funnelEvent.createMany({ data: funnelData });

  await prisma.auditLog.upsert({
    where: { id: 'audit-et-activate' }, update: {},
    create: {
      id: 'audit-et-activate', organizationId: org.id, userId: demoUser.id,
      action: 'eventType.active', entityType: 'EventType', entityId: intro.id,
      metadata: JSON.stringify({ title: '30 Dakika Tanışma Görüşmesi' }), createdAt: offsetDate(-6),
    },
  });
  await prisma.auditLog.upsert({
    where: { id: 'audit-booking-anon' }, update: {},
    create: {
      id: 'audit-booking-anon', organizationId: org.id, userId: analystUser.id,
      action: 'booking.anonymized', entityType: 'Booking', entityId: 'bk-2',
      metadata: JSON.stringify({ reason: 'KVKK veri sahibi talebi' }), createdAt: offsetDate(-2),
    },
  });

  console.log('MeetCadence seed tamamlandı.');
  console.log(`Demo kullanıcı: ${demoEmail} / demo123456`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
