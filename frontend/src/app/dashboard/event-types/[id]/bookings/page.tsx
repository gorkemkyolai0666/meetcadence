'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft, Download, ShieldOff, Trash2, TrendingDown, CalendarCheck, Eye,
} from 'lucide-react';
import { api } from '@/lib/api';
import { formatNumber, formatDateTime, label, statusBadgeVariant } from '@/lib/utils';
import { useToast } from '@/lib/toast-context';
import { StatCard } from '@/components/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LoadingSpinner, ErrorState, EmptyState } from '@/components/states';

interface FunnelStep { stage: string; label: string; count: number; conversionFromStart: number; conversionFromPrev: number; droppedFromPrev: number }
interface Funnel {
  totalBookings: number; confirmedBookings: number; bookingRate: number;
  biggestDropOff: string | null; steps: FunnelStep[];
}
interface AnswerItem { id: string; value: string; question: { id: string; title: string; type: string } }
interface BookingItem {
  id: string; status: string; inviteeName: string; inviteeEmail: string; inviteePhone: string;
  startsAt: string; endsAt: string; location: string; anonymized: boolean; depositPaid: boolean;
  assignedMember: { user: { name: string } } | null; answers: AnswerItem[];
}

const STATUS_OPTIONS = ['confirmed', 'completed', 'no_show', 'cancelled', 'pending'];

export default function EventTypeBookingsPage() {
  const params = useParams();
  const id = params.id as string;
  const { toast } = useToast();
  const [funnel, setFunnel] = useState<Funnel | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const [f, r] = await Promise.all([api.bookings.funnel(id), api.bookings.byEventType(id)]);
      setFunnel(f as Funnel);
      setBookings(r as BookingItem[]);
    } catch { setError(true); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const changeStatus = async (bid: string, status: string) => {
    try { await api.bookings.updateStatus(bid, status); toast('Durum güncellendi', 'success'); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };
  const anonymize = async (bid: string) => {
    if (!confirm('Bu randevu KVKK kapsamında anonimleştirilecek. Devam edilsin mi?')) return;
    try { await api.bookings.anonymize(bid); toast('Randevu anonimleştirildi', 'success'); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };
  const remove = async (bid: string) => {
    if (!confirm('Randevu kalıcı olarak silinsin mi?')) return;
    try { await api.bookings.delete(bid); toast('Randevu silindi', 'success'); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  const exportCsv = async () => {
    try {
      const data = await api.bookings.export(id) as { columns: { id: string; title: string }[]; rows: { id: string; startsAt: string; status: string; invitee: string; email: string; values: string[] }[] };
      const header = ['Başlangıç', 'Durum', 'Davetli', 'E-posta', ...data.columns.map((c) => c.title)];
      const escape = (s: string) => `"${String(s ?? '').replace(/"/g, '""')}"`;
      const lines = [header.map(escape).join(',')];
      for (const row of data.rows) {
        lines.push([row.startsAt, row.status, row.invitee, row.email, ...row.values].map(escape).join(','));
      }
      const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `randevular-${id}.csv`; a.click();
      URL.revokeObjectURL(url);
      toast('CSV indirildi', 'success');
    } catch (err) { toast(err instanceof Error ? err.message : 'Dışa aktarılamadı', 'error'); }
  };

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error || !funnel) return <ErrorState onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/event-types" className="rounded-lg border border-border p-2 hover:bg-muted"><ArrowLeft className="h-4 w-4" /></Link>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Randevular & Analitik</h1>
            <p className="text-sm text-muted-foreground">Dönüşüm hunisi ve KVKK randevu yönetimi</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/event-types/${id}`} className="inline-flex items-center rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted"><Eye className="mr-1.5 h-4 w-4" /> Düzenle</Link>
          <Button variant="outline" onClick={exportCsv}><Download className="mr-1.5 h-4 w-4" /> CSV</Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Toplam Randevu" value={formatNumber(funnel.totalBookings)} icon={<CalendarCheck className="h-5 w-5" />} />
        <StatCard title="Rezervasyon Oranı" value={`%${funnel.bookingRate}`} description="Görüntülemeden onaya" mono />
        <StatCard title="En Büyük Kayıp" value={funnel.biggestDropOff ?? '—'} description="Hunide en çok bırakılan adım" icon={<TrendingDown className="h-5 w-5" />} />
      </div>

      <Card>
        <CardHeader><CardTitle>Randevu Dönüşüm Hunisi</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {funnel.steps.map((s, i) => (
            <div key={s.stage}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="truncate"><span className="font-mono text-muted-foreground">{i + 1}.</span> {s.label}</span>
                <span className="font-mono text-muted-foreground">
                  {formatNumber(s.count)} · %{s.conversionFromStart}
                  {i > 0 && s.droppedFromPrev > 0 && <span className="text-destructive"> (−{s.droppedFromPrev})</span>}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-muted">
                <div className="funnel-bar" style={{ width: `${s.conversionFromStart}%` }} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Randevu Kayıtları</CardTitle></CardHeader>
        <CardContent>
          {!bookings.length ? (
            <EmptyState title="Henüz randevu yok" description="Etkinlik yayınlandığında randevular burada görünecek." />
          ) : (
            <div className="space-y-2">
              {bookings.map((b) => (
                <div key={b.id} className="rounded-lg border border-border">
                  <button onClick={() => setOpen(open === b.id ? null : b.id)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{b.anonymized ? 'Anonim randevu' : (b.inviteeName || 'İsimsiz')}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {formatDateTime(b.startsAt)}{b.assignedMember ? ` · ${b.assignedMember.user.name}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {b.depositPaid && <Badge variant="success">Kapora ✓</Badge>}
                      <Badge variant={statusBadgeVariant(b.status)}>{label('bookingStatus', b.status)}</Badge>
                    </div>
                  </button>
                  {open === b.id && (
                    <div className="space-y-3 border-t border-border bg-muted/30 px-4 py-3">
                      <div className="grid gap-2 text-sm sm:grid-cols-2">
                        {!b.anonymized && <div><span className="text-xs text-muted-foreground">E-posta</span><p>{b.inviteeEmail || '—'}</p></div>}
                        {!b.anonymized && <div><span className="text-xs text-muted-foreground">Telefon</span><p>{b.inviteePhone || '—'}</p></div>}
                        <div><span className="text-xs text-muted-foreground">Konum</span><p>{b.location || '—'}</p></div>
                        <div><span className="text-xs text-muted-foreground">Bitiş</span><p>{formatDateTime(b.endsAt)}</p></div>
                      </div>
                      {b.answers.length > 0 && (
                        <div className="space-y-2 border-t border-border/60 pt-2">
                          {b.answers.map((a) => (
                            <div key={a.id}>
                              <p className="text-xs font-semibold text-muted-foreground">{a.question.title}</p>
                              <p className="text-sm">{a.value || '—'}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        <select value={b.status} onChange={(e) => changeStatus(b.id, e.target.value)} className="input-field h-9 w-auto" aria-label="Durum değiştir">
                          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{label('bookingStatus', s)}</option>)}
                        </select>
                        {!b.anonymized && (
                          <button onClick={() => anonymize(b.id)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted">
                            <ShieldOff className="h-3.5 w-3.5" /> Anonimleştir
                          </button>
                        )}
                        <button onClick={() => remove(b.id)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10">
                          <Trash2 className="h-3.5 w-3.5" /> Sil
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
