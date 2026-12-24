import crypto from 'node:crypto';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { handleAiChat } from './aiConcierge.ts';
import { attachAuth, requireAuth, SESSION_COOKIE_NAME, type AuthenticatedRequest } from './authMiddleware.ts';
import {
  BookingError,
  cancelUserBooking,
  createBooking,
  getRouteSeats,
  getUserBookings,
  searchRoutes,
  verifyTicketByPnr,
} from './bookingService.ts';
import { config } from './config.ts';
import { createDatabase, writeAuditLog, type TransportMode } from './db.ts';
import { hashPassword, signSessionToken, verifyPassword } from './security.ts';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address').max(120),
  phone: z.string().trim().min(6, 'Please enter a valid phone number').max(20),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must include a letter')
    .regex(/[0-9]/, 'Password must include a number'),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(128),
});

const bookingSchema = z.object({
  routeId: z.string().trim().min(2).max(100),
  seats: z.array(z.string().trim().min(1).max(10)).min(1).max(6),
  passengerNames: z.array(z.string().trim().min(2).max(80)).min(1).max(6),
  contactEmail: z.string().trim().email().max(120),
  contactPhone: z.string().trim().min(6).max(20),
});

const aiChatSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  previousInteractionId: z.string().trim().max(200).optional(),
});

function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProd,
    maxAge: config.sessionTtlMs,
    path: '/',
  });
}

