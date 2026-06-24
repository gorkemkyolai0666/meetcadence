export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = 'ApiError'; }
}

function getApiUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) throw new Error('NEXT_PUBLIC_API_URL yapılandırılmamış');
  return url;
}

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('meetcadence_token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${getApiUrl()}${endpoint}`, { ...options, headers });
  if (response.status === 401 && typeof window !== 'undefined') {
    localStorage.removeItem('meetcadence_token');
    localStorage.removeItem('meetcadence_user');
    window.location.href = '/login';
    throw new ApiError(401, 'Oturum süresi doldu');
  }
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'Bir hata oluştu' }));
    throw new ApiError(response.status, err.message || `HTTP ${response.status}`);
  }
  if (response.status === 204) return null;
  return response.json();
}

function crud(base: string) {
  return {
    list: () => fetchAPI(base),
    get: (id: string) => fetchAPI(`${base}/${id}`),
    create: (data: Record<string, unknown>) => fetchAPI(base, { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) => fetchAPI(`${base}/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`${base}/${id}`, { method: 'DELETE' }),
  };
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    register: (data: Record<string, unknown>) =>
      fetchAPI('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    me: () => fetchAPI('/auth/me'),
  },
  dashboard: {
    stats: () => fetchAPI('/dashboard/stats'),
    analytics: () => fetchAPI('/dashboard/analytics'),
  },
  eventTypes: {
    ...crud('/event-types'),
    duplicate: (id: string) => fetchAPI(`/event-types/${id}/duplicate`, { method: 'POST' }),
    setAssignments: (id: string, teamMemberIds: string[]) =>
      fetchAPI(`/event-types/${id}/assignments`, { method: 'PUT', body: JSON.stringify({ teamMemberIds }) }),
  },
  questions: {
    byEventType: (eventTypeId: string) => fetchAPI(`/questions?eventTypeId=${eventTypeId}`),
    create: (data: Record<string, unknown>) => fetchAPI('/questions', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) => fetchAPI(`/questions/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`/questions/${id}`, { method: 'DELETE' }),
    reorder: (eventTypeId: string, orderedIds: string[]) =>
      fetchAPI('/questions/reorder', { method: 'POST', body: JSON.stringify({ eventTypeId, orderedIds }) }),
  },
  availability: {
    byEventType: (eventTypeId: string) => fetchAPI(`/availability?eventTypeId=${eventTypeId}`),
    create: (data: Record<string, unknown>) => fetchAPI('/availability', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) => fetchAPI(`/availability/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`/availability/${id}`, { method: 'DELETE' }),
  },
  bookings: {
    byEventType: (eventTypeId: string) => fetchAPI(`/bookings?eventTypeId=${eventTypeId}`),
    get: (id: string) => fetchAPI(`/bookings/${id}`),
    funnel: (eventTypeId: string) => fetchAPI(`/bookings/funnel?eventTypeId=${eventTypeId}`),
    export: (eventTypeId: string) => fetchAPI(`/bookings/export?eventTypeId=${eventTypeId}`),
    updateStatus: (id: string, status: string) =>
      fetchAPI(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    anonymize: (id: string) => fetchAPI(`/bookings/${id}/anonymize`, { method: 'POST' }),
    delete: (id: string) => fetchAPI(`/bookings/${id}`, { method: 'DELETE' }),
  },
  team: crud('/team-members'),
  audit: { list: () => fetchAPI('/audit-logs') },
  settings: {
    get: () => fetchAPI('/settings'),
    update: (data: Record<string, unknown>) => fetchAPI('/settings', { method: 'PATCH', body: JSON.stringify(data) }),
    addCredits: (amount: number) => fetchAPI('/settings/credits', { method: 'POST', body: JSON.stringify({ amount }) }),
  },
  public: {
    getEventType: (slug: string) => fetchAPI(`/public/event-types/${slug}`),
    getSlots: (slug: string, date: string) => fetchAPI(`/public/event-types/${slug}/slots?date=${date}`),
    track: (slug: string, stage: string, sessionId: string) =>
      fetchAPI(`/public/event-types/${slug}/track`, { method: 'POST', body: JSON.stringify({ stage, sessionId }) }),
    book: (slug: string, data: Record<string, unknown>) =>
      fetchAPI(`/public/event-types/${slug}/book`, { method: 'POST', body: JSON.stringify(data) }),
  },
};
