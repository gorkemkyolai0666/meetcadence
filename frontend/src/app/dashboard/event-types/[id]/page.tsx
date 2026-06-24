'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft, Plus, Trash2, ChevronUp, ChevronDown, CalendarRange, Settings2,
  ListChecks, ExternalLink, Save, Eye, Users,
} from 'lucide-react';
import { api } from '@/lib/api';
import { label, minutesToHHMM, hhmmToMinutes, WEEKDAYS } from '@/lib/utils';
import { useToast } from '@/lib/toast-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label as FieldLabel } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner, ErrorState } from '@/components/states';

const QUESTION_TYPES = [
  'short_text', 'long_text', 'email', 'phone', 'number',
  'single_choice', 'multiple_choice', 'dropdown', 'file_upload', 'payment',
];
const CHOICE_TYPES = ['single_choice', 'multiple_choice', 'dropdown'];
const LOCATION_TYPES = ['video', 'google_meet', 'phone', 'in_person', 'custom'];
const SCHEDULING_TYPES = ['solo', 'round_robin', 'collective'];

interface Question {
  id: string; type: string; title: string; description: string; placeholder: string;
  required: boolean; position: number; options: string;
}
interface AvailabilityRule { id: string; dayOfWeek: number; startMinutes: number; endMinutes: number; }
interface Assignment { id: string; teamMemberId: string; teamMember: { user: { name: string } }; }
interface EventTypeData {
  id: string; title: string; description: string; slug: string; status: string;
  color: string; durationMin: number; locationType: string; locationDetail: string;
  schedulingType: string; bufferBeforeMin: number; bufferAfterMin: number; minNoticeHours: number;
  dailyLimit: number; slotIntervalMin: number; requiresDeposit: boolean; depositAmount: number;
  reminderHours: number; welcomeMessage: string; confirmationMessage: string;
  kvkkRequired: boolean; kvkkConsentText: string;
  questions: Question[]; availabilityRules: AvailabilityRule[]; assignments: Assignment[];
  organization: { planTier?: string };
}
interface TeamMember { id: string; user: { name: string; email: string } }

type Tab = 'questions' | 'availability' | 'settings';

