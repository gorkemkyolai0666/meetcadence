'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus, CalendarClock, BarChart3, Copy, Trash2, ExternalLink, PenLine, Link2, Clock, MapPin, Users,
} from 'lucide-react';
import { api } from '@/lib/api';
import { formatNumber, formatDate, label, statusBadgeVariant } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label as FieldLabel } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner, ErrorState, EmptyState } from '@/components/states';

interface EventTypeItem {
  id: string; title: string; description: string; slug: string; status: string;
  organizationId: string; color: string; durationMin: number; locationType: string; schedulingType: string;
  _count: { questions: number; bookings: number; availabilityRules: number };
  createdAt: string;
}

export default function EventTypesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<EventTypeItem[]>([]);
  const [orgId, setOrgId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('30');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const [list, settings] = await Promise.all([api.eventTypes.list(), api.settings.get()]);
      setItems(list as EventTypeItem[]);
      setOrgId((settings as { organization: { id: string } }).organization.id);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !orgId) return;
    setBusy(true);
    try {
      const created = await api.eventTypes.create({
        organizationId: orgId, title: title.trim(), durationMin: Number(duration) || 30, createdById: user?.id,
      }) as { id: string };
      toast('Etkinlik türü oluşturuldu', 'success');
      setTitle(''); setCreating(false);
      window.location.href = `/dashboard/event-types/${created.id}`;
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Etkinlik oluşturulamadı', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicate = async (id: string) => {
    try { await api.eventTypes.duplicate(id); toast('Etkinlik çoğaltıldı', 'success'); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu etkinlik türü ve tüm randevuları silinecek. Emin misiniz?')) return;
    try { await api.eventTypes.delete(id); toast('Etkinlik silindi', 'success'); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  const copyLink = (slug: string) => {
    navigator.clipboard?.writeText(`${window.location.origin}/r/${slug}`);
    toast('Randevu bağlantısı kopyalandı', 'success');
  };

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error) return <ErrorState onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Etkinlik Türleri</h1>
          <p className="text-sm text-muted-foreground">{items.length} tür · oluşturun, uygunluk tanımlayın ve yayınlayın</p>
        </div>
        <Button onClick={() => setCreating((v) => !v)}><Plus className="mr-1.5 h-4 w-4" /> Yeni Etkinlik Türü</Button>
      </div>

      {creating && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleCreate} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <FieldLabel htmlFor="title">Etkinlik başlığı</FieldLabel>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Örn: 30 Dakika Tanışma Görüşmesi" autoFocus required />
              </div>
              <div className="w-full sm:w-32">
                <FieldLabel htmlFor="dur">Süre (dk)</FieldLabel>
                <Input id="dur" type="number" min={5} step={5} value={duration} onChange={(e) => setDuration(e.target.value)} />
              </div>
              <Button type="submit" disabled={busy}>{busy ? 'Oluşturuluyor...' : 'Oluştur ve düzenle'}</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {!items.length ? (
        <EmptyState
          title="Henüz etkinlik türü yok"
          description="İlk etkinlik türünüzü oluşturarak randevu almaya başlayın."
          action={<Button onClick={() => setCreating(true)}><Plus className="mr-1.5 h-4 w-4" /> Etkinlik oluştur</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((f) => (
            <Card key={f.id} className="flex flex-col">
              <CardContent className="flex flex-1 flex-col pt-6">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: `${f.color}1a`, color: f.color }}>
                    <CalendarClock className="h-5 w-5" />
                  </div>
                  <Badge variant={statusBadgeVariant(f.status)}>{label('eventTypeStatus', f.status)}</Badge>
                </div>
                <h3 className="mt-3 font-display text-base font-semibold leading-snug">{f.title}</h3>
                <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted-foreground">{f.description || 'Açıklama eklenmedi.'}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{f.durationMin} dk</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{label('locationType', f.locationType)}</span>
                  <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" />{label('schedulingType', f.schedulingType)}</span>
                </div>
                <div className="mt-2 flex items-center gap-4 font-mono text-xs text-muted-foreground">
                  <span>{formatNumber(f._count.bookings)} randevu</span>
                  <span>{f._count.questions} soru</span>
                  <span>Oluşturuldu: {formatDate(f.createdAt)}</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/dashboard/event-types/${f.id}`} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted">
                    <PenLine className="h-3.5 w-3.5" /> Düzenle
                  </Link>
                  <Link href={`/dashboard/event-types/${f.id}/bookings`} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted">
                    <BarChart3 className="h-3.5 w-3.5" /> Randevular
                  </Link>
                  <button onClick={() => copyLink(f.slug)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted" title="Bağlantıyı kopyala">
                    <Link2 className="h-3.5 w-3.5" />
                  </button>
                  <a href={`/r/${f.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted" title="Önizle">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button onClick={() => handleDuplicate(f.id)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted" title="Çoğalt">
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => handleDelete(f.id)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10" title="Sil">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
