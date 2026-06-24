# MeetCadence — Ürün Gereksinim Dokümanı (PRD)

## 1. Özet
**MeetCadence**, Calendly'nin evrimsel bir varyantıdır: Türkiye pazarındaki danışmanlar, klinikler,
ajanslar, hukuk ve muhasebe ofisleri ile B2B satış ekipleri için tasarlanmış, KVKK uyumlu **akıllı
randevu & toplantı planlama** platformudur. Ürün, Calendly'nin temel operasyonel mekaniğini
(etkinlik türleri, uygunluk, herkese açık randevu sayfası, takvim entegrasyonu) korur; ancak üç
yüksek değerli mutasyonla onun bilinen kısıtlarını çözer.

## 2. Hedef Kitle
- Bireysel danışmanlar, koçlar, terapistler (bireysel + Pro)
- Klinikler, hukuk/muhasebe ofisleri, ajanslar (ekip planlama, no-show kritik)
- B2B satış/SDR ekipleri (round-robin lead dağıtımı)

## 3. Çözülen Çekirdek Problemler
1. **Calendly ekip planlamayı (round-robin, collective) ücretli planlara saklar.** Türkiye'deki
   küçük ekipler bu özelliğe ulaşamıyor.
2. **No-show (gelmeyen müşteri) geliri eritiyor.** Calendly'de kapora ve hatırlatma kadansı için
   ek araçlar (Stripe + Zapier + üst plan) gerekiyor.
3. **Calendly'nin analitiği zayıf ve KVKK'ya yerelleştirilmemiş.** Randevu hunisinde nerede kayıp
   yaşandığı ve veri sahibi haklarının nasıl yönetileceği belirsiz.

## 4. Üç Fonksiyonel Mutasyon (Değer Katmanı)
### Mutasyon 1 — Her planda ücretsiz ekip planlama
- Round-robin (sıralı atama) + ortak (collective) uygunluk tüm planlarda açık.
- Görsel **haftalık uygunluk ızgarası** ile gün/saat aralıkları tanımlama.
- Round-robin atama, gelecekteki randevu sayısı en az olan ekip üyesine otomatik dağıtım yapar.

### Mutasyon 2 — Yerleşik no-show koruması
- Etkinlik bazında **kapora/ön ödeme** zorunluluğu (tutar ayarlanabilir; iyzico/Stripe entegrasyon noktası hazır).
- **Hatırlatma kadansı** (kaç saat önce) ayarı; e-posta/SMS entegrasyon noktaları (`SMTP_*`, `NETGSM_*`).
- Tampon süreler (önce/sonra), minimum ön bildirim ve günlük randevu limiti.

### Mutasyon 3 — Gerçek zamanlı randevu hunisi + KVKK kasası
- Aşama bazlı huni: **görüntüleme → saat seçimi → bilgi girişi → onay** ve adım bazlı drop-off.
- KVKK veri kasası: tek tık **anonimleştirme**, değiştirilemez **denetim izi**, **saklama** politikaları.
- Davetli onay kutusu (KVKK metni etkinlik bazında özelleştirilebilir).

## 5. Kapsam (Tam Sürüm — MVP değil)
- Çok rollü kimlik doğrulama (admin/editor/analyst/viewer), JWT.
- Etkinlik türü CRUD + çoğaltma + yayın durumu (taslak/yayında/kapalı).
- Haftalık uygunluk kuralları CRUD; ekip atama yönetimi.
- Davetli intake soruları (10 tip; dosya/ön ödeme premium kapısı).
- Herkese açık randevu sayfası (`/r/[slug]`): tarih seç → slot hesaplama → bilgi → onay.
- Slot motoru: uygunluk + tampon + min. bildirim + günlük limit + çakışma kontrolü.
- Randevu yönetimi: durum (beklemede/onaylı/iptal/tamamlandı/gelmedi), CSV dışa aktarma, anonimleştirme.
- Gösterge paneli + analitik + KVKK denetim izi.
- 3 katmanlı abonelik + kullanım bazlı kredi cüzdanı.

## 6. Üç Katmanlı Monetizasyon
`docs/project/MONETIZATION.md` dosyasına bakınız. Özet:
- **Kısa vade:** Ücretsiz / Pro (₺490/ay) / Kurumsal (₺1.490/ay) abonelik katmanları.
- **Orta vade:** Aylık randevu kotası + kullanım bazlı **randevu kredisi** cüzdanı; no-show kaporası komisyonu.
- **Uzun vade:** Kurumsal ekip yönetimi, gelişmiş veri analitiği lisansı, API erişimi.

## 7. Görsel Kimlik
Stitch API canlı üretimi — **"Architectural Emerald"**: Deep Emerald (#065f46) + slate/zinc nötrleri,
Inter + JetBrains Mono, 8px köşe yarıçapı, açık-öncelikli + koyu mod. Stripe/Linear kalibresinde,
veri yoğun, oyuncaksız. Stitch proje: `projects/1212870524697237214`.

## 8. Başarı Metrikleri
- Randevu rezervasyon oranı (görüntüleme→onay) > %25.
- No-show oranı < %10 (kapora + hatırlatma ile).
- Ücretsiz→Pro dönüşümü; aktif etkinlik türü/ekip üyesi sayısı.

## 9. Demo
- Hesap: `demo@randevumerkezi.com.tr` / `demo123456`
- Herkese açık sayfa: `/r/tanisma-gorusmesi`
