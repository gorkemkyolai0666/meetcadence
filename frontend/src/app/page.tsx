import Link from 'next/link';
import {
  CalendarClock, Users, ShieldCheck, BarChart3, ArrowRight,
  Check, Sparkles, Zap, Globe,
} from 'lucide-react';

const mutations = [
  {
    icon: Users,
    title: 'Her planda ücretsiz ekip planlama',
    desc: 'Calendly round-robin ve ortak (collective) randevuyu pahalı ekip planlarına saklar. MeetCadence’te görsel haftalık uygunluk ızgarası ve ekip ataması ücretsiz planda bile açık.',
  },
  {
    icon: ShieldCheck,
    title: 'Yerleşik no-show koruması',
    desc: 'Kapora/ön ödeme ve otomatik hatırlatma kadansı kutudan çıkar çıkmaz hazır. Calendly’de bunun için ek araçlar ve üst plan gerekir.',
  },
  {
    icon: BarChart3,
    title: 'Gerçek zamanlı randevu hunisi',
    desc: 'Görüntüleme → saat seçimi → bilgi → onay. Hangi adımda kaç kişi bıraktı? KVKK uyumlu veri kasası ile birlikte.',
  },
];

const features = [
  'Sınırsız randevu saati', 'Round-robin & ortak planlama', 'Açık/Koyu tema',
  'Kapora & ön ödeme alanları', 'Ekip rolleri', 'Marka kaldırma',
  'Etkinlik çoğaltma', 'CSV dışa aktarma', 'Mobil uyumlu',
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-brand-glow">
              <CalendarClock className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-extrabold tracking-tight">MeetCadence</span>
          </div>
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground sm:flex">
            <a href="#ozellikler" className="hover:text-foreground">Özellikler</a>
            <Link href="/pricing" className="hover:text-foreground">Fiyatlandırma</Link>
            <Link href="/login" className="hover:text-foreground">Giriş</Link>
          </nav>
          <Link href="/register" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-brand-deep">
            Ücretsiz Başla <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <section className="hero-mesh">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Calendly’ye Türkiye’den güçlü alternatif
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
              Akıllı randevu planlama,<br />
              <span className="bg-brand-gradient bg-clip-text text-transparent">daha az boş koltuk</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              Ücretsiz ekip planlama, yerleşik no-show koruması ve gerçek zamanlı randevu hunisi ile
              danışmanlık, klinik ve ajansların takvimini dolu tutan KVKK uyumlu randevu motoru.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/register" className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-brand-glow transition-colors hover:bg-brand-deep">
                Ücretsiz hesap aç <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/r/tanisma-gorusmesi" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-6 py-3 text-base font-semibold text-foreground transition-colors hover:bg-muted">
                Canlı randevu sayfası <Globe className="h-4 w-4" />
              </Link>
            </div>
            <p className="mt-4 font-mono text-xs text-muted-foreground">Kredi kartı gerekmez · Ücretsiz planda 3 etkinlik & aylık 150 randevu</p>
          </div>
        </div>
      </section>

      <section id="ozellikler" className="mx-auto max-w-6xl px-4 py-16">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight">Orijinalini geride bırakan 3 mutasyon</h2>
          <p className="mt-3 text-muted-foreground">Calendly’nin temel kısıtlarını çözmek için tasarlandı.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {mutations.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.title} className="surface-card p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-sky/15 px-3 py-1 text-xs font-semibold text-sky-ink">
                <Zap className="h-3.5 w-3.5" /> Hepsi dahil
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight">Tek platform, eksiksiz araç seti</h2>
              <p className="mt-3 text-muted-foreground">
                Etkinlik kurmaktan uygunluk yönetimine, ekip atamasından analitiğe ve KVKK uyumuna kadar her şey kutudan çıkar çıkmaz hazır.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {features.map((f) => (
                <div key={f} className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-sm">
                  <Check className="h-4 w-4 shrink-0 text-success" /> {f}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="font-display text-3xl font-bold tracking-tight">Bugün ilk etkinlik türünüzü yayınlayın</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Saniyeler içinde kayıt olun, haftalık uygunluğunuzu tanımlayın ve randevuların gerçek zamanlı akışını izleyin.
        </p>
        <Link href="/register" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-brand-glow transition-colors hover:bg-brand-deep">
          Ücretsiz başla <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-primary" />
            <span>© 2026 MeetCadence · Türkiye’de tasarlandı</span>
          </div>
          <div className="flex gap-5">
            <Link href="/pricing" className="hover:text-foreground">Fiyatlandırma</Link>
            <Link href="/login" className="hover:text-foreground">Giriş</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
