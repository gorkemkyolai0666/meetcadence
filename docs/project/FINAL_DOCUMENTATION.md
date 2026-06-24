# Final Dokümantasyon — MeetCadence

## Ürün
**MeetCadence** — Calendly'nin evrimsel varyantı; Türkiye için KVKK uyumlu akıllı randevu & toplantı
planlama platformu. Üç mutasyon: (1) her planda ücretsiz ekip planlama (round-robin + collective),
(2) yerleşik no-show koruması (kapora + hatırlatma kadansı), (3) gerçek zamanlı randevu dönüşüm
hunisi + KVKK veri kasası.

## Teknoloji
- Backend: NestJS 10 + Prisma 5 + PostgreSQL, `/api`, port 4965.
- Frontend: Next.js 14 (App Router) + TS + Tailwind + shadcn/ui, port 3965.
- Tasarım: Stitch "Architectural Emerald" (Deep Emerald + Slate, Inter + JetBrains Mono).

## Yapı Kararları (özet)
- Şema scheduling alanına yeniden modellendi: Form→EventType, Response→Booking, LogicJump→
  AvailabilityRule; Question intake sorusu olarak korundu; EventTypeAssignment & FunnelEvent eklendi.
- Slot motoru sunucu tarafında, Europe/Istanbul (+03:00) ile; randevu oluştururken slot yeniden
  doğrulanır (güvenlik). Round-robin en az yüklü ekip üyesini atar.
- Monetizasyon kodda tam: plan kataloğu, kota + kredi metering, premium özellik kapıları.

## Doğrulama
Backend build ✓, 2/2 unit ✓, frontend build (14 route) ✓, canlı PostgreSQL entegrasyonu (login-200,
slots, book-201, çakışma-400, KVKK-400, round-robin atama, funnel, durum, anonimleştirme) ✓.
Ayrıntı: `QA_REPORT.md`.

## Canlı Erişim (sağlama sonrası)
- 🌐 Frontend (Vercel): `https://meetcadence.vercel.app`
- 🎛️ Backend API (Railway): `https://meetcadence-backend-production.up.railway.app/api`
- Demo: `demo@randevumerkezi.com.tr` / `demo123456` · Public: `/r/tanisma-gorusmesi`

## Production Aktivasyon Gereksinimleri (Tokenlar)
`MONETIZATION.md` ve `backend/.env.example`: `IYZICO_*`/`STRIPE_SECRET_KEY` (kapora),
`NETGSM_*`/`SMTP_*` (hatırlatma), `GOOGLE_CALENDAR_*` (takvim). Yalnızca organizasyon düzeyinde
GitHub Actions secret olarak sağlanmalı.
