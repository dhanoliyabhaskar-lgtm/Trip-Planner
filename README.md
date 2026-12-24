# Voya3D — 3D Bus, Train & Flight Booking Platform + AI Concierge

Voya3D is a full-stack 3D travel booking platform for **Buses, Trains, and Flights** featuring interactive Three.js 3D cabins, a **Gemini 4 Hydrogen** AI concierge capable of answering any doubts and booking tickets via tool calling, and a hardened Express + SQLite backend.

## Key Features

- **3D Interactive Travel Hub**: Real-time Three.js WebGL globe with orbiting 3D Airplane, High-Speed Bullet Train, and Luxury Coach Bus along glowing route arcs.
- **3D Cabin Seat Selector**:
  - **Flight**: Business (2-2) and Economy (3-3) 3D aircraft cabin.
  - **Train**: Executive and AC Chair Car 3D coach layout.
  - **Bus**: Lower & Upper deck 3D sleeper/recliner studio with deck toggles.
  - Supports orbit/zoom, camera presets (`3D Cabin`, `Top Map`, `Front View`), hover seat HUD, and click-to-select raycasting.
- **Voya AI Concierge (`gemini-4-hydrogen`)**:
  - Answers booking doubts, website navigation questions, and general/random doubts.
  - Executes live route searches, seat checks, ticket bookings, and cancellations via `@google/genai` Interactions API function calling (`search_routes`, `get_route_seats`, `book_ticket`, `get_my_bookings`, `cancel_booking`).
  - Includes a built-in Local Concierge Fallback when `GEMINI_API_KEY` is not yet set in `backend/.env`.
- **Hardened Security & ACID Database**:
  - `scrypt` password hashing with random per-user 16-byte CSPRNG salts + `timingSafeEqual`.
  - `HttpOnly`, `SameSite=Lax`, HMAC-SHA256 signed session cookies with server-side revocation (`sessions` table).
  - SQLite WAL mode + `BEGIN IMMEDIATE` atomic transactions preventing double-booking (`UNIQUE(route_id, seat_label)`).
  - Server-authoritative fare calculation + HMAC-SHA256 tamper-evident PNR ticket verification (`/api/bookings/verify/:pnr`).
  - `helmet` security headers, `cors`, `express-rate-limit`, `zod` schema validation, and per-user `audit_logs`.

## Running Locally

1. **Configure Gemini API Key (recommended for full Gemini 4 Hydrogen AI):**
   Copy `backend/.env.example` to `backend/.env` and set `GEMINI_API_KEY` and a strong `SESSION_SECRET`:
   ```bash
   cp backend/.env.example backend/.env
   ```

2. **Start Backend (port 4000):**
   ```bash
   npm run dev:backend
   ```

3. **Start Frontend (port 5173):**
   ```bash
   npm run dev:frontend
   ```

4. **Run Tests & Builds:**
   ```bash
   npm run test:backend
   npm run build
   ```
