'use client';
import { useCallback, useEffect, useState } from 'react';
import { Building2, CreditCard, Save, Check, Wallet, Sparkles } from 'lucide-react';
import { LoadingSpinner, ErrorState } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { api } from '@/lib/api';
import { formatNumber, formatCurrency, label } from '@/lib/utils';
import { useToast } from '@/lib/toast-context';

interface Plan {
  tier: string; label: string; maxEventTypes: number; monthlyBookingLimit: number;
  seats: number; monthlyPrice: number; features: string[];
}
interface SettingsData {
  organization: {
    id: string; name: string; slug: string; planTier: string;
    brandingRemoved: boolean; analyticsEnabled: boolean; bookingCredits: number;
  };
  usage: {
    eventTypes: number; teamMembers: number; bookings: number; eventTypeLimit: number;
    bookingsThisMonth: number; monthlyBookingLimit: number; bookingCredits: number;
  };
  plans: Plan[];
  currentPlan: Plan;
}

export default function SettingsPage() {
  const { toast } = useToast();
  const [data, setData] = useState<SettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [creditAmount, setCreditAmount] = useState('100');

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const d = await api.settings.get() as SettingsData;
      setData(d);
      setOrgName(d.organization.name);
    } catch { setError(true); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveOrg = async () => {
    setSaving(true);
    try { await api.settings.update({ name: orgName }); toast('Organizasyon güncellendi', 'success'); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
    finally { setSaving(false); }
  };

  const changePlan = async (planTier: string) => {
    try { await api.settings.update({ planTier }); toast(`${label('planTier', planTier)} planına geçildi`, 'success'); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  const addCredits = async () => {
    const amount = Number(creditAmount);
    if (!amount || amount < 1) return;
    try { await api.settings.addCredits(amount); toast(`${amount} randevu kredisi eklendi`, 'success'); load(); }
    catch (err) { toast(err instanceof Error ? err.message : 'Hata', 'error'); }
  };

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (error || !data) return <ErrorState onRetry={load} />;

  const { organization: org, usage, plans, currentPlan } = data;
  const respPct = usage.monthlyBookingLimit > 0 ? Math.min(100, Math.round((usage.bookingsThisMonth / usage.monthlyBookingLimit) * 100)) : 0;
  const formPct = usage.eventTypeLimit > 0 ? Math.min(100, Math.round((usage.eventTypes / usage.eventTypeLimit) * 100)) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Ayarlar & Plan</h1>
        <p className="text-sm text-muted-foreground">Organizasyon, abonelik ve kullanım yönetimi</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" /> Organizasyon</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label htmlFor="orgName">Organizasyon adı</Label><Input id="orgName" value={orgName} onChange={(e) => setOrgName(e.target.value)} /></div>
            <div><Label htmlFor="slug">URL slug</Label><Input id="slug" value={org.slug} disabled className="font-mono opacity-70" /></div>
            <Button onClick={saveOrg} disabled={saving}><Save className="mr-1.5 h-4 w-4" /> {saving ? 'Kaydediliyor...' : 'Kaydet'}</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-primary" /> Kullanım</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div>
              <div className="mb-1 flex justify-between text-sm"><span className="text-muted-foreground">Aylık randevu</span><span className="font-mono">{formatNumber(usage.bookingsThisMonth)} / {formatNumber(usage.monthlyBookingLimit)}</span></div>
              <div className="h-3 overflow-hidden rounded-full bg-muted"><div className="funnel-bar" style={{ width: `${respPct}%` }} /></div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-sm"><span className="text-muted-foreground">Aktif etkinlik türü</span><span className="font-mono">{usage.eventTypes} / {usage.eventTypeLimit}</span></div>
              <div className="h-3 overflow-hidden rounded-full bg-muted"><div className="funnel-bar" style={{ width: `${formPct}%` }} /></div>
            </div>
            <div className="rounded-lg border border-border bg-muted/40 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-muted-foreground"><Wallet className="h-4 w-4" /> Randevu kredisi</span>
                <span className="font-mono text-lg font-bold">{formatNumber(usage.bookingCredits)}</span>
              </div>
              <div className="mt-3 flex gap-2">
                <Input type="number" value={creditAmount} onChange={(e) => setCreditAmount(e.target.value)} className="h-9 w-28" />
                <Button variant="secondary" onClick={addCredits} className="h-9">Kredi ekle</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 font-display text-lg font-semibold">Abonelik planı</h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {plans.map((p) => {
            const active = p.tier === currentPlan.tier;
            return (
              <div key={p.tier} className={active ? 'surface-card-accent p-6' : 'surface-card p-6'}>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold">{p.label}</h3>
                  {active && <Badge variant="success">Mevcut</Badge>}
                </div>
                <p className="mt-2 font-display text-2xl font-extrabold">{p.monthlyPrice === 0 ? 'Ücretsiz' : formatCurrency(p.monthlyPrice)}<span className="text-sm font-normal text-muted-foreground">{p.monthlyPrice ? '/ay' : ''}</span></p>
                <ul className="mt-4 space-y-2 text-sm">
                  {p.features.map((f) => <li key={f} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {f}</li>)}
                </ul>
                {!active && (
                  <Button onClick={() => changePlan(p.tier)} variant={p.tier === 'free' ? 'outline' : 'default'} className="mt-5 w-full">
                    {p.monthlyPrice > currentPlan.monthlyPrice ? 'Yükselt' : 'Geç'}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> Özellik kapıları</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <span className="text-sm">Gelişmiş analitik (dönüşüm hunisi)</span>
            {org.analyticsEnabled ? <Badge variant="success">Aktif</Badge> : <Badge variant="outline">Pro+</Badge>}
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <span className="text-sm">Marka kaldırma</span>
            {org.brandingRemoved ? <Badge variant="success">Aktif</Badge> : <Badge variant="outline">Pro+</Badge>}
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <span className="text-sm">No-show koruması (kapora & dosya alanı)</span>
            {org.planTier !== 'free' ? <Badge variant="success">Aktif</Badge> : <Badge variant="outline">Pro+</Badge>}
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <span className="text-sm">KVKK denetim izi & anonimleştirme</span>
            <Badge variant="success">Aktif</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
