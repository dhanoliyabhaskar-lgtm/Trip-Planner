export type TransportMode = 'flight' | 'train' | 'bus';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface RouteItem {
  id: string;
  mode: TransportMode;
  carrier: string;
  code: string;
  origin: string;
  originCode: string;
  destination: string;
  destinationCode: string;
  departureTime: string;
  arrivalTime: string;
  durationMins: number;
  travelDate: string;
  basePrice: number;
  cabinClass: string;
  amenities: string[];
  rating: number;
  totalSeats: number;
  availableSeats: number;
}

export interface SeatItem {
  label: string;
  row: number;
  col: number;
  deck: 'main' | 'lower' | 'upper';
  tier: 'premium' | 'standard';
  priceMultiplier: number;
  window: boolean;
  status: 'available' | 'booked';
  price: number;
}

export interface BookingItem {
  id: string;
  pnr: string;
  routeId: string;
  mode: TransportMode;
  carrier: string;
  code: string;
  origin: string;
  originCode: string;
  destination: string;
  destinationCode: string;
  departureTime: string;
  arrivalTime: string;
  travelDate: string;
  passengerNames: string[];
  contactEmail: string;
  contactPhone: string;
  seats: string[];
  totalAmount: number;
  status: 'CONFIRMED' | 'CANCELLED';
  bookedVia: 'WEB_UI' | 'AI_CONCIERGE';
  ticketHash: string;
  createdAt: string;
  cancelledAt: string | null;
}

export interface AiActionResult {
  type: 'ROUTES_FOUND' | 'BOOKING_CONFIRMED' | 'BOOKING_CANCELLED' | 'BOOKINGS_LIST';
  routes?: RouteItem[];
  booking?: BookingItem;
  bookings?: BookingItem[];
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  engine?: 'gemini-4-hydrogen' | 'local-concierge-fallback';
  actions?: AiActionResult[];
  toolsUsed?: string[];
  timestamp: string;
}

export interface HealthInfo {
  ok: boolean;
  service: string;
  aiEngine: 'gemini-4-hydrogen' | 'local-concierge-fallback';
  geminiConfigured: boolean;
  securityFeatures: string[];
}

export interface AuditLogItem {
  id: number;
  action: string;
  details: Record<string, unknown>;
  createdAt: string;
}
