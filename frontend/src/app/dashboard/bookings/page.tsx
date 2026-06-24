'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarCheck, ArrowUpRight } from 'lucide-react';
import { api } from '@/lib/api';
import { formatNumber, label, statusBadgeVariant } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner, ErrorState, EmptyState } from '@/components/states';

interface EventTypeItem {
  id: string; title: string; status: string; color: string;
  _count: { questions: number; bookings: number };
}

export default function BookingsIndexPage() {
  const [items, setItems] = useState<EventTypeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try { setItems(await api.eventTypes.list() as EventTypeItem[]); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error) return <ErrorState onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Randevular</h1>
        <p className="text-sm text-muted-foreground">Bir etkinlik türü seçerek randevuları ve dönüşüm hunisini inceleyin</p>
      </div>

      {!items.length ? (
        <EmptyState title="Etkinlik türü yok" description="Önce bir etkinlik türü oluşturup yayınlayın." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f) => (
            <Link key={f.id} href={`/dashboard/event-types/${f.id}/bookings`}>
              <Card className="transition-shadow hover:shadow-brand-glow">
                <CardContent className="flex items-center gap-4 pt-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg" style={{ backgroundColor: `${f.color}1a`, color: f.color }}>
                    <CalendarCheck className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{f.title}</p>
                    <p className="font-mono text-xs text-muted-foreground">{formatNumber(f._count.bookings)} randevu · {f._count.questions} soru</p>
                  </div>
                  <Badge variant={statusBadgeVariant(f.status)}>{label('eventTypeStatus', f.status)}</Badge>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
