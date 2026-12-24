import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { config } from './config.ts';

export type TransportMode = 'flight' | 'train' | 'bus';

export interface SeatDefinition {
  label: string;
  row: number;
  col: number;
  deck: 'main' | 'lower' | 'upper';
  tier: 'premium' | 'standard';
  priceMultiplier: number;
  window: boolean;
}

export interface RouteRecord {
  id: string;
  mode: TransportMode;
  carrier: string;
  code: string;
  origin: string;
  origin_code: string;
  destination: string;
  destination_code: string;
  departure_time: string;
  arrival_time: string;
  duration_mins: number;
  travel_date: string;
  base_price: number;
  cabin_class: string;
  amenities_json: string;
  seat_config_json: string;
  rating: number;
}

export function createDatabase(dbFilePath: string = config.dbPath): DatabaseSync {
  if (dbFilePath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  }

  const db = new DatabaseSync(dbFilePath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      revoked_at TEXT,
      user_agent TEXT NOT NULL DEFAULT '',
      ip_address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS routes (
      id TEXT PRIMARY KEY,
      mode TEXT NOT NULL CHECK(mode IN ('flight','train','bus')),
      carrier TEXT NOT NULL,
      code TEXT NOT NULL,
      origin TEXT NOT NULL,
      origin_code TEXT NOT NULL,
      destination TEXT NOT NULL,
      destination_code TEXT NOT NULL,
      departure_time TEXT NOT NULL,
      arrival_time TEXT NOT NULL,
      duration_mins INTEGER NOT NULL,
      travel_date TEXT NOT NULL,
      base_price INTEGER NOT NULL,
      cabin_class TEXT NOT NULL,
      amenities_json TEXT NOT NULL,
      seat_config_json TEXT NOT NULL,
      rating REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      pnr TEXT UNIQUE NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      route_id TEXT NOT NULL REFERENCES routes(id),
      passenger_names_json TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      contact_phone TEXT NOT NULL,
      seats_json TEXT NOT NULL,
      total_amount INTEGER NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('CONFIRMED','CANCELLED')),
      booked_via TEXT NOT NULL CHECK(booked_via IN ('WEB_UI','AI_CONCIERGE')),
      ticket_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      cancelled_at TEXT
    );

    CREATE TABLE IF NOT EXISTS booked_seats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route_id TEXT NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
      seat_label TEXT NOT NULL,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      UNIQUE(route_id, seat_label)
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT,
      action TEXT NOT NULL,
      details_json TEXT NOT NULL,
      ip_address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_routes_search ON routes(mode, origin, destination, travel_date);
    CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  `);

  seedRoutes(db);
  return db;
}

function buildFlightSeats(): SeatDefinition[] {
  const seats: SeatDefinition[] = [];
  const cols = ['A', 'B', 'C', 'D', 'E', 'F'];
  for (let row = 1; row <= 8; row++) {
    const isBusiness = row <= 2;
    for (let c = 0; c < cols.length; c++) {
      if (isBusiness && (c === 1 || c === 4)) continue; // 2-2 spacious Business cabin
      seats.push({
        label: `${row}${cols[c]}`,
        row,
        col: c,
        deck: 'main',
        tier: isBusiness ? 'premium' : 'standard',
        priceMultiplier: isBusiness ? 1.65 : 1,
        window: c === 0 || c === 5,
      });
    }
  }
  return seats;
}

function buildTrainSeats(): SeatDefinition[] {
  const seats: SeatDefinition[] = [];
  const cols = ['A', 'B', 'C', 'D']; // 2-2 Executive / AC Chair Car / Sleeper Bay
  for (let row = 1; row <= 9; row++) {
    const isExec = row <= 2;
    for (let c = 0; c < cols.length; c++) {
      seats.push({
        label: `C${row}${cols[c]}`,
        row,
        col: c,
        deck: 'main',
        tier: isExec ? 'premium' : 'standard',
        priceMultiplier: isExec ? 1.45 : 1,
        window: c === 0 || c === 3,
      });
    }
  }
  return seats;
}

function buildBusSeats(): SeatDefinition[] {
  const seats: SeatDefinition[] = [];
  const cols = [0, 1, 2]; // 1 + 2 Sleeper/Recliner layout per deck
  for (const deck of ['lower', 'upper'] as const) {
    const prefix = deck === 'lower' ? 'L' : 'U';
    for (let row = 1; row <= 6; row++) {
      for (const c of cols) {
        const num = (row - 1) * 3 + c + 1;
        const isPremium = deck === 'lower' && row <= 2;
        seats.push({
          label: `${prefix}${num}`,
          row,
          col: c,
          deck,
          tier: isPremium ? 'premium' : 'standard',
          priceMultiplier: isPremium ? 1.25 : 1,
          window: c === 0 || c === 2,
        });
      }
    }
  }
  return seats;
}

function seedRoutes(db: DatabaseSync): void {
  const countRow = db.prepare('SELECT COUNT(*) as cnt FROM routes').get() as { cnt: number };
  if (countRow.cnt > 0) return;

  const flightSeats = JSON.stringify(buildFlightSeats());
  const trainSeats = JSON.stringify(buildTrainSeats());
  const busSeats = JSON.stringify(buildBusSeats());

  // Seed across upcoming dates relative to today + fixed dates so search always has rich inventory
  const dates: string[] = [];
  const baseDate = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    dates.push(d.toISOString().slice(0, 10));
  }

  const templates: Array<Omit<RouteRecord, 'id' | 'travel_date' | 'seat_config_json'> & { seatConfig: string }> = [
    {
      mode: 'flight',
      carrier: 'VoyaSky Air',
      code: 'VS-204',
      origin: 'Delhi',
      origin_code: 'DEL',
      destination: 'Mumbai',
      destination_code: 'BOM',
      departure_time: '07:15',
      arrival_time: '09:30',
      duration_mins: 135,
      base_price: 4850,
      cabin_class: 'Economy / Business',
      amenities_json: JSON.stringify(['In-flight Wi-Fi', 'Hot Meal', '15kg Check-in', 'USB-C Power']),
      seatConfig: flightSeats,
      rating: 4.8,
    },
    {
      mode: 'flight',
      carrier: 'AeroIndia Express',
      code: 'AI-881',
      origin: 'Delhi',
      origin_code: 'DEL',
      destination: 'Mumbai',
      destination_code: 'BOM',
      departure_time: '16:40',
      arrival_time: '18:55',
      duration_mins: 135,
      base_price: 5390,
      cabin_class: 'Economy / Business',
      amenities_json: JSON.stringify(['Priority Boarding', 'Snacks', 'Extra Legroom']),
      seatConfig: flightSeats,
      rating: 4.7,
    },
    {
      mode: 'flight',
      carrier: 'VoyaSky Air',
      code: 'VS-512',
      origin: 'Bengaluru',
      origin_code: 'BLR',
      destination: 'Delhi',
      destination_code: 'DEL',
      departure_time: '09:10',
      arrival_time: '12:00',
      duration_mins: 170,
      base_price: 6200,
      cabin_class: 'Economy / Business',
      amenities_json: JSON.stringify(['In-flight Wi-Fi', 'Hot Meal', 'Seatback Screen']),
      seatConfig: flightSeats,
      rating: 4.9,
    },
    {
      mode: 'flight',
      carrier: 'CloudJet',
      code: 'CJ-309',
      origin: 'Mumbai',
      origin_code: 'BOM',
      destination: 'Goa',
      destination_code: 'GOI',
      departure_time: '11:30',
      arrival_time: '12:45',
      duration_mins: 75,
      base_price: 3490,
      cabin_class: 'Economy / Business',
      amenities_json: JSON.stringify(['Cabin Baggage 7kg', 'Refreshments']),
      seatConfig: flightSeats,
      rating: 4.6,
    },
    {
      mode: 'train',
      carrier: 'Vande Bharat Express',
      code: '22952-VB',
      origin: 'Delhi',
      origin_code: 'NDLS',
      destination: 'Mumbai',
      destination_code: 'MMCT',
      departure_time: '06:00',
      arrival_time: '19:45',
      duration_mins: 825,
      base_price: 2450,
      cabin_class: 'AC Chair / Executive',
      amenities_json: JSON.stringify(['Bio-Vacuum Toilets', 'GPS Info Display', 'Catering Included', 'Power Sockets']),
      seatConfig: trainSeats,
      rating: 4.8,
    },
    {
      mode: 'train',
      carrier: 'Rajdhani Superfast',
      code: '12952-RJ',
      origin: 'Delhi',
      origin_code: 'NDLS',
      destination: 'Mumbai',
      destination_code: 'MMCT',
      departure_time: '16:55',
      arrival_time: '08:35',
      duration_mins: 940,
      base_price: 2890,
      cabin_class: '2AC / 1AC Suite',
      amenities_json: JSON.stringify(['Overnight Bedding', 'Dinner & Breakfast', 'Reading Lamp']),
      seatConfig: trainSeats,
      rating: 4.7,
    },
    {
      mode: 'train',
      carrier: 'Shatabdi Bullet',
      code: '12007-SH',
      origin: 'Bengaluru',
      origin_code: 'SBC',
      destination: 'Chennai',
      destination_code: 'MAS',
      departure_time: '06:00',
      arrival_time: '11:00',
      duration_mins: 300,
      base_price: 1180,
      cabin_class: 'AC Chair / Executive',
      amenities_json: JSON.stringify(['Breakfast Included', 'Reclining Seats', 'Wi-Fi']),
      seatConfig: trainSeats,
      rating: 4.6,
    },
    {
      mode: 'train',
      carrier: 'PinkCity Vande Express',
      code: '20977-PV',
      origin: 'Delhi',
      origin_code: 'NDLS',
      destination: 'Jaipur',
      destination_code: 'JP',
      departure_time: '08:15',
      arrival_time: '12:05',
      duration_mins: 230,
      base_price: 980,
      cabin_class: 'AC Chair / Executive',
      amenities_json: JSON.stringify(['Panoramic Windows', 'Snacks', 'USB Charging']),
      seatConfig: trainSeats,
      rating: 4.7,
    },
    {
      mode: 'bus',
      carrier: 'VoyaLux Volvo 9600',
      code: 'VL-9601',
      origin: 'Mumbai',
      origin_code: 'BOM-HUB',
      destination: 'Pune',
      destination_code: 'PNQ-HUB',
      departure_time: '07:30',
      arrival_time: '10:45',
      duration_mins: 195,
      base_price: 690,
      cabin_class: 'AC Sleeper / Semi-Sleeper',
      amenities_json: JSON.stringify(['Live GPS Tracking', 'Blanket & Pillow', 'Water Bottle', 'CCTV Security']),
      seatConfig: busSeats,
      rating: 4.7,
    },
    {
      mode: 'bus',
      carrier: 'GreenLine EV Coach',
      code: 'GL-404',
      origin: 'Delhi',
      origin_code: 'DEL-ISBT',
      destination: 'Jaipur',
      destination_code: 'JAI-HUB',
      departure_time: '22:30',
      arrival_time: '04:15',
      duration_mins: 345,
      base_price: 890,
      cabin_class: 'Electric AC Sleeper',
      amenities_json: JSON.stringify(['Zero-Emission EV', 'Reading Light', 'Emergency SOS', 'USB-C']),
      seatConfig: busSeats,
      rating: 4.8,
    },
    {
      mode: 'bus',
      carrier: 'Deccan Cruiser',
      code: 'DC-718',
      origin: 'Bengaluru',
      origin_code: 'BLR-MJ',
      destination: 'Hyderabad',
      destination_code: 'HYD-HUB',
      departure_time: '21:15',
      arrival_time: '06:00',
      duration_mins: 525,
      base_price: 1350,
      cabin_class: 'Multi-Axle AC Sleeper',
      amenities_json: JSON.stringify(['Air Suspension', 'Privacy Curtains', 'Live Tracking', 'Charging Port']),
      seatConfig: busSeats,
      rating: 4.6,
    },
    {
      mode: 'bus',
      carrier: 'Konkan Glide',
      code: 'KG-112',
      origin: 'Mumbai',
      origin_code: 'BOM-HUB',
      destination: 'Goa',
      destination_code: 'GOI-MAP',
      departure_time: '20:00',
      arrival_time: '07:30',
      duration_mins: 690,
      base_price: 1490,
      cabin_class: 'Luxury Sleeper Deck',
      amenities_json: JSON.stringify(['Recliner & Berth', 'Wi-Fi', 'Fresh Linen', 'SOS Button']),
      seatConfig: busSeats,
      rating: 4.7,
    },
  ];

  const insertRoute = db.prepare(`
    INSERT INTO routes (
      id, mode, carrier, code, origin, origin_code, destination, destination_code,
      departure_time, arrival_time, duration_mins, travel_date, base_price,
      cabin_class, amenities_json, seat_config_json, rating
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN IMMEDIATE');
  try {
    for (let dIdx = 0; dIdx < dates.length; dIdx++) {
      const dateStr = dates[dIdx];
      for (const tpl of templates) {
        const id = `${tpl.code.toLowerCase()}-${dateStr}`;
        insertRoute.run(
          id,
          tpl.mode,
          tpl.carrier,
          tpl.code,
          tpl.origin,
          tpl.origin_code,
          tpl.destination,
          tpl.destination_code,
          tpl.departure_time,
          tpl.arrival_time,
          tpl.duration_mins,
          dateStr,
          tpl.base_price + dIdx * 50,
          tpl.cabin_class,
          tpl.amenities_json,
          tpl.seatConfig,
          tpl.rating
        );
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function writeAuditLog(
  db: DatabaseSync,
  userId: string | null,
  action: string,
  details: Record<string, unknown>,
  ipAddress = ''
): void {
  db.prepare(
    `INSERT INTO audit_logs (user_id, action, details_json, ip_address, created_at) VALUES (?, ?, ?, ?, ?)`
  ).run(userId, action, JSON.stringify(details), ipAddress, new Date().toISOString());
}
