import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.ts';
import { createDatabase } from '../src/db.ts';

process.env.NODE_ENV = 'test';

async function startTestServer() {
  const db = createDatabase(':memory:');
  const { app } = createApp(db);
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${address.port}`;
  return {
    baseUrl,
    db,
    close: () => new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve()))),
  };
}

async function reqJson(
  baseUrl: string,
  path: string,
  opts: { method?: string; body?: unknown; cookie?: string } = {}
) {
  const res = await fetch(`${baseUrl}${path}`, {
    method: opts.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(opts.cookie ? { Cookie: opts.cookie } : {}),
    },
    ...(opts.body !== undefined ? { body: JSON.stringify(opts.body) } : {}),
  });
  const setCookie = res.headers.get('set-cookie');
  const data = await res.json();
  return { status: res.status, headers: res.headers, setCookie, data };
}

test('Voya3D end-to-end security, ACID booking, cancellation, and AI concierge flow', async () => {
  const srv = await startTestServer();
  try {
    // 1. Health & security headers
    const health = await reqJson(srv.baseUrl, '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.ok, true);
    assert.equal(health.headers.get('x-powered-by'), null);
    assert.ok(health.headers.get('x-content-type-options'));

    // 2. Register user A (receives HttpOnly cookie)
    const regA = await reqJson(srv.baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Aarav Test',
        email: 'aarav@example.com',
        phone: '+919876543210',
        password: 'StrongPassword123',
      },
    });
    assert.equal(regA.status, 201);
    assert.equal(regA.data.user.email, 'aarav@example.com');
    assert.equal(regA.data.user.password_hash, undefined);
    assert.ok(regA.setCookie?.includes('HttpOnly'));
    const cookieA = regA.setCookie!.split(';')[0];

    // 3. Register user B
    const regB = await reqJson(srv.baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Priya Test',
        email: 'priya@example.com',
        phone: '+919988776655',
        password: 'AnotherPassword99',
      },
    });
    assert.equal(regB.status, 201);
    const cookieB = regB.setCookie!.split(';')[0];

    // 4. Search flight routes
    const routesRes = await reqJson(srv.baseUrl, '/api/routes?mode=flight&origin=Delhi&destination=Mumbai');
    assert.equal(routesRes.status, 200);
    assert.ok(routesRes.data.routes.length > 0);
    const route = routesRes.data.routes[0];

    // 5. Inspect seats & book 3A for User A
    const seatsRes = await reqJson(srv.baseUrl, `/api/routes/${route.id}/seats`);
    assert.equal(seatsRes.status, 200);
    assert.ok(seatsRes.data.seats.some((s: { label: string }) => s.label === '3A'));

    const bookA = await reqJson(srv.baseUrl, '/api/bookings', {
      method: 'POST',
      cookie: cookieA,
      body: {
        routeId: route.id,
        seats: ['3A'],
        passengerNames: ['Aarav Test'],
        contactEmail: 'aarav@example.com',
        contactPhone: '+919876543210',
      },
    });
    assert.equal(bookA.status, 201);
    assert.match(bookA.data.booking.pnr, /^VYF-/);
    assert.equal(bookA.data.booking.status, 'CONFIRMED');

    // 6. Double-booking prevention: User B tries same seat 3A -> 409 SEAT_CONFLICT
    const bookBConflict = await reqJson(srv.baseUrl, '/api/bookings', {
      method: 'POST',
      cookie: cookieB,
      body: {
        routeId: route.id,
        seats: ['3A'],
        passengerNames: ['Priya Test'],
        contactEmail: 'priya@example.com',
        contactPhone: '+919988776655',
      },
    });
    assert.equal(bookBConflict.status, 409);
    assert.equal(bookBConflict.data.code, 'SEAT_CONFLICT');

    // 7. Verify cryptographic ticket signature
    const verifyRes = await reqJson(srv.baseUrl, `/api/bookings/verify/${bookA.data.booking.pnr}`);
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.data.verification.cryptographicAuthentic, true);

    // 8. Cancel User A's booking -> seat 3A released -> User B can now book 3A
    const cancelA = await reqJson(srv.baseUrl, `/api/bookings/${bookA.data.booking.pnr}/cancel`, {
      method: 'POST',
      cookie: cookieA,
    });
    assert.equal(cancelA.status, 200);
    assert.equal(cancelA.data.booking.status, 'CANCELLED');

    const bookBAfterCancel = await reqJson(srv.baseUrl, '/api/bookings', {
      method: 'POST',
      cookie: cookieB,
      body: {
        routeId: route.id,
        seats: ['3A'],
        passengerNames: ['Priya Test'],
        contactEmail: 'priya@example.com',
        contactPhone: '+919988776655',
      },
    });
    assert.equal(bookBAfterCancel.status, 201);

    // 9. AI Concierge booking test for User A
    const aiBook = await reqJson(srv.baseUrl, '/api/ai/chat', {
      method: 'POST',
      cookie: cookieA,
      body: { message: 'Book a bus Mumbai to Pune for me' },
    });
    assert.equal(aiBook.status, 200);
    assert.ok(aiBook.data.actions.some((a: { type: string }) => a.type === 'BOOKING_CONFIRMED'));

    // 10. Logout revokes session cookie server-side
    const logoutA = await reqJson(srv.baseUrl, '/api/auth/logout', {
      method: 'POST',
      cookie: cookieA,
    });
    assert.equal(logoutA.status, 200);

    const afterLogout = await reqJson(srv.baseUrl, '/api/bookings', { cookie: cookieA });
    assert.equal(afterLogout.status, 401);
  } finally {
    await srv.close();
  }
});
