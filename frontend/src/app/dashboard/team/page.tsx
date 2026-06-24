'use client';
import { useCallback, useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { LoadingSpinner, ErrorState, EmptyState } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { formatDate, label } from '@/lib/utils';

interface Member {
  id: string; role: string; joinedAt: string;
  user: { id: string; name: string; email: string; role: string };
}

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try { setMembers(await api.team.list() as Member[]); }
    catch { setError(true); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error) return <ErrorState onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Ekip</h1>
        <p className="text-sm text-muted-foreground">{members.length} üye · roller ve erişim (Kurumsal özellik)</p>
      </div>

      {!members.length ? (
        <EmptyState title="Ekip üyesi yok" description="Kurumsal planda ekip üyelerini davet edebilirsiniz." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <div key={m.id} className="surface-card p-5">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/12 font-display text-lg font-bold text-primary">
                  {m.user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{m.user.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{m.user.email}</p>
                  <Badge variant="secondary" className="mt-2">{label('userRole', m.role)}</Badge>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-sm">
                <span className="flex items-center gap-1.5 text-muted-foreground"><Users className="h-3.5 w-3.5" /> Katılım</span>
                <span className="font-mono">{formatDate(m.joinedAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
