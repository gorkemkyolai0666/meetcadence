'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  ArrowRight, ArrowLeft, Check, CheckCircle2, CalendarClock, Loader2, Clock, MapPin,
  CreditCard, ShieldCheck,
} from 'lucide-react';

interface Question {
  id: string; type: string; title: string; description: string; placeholder: string;
  required: boolean; position: number; options: string;
}
interface PublicEventType {
  id: string; title: string; description: string; slug: string; color: string;
  durationMin: number; locationType: string; locationDetail: string;
  welcomeMessage: string; confirmationMessage: string;
  requiresDeposit: boolean; depositAmount: number;
  kvkkRequired: boolean; kvkkConsentText: string;
  organization: { name: string; brandingRemoved: boolean };
  questions: Question[];
}
interface BookResult {
  startsAt: string; endsAt: string; location: string; assignedTo: string | null;
  requiresDeposit: boolean; depositAmount: number; confirmationMessage: string; color: string;
}

const API = process.env.NEXT_PUBLIC_API_URL;
const LOC: Record<string, string> = {
  in_person: 'Yüz yüze', phone: 'Telefon', video: 'Video görüşme', google_meet: 'Google Meet', custom: 'Özel',
};

function localDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function PublicBookingPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [et, setEt] = useState<PublicEventType | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sessionId] = useState(() => Math.random().toString(36).slice(2));

  const [stage, setStage] = useState<'date' | 'details' | 'done'>('date');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [slots, setSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string>('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState<BookResult | null>(null);

  const track = useCallback((s: string) => {
    if (!API) return;
    fetch(`${API}/public/event-types/${slug}/track`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: s, sessionId }),
    }).catch(() => {});
  }, [slug, sessionId]);

  useEffect(() => {
    if (!API) { setLoadError('NEXT_PUBLIC_API_URL yapılandırılmamış'); setLoading(false); return; }
    fetch(`${API}/public/event-types/${slug}`)
      .then(async (r) => {
        if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.message || 'Etkinlik yüklenemedi'); }
        return r.json();
      })
      .then((d: PublicEventType) => { setEt(d); track('viewed'); })
      .catch((e) => setLoadError(e instanceof Error ? e.message : 'Hata'))
      .finally(() => setLoading(false));
  }, [slug, track]);

  const accent = et?.color || '#0e9f6e';

  const days = useMemo(() => {
    const out: Date[] = [];
    const today = new Date();
    for (let i = 0; i < 21; i += 1) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      out.push(d);
    }
    return out;
  }, []);

  const pickDate = async (d: Date) => {
    const ds = localDateStr(d);
    setSelectedDate(ds);
    setSelectedSlot('');
    setSlotsLoading(true);
    try {
      const r = await fetch(`${API}/public/event-types/${slug}/slots?date=${ds}`);
      const data = await r.json();
      setSlots(r.ok ? (data.slots ?? []) : []);
    } catch { setSlots([]); }
    finally { setSlotsLoading(false); }
  };

  const pickSlot = (iso: string) => {
    setSelectedSlot(iso);
    track('slot_selected');
  };

  const goDetails = () => {
    if (!selectedSlot) return;
    track('details');
    setStage('details');
  };

  const setAnswer = (qid: string, v: string) => setAnswers((a) => ({ ...a, [qid]: v }));

  const submit = async () => {
    if (!et) return;
    if (!name.trim() || !email.trim()) { setSubmitError('Ad ve e-posta zorunludur.'); return; }
    if (et.kvkkRequired && !consent) { setSubmitError('KVKK onayı zorunludur.'); return; }
    for (const q of et.questions) {
      if (q.required && !(answers[q.id] ?? '').trim()) { setSubmitError(`"${q.title}" alanı zorunludur.`); return; }
    }
    setSubmitting(true); setSubmitError('');
    try {
      const res = await fetch(`${API}/public/event-types/${slug}/book`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inviteeName: name, inviteeEmail: email, inviteePhone: phone || undefined,
          startsAt: selectedSlot, kvkkConsent: consent, sessionId, source: 'web',
          answers: Object.entries(answers).map(([questionId, value]) => ({ questionId, value })),
        }),
      });
      if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.message || 'Randevu oluşturulamadı'); }
      const data = await res.json();
      setResult(data as BookResult);
      setStage('done');
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Randevu oluşturulamadı');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }
  if (loadError || !et) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="surface-card max-w-md p-8 text-center">
          <h1 className="font-display text-xl font-bold">Randevu sayfası kullanılamıyor</h1>
          <p className="mt-2 text-sm text-muted-foreground">{loadError ?? 'Bu etkinlik bulunamadı veya yayında değil.'}</p>
        </div>
      </div>
    );
  }

  const fmtSlot = (iso: string) => new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const fmtFull = (iso: string) => new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

  return (
    <div className="min-h-screen bg-background" style={{ ['--accent' as string]: accent }}>
      <div className="mx-auto grid w-full max-w-5xl gap-6 px-5 py-10 lg:grid-cols-[340px_1fr]">
        {/* Sol panel — etkinlik özeti */}
        <aside className="surface-card h-fit p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl text-white" style={{ backgroundColor: accent }}>
            <CalendarClock className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">{et.organization.name}</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight">{et.title}</h1>
          {(et.welcomeMessage || et.description) && (
            <p className="mt-3 text-sm text-muted-foreground">{et.welcomeMessage || et.description}</p>
          )}
          <div className="mt-5 space-y-2.5 text-sm">
            <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-muted-foreground" /> {et.durationMin} dakika</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" /> {LOC[et.locationType]}{et.locationDetail ? ` · ${et.locationDetail}` : ''}</p>
            {et.requiresDeposit && (
              <p className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-muted-foreground" /> {et.depositAmount} ₺ kapora ile yer garantisi</p>
            )}
          </div>
          {selectedSlot && stage !== 'done' && (
            <div className="mt-5 rounded-lg border px-3 py-2.5 text-sm" style={{ borderColor: accent, backgroundColor: `${accent}10` }}>
              <p className="font-medium">Seçilen zaman</p>
              <p className="text-muted-foreground">{fmtFull(selectedSlot)}</p>
            </div>
          )}
        </aside>

        {/* Sağ panel */}
        <main className="surface-card p-6">
          {stage === 'date' && (
            <div>
              <h2 className="font-display text-lg font-semibold">Tarih & saat seçin</h2>
              <p className="mt-1 text-sm text-muted-foreground">Size uygun bir gün ve ardından bir saat seçin.</p>

              <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
                {days.map((d) => {
                  const ds = localDateStr(d);
                  const active = ds === selectedDate;
                  return (
                    <button
                      key={ds}
                      onClick={() => pickDate(d)}
                      className="flex min-w-[60px] flex-col items-center rounded-lg border px-3 py-2 text-sm transition-all"
                      style={active ? { borderColor: accent, backgroundColor: `${accent}14`, color: accent } : { borderColor: 'hsl(var(--border))' }}
                    >
                      <span className="text-[11px] uppercase">{new Intl.DateTimeFormat('tr-TR', { weekday: 'short' }).format(d)}</span>
                      <span className="font-mono text-base font-semibold">{d.getDate()}</span>
                      <span className="text-[10px] text-muted-foreground">{new Intl.DateTimeFormat('tr-TR', { month: 'short' }).format(d)}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5">
                {!selectedDate ? (
                  <p className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">Devam etmek için bir gün seçin.</p>
                ) : slotsLoading ? (
                  <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                ) : slots.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">Bu gün için uygun saat yok. Başka bir gün deneyin.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {slots.map((iso) => {
                      const active = iso === selectedSlot;
                      return (
                        <button
                          key={iso}
                          onClick={() => pickSlot(iso)}
                          className="rounded-lg border py-2.5 text-center font-mono text-sm font-medium transition-all"
                          style={active ? { borderColor: accent, backgroundColor: accent, color: '#fff' } : { borderColor: 'hsl(var(--border))' }}
                        >
                          {fmtSlot(iso)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {selectedSlot && (
                <button onClick={goDetails} className="mt-6 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white" style={{ backgroundColor: accent }}>
                  Devam et <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          {stage === 'details' && (
            <div>
              <h2 className="font-display text-lg font-semibold">Bilgilerinizi girin</h2>
              <p className="mt-1 text-sm text-muted-foreground">{fmtFull(selectedSlot)}</p>
              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium" htmlFor="name">Ad Soyad <span className="text-destructive">*</span></label>
                  <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="input-field" placeholder="Adınız Soyadınız" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium" htmlFor="email">E-posta <span className="text-destructive">*</span></label>
                    <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="ornek@eposta.com" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium" htmlFor="phone">Telefon</label>
                    <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" placeholder="05XX XXX XX XX" />
                  </div>
                </div>

                {et.questions.map((q) => (
                  <div key={q.id}>
                    <label className="mb-1.5 block text-sm font-medium">{q.title}{q.required && <span className="text-destructive"> *</span>}</label>
                    {q.description && <p className="mb-1.5 text-xs text-muted-foreground">{q.description}</p>}
                    <QuestionField q={q} value={answers[q.id] ?? ''} onChange={(v) => setAnswer(q.id, v)} accent={accent} />
                  </div>
                ))}

                {et.requiresDeposit && (
                  <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                    <CreditCard className="mr-1.5 inline h-4 w-4" /> {et.depositAmount} ₺ kapora yayın ortamında iyzico/Stripe ile tahsil edilir. Demo modunda randevu doğrudan oluşturulur.
                  </div>
                )}

                {et.kvkkRequired && (
                  <label className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-3 text-sm">
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-input" style={{ accentColor: accent }} />
                    <span>{et.kvkkConsentText}</span>
                  </label>
                )}
              </div>

              {submitError && <p className="mt-3 text-sm text-destructive">{submitError}</p>}

              <div className="mt-6 flex items-center gap-3">
                <button onClick={() => setStage('date')} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted">
                  <ArrowLeft className="h-4 w-4" /> Geri
                </button>
                <button onClick={submit} disabled={submitting} className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60" style={{ backgroundColor: accent }}>
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Randevuyu onayla
                </button>
              </div>
            </div>
          )}

          {stage === 'done' && result && (
            <div className="py-6 text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full text-white" style={{ backgroundColor: accent }}>
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight">{result.confirmationMessage}</h1>
              <div className="mx-auto mt-5 max-w-sm space-y-2 rounded-lg border border-border bg-muted/30 p-4 text-left text-sm">
                <p className="flex items-center gap-2"><CalendarClock className="h-4 w-4 text-muted-foreground" /> {fmtFull(result.startsAt)}</p>
                <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" /> {result.location || LOC[et.locationType]}</p>
                {result.assignedTo && <p className="flex items-center gap-2"><Check className="h-4 w-4 text-muted-foreground" /> Danışman: {result.assignedTo}</p>}
                {result.requiresDeposit && <p className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-muted-foreground" /> Kapora: {result.depositAmount} ₺</p>}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">Onay ve hatırlatma e-postası {email} adresine gönderilecek.</p>
            </div>
          )}
        </main>
      </div>

      <footer className="border-t border-border py-4 text-center">
        {et.organization.brandingRemoved ? (
          <p className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" /> KVKK uyumlu randevu</p>
        ) : (
          <a href="/" className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground">
            <CalendarClock className="h-3.5 w-3.5" /> MeetCadence ile oluşturuldu
          </a>
        )}
      </footer>
    </div>
  );
}

function QuestionField({ q, value, onChange, accent }: { q: Question; value: string; onChange: (v: string) => void; accent: string }) {
  let opts: string[] = [];
  try { opts = JSON.parse(q.options) as string[]; } catch { opts = []; }

  if (q.type === 'long_text') {
    return <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={q.placeholder} rows={3} className="input-field h-auto resize-y" />;
  }
  if (q.type === 'single_choice' || q.type === 'dropdown') {
    return (
      <div className="space-y-2">
        {opts.map((o) => {
          const active = value === o;
          return (
            <button key={o} type="button" onClick={() => onChange(o)} className="flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-left text-sm font-medium transition-all"
              style={active ? { borderColor: accent, backgroundColor: `${accent}14`, color: accent } : { borderColor: 'hsl(var(--border))' }}>
              {o} {active && <Check className="h-4 w-4" />}
            </button>
          );
        })}
      </div>
    );
  }
  if (q.type === 'multiple_choice') {
    const selected = value ? value.split('|') : [];
    const toggle = (o: string) => {
      const next = selected.includes(o) ? selected.filter((s) => s !== o) : [...selected, o];
      onChange(next.join('|'));
    };
    return (
      <div className="space-y-2">
        {opts.map((o) => {
          const active = selected.includes(o);
          return (
            <button key={o} type="button" onClick={() => toggle(o)} className="flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-left text-sm font-medium transition-all"
              style={active ? { borderColor: accent, backgroundColor: `${accent}14`, color: accent } : { borderColor: 'hsl(var(--border))' }}>
              {o} {active && <Check className="h-4 w-4" />}
            </button>
          );
        })}
      </div>
    );
  }
  const inputType = q.type === 'email' ? 'email' : q.type === 'phone' ? 'tel' : q.type === 'number' ? 'number' : 'text';
  return <input type={inputType} value={value} onChange={(e) => onChange(e.target.value)} placeholder={q.placeholder} className="input-field" />;
}
