# Görevler — MeetCadence

## Tamamlanan (MVP)
- [x] Stage 1: Venture — Calendly varyantı seçildi, 3 mutasyon tanımlandı.
- [x] Stage 1.5: Valuator — **VALIDATION_PASSED**.
- [x] Stage 2: Architect — NestJS/Prisma/PostgreSQL + Next.js stack planı.
- [x] Prisma şeması: EventType, AvailabilityRule, Question, Booking, BookingAnswer,
      EventTypeAssignment, FunnelEvent, Organization, TeamMember, AuditLog.
- [x] Backend modülleri: auth, organizations, team-members, event-types, availability,
      questions, bookings, public, dashboard, settings, audit-logs, health.
- [x] Slot hesaplama motoru (tampon/min. bildirim/günlük limit/çakışma) + round-robin atama.
- [x] No-show koruması alanları (kapora, hatırlatma) + KVKK kasası (anonimleştirme/denetim/saklama).
- [x] Aşama bazlı randevu hunisi + analitik.
- [x] Idempotent seed (gerçekçi Türkçe içerik, demo hesap).
- [x] Frontend: landing, pricing, login, register, dashboard, event-types (+editör), bookings,
      team, audit, settings, herkese açık randevu sayfası.
- [x] Stitch canlı tasarım üretimi ("Architectural Emerald").
- [x] Stage 5 QA: `npm run build` (backend) ✓, 2/2 unit test ✓, frontend build (14 route) ✓,
      canlı PostgreSQL entegrasyonu (migrate/seed/login-200/slots/book-201/çakışma-400/KVKK-400/
      round-robin/funnel/durum/anonimleştirme) ✓.
- [x] CI portları 4965/3965, Postgres credential'ları `meetcadence`, queue JSON, integration.sh.
- [x] Dokümantasyon: PRD, COMPETITOR_ANALYSIS, EVOLUTIONARY_VALIDATION, MONETIZATION,
      ARCHITECTURE, ROADMAP, TASKS, DEPLOYMENT, API, DATABASE, QA_REPORT.

## Sıradaki (Faz 1)
- [ ] iyzico/Stripe kapora tahsilatı entegrasyonu.
- [ ] SMTP/SMS hatırlatma worker'ı.
- [ ] Google Calendar/Meet senkronizasyonu.
