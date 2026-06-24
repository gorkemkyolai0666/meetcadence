# Monetizasyon Stratejisi — MeetCadence

Calendly'nin kanıtlanmış gelir modeli (koltuk bazlı abonelik + üst plan özellik kapıları) referans
alınmış; Türkiye pazarına ₺ bazlı ve kullanım bazlı kredilerle uyarlanmıştır.

## Kısa Vade — Abonelik Katmanları (SaaS)
Kodda tam uygulanmıştır (`backend/src/settings/settings.service.ts` → `PLAN_CATALOG`).

| Katman | Fiyat | Etkinlik türü | Aylık randevu | Koltuk | Öne çıkan |
|--------|-------|---------------|---------------|--------|-----------|
| Ücretsiz | ₺0 | 3 | 150 | 1 | Round-robin + ortak planlama **ücretsiz** |
| Pro | ₺490/ay | 25 | 5.000 + kredi | 5 | Huni analitiği, no-show koruması, marka kaldırma, KVKK |
| Kurumsal | ₺1.490/ay | 500 | 100.000 | 50 | Ekip yönetimi, veri analitiği lisansı, SLA, API |

Plan değişiminde limitler/özellik bayrakları (`analyticsEnabled`, `brandingRemoved`) otomatik güncellenir.

## Orta Vade — Kullanım Bazlı Krediler & Özellik Kapıları
- Aylık randevu kotası aşılınca **randevu kredisi** cüzdanından tüketim
  (`Organization.bookingCredits`, `public.service.ts` içinde metering).
- Premium intake alanları (dosya yükleme / ön ödeme) yalnızca Pro+ (`questions.service.ts` kapısı).
- Gelişmiş analitik (huni) yalnızca Pro+ (`dashboard.service.ts` ForbiddenException kapısı).
- **No-show kaporası komisyonu:** tahsil edilen kaporadan işlem komisyonu (iyzico/Stripe entegrasyon noktası).

## Uzun Vade — Kurumsal & Veri Lisansı
- Çoklu ekip/organizasyon yönetimi, rol bazlı erişim (admin/editor/analyst/viewer mevcut).
- Anonimleştirilmiş randevu/huni verisinden sektör benchmark analitiği lisansı.
- API erişimi + webhook'lar (roadmap).

## Harici Entegrasyon Noktaları (Production Aktivasyonu)
`backend/.env.example` içinde tanımlı; production'da sağlanmalı:
- `IYZICO_API_KEY` / `IYZICO_SECRET_KEY` — kapora/ön ödeme tahsilatı (orta vade).
- `STRIPE_SECRET_KEY` — uluslararası kapora alternatifi.
- `NETGSM_USERCODE` / `NETGSM_PASSWORD` — SMS hatırlatma kadansı.
- `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` — randevu onay & hatırlatma e-postaları.
- `GOOGLE_CALENDAR_CLIENT_ID` / `GOOGLE_CALENDAR_SECRET` — takvim/Meet senkronizasyonu (uzun vade).

> **TERMINAL BİLDİRİMİ:** Tam production aktivasyonu için yukarıdaki credential'lar organizasyon
> düzeyinde GitHub Actions secret olarak (repo düzeyinde DEĞİL) sağlanmalıdır. Secret adları
> `GITHUB_` ile başlamamalıdır.