function createUserSession(
  db: DatabaseSync,
  user: { id: string; email: string; name: string },
  req: Request
): string {
  const sessionId = crypto.randomUUID();
  const now = Date.now();
  const exp = now + config.sessionTtlMs;

  db.prepare(
    `INSERT INTO sessions (id, user_id, expires_at, user_agent, ip_address, created_at) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    sessionId,
    user.id,
    new Date(exp).toISOString(),
    String(req.headers['user-agent'] ?? '').slice(0, 200),
    req.ip ?? '',
    new Date(now).toISOString()
  );

  return signSessionToken({
    sid: sessionId,
    uid: user.id,
    email: user.email,
    name: user.name,
    iat: now,
    exp,
  });
}

export function createApp(customDb?: DatabaseSync) {
  const db = customDb ?? createDatabase();
  const app = express();

  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
        },
      },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        const allowedExact = new Set([
          config.frontendOrigin,
          'http://localhost:5173',
          'http://127.0.0.1:5173',
          'http://localhost:4000',
        ]);
        if (allowedExact.has(origin)) return callback(null, true);
        if (!config.isProd && /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/i.test(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
    })
  );

  app.use(express.json({ limit: '64kb' }));
  app.use(cookieParser());
  app.use(attachAuth(db));

  const isTest = process.env.NODE_ENV === 'test';
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isTest ? 1000 : 40,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication attempts. Please try again later.', code: 'RATE_LIMITED' },
  });

  const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isTest ? 1000 : 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many AI requests. Please wait a moment.', code: 'RATE_LIMITED' },
  });

  // Health & Security Status
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'Voya3D Secure API',
      aiEngine: config.geminiApiKey ? 'gemini-4-hydrogen' : 'local-concierge-fallback',
      geminiConfigured: Boolean(config.geminiApiKey),
      securityFeatures: [
        'scrypt Password Hashing (per-user 16-byte CSPRNG salt)',
        'HttpOnly + SameSite=Lax HMAC-SHA256 Signed Sessions',
        'Server-Side Session Revocation & Audit Logging',
        'SQLite WAL + BEGIN IMMEDIATE Atomic Seat Locking',
        'HMAC-SHA256 Tamper-Evident PNR Verification',
        'Helmet Security Headers + Zod Schema Validation + Rate Limiting',
      ],
    });
  });

  // Auth Routes
  app.post('/api/auth/register', authLimiter, (req, res, next) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data' });
        return;
      }

      const emailLower = parsed.data.email.toLowerCase();
      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(emailLower);
      if (existing) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }

      const userId = crypto.randomUUID();
      const passwordHash = hashPassword(parsed.data.password);
      const now = new Date().toISOString();

      db.prepare(
        `INSERT INTO users (id, name, email, phone, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)`
      ).run(userId, parsed.data.name, emailLower, parsed.data.phone, passwordHash, now);

      const user = { id: userId, email: emailLower, name: parsed.data.name, phone: parsed.data.phone };
      const token = createUserSession(db, user, req);
      setSessionCookie(res, token);
      writeAuditLog(db, userId, 'USER_REGISTERED', { email: emailLower }, req.ip ?? '');

      res.status(201).json({ user });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/login', authLimiter, (req, res, next) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Valid email and password are required.' });
        return;
      }

      const emailLower = parsed.data.email.toLowerCase();
      const row = db
        .prepare('SELECT id, name, email, phone, password_hash FROM users WHERE email = ?')
        .get(emailLower) as
        | { id: string; name: string; email: string; phone: string; password_hash: string }
        | undefined;

      if (!row || !verifyPassword(parsed.data.password, row.password_hash)) {
        writeAuditLog(db, row?.id ?? null, 'LOGIN_FAILED', { email: emailLower }, req.ip ?? '');
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const user = { id: row.id, email: row.email, name: row.name, phone: row.phone };
      const token = createUserSession(db, user, req);
      setSessionCookie(res, token);
      writeAuditLog(db, row.id, 'LOGIN_SUCCESS', { email: row.email }, req.ip ?? '');

      res.json({ user });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/logout', (req: AuthenticatedRequest, res) => {
    if (req.user) {
      db.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ?').run(
        new Date().toISOString(),
        req.user.sessionId
      );
      writeAuditLog(db, req.user.id, 'LOGOUT', {}, req.ip ?? '');
    }
    res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    res.json({ ok: true });
  });

  app.get('/api/auth/me', (req: AuthenticatedRequest, res) => {
    if (!req.user) {
      res.json({ user: null });
      return;
    }
    const row = db
      .prepare('SELECT id, name, email, phone FROM users WHERE id = ?')
      .get(req.user.id) as { id: string; name: string; email: string; phone: string } | undefined;

    res.json({ user: row ?? null });
  });

  // Routes & 3D Seat Inventory
  app.get('/api/routes', (req, res) => {
    const modeRaw = typeof req.query.mode === 'string' ? req.query.mode.trim().toLowerCase() : '';
    const mode =
      modeRaw === 'flight' || modeRaw === 'train' || modeRaw === 'bus'
        ? (modeRaw as TransportMode)
        : undefined;
    const origin = typeof req.query.origin === 'string' ? req.query.origin : undefined;
    const destination = typeof req.query.destination === 'string' ? req.query.destination : undefined;
    const date = typeof req.query.date === 'string' ? req.query.date : undefined;
    const maxPrice =
      typeof req.query.maxPrice === 'string' && req.query.maxPrice.trim()
        ? Number(req.query.maxPrice)
        : undefined;

    const routes = searchRoutes(db, { mode, origin, destination, date, maxPrice });
    res.json({ routes });
  });

  app.get('/api/routes/:id/seats', (req, res, next) => {
    try {
      const result = getRouteSeats(db, String(req.params.id));
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // Protected Booking Endpoints
  app.post('/api/bookings', requireAuth, (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = bookingSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid booking request' });
        return;
      }

      const booking = createBooking(db, {
        userId: req.user!.id,
        routeId: parsed.data.routeId,
        seats: parsed.data.seats,
        passengerNames: parsed.data.passengerNames,
        contactEmail: parsed.data.contactEmail,
        contactPhone: parsed.data.contactPhone,
        bookedVia: 'WEB_UI',
        ipAddress: req.ip ?? '',
      });

      res.status(201).json({ booking });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/bookings', requireAuth, (req: AuthenticatedRequest, res) => {
    const bookings = getUserBookings(db, req.user!.id);
    res.json({ bookings });
  });

  app.post('/api/bookings/:pnr/cancel', requireAuth, (req: AuthenticatedRequest, res, next) => {
    try {
      const booking = cancelUserBooking(db, req.user!.id, String(req.params.pnr), req.ip ?? '');
      res.json({ booking });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/bookings/verify/:pnr', (req, res) => {
    const verification = verifyTicketByPnr(db, String(req.params.pnr));
    if (!verification) {
      res.status(404).json({ error: 'Ticket PNR not found.' });
      return;
    }
    res.json({ verification });
  });

  app.get('/api/security/audit', requireAuth, (req: AuthenticatedRequest, res) => {
    const logs = db
      .prepare(
        `SELECT id, action, details_json, created_at FROM audit_logs WHERE user_id = ? ORDER BY id DESC LIMIT 25`
      )
      .all(req.user!.id) as Array<{ id: number; action: string; details_json: string; created_at: string }>;

    res.json({
      logs: logs.map((l) => ({
        id: l.id,
        action: l.action,
        details: JSON.parse(l.details_json),
        createdAt: l.created_at,
      })),
    });
  });

  // AI Concierge Endpoint (Gemini 4 Hydrogen + Tool Calling)
  app.post('/api/ai/chat', aiLimiter, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = aiChatSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Please enter a valid message (max 2000 characters).' });
        return;
      }

      let userCtx: { id: string; name: string; email: string; phone?: string } | null = null;
      if (req.user) {
        const row = db
          .prepare('SELECT id, name, email, phone FROM users WHERE id = ?')
          .get(req.user.id) as { id: string; name: string; email: string; phone: string } | undefined;
        if (row) userCtx = row;
      }

      const result = await handleAiChat(db, {
        message: parsed.data.message,
        previousInteractionId: parsed.data.previousInteractionId,
        user: userCtx,
        ipAddress: req.ip ?? '',
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // Global Error Handler (never leaks internal stack traces)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof BookingError) {
      res.status(err.statusCode).json({ error: err.message, code: err.code });
      return;
    }
    console.error('[Voya3D Error]', err);
    res.status(500).json({
      error: 'Something went wrong on our secure server. Please try again.',
      code: 'INTERNAL_ERROR',
    });
  });

  return { app, db };
}
