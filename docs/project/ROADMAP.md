# Yol Haritası — MeetCadence

## Faz 0 — MVP (Tamamlandı ✅)
- Çok rollü auth, organizasyon, ekip yönetimi.
- Etkinlik türü CRUD + çoğaltma + yayın durumu.
- Haftalık uygunluk ızgarası + round-robin/collective ekip ataması (tüm planlarda ücretsiz).
- Slot motoru (tampon, min. bildirim, günlük limit, çakışma).
- Herkese açık randevu sayfası (`/r/[slug]`): tarih→slot→bilgi→onay.
- No-show koruması: kapora alanı + hatırlatma kadansı ayarı.
- Randevu dönüşüm hunisi + KVKK kasası (anonimleştirme, denetim izi, saklama).
- 3 katmanlı abonelik + kredi cüzdanı.
- Stitch "Architectural Emerald" tasarım, açık/koyu mod.

## Faz 1 — Ödeme & Bildirim Entegrasyonları
- iyzico/Stripe ile gerçek kapora tahsilatı (`requiresDeposit` akışı).
- SMTP e-posta + NetGSM SMS hatırlatma kadansı (cron/worker).
- ICS/Google Calendar/Outlook senkronizasyonu + Google Meet link üretimi.

## Faz 2 — Gelişmiş Planlama
- Çoklu uygunluk takvimi (kişi bazlı), tatil/istisna günleri.
- Grup etkinlikleri (webinar, sınıf) ve kapasiteli slotlar.
- Zaman dilimi otomatik algılama (davetli tarafı).

## Faz 3 — Kurumsal & Veri
- Çoklu organizasyon, gelişmiş roller & SSO.
- Sektör benchmark analitiği lisansı (anonimleştirilmiş veri).
- Public API + webhook'lar; Zapier/Make konnektörleri.

## Faz 4 — AI
- Akıllı en uygun saat önerisi (no-show riskine göre).
- Otomatik takip/yeniden planlama asistanı.
