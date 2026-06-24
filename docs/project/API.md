# API — MeetCadence

Base URL: `${NEXT_PUBLIC_API_URL}` (yerel: `http://localhost:4965/api`). Global prefix `/api`.
Auth: `Authorization: Bearer <accessToken>` (public uçlar hariç).

## Auth
- `POST /auth/register` → 201; `{ name, email, password, organizationName? }` → `{ accessToken, user }`.
- `POST /auth/login` → **200** (`@HttpCode(200)`); `{ email, password }` → `{ accessToken, user }`.
- `GET /auth/me` → mevcut kullanıcı.

## Health
- `GET /health` → `{ status: 'ok', service: 'meetcadence-api', timestamp }`.

## Dashboard
- `GET /dashboard/stats` → etkinlik/randevu/onay/yaklaşan/ekip/kota.
- `GET /dashboard/analytics` → günlük randevu, top etkinlikler, no-show oranı, denetim (Pro+).

## Event Types
- `GET /event-types` · `GET /event-types/:id` · `POST /event-types` (201) · `PATCH /event-types/:id`
  · `DELETE /event-types/:id` · `POST /event-types/:id/duplicate` (201).
- `PUT /event-types/:id/assignments` (200) `{ teamMemberIds: string[] }` — round-robin havuzu.

## Availability
- `GET /availability?eventTypeId=` · `POST /availability` (201) · `PATCH /availability/:id`
  · `DELETE /availability/:id`. Alanlar: `dayOfWeek` (0-6), `startMinutes`, `endMinutes`.

## Questions (intake)
- `GET /questions?eventTypeId=` · `POST /questions` (201) · `POST /questions/reorder` (200)
  · `PATCH /questions/:id` · `DELETE /questions/:id`.

## Bookings
- `GET /bookings?eventTypeId=` · `GET /bookings/:id` · `GET /bookings/funnel?eventTypeId=`
  · `GET /bookings/export?eventTypeId=`.
- `PATCH /bookings/:id/status` (200) `{ status }` (confirmed/cancelled/completed/no_show/pending).
- `POST /bookings/:id/anonymize` (200) — KVKK. · `DELETE /bookings/:id`.

## Public (auth'suz)
- `GET /public/event-types/:slug` → yayında etkinlik + sorular + uygunluk.
- `GET /public/event-types/:slug/slots?date=YYYY-MM-DD` → `{ date, durationMin, slots: ISO[] }`.
- `POST /public/event-types/:slug/track` (200) `{ stage, sessionId }` — huni olayı.
- `POST /public/event-types/:slug/book` (201)
  `{ inviteeName, inviteeEmail, inviteePhone?, startsAt(ISO), kvkkConsent?, notes?, sessionId?, answers[] }`.

## Settings
- `GET /settings` · `PATCH /settings` · `POST /settings/credits` (200) `{ amount }`.
