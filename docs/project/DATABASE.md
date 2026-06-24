# Veritabanı — MeetCadence (PostgreSQL + Prisma)

## Enum'lar
- `UserRole`: admin, editor, analyst, viewer
- `PlanTier`: free, pro, business
- `EventTypeStatus`: draft, active, closed
- `LocationType`: in_person, phone, video, google_meet, custom
- `SchedulingType`: solo, round_robin, collective
- `QuestionType`: short_text, long_text, email, phone, number, single_choice, multiple_choice, dropdown, file_upload, payment
- `BookingStatus`: pending, confirmed, cancelled, completed, no_show
- `FunnelStage`: viewed, slot_selected, details, confirmed

## Tablolar
- **User**: kimlik; `email` unique; `role`. → TeamMember, EventType (creator), AuditLog.
- **Organization**: `slug` unique; plan/limit alanları (`maxEventTypes`, `monthlyBookingLimit`,
  `bookingCredits`, `bookingsThisMonth`), `timezone`, `brandingRemoved`, `analyticsEnabled`.
- **TeamMember**: Org ↔ User köprüsü (`@@unique([organizationId, userId])`), `role`.
- **EventType**: bookable randevu türü. Planlama alanları (`durationMin`, `slotIntervalMin`,
  `bufferBeforeMin/AfterMin`, `minNoticeHours`, `dailyLimit`, `schedulingType`, `locationType`,
  `requiresDeposit`, `depositAmount`, `reminderHours`), KVKK alanları, `slug` unique, `bookingCount`.
- **EventTypeAssignment**: EventType ↔ TeamMember (`@@unique([eventTypeId, teamMemberId])`) — round-robin havuzu.
- **AvailabilityRule**: EventType haftalık uygunluk (`dayOfWeek`, `startMinutes`, `endMinutes`).
- **Question**: EventType intake sorusu (`type`, `position`, `options` JSON-string, `required`).
- **Booking**: randevu. `eventTypeId`, `status`, davetli alanları, `startsAt`/`endsAt`, `location`,
  `assignedMemberId?`, `depositPaid`, `anonymized`, `kvkkConsent`, `source`, `metadata`.
- **BookingAnswer**: Booking ↔ Question yanıt değeri.
- **FunnelEvent**: EventType huni olayı (`stage`, `sessionId`).
- **AuditLog**: KVKK değiştirilemez iz (`action`, `entityType`, `entityId`, `metadata`).

## Silme Davranışı
- Org silinince EventType/TeamMember/AuditLog cascade.
- EventType silinince AvailabilityRule/Question/Booking/Assignment/FunnelEvent cascade.
- Booking silinince BookingAnswer cascade; `assignedMember` SetNull.

## Migration & Seed
- `prisma/migrations/20260624120000_init/migration.sql` (from-empty diff ile üretildi).
- `prisma db seed` idempotent (upsert): Atlas Danışmanlık org, 4 kullanıcı/ekip, 3 etkinlik türü
  (tanışma/strateji-round-robin-kapora/hukuki-taslak), uygunluk kuralları, intake soruları,
  6 randevu (geçmiş+gelecek, çeşitli durum), funnel olayları, denetim kayıtları.
- Demo: `demo@randevumerkezi.com.tr` / `demo123456`.
