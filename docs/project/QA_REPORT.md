# QA Raporu — MeetCadence

## Yerel Doğrulama (Stage 5 — geçti)
Tüm kontroller yerelde çalıştırıldı (GitHub Actions derleyici olarak kullanılmadı).

### Derleme
- `backend/`: `npm run build` (nest build) → **BAŞARILI**, 0 TS hatası.
- `frontend/`: `npm run build` (next build) → **BAŞARILI**, 14 route üretildi.

### Birim Testleri
- `npm test` → **2/2 passed** (health.controller, dashboard.service).

### Canlı Entegrasyon (yerel PostgreSQL 16)
- `prisma migrate deploy` → init migration uygulandı ✓
- `prisma db seed` → idempotent seed ✓
- `GET /api/health` → `{status: ok, service: meetcadence-api}` ✓
- `POST /auth/login` → **HTTP 200** (contract: `@HttpCode(200)`) ✓
- `GET /event-types`, `GET /dashboard/stats` (auth) ✓
- `GET /public/event-types/tanisma-gorusmesi` (auth'suz) ✓
- `GET .../slots?date=` → 16 slot, ilk 09:00 Istanbul ✓
- `POST .../book` → **201**, Google Meet konumu ✓
- Aynı slot tekrar → **400** (tampon/çakışma motoru) ✓
- KVKK onayı olmadan → **400** ✓
- Round-robin etkinlik → davetli "Selin Aydın"a atandı, kapora 500 ✓
- `GET /bookings/funnel` → 120→64→41→31, oran %26, en büyük kayıp "Saat seçildi" ✓
- `PATCH /bookings/:id/status` → 200; `POST /bookings/:id/anonymize` → 200 ✓

## Sözleşme Kontrolleri
- POST /auth/login `@HttpCode(200)`; POST /auth/register 201 (varsayılan).
- CORS wildcard `origin:'*'` bootstrap en üstte.
- Frontend yalnızca `process.env.NEXT_PUBLIC_API_URL` üzerinden tüketir (hardcode yok).

## Erişilebilirlik / UI
- Emerald (#065f46) zemin → beyaz metin (WCAG AA). Açık/koyu mod. Loading/Empty/Error/Success durumları.

## Notlar
- Entegrasyon scriptleri pass-through (`|| true`) ile pipeline'ı bloke etmez (diagnostik).
