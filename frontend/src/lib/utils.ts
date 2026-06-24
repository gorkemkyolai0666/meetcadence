import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export function formatDate(d: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));
}
export function formatDateTime(d: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d));
}
export function formatTime(d: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' }).format(new Date(d));
}
export function formatNumber(v: number, d = 0) {
  return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
}
export function formatCurrency(v: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(v);
}

const maps: Record<string, Record<string, string>> = {
  userRole: { admin: 'Yönetici', editor: 'Editör', analyst: 'Analist', viewer: 'İzleyici' },
  eventTypeStatus: { draft: 'Taslak', active: 'Yayında', closed: 'Kapalı' },
  questionType: {
    short_text: 'Kısa Metin', long_text: 'Uzun Metin', email: 'E-posta', phone: 'Telefon',
    number: 'Sayı', single_choice: 'Tekli Seçim', multiple_choice: 'Çoklu Seçim', dropdown: 'Açılır Liste',
    file_upload: 'Dosya Yükleme', payment: 'Ön Ödeme',
  },
  locationType: {
    in_person: 'Yüz yüze', phone: 'Telefon', video: 'Video görüşme',
    google_meet: 'Google Meet', custom: 'Özel',
  },
  schedulingType: { solo: 'Tekil', round_robin: 'Round-robin (sıralı)', collective: 'Ortak (collective)' },
  bookingStatus: {
    pending: 'Beklemede', confirmed: 'Onaylandı', cancelled: 'İptal edildi',
    completed: 'Tamamlandı', no_show: 'Gelmedi',
  },
  planTier: { free: 'Ücretsiz', pro: 'Pro', business: 'Kurumsal' },
  auditAction: {
    'eventType.created': 'Etkinlik türü oluşturuldu', 'eventType.active': 'Etkinlik yayınlandı',
    'eventType.closed': 'Etkinlik kapatıldı', 'eventType.draft': 'Taslağa alındı',
    'eventType.deleted': 'Etkinlik silindi',
    'booking.confirmed': 'Randevu onaylandı', 'booking.cancelled': 'Randevu iptal edildi',
    'booking.no_show': 'Gelmedi olarak işaretlendi', 'booking.completed': 'Randevu tamamlandı',
    'booking.anonymized': 'Randevu anonimleştirildi', 'booking.deleted': 'Randevu silindi',
  },
};
export function label(map: keyof typeof maps, key: string) { return maps[map]?.[key] || key; }
export function unwrapList<T>(r: T[] | { data: T[] }) { return Array.isArray(r) ? r : r.data ?? []; }

export function minutesToHHMM(m: number): string {
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}
export function hhmmToMinutes(v: string): number {
  const [h, m] = v.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const WEEKDAYS_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

export function statusBadgeVariant(status: string): 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline' {
  const map: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline'> = {
    active: 'success', confirmed: 'success', completed: 'default', draft: 'secondary',
    pending: 'warning', no_show: 'warning', cancelled: 'destructive', closed: 'destructive',
  };
  return map[status] || 'outline';
}
