import Link from 'next/link';
import { CalendarClock, Check, ArrowLeft } from 'lucide-react';

const plans = [
  {
    tier: 'free',
    name: 'Ücretsiz',
    price: '₺0',
    period: '/ay',
    desc: 'Bireysel danışmanlar ve ilk denemeler için',
    cta: 'Ücretsiz başla',
    highlight: false,
    features: [
      '3 etkinlik türü',
      'Aylık 150 randevu',
      'Round-robin & ortak ekip planlama (ücretsiz!)',
      'Haftalık uygunluk ızgarası',
      'KVKK onay kutusu',
      '1 koltuk',
    ],
  },
  {
    tier: 'pro',
    name: 'Pro',
    price: '₺490',
    period: '/ay',
    desc: 'Büyüyen ekipler ve işletmeler',
    cta: 'Pro’ya geç',
    highlight: true,
    features: [
      '25 etkinlik türü',
      'Aylık 5.000 randevu + kredi paketleri',
      'Randevu dönüşüm hunisi analitiği',
      'No-show koruması: kapora & hatırlatma',
      'Marka kaldırma',
      'KVKK denetim izi & anonimleştirme',
      '5 koltuk',
    ],
  },
  {
    tier: 'business',
    name: 'Kurumsal',
    price: '₺1.490',
    period: '/ay',
    desc: 'Yüksek hacim ve uyumluluk',
    cta: 'Satışla görüş',
    highlight: false,
    features: [
      '500 etkinlik türü',
      'Aylık 100.000 randevu',
      'Ekip yönetimi & roller',
      'Gelişmiş veri analitiği lisansı',
      'Öncelikli destek & SLA',
      'API erişimi (yakında)',
      '50 koltuk',
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-white"><CalendarClock className="h-5 w-5" /></div>
            <span className="font-display text-xl font-extrabold">MeetCadence</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Ana sayfa
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h1 className="font-display text-4xl font-extrabold tracking-tight">Şeffaf, ölçeklenebilir fiyatlandırma</h1>
          <p className="mt-3 text-muted-foreground">
            Ücretsiz başlayın, ihtiyaç duydukça yükseltin. Kullanım bazlı randevu kredileri ile esnek kalın.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.tier}
              className={
                p.highlight
                  ? 'surface-card-accent relative flex flex-col p-7'
                  : 'surface-card flex flex-col p-7'
              }
            >
              {p.highlight && (
                <span className="absolute -top-3 left-7 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                  En popüler
                </span>
              )}
              <h2 className="font-display text-xl font-bold">{p.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
              <div className="mt-5 flex items-end gap-1">
                <span className="font-display text-4xl font-extrabold tracking-tight">{p.price}</span>
                <span className="mb-1 text-sm text-muted-foreground">{p.period}</span>
              </div>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className={
                  p.highlight
                    ? 'mt-7 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-brand-deep'
                    : 'mt-7 inline-flex items-center justify-center rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted'
                }
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="mt-10 text-center text-sm text-muted-foreground">
          Tüm planlar KVKK uyumludur. Fiyatlara KDV dahil değildir. İstediğiniz zaman iptal edebilirsiniz.
        </p>
      </div>
    </div>
  );
}
