import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { writeAuditLog, type RouteRecord, type SeatDefinition, type TransportMode } from './db.ts';
import { computeTicketSignature, generatePnr } from './security.ts';

export interface RouteDto {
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

export interface RouteSeatsDto {
  route: RouteDto;
  seats: Array<SeatDefinition & { status: 'available' | 'booked'; price: number }>;
}

export interface BookingDto {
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

export class BookingError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode = 400, code = 'BOOKING_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

function mapRoute(db: DatabaseSync, row: RouteRecord): RouteDto {
  const seatConfig = JSON.parse(row.seat_config_json) as SeatDefinition[];
  const bookedCountRow = db
    .prepare('SELECT COUNT(*) as cnt FROM booked_seats WHERE route_id = ?')
    .get(row.id) as { cnt: number };

  return {
    id: row.id,
    mode: row.mode,
    carrier: row.carrier,
    code: row.code,
    origin: row.origin,
    originCode: row.origin_code,
    destination: row.destination,
    destinationCode: row.destination_code,
    departureTime: row.departure_time,
    arrivalTime: row.arrival_time,
    durationMins: row.duration_mins,
    travelDate: row.travel_date,
    basePrice: row.base_price,
    cabinClass: row.cabin_class,
    amenities: JSON.parse(row.amenities_json) as string[],
    rating: row.rating,
    totalSeats: seatConfig.length,
    availableSeats: Math.max(0, seatConfig.length - bookedCountRow.cnt),
  };
}

export function searchRoutes(
  db: DatabaseSync,
  filters: {
    mode?: TransportMode;
    origin?: string;
    destination?: string;
    date?: string;
    maxPrice?: number;
  }
): RouteDto[] {
  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (filters.mode) {
    conditions.push('mode = ?');
    params.push(filters.mode);
  }
  if (filters.origin?.trim()) {
    const q = `%${filters.origin.trim()}%`;
    conditions.push('(LOWER(origin) LIKE LOWER(?) OR LOWER(origin_code) LIKE LOWER(?))');
    params.push(q, q);
  }
  if (filters.destination?.trim()) {
    const q = `%${filters.destination.trim()}%`;
    conditions.push('(LOWER(destination) LIKE LOWER(?) OR LOWER(destination_code) LIKE LOWER(?))');
    params.push(q, q);
  }
  if (filters.date?.trim()) {
    conditions.push('travel_date = ?');
    params.push(filters.date.trim());
  }
  if (typeof filters.maxPrice === 'number' && Number.isFinite(filters.maxPrice)) {
    conditions.push('base_price <= ?');
    params.push(filters.maxPrice);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT * FROM routes ${where} ORDER BY travel_date ASC, departure_time ASC LIMIT 60`;
  const rows = db.prepare(sql).all(...params) as unknown as RouteRecord[];
  return rows.map((r) => mapRoute(db, r));
}

export function getRouteSeats(db: DatabaseSync, routeId: string): RouteSeatsDto {
  const row = db.prepare('SELECT * FROM routes WHERE id = ?').get(routeId) as unknown as RouteRecord | undefined;
  if (!row) {
    throw new BookingError('Route not found.', 404, 'ROUTE_NOT_FOUND');
  }
  const seatConfig = JSON.parse(row.seat_config_json) as SeatDefinition[];
  const bookedRows = db
    .prepare('SELECT seat_label FROM booked_seats WHERE route_id = ?')
    .all(routeId) as Array<{ seat_label: string }>;
  const bookedSet = new Set(bookedRows.map((b) => b.seat_label));

  return {
    route: mapRoute(db, row),
    seats: seatConfig.map((s) => ({
      ...s,
      status: bookedSet.has(s.label) ? 'booked' : 'available',
      price: Math.round(row.base_price * s.priceMultiplier),
    })),
  };
}

export function createBooking(
  db: DatabaseSync,
  params: {
    userId: string;
    routeId: string;
    seats: string[];
    passengerNames: string[];
    contactEmail: string;
    contactPhone: string;
    bookedVia: 'WEB_UI' | 'AI_CONCIERGE';
    ipAddress?: string;
  }
): BookingDto {
  const uniqueSeats = [...new Set(params.seats.map((s) => s.trim().toUpperCase()).filter(Boolean))];
  if (uniqueSeats.length === 0 || uniqueSeats.length > 6) {
    throw new BookingError('Please select between 1 and 6 seats.', 400, 'INVALID_SEAT_COUNT');
  }
  if (params.passengerNames.length !== uniqueSeats.length) {
    throw new BookingError(
      `Passenger count (${params.passengerNames.length}) must match selected seats (${uniqueSeats.length}).`,
      400,
      'PASSENGER_SEAT_MISMATCH'
    );
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    const route = db.prepare('SELECT * FROM routes WHERE id = ?').get(params.routeId) as unknown as RouteRecord | undefined;
    if (!route) {
      throw new BookingError('Selected route does not exist.', 404, 'ROUTE_NOT_FOUND');
    }

    const seatConfig = JSON.parse(route.seat_config_json) as SeatDefinition[];
    const seatMap = new Map(seatConfig.map((s) => [s.label.toUpperCase(), s]));

    let totalAmount = 0;
    for (const label of uniqueSeats) {
      const def = seatMap.get(label);
      if (!def) {
        throw new BookingError(`Seat ${label} does not exist on this ${route.mode}.`, 400, 'INVALID_SEAT');
      }
      totalAmount += Math.round(route.base_price * def.priceMultiplier);
    }

    // Check seat availability atomically inside BEGIN IMMEDIATE
    const placeholders = uniqueSeats.map(() => '?').join(', ');
    const conflicts = db
      .prepare(`SELECT seat_label FROM booked_seats WHERE route_id = ? AND seat_label IN (${placeholders})`)
      .all(route.id, ...uniqueSeats) as Array<{ seat_label: string }>;

    if (conflicts.length > 0) {
      throw new BookingError(
        `Seat(s) already booked: ${conflicts.map((c) => c.seat_label).join(', ')}. Please choose other seats.`,
        409,
        'SEAT_CONFLICT'
      );
    }

    const bookingId = crypto.randomUUID();
    const pnr = generatePnr(route.mode);
    const ticketHash = computeTicketSignature({
      pnr,
      userId: params.userId,
      routeId: route.id,
      seats: uniqueSeats,
      totalAmount,
    });
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO bookings (
        id, pnr, user_id, route_id, passenger_names_json, contact_email, contact_phone,
        seats_json, total_amount, status, booked_via, ticket_hash, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?, ?, ?)
    `).run(
      bookingId,
      pnr,
      params.userId,
      route.id,
      JSON.stringify(params.passengerNames.map((n) => n.trim())),
      params.contactEmail.trim(),
      params.contactPhone.trim(),
      JSON.stringify(uniqueSeats),
      totalAmount,
      params.bookedVia,
      ticketHash,
      now
    );

    const insertSeat = db.prepare('INSERT INTO booked_seats (route_id, seat_label, booking_id) VALUES (?, ?, ?)');
    for (const label of uniqueSeats) {
      insertSeat.run(route.id, label, bookingId);
    }

    writeAuditLog(
      db,
      params.userId,
      'BOOKING_CREATED',
      { pnr, routeId: route.id, mode: route.mode, seats: uniqueSeats, totalAmount, bookedVia: params.bookedVia },
      params.ipAddress ?? ''
    );

    db.exec('COMMIT');

    return {
      id: bookingId,
      pnr,
      routeId: route.id,
      mode: route.mode,
      carrier: route.carrier,
      code: route.code,
      origin: route.origin,
      originCode: route.origin_code,
      destination: route.destination,
      destinationCode: route.destination_code,
      departureTime: route.departure_time,
      arrivalTime: route.arrival_time,
      travelDate: route.travel_date,
      passengerNames: params.passengerNames.map((n) => n.trim()),
      contactEmail: params.contactEmail.trim(),
      contactPhone: params.contactPhone.trim(),
      seats: uniqueSeats,
      totalAmount,
      status: 'CONFIRMED',
      bookedVia: params.bookedVia,
      ticketHash,
      createdAt: now,
      cancelledAt: null,
    };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function getUserBookings(db: DatabaseSync, userId: string): BookingDto[] {
  const rows = db
    .prepare(`
      SELECT
        b.*,
        r.mode, r.carrier, r.code, r.origin, r.origin_code,
        r.destination, r.destination_code, r.departure_time, r.arrival_time, r.travel_date
      FROM bookings b
      JOIN routes r ON r.id = b.route_id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `)
    .all(userId) as Array<Record<string, unknown>>;

  return rows.map(mapBookingJoinRow);
}

export function cancelUserBooking(
  db: DatabaseSync,
  userId: string,
  pnr: string,
  ipAddress = ''
): BookingDto {
  const cleanPnr = pnr.trim().toUpperCase();
  db.exec('BEGIN IMMEDIATE');
  try {
    const existing = db
      .prepare('SELECT id, user_id, status FROM bookings WHERE pnr = ?')
      .get(cleanPnr) as { id: string; user_id: string; status: string } | undefined;

    if (!existing || existing.user_id !== userId) {
      throw new BookingError('Booking PNR not found for your account.', 404, 'BOOKING_NOT_FOUND');
    }
    if (existing.status === 'CANCELLED') {
      throw new BookingError('This booking is already cancelled.', 400, 'ALREADY_CANCELLED');
    }

    const now = new Date().toISOString();
    db.prepare(`UPDATE bookings SET status = 'CANCELLED', cancelled_at = ? WHERE id = ?`).run(now, existing.id);
    db.prepare('DELETE FROM booked_seats WHERE booking_id = ?').run(existing.id);

    writeAuditLog(db, userId, 'BOOKING_CANCELLED', { pnr: cleanPnr }, ipAddress);
    db.exec('COMMIT');

    const updated = db
      .prepare(`
        SELECT
          b.*,
          r.mode, r.carrier, r.code, r.origin, r.origin_code,
          r.destination, r.destination_code, r.departure_time, r.arrival_time, r.travel_date
        FROM bookings b
        JOIN routes r ON r.id = b.route_id
        WHERE b.id = ?
      `)
      .get(existing.id) as Record<string, unknown>;

    return mapBookingJoinRow(updated);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function verifyTicketByPnr(db: DatabaseSync, pnr: string) {
  const cleanPnr = pnr.trim().toUpperCase();
  const row = db
    .prepare(`
      SELECT
        b.*,
        r.mode, r.carrier, r.code, r.origin, r.origin_code,
        r.destination, r.destination_code, r.departure_time, r.arrival_time, r.travel_date
      FROM bookings b
      JOIN routes r ON r.id = b.route_id
      WHERE b.pnr = ?
    `)
    .get(cleanPnr) as Record<string, unknown> | undefined;

  if (!row) return null;
  const seats = JSON.parse(String(row.seats_json)) as string[];
  const expected = computeTicketSignature({
    pnr: String(row.pnr),
    userId: String(row.user_id),
    routeId: String(row.route_id),
    seats,
    totalAmount: Number(row.total_amount),
  });

  return {
    pnr: String(row.pnr),
    status: String(row.status),
    mode: String(row.mode),
    carrier: String(row.carrier),
    code: String(row.code),
    origin: String(row.origin),
    destination: String(row.destination),
    travelDate: String(row.travel_date),
    seats,
    cryptographicAuthentic: expected === String(row.ticket_hash),
    ticketHash: String(row.ticket_hash),
  };
}

function mapBookingJoinRow(row: Record<string, unknown>): BookingDto {
  return {
    id: String(row.id),
    pnr: String(row.pnr),
    routeId: String(row.route_id),
    mode: row.mode as TransportMode,
    carrier: String(row.carrier),
    code: String(row.code),
    origin: String(row.origin),
    originCode: String(row.origin_code),
    destination: String(row.destination),
    destinationCode: String(row.destination_code),
    departureTime: String(row.departure_time),
    arrivalTime: String(row.arrival_time),
    travelDate: String(row.travel_date),
    passengerNames: JSON.parse(String(row.passenger_names_json)) as string[],
    contactEmail: String(row.contact_email),
    contactPhone: String(row.contact_phone),
    seats: JSON.parse(String(row.seats_json)) as string[],
    totalAmount: Number(row.total_amount),
    status: row.status as 'CONFIRMED' | 'CANCELLED',
    bookedVia: row.booked_via as 'WEB_UI' | 'AI_CONCIERGE',
    ticketHash: String(row.ticket_hash),
    createdAt: String(row.created_at),
    cancelledAt: row.cancelled_at ? String(row.cancelled_at) : null,
  };
}
