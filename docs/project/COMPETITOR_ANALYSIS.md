# Rekabet Analizi — MeetCadence vs. Calendly

## Hedef Titan: Calendly
Calendly, küresel randevu/toplantı planlamada pazar lideri (10M+ kullanıcı). Çekirdek mekaniği:
etkinlik türleri, uygunluk kuralları, herkese açık planlama sayfası, takvim entegrasyonları,
round-robin/collective ekip planlama, hatırlatmalar.

## Calendly'nin Bilinen Kısıtları (Saldırı Yüzeyi)
| Kısıt | Etki | MeetCadence yanıtı |
|------|------|--------------------|
| Round-robin & collective **ücretli** (Teams $16/koltuk/ay) | Küçük TR ekipleri erişemiyor | **Her planda ücretsiz** ekip planlama + görsel uygunluk ızgarası |
| No-show için kapora **yok** (Stripe + üst plan + manuel) | Kaçırılan gelir | **Yerleşik kapora + hatırlatma kadansı** (iyzico/SMS noktaları) |
| Analitik zayıf, huni yok | Optimizasyon körlüğü | **Aşama bazlı dönüşüm hunisi** + drop-off |
| KVKK'ya yerelleşmemiş | TR uyum riski | **KVKK kasası**: anonimleştirme + denetim izi + saklama |
| Fiyat USD bazlı, kur riski | TR için pahalı | **₺ bazlı** Pro ₺490 / Kurumsal ₺1.490 |

## Doğrudan Rakipler
- **Calendly** — global lider; ekip & no-show özellikleri pahalı.
- **Cal.com** — açık kaynak; teknik kurulum gerektirir, KVKK yerelleştirmesi yok.
- **SimplyMeet / YouCanBookMe** — uygun fiyatlı ama analitik & TR uyumu zayıf.
- **Yerel (Türkiye):** sektöre özel randevu yazılımları (kuaför/klinik) — yatay/genel amaçlı değil.

## Konumlandırma
MeetCadence = **"Calendly'nin ekip + no-show + KVKK'yı ücretsiz/yerleşik yaptığı, ₺ bazlı Türkiye
sürümü."** Yatay (her profesyonel) ama Türkiye'ye derinlemesine yerelleştirilmiş.

## Matematiksel Rekabet Avantajı
- Calendly Teams: round-robin için **$16/koltuk/ay** (~₺560). 5 koltuklu ekipte ~₺2.800/ay.
- MeetCadence Pro: **₺490/ay (5 koltuk dahil)** + round-robin ücretsiz → ekip için **~%80 maliyet avantajı**.
- No-show koruması Calendly'de Stripe+Zapier+üst plan; MeetCadence'te dahil → araç konsolidasyonu.

→ **VALIDATION: Net, doğrulanmış, yüksek değerli pazar varyasyonu mevcut.**
