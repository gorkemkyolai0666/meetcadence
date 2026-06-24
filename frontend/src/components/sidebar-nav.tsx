'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { cn, label } from '@/lib/utils';
import {
  LayoutDashboard, CalendarClock, CalendarCheck, Users, Shield, Settings,
  Moon, Sun, LogOut, Menu, X,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { href: '/dashboard', label: 'Gösterge Paneli', icon: LayoutDashboard },
  { href: '/dashboard/event-types', label: 'Etkinlik Türleri', icon: CalendarClock },
  { href: '/dashboard/bookings', label: 'Randevular', icon: CalendarCheck },
  { href: '/dashboard/team', label: 'Ekip', icon: Users },
  { href: '/dashboard/audit', label: 'KVKK Denetim İzi', icon: Shield },
  { href: '/dashboard/settings', label: 'Ayarlar & Plan', icon: Settings },
];

export function SidebarNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => mobile && setMobileOpen(false)}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
              active
                ? 'bg-primary/12 text-primary shadow-sm ring-1 ring-primary/20'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <Icon className={cn('h-4 w-4', active && 'text-primary')} />
            {item.label}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="border-b border-border p-5">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-brand-glow">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-extrabold tracking-tight text-foreground">MeetCadence</div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Randevu Stüdyosu</div>
            </div>
          </Link>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-4"><NavLinks /></nav>
        <div className="border-t border-border p-4">
          <div className="mb-3 truncate text-xs text-muted-foreground">{user?.name} · {user?.role ? label('userRole', user.role) : ''}</div>
          <div className="flex gap-2">
            <button onClick={toggleTheme} className="flex-1 rounded-lg border border-border py-2 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground" aria-label="Tema değiştir">
              {theme === 'dark' ? <Sun className="mx-auto h-4 w-4" /> : <Moon className="mx-auto h-4 w-4" />}
            </button>
            <button onClick={() => { logout(); router.push('/login'); }} className="flex-1 rounded-lg border border-border py-2 text-xs text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive" aria-label="Çıkış yap">
              <LogOut className="mx-auto h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur lg:hidden">
          <Link href="/dashboard" className="font-display font-extrabold text-foreground">MeetCadence</Link>
          <button onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menü">{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </header>
        {mobileOpen && (
          <nav className="border-b border-border bg-card p-3 lg:hidden"><NavLinks mobile /></nav>
        )}
        <main className="dot-texture flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
