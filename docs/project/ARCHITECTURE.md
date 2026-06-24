# Mimari — MeetCadence

## Genel Bakış
- **Backend:** NestJS 10 + Prisma 5 + PostgreSQL. Global prefix `/api`, port **4965**.
- **Frontend:** Next.js 14 (App Router) + TypeScript + Tailwind + shadcn/ui, port **3965**.
- **Kimlik:** JWT (Passport). CORS wildcard (`origin: '*'`) — `main.ts` en üstte.

## Backend Modülleri (`backend/src`)
| Modül | Sorumluluk |
|-------|-----------|
| `auth` | Kayıt/giriş (POST /auth/login → `@HttpCode(200)`), JWT strateji & guard |
| `organizations` | Organizasyon CRUD, plan/limit alanları |
| `team-members` | Ekip üyeleri & roller |
| `event-types` | Etkinlik türü CRUD, çoğaltma, yayın durumu, **ekip ataması** (PUT /event-types/:id/assignments) |
| `availability` | Haftalık uygunluk kuralları (gün/başlangıç-bitiş dakika) |
| `questions` | Davetli intake soruları (premium tip kapısı) |
| `bookings` | Randevu listeleme/detay, durum güncelleme, **huni**, CSV export, **anonimleştirme** |
| `public` | Auth'suz: etkinlik getir, **slot hesaplama**, huni izleme, **randevu oluşturma** |
| `dashboard` | İstatistik + analitik (huni/no-show, plan kapılı) |
| `settings` | Plan kataloğu, kullanım, kredi cüzdanı |
| `audit-logs` | KVKK değiştirilemez denetim izi |
| `health` | GET /api/health |

## Veri Modeli (Prisma) — İlişkiler
- `Organization` 1—N `EventType`, `TeamMember`, `AuditLog`. Plan alanları: `maxEventTypes`,
  `monthlyBookingLimit`, `bookingCredits`, `bookingsThisMonth`, `timezone`.
- `EventType` 1—N `AvailabilityRule`, `Question`, `Booking`, `EventTypeAssignment`, `FunnelEvent`.
  Planlama alanları: `durationMin`, `slotIntervalMin`, `bufferBeforeMin/AfterMin`, `minNoticeHours`,
  `dailyLimit`, `schedulingType` (solo/round_robin/collective), `locationType`, `requiresDeposit`,
  `depositAmount`, `reminderHours`, KVKK alanları.
- `EventTypeAssignment` (N—N köprüsü) `EventType` ↔ `TeamMember` → round-robin havuzu.
- `Booking` N—1 `EventType`, opsiyonel N—1 `TeamMember` (`assignedMember`); 1—N `BookingAnswer`.
  Alanlar: `startsAt`, `endsAt`, `status` (BookingStatus), `inviteeName/Email/Phone`, `depositPaid`,
  `anonymized`, `kvkkConsent`.
- `FunnelEvent` N—1 `EventType`; `stage` (viewed/slot_selected/details/confirmed) + `sessionId`.
- `Question` 1—N `BookingAnswer`.

## Slot Hesaplama Algoritması (`public.service.ts`)
1. Tarihin haftagünü için `AvailabilityRule`'ları al.
2. `startMinutes`→`endMinutes` aralığını `slotIntervalMin` adımıyla tara; `durationMin` sığmalı.
3. `now + minNoticeHours`'tan önceki slotları ele.
4. Mevcut (confirmed/pending) randevularla `bufferBefore/After` genişletilmiş çakışmayı dışla.
5. `dailyLimit` doluysa boş döndür. Saatler Europe/Istanbul (+03:00) ile üretilir.

Randevu oluştururken slot yeniden doğrulanır (manipülasyona karşı), KVKK & zorunlu sorular kontrol
edilir, kredi metering uygulanır, round-robin için en az yüklü ekip üyesi atanır, `confirmed`
huni olayı yazılır.

## Frontend Yerleşimi (`frontend/src/app`)
- `/` landing, `/pricing`, `/login`, `/register`.
- `/dashboard` (panel), `/dashboard/event-types` (+`[id]` editör: Uygunluk&Ekip / Sorular / Ayarlar,
  +`[id]/bookings` huni & kayıtlar), `/dashboard/bookings`, `/dashboard/team`, `/dashboard/audit`,
  `/dashboard/settings`.
- `/r/[slug]` — herkese açık randevu sayfası (tarih→slot→bilgi→onay, huni izleme).
- `lib/api.ts` tek HTTP istemcisi; `NEXT_PUBLIC_API_URL` üzerinden. Token `meetcadence_token`.

## Tasarım Sistemi
Stitch "Architectural Emerald": HSL CSS değişkenleri (`globals.css`), Tailwind brand=emerald,
Inter + JetBrains Mono. Açık + koyu mod, WCAG AA kontrast (emerald zemin → beyaz metin).