export default function EventTypeBuilderPage() {
  const params = useParams();
  const id = params.id as string;
  const { toast } = useToast();
  const [data, setData] = useState<EventTypeData | null>(null);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<Tab>('availability');
  const [savingMeta, setSavingMeta] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const [et, tm] = await Promise.all([api.eventTypes.get(id), api.team.list().catch(() => [])]);
      setData(et as EventTypeData);
      setTeam(tm as TeamMember[]);
    } catch { setError(true); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const patch = (updates: Partial<EventTypeData>) => setData((f) => (f ? { ...f, ...updates } : f));

  const saveMeta = async () => {
    if (!data) return;
    setSavingMeta(true);
    try {
      await api.eventTypes.update(id, {
        title: data.title, description: data.description, color: data.color,
        durationMin: Number(data.durationMin), locationType: data.locationType, locationDetail: data.locationDetail,
        schedulingType: data.schedulingType, bufferBeforeMin: Number(data.bufferBeforeMin),
        bufferAfterMin: Number(data.bufferAfterMin), minNoticeHours: Number(data.minNoticeHours),
        dailyLimit: Number(data.dailyLimit), slotIntervalMin: Number(data.slotIntervalMin),
        requiresDeposit: data.requiresDeposit, depositAmount: Number(data.depositAmount),
        reminderHours: Number(data.reminderHours), welcomeMessage: data.welcomeMessage,
        confirmationMessage: data.confirmationMessage, kvkkRequired: data.kvkkRequired,
        kvkkConsentText: data.kvkkConsentText,
      });
      toast('Ayarlar kaydedildi', 'success');
    } catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
    finally { setSavingMeta(false); }
  };

  const setStatus = async (status: string) => {
    try { await api.eventTypes.update(id, { status }); patch({ status }); toast(`Etkinlik ${label('eventTypeStatus', status).toLowerCase()}`, 'success'); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  const addQuestion = async () => {
    try { await api.questions.create({ eventTypeId: id, title: 'Yeni soru', type: 'short_text' }); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };
  const updateQuestion = async (q: Question, updates: Partial<Question>) => {
    try { await api.questions.update(q.id, updates as Record<string, unknown>); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };
  const deleteQuestion = async (qid: string) => {
    if (!confirm('Soru silinsin mi?')) return;
    try { await api.questions.delete(qid); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };
  const move = async (index: number, dir: -1 | 1) => {
    if (!data) return;
    const arr = [...data.questions];
    const j = index + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[index], arr[j]] = [arr[j], arr[index]];
    patch({ questions: arr });
    try { await api.questions.reorder(id, arr.map((q) => q.id)); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); load(); }
  };

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error || !data) return <ErrorState onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/event-types" className="rounded-lg border border-border p-2 hover:bg-muted"><ArrowLeft className="h-4 w-4" /></Link>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">{data.title}</h1>
            <p className="font-mono text-xs text-muted-foreground">/r/{data.slug} · {data.durationMin} dk</p>
          </div>
          <Badge variant={data.status === 'active' ? 'success' : 'secondary'}>{label('eventTypeStatus', data.status)}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/r/${data.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted">
            <Eye className="h-4 w-4" /> Önizle
          </a>
          {data.status !== 'active' ? (
            <Button onClick={() => setStatus('active')}><ExternalLink className="mr-1.5 h-4 w-4" /> Yayınla</Button>
          ) : (
            <Button variant="outline" onClick={() => setStatus('closed')}>Kapat</Button>
          )}
          {data.status === 'closed' && <Button variant="outline" onClick={() => setStatus('draft')}>Taslağa al</Button>}
        </div>
      </div>

      <div className="flex gap-1 border-b border-border">
        {([['availability', 'Uygunluk & Ekip', CalendarRange], ['questions', 'Sorular', ListChecks], ['settings', 'Ayarlar', Settings2]] as const).map(([key, lbl, Icon]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${tab === key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            <Icon className="h-4 w-4" /> {lbl}
          </button>
        ))}
      </div>

      {tab === 'availability' && <AvailabilityTab data={data} team={team} reload={load} />}

      {tab === 'questions' && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Davetlilerden randevu sırasında toplanacak bilgiler.</p>
          {data.questions.map((q, i) => (
            <QuestionEditor key={q.id} q={q} index={i} total={data.questions.length} onMove={move} onUpdate={updateQuestion} onDelete={deleteQuestion} />
          ))}
          <button onClick={addQuestion} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card py-4 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
            <Plus className="h-4 w-4" /> Soru ekle
          </button>
        </div>
      )}

      {tab === 'settings' && (
        <Card>
          <CardHeader><CardTitle>Etkinlik Ayarları</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><FieldLabel>Başlık</FieldLabel><Input value={data.title} onChange={(e) => patch({ title: e.target.value })} /></div>
              <div>
                <FieldLabel>Tema rengi</FieldLabel>
                <div className="flex items-center gap-2">
                  <input type="color" value={data.color} onChange={(e) => patch({ color: e.target.value })} className="h-10 w-14 cursor-pointer rounded-lg border border-input bg-background" aria-label="Tema rengi" />
                  <Input value={data.color} onChange={(e) => patch({ color: e.target.value })} className="font-mono" />
                </div>
              </div>
            </div>
            <div><FieldLabel>Açıklama</FieldLabel><Input value={data.description} onChange={(e) => patch({ description: e.target.value })} /></div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div><FieldLabel>Süre (dk)</FieldLabel><Input type="number" min={5} step={5} value={data.durationMin} onChange={(e) => patch({ durationMin: Number(e.target.value) })} /></div>
              <div><FieldLabel>Slot aralığı (dk)</FieldLabel><Input type="number" min={5} step={5} value={data.slotIntervalMin} onChange={(e) => patch({ slotIntervalMin: Number(e.target.value) })} /></div>
              <div><FieldLabel>Min. ön bildirim (saat)</FieldLabel><Input type="number" min={0} value={data.minNoticeHours} onChange={(e) => patch({ minNoticeHours: Number(e.target.value) })} /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <FieldLabel>Konum tipi</FieldLabel>
                <select value={data.locationType} onChange={(e) => patch({ locationType: e.target.value })} className="input-field">
                  {LOCATION_TYPES.map((t) => <option key={t} value={t}>{label('locationType', t)}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2"><FieldLabel>Konum detayı</FieldLabel><Input value={data.locationDetail} onChange={(e) => patch({ locationDetail: e.target.value })} placeholder="Örn: adres veya görüşme linki notu" /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div><FieldLabel>Önce tampon (dk)</FieldLabel><Input type="number" min={0} value={data.bufferBeforeMin} onChange={(e) => patch({ bufferBeforeMin: Number(e.target.value) })} /></div>
              <div><FieldLabel>Sonra tampon (dk)</FieldLabel><Input type="number" min={0} value={data.bufferAfterMin} onChange={(e) => patch({ bufferAfterMin: Number(e.target.value) })} /></div>
              <div><FieldLabel>Günlük limit (0=sınırsız)</FieldLabel><Input type="number" min={0} value={data.dailyLimit} onChange={(e) => patch({ dailyLimit: Number(e.target.value) })} /></div>
            </div>

            <div className="space-y-3 rounded-lg border border-border p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">No-show koruması</p>
              <Toggle label="Kapora / ön ödeme iste" checked={data.requiresDeposit} onChange={(v) => patch({ requiresDeposit: v })} />
              {data.requiresDeposit && (
                <div><FieldLabel>Kapora tutarı (₺)</FieldLabel><Input type="number" min={0} value={data.depositAmount} onChange={(e) => patch({ depositAmount: Number(e.target.value) })} className="max-w-[200px]" /></div>
              )}
              <div><FieldLabel>Hatırlatma (kaç saat önce)</FieldLabel><Input type="number" min={0} value={data.reminderHours} onChange={(e) => patch({ reminderHours: Number(e.target.value) })} className="max-w-[200px]" /></div>
            </div>

            <div><FieldLabel>Karşılama mesajı</FieldLabel><Input value={data.welcomeMessage} onChange={(e) => patch({ welcomeMessage: e.target.value })} /></div>
            <div><FieldLabel>Onay mesajı</FieldLabel><Input value={data.confirmationMessage} onChange={(e) => patch({ confirmationMessage: e.target.value })} /></div>
            <div className="space-y-3 rounded-lg border border-border p-4">
              <Toggle label="KVKK onayı zorunlu" checked={data.kvkkRequired} onChange={(v) => patch({ kvkkRequired: v })} />
              {data.kvkkRequired && (
                <div><FieldLabel>KVKK onay metni</FieldLabel><Input value={data.kvkkConsentText} onChange={(e) => patch({ kvkkConsentText: e.target.value })} /></div>
              )}
            </div>
            <Button onClick={saveMeta} disabled={savingMeta}><Save className="mr-1.5 h-4 w-4" /> {savingMeta ? 'Kaydediliyor...' : 'Ayarları kaydet'}</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Toggle({ label: lbl, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between text-sm">
      <span>{lbl}</span>
      <span className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

function AvailabilityTab({ data, team, reload }: { data: EventTypeData; team: TeamMember[]; reload: () => void }) {
  const { toast } = useToast();
  const rulesByDay = (day: number) => data.availabilityRules.filter((r) => r.dayOfWeek === day).sort((a, b) => a.startMinutes - b.startMinutes);

  const addRule = async (day: number) => {
    try { await api.availability.create({ eventTypeId: data.id, dayOfWeek: day, startMinutes: 540, endMinutes: 1020 }); reload(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };
  const updateRule = async (ruleId: string, updates: Record<string, number>) => {
    try { await api.availability.update(ruleId, updates); reload(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };
  const removeRule = async (ruleId: string) => {
    try { await api.availability.delete(ruleId); reload(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  const assignedIds = new Set(data.assignments.map((a) => a.teamMemberId));
  const toggleAssign = async (memberId: string) => {
    const next = assignedIds.has(memberId)
      ? data.assignments.filter((a) => a.teamMemberId !== memberId).map((a) => a.teamMemberId)
      : [...data.assignments.map((a) => a.teamMemberId), memberId];
    try { await api.eventTypes.setAssignments(data.id, next); reload(); toast('Ekip ataması güncellendi', 'success'); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Haftalık uygunluk ızgarası</CardTitle>
          <p className="text-sm text-muted-foreground">Her gün için randevu kabul edilen saat aralıklarını tanımlayın.</p>
        </CardHeader>
        <CardContent className="space-y-2">
          {[1, 2, 3, 4, 5, 6, 0].map((day) => {
            const rules = rulesByDay(day);
            return (
              <div key={day} className="flex flex-wrap items-center gap-3 rounded-lg border border-border px-3 py-2.5">
                <span className="w-24 shrink-0 text-sm font-medium">{WEEKDAYS[day]}</span>
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  {rules.length === 0 && <span className="text-xs text-muted-foreground">Kapalı</span>}
                  {rules.map((r) => (
                    <div key={r.id} className="flex items-center gap-1 rounded-lg bg-muted/50 px-2 py-1">
                      <input type="time" defaultValue={minutesToHHMM(r.startMinutes)} onBlur={(e) => updateRule(r.id, { startMinutes: hhmmToMinutes(e.target.value) })} className="bg-transparent font-mono text-xs outline-none" aria-label="Başlangıç" />
                      <span className="text-muted-foreground">–</span>
                      <input type="time" defaultValue={minutesToHHMM(r.endMinutes)} onBlur={(e) => updateRule(r.id, { endMinutes: hhmmToMinutes(e.target.value) })} className="bg-transparent font-mono text-xs outline-none" aria-label="Bitiş" />
                      <button onClick={() => removeRule(r.id)} className="rounded p-0.5 text-destructive hover:bg-destructive/10" aria-label="Aralığı sil"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                </div>
                <button onClick={() => addRule(day)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-xs font-medium hover:bg-muted"><Plus className="h-3.5 w-3.5" /> Aralık</button>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Users className="h-4 w-4" /> Ekip planlama</CardTitle>
          <p className="text-sm text-muted-foreground">
            Atama tipi: <strong>{label('schedulingType', data.schedulingType)}</strong>.
            {data.schedulingType === 'round_robin' ? ' Randevular en uygun ekip üyesine sırayla dağıtılır.' : ' Round-robin için Ayarlar sekmesinden atama tipini değiştirin.'}
          </p>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-success">Tüm planlarda ücretsiz ✓</p>
          {team.length === 0 && <p className="text-sm text-muted-foreground">Ekip üyesi yok.</p>}
          {team.map((m) => (
            <label key={m.id} className="flex cursor-pointer items-center justify-between rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted">
              <span>{m.user.name}</span>
              <input type="checkbox" checked={assignedIds.has(m.id)} onChange={() => toggleAssign(m.id)} className="h-4 w-4 rounded border-input accent-[hsl(var(--primary))]" />
            </label>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function QuestionEditor({
  q, index, total, onMove, onUpdate, onDelete,
}: {
  q: Question; index: number; total: number;
  onMove: (i: number, d: -1 | 1) => void;
  onUpdate: (q: Question, u: Partial<Question>) => void;
  onDelete: (id: string) => void;
}) {
  const [title, setTitle] = useState(q.title);
  const [type, setType] = useState(q.type);
  const [required, setRequired] = useState(q.required);
  const [options, setOptions] = useState<string[]>(() => {
    try { return JSON.parse(q.options) as string[]; } catch { return []; }
  });

  const commit = (extra: Partial<Question> = {}) =>
    onUpdate(q, { title, type, required, options: JSON.stringify(options), ...extra });

  return (
    <Card>
      <CardContent className="pt-5">
        <div className="flex items-start gap-3">
          <div className="flex flex-col gap-1 pt-1">
            <button onClick={() => onMove(index, -1)} disabled={index === 0} className="rounded p-1 text-muted-foreground hover:bg-muted disabled:opacity-30" aria-label="Yukarı"><ChevronUp className="h-4 w-4" /></button>
            <span className="text-center font-mono text-xs text-muted-foreground">{index + 1}</span>
            <button onClick={() => onMove(index, 1)} disabled={index === total - 1} className="rounded p-1 text-muted-foreground hover:bg-muted disabled:opacity-30" aria-label="Aşağı"><ChevronDown className="h-4 w-4" /></button>
          </div>
          <div className="flex-1 space-y-3">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} onBlur={() => commit()} placeholder="Soru başlığı" className="font-medium" />
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={type}
                onChange={(e) => { setType(e.target.value); onUpdate(q, { type: e.target.value, title, required, options: JSON.stringify(options) }); }}
                className="input-field w-auto"
                aria-label="Soru tipi"
              >
                {QUESTION_TYPES.map((t) => <option key={t} value={t}>{label('questionType', t)}</option>)}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={required} onChange={(e) => { setRequired(e.target.checked); onUpdate(q, { required: e.target.checked, title, type, options: JSON.stringify(options) }); }} className="h-4 w-4 rounded border-input accent-[hsl(var(--primary))]" />
                Zorunlu
              </label>
              <button onClick={() => onDelete(q.id)} className="ml-auto inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10">
                <Trash2 className="h-3.5 w-3.5" /> Sil
              </button>
            </div>

            {CHOICE_TYPES.includes(type) && (
              <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Seçenekler</p>
                {options.map((opt, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <Input
                      value={opt}
                      onChange={(e) => setOptions((arr) => arr.map((o, k) => (k === oi ? e.target.value : o)))}
                      onBlur={() => commit()}
                      className="h-9"
                    />
                    <button onClick={() => { const next = options.filter((_, k) => k !== oi); setOptions(next); onUpdate(q, { options: JSON.stringify(next), title, type, required }); }} className="rounded p-1.5 text-destructive hover:bg-destructive/10" aria-label="Seçeneği sil"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
                <button onClick={() => setOptions((arr) => [...arr, `Seçenek ${arr.length + 1}`])} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"><Plus className="h-3.5 w-3.5" /> Seçenek ekle</button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
