import type {
  AiActionResult,
  AuditLogItem,
  BookingItem,
  HealthInfo,
  RouteItem,
  SeatItem,
  TransportMode,
  User,
} from './types';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request<HealthInfo>('/api/health'),

  me: () => request<{ user: User | null }>('/api/auth/me'),

  register: (body: { name: string; email: string; phone: string; password: string }) =>
    request<{ user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<{ user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  logout: () =>
    request<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  searchRoutes: (params: {
    mode?: TransportMode | 'all';
    origin?: string;
    destination?: string;
    date?: string;
    maxPrice?: number;
  }) => {
    const q = new URLSearchParams();
    if (params.mode && params.mode !== 'all') q.set('mode', params.mode);
    if (params.origin) q.set('origin', params.origin);
    if (params.destination) q.set('destination', params.destination);
    if (params.date) q.set('date', params.date);
    if (params.maxPrice) q.set('maxPrice', String(params.maxPrice));
    return request<{ routes: RouteItem[] }>(`/api/routes?${q.toString()}`);
  },

  getRouteSeats: (routeId: string) =>
    request<{ route: RouteItem; seats: SeatItem[] }>(`/api/routes/${encodeURIComponent(routeId)}/seats`),

  createBooking: (body: {
    routeId: string;
    seats: string[];
    passengerNames: string[];
    contactEmail: string;
    contactPhone: string;
  }) =>
    request<{ booking: BookingItem }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getBookings: () => request<{ bookings: BookingItem[] }>('/api/bookings'),

  cancelBooking: (pnr: string) =>
    request<{ booking: BookingItem }>(`/api/bookings/${encodeURIComponent(pnr)}/cancel`, {
      method: 'POST',
    }),

  verifyBooking: (pnr: string) =>
    request<{
      verification: {
        pnr: string;
        status: string;
        mode: string;
        carrier: string;
        code: string;
        origin: string;
        destination: string;
        travelDate: string;
        seats: string[];
        cryptographicAuthentic: boolean;
        ticketHash: string;
      };
    }>(`/api/bookings/verify/${encodeURIComponent(pnr)}`),

  getAuditLogs: () => request<{ logs: AuditLogItem[] }>('/api/security/audit'),

  aiChat: (body: { message: string; previousInteractionId?: string }) =>
    request<{
      reply: string;
      interactionId: string | null;
      engine: 'gemini-4-hydrogen' | 'local-concierge-fallback';
      actions: AiActionResult[];
      toolsUsed: string[];
    }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
};
