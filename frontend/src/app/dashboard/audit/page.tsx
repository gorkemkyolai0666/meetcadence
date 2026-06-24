'use client';
import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { LoadingSpinner, ErrorState, EmptyState } from '@/components/states';
import { DataTable } from '@/components/data-table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';
import { formatDateTime, label } from '@/lib/utils';

interface AuditEntry {
  id: string; action: string; entityType: string; entityId: string;
  metadata: string; createdAt: string;
  user?: { name: string; email: string } | null;
}

export default function AuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try { setEntries(await api.audit.list() as AuditEntry[]); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = entries.filter((e) =>
    !search
    || label('auditAction', e.action).toLowerCase().includes(search.toLowerCase())
    || (e.user?.name ?? '').toLowerCase().includes(search.toLowerCase()),
  );

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error) return <ErrorState onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">KVKK Denetim İzi</h1>
        <p className="text-sm text-muted-foreground">Değiştirilemez işlem kaydı — kim, ne, ne zaman</p>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-primary/25 bg-primary/5 p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div className="text-sm">
          <p className="font-medium">KVKK Uyumlu Denetim</p>
          <p className="mt-1 text-muted-foreground">Etkinlik oluşturma/yayınlama, randevu durum değişiklikleri, anonimleştirme ve silme işlemleri kalıcı olarak kaydedilir. Kurumsal planda otomatik raporlama mevcuttur.</p>
        </div>
      </div>

      <Input placeholder="İşlem veya kullanıcı ara..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-md" />

      {!filtered.length ? (
        <EmptyState title="Denetim kaydı yok" description="İşlem gerçekleştikçe kayıtlar burada görünecek." />
      ) : (
        <DataTable
          columns={[
            { key: 'createdAt', header: 'Zaman', render: (r) => <span className="whitespace-nowrap font-mono text-xs">{formatDateTime(r.createdAt)}</span> },
            { key: 'action', header: 'İşlem', render: (r) => <Badge variant="outline">{label('auditAction', r.action)}</Badge> },
            { key: 'entityType', header: 'Varlık', render: (r) => (
              <div>
                <p className="font-medium">{r.entityType}</p>
                <p className="font-mono text-xs text-muted-foreground">{r.entityId.slice(0, 12)}…</p>
              </div>
            ) },
            { key: 'user', header: 'Kullanıcı', render: (r) => (
              <div>
                <p>{r.user?.name ?? 'Sistem'}</p>
                <p className="text-xs text-muted-foreground">{r.user?.email ?? '—'}</p>
              </div>
            ) },
          ]}
          data={filtered}
          pageSize={20}
        />
      )}
    </div>
  );
}
