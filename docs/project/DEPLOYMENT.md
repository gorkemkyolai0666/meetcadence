# Dağıtım — MeetCadence

## Altyapı
- **Backend:** Railway (Nixpacks). `backend/Procfile` → `web: npm run deploy`
  (`db:migrate && db:seed && start:prod`). Tek doğruluk kaynağı.
- **Frontend:** Vercel. Framework `nextjs`, rootDirectory `frontend`.
- **DB:** Railway PostgreSQL (internal).

## Portlar
- Backend yerel: **4965** · Railway: **8080** (PORT env).
- Frontend yerel: **3965**.

## Sağlama Otomasyonu (scripts/)
- `provision-all.ts` orkestrasyon; `create-repo.js` (GH_PAT), `provision-railway.ts/.sh`, `provision-vercel.ts`.
- Railway: PostgreSQL servisine `POSTGRES_USER=meetcadence`, `POSTGRES_PASSWORD=<rastgele>`,
  `POSTGRES_DB=meetcadence`; backend servisine tek `environmentStageChanges` çağrısıyla
  `DATABASE_URL` (internal postgres), `JWT_SECRET`, `PORT=8080`, `FRONTEND_URL=https://<proj>.vercel.app`.
- Vercel: `NEXT_PUBLIC_API_URL=https://<project>-backend-production.up.railway.app/api`.

## Gizli Anahtarlar (Secrets)
Yalnızca **organizasyon düzeyinde GitHub Actions secret** olarak; repo düzeyinde YASAK; `GITHUB_`
ile başlayamaz:
- `GH_PAT`, `RAILWAY_API_TOKEN`, `VERCEL_TOKEN`, `JWT_SECRET`.
- Production aktivasyonu için ek: `IYZICO_API_KEY/SECRET`, `STRIPE_SECRET_KEY`,
  `NETGSM_USERCODE/PASSWORD`, `SMTP_*`, `GOOGLE_CALENDAR_*`.

## CI/CD (`.github/workflows/ci.yml`)
- `actions/setup-node@v4` (cache YOK), tüm install `npm install` (backend `--legacy-peer-deps`).
- Postgres servis credential'ları: `meetcadence/meetcadence123/meetcadence`.
- backend job: install → migrate+seed → build → unit test → API başlat + `tests/integration.sh`.
- frontend job: install → build (`NEXT_PUBLIC_API_URL`).
- provision job: yalnızca `main` push'ta; secret doğrulama + `npm run provision`.

## Canlı Erişim Noktaları (sağlama sonrası)
- 🌐 Frontend (Vercel): `https://meetcadence.vercel.app`
- 🎛️ Backend API (Railway): `https://meetcadence-backend-production.up.railway.app/api`
