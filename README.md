# TripPlanner 3D — Multi-Agent AI Trip Planning Platform

Interactive **3D Trip Planning Platform** featuring a zoomable Three.js Earth globe, 1–30 day procedural 3D destination scene viewer, 7-category Budget Manager, browser-side Bring-Your-Own-Key (BYOK) multi-AI engine, live Open-Meteo weather forecasts, and a privacy-first MongoDB vault.

---

## Key Features

1. **Interactive 3D Globe & 1–30 Day Scene Viewer (`trip-planner/scenes-3d.js`):**
   - Google-Earth-style zoomable globe (`Full Earth` down to `State View`) with ambient global flight arcs, Origin/Destination pin picking, and Day/Cosmic 3D theme modes.
   - Procedural 3D destination landmarks & terrain presets (Eiffel Tower, London Skyline, Dubai Skyline, Ujjain Temples, Manali Alpine Glaciers, Tropical Coastlines, Waterfalls, Lakes, Wildlife Safaris, Deserts, Palaces, and Riverfronts) paired with an interactive 1–30 day waypoint inspector and dynamic transport animations (Train, Flight, Bus, Hybrid Multi-Leg).

2. **Browser-Side BYOK Multi-AI Engine (`trip-planner/ai-client.js`):**
   - AI requests run **directly from the user's browser** to their chosen provider (Groq, Google Gemini, OpenAI, OpenRouter, Anthropic, DeepSeek, Mistral, xAI Grok, Cerebras, Together, Fireworks, Hugging Face, NVIDIA NIM, or custom OpenAI-compatible URL).
   - Server-side AI calls are disabled (`POST /api/ai-plan` returns `410 Gone`).

3. **Privacy-First Auth & Zero-DB Mode (`server.js`, `lib/privacy.js`, `models/TripUser.js`):**
   - **Encrypted MongoDB Account (`tripusers` collection):** Mobile numbers, emails, and optional AI keys are encrypted at rest with **AES-256-GCM**; passwords use salted **`scrypt`** hashes; duplicate detection uses keyed HMAC-SHA256 blind indexes.
   - **1-Click Private Guest Mode (Zero-DB):** Browse immediately with zero MongoDB writes, session-only HTTP-only cookies, and strict browser `sessionStorage` isolation (no cross-session leakage into `localStorage`).
   - **User Privacy Controls:** Full JSON export (`/api/user/export`) and 1-click permanent MongoDB account erasure (`DELETE /api/user/account`).

4. **7-Category Budget Manager, Saved Plans & Lifecycle Tracking:**
   - Instant tier comparison (`Budget`, `Balanced`, `Luxury` approx. previews), interactive 7-category spend allocation (`Budget` tab & Drawer), DB-synced **Saved Plans** drafts, manual/auto trip lifecycle tracking (`Upcoming`, `Ongoing`, `Completed`, `Cancelled`), and persistent support tickets.

5. **Dual-Mode Subscription Checkout (`/api/payments/*`):**
   - Supports **Razorpay Checkout** (`RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` with HMAC signature verification) or a verified local sandbox flow (`Monthly ₹99` / `Yearly ₹999`), automatically locking sandbox mode in production unless `ALLOW_SANDBOX_PAYMENTS=true`.

---

## Project Structure

```text
Trip-Planner/
├── server.js                # Node HTTP API, MongoDB integration, gzip + ETag static server
├── lib/privacy.js           # AES-256-GCM field cipher, HMAC blind hash, scrypt & session cookies
├── models/TripUser.js       # Mongoose schema for tripusers collection
├── package.json             # Project manifest & scripts (node >= 18, mongoose ^8.24.15)
├── LICENSE                  # MIT License
├── .env                     # Local environment config (excluded from Git)
├── trip-planner/            # Primary frontend web application
│   ├── index.html           # Multi-view SPA shell, auth gate, modals & floating AI chat
│   ├── style.css            # Glassmorphism & Cosmic 3D styling
│   ├── app.js               # State, planning engine, Budget Manager, auth & Saved Plans UI
│   ├── ai-client.js         # Browser-side multi-provider AI client & Web Crypto ephemeral vault
│   ├── scenes-3d.js         # Three.js Earth globe, 3D landmark scenes & waypoint controls
│   └── assets/              # Welcome video & media assets
└── hotel-agent/             # Companion partner hotel agent module (under team development)
```

---

## Local Setup & Run

1. **Prerequisites:** Node.js `>= 18.0.0` and MongoDB running locally on `127.0.0.1:27017` (optional — Private Guest mode still works if MongoDB is offline).

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure `.env` (optional for local development):**
   ```env
   PORT=3000
   HOST=127.0.0.1
   MONGO_URI=mongodb://127.0.0.1:27017/tripplanner
   DATA_ENCRYPTION_KEY=<64-hex-chars>
   SESSION_SECRET=<64-hex-chars>
   # Optional live payments:
   # RAZORPAY_KEY_ID=rzp_test_...
   # RAZORPAY_KEY_SECRET=...
   ```
   *(If `DATA_ENCRYPTION_KEY` / `SESSION_SECRET` are omitted locally, ephemeral 256-bit keys are generated for the process lifetime; set fixed secrets in `.env` for persistent encryption across restarts.)*

4. **Start the server:**
   ```bash
   npm start
   ```
   Visit `http://localhost:3000` (health check at `http://localhost:3000/api/health`).

---

## Deploy Live on Render (`render.yaml`)

1. Push your latest repository changes to GitHub (`Render` pulls directly from your GitHub repo).
2. Leave **Root Directory** blank (repo root `.`) — **do not** set it to `trip-planner`, because `package.json` and `server.js` at the root automatically serve only the `trip-planner/` frontend while keeping `hotel-agent/` separate.
3. Choose either option on [Render](https://dashboard.render.com):
   - **Option A — Render Blueprint (Recommended):** Click **New → Blueprint**, select your `Trip-Planner` repository (uses `render.yaml`), and paste your MongoDB connection string (`mongodb+srv://...`) when prompted for **`MONGO_URI`**.
   - **Option B — Manual Web Service:** Click **New → Web Service**, select `Trip-Planner`, keep **Root Directory** empty, set **Build Command** = `npm install`, **Start Command** = `npm start`, **Health Check Path** = `/api/health`, then open **Environment → Environment Variables** and add:
     - `MONGO_URI` = your MongoDB Atlas connection URI (remember to allow `0.0.0.0/0` in MongoDB Atlas Network Access)
     - `DATA_ENCRYPTION_KEY` = any random 64-hex or long secret string
     - `SESSION_SECRET` = any random 64-hex or long secret string
     - `ALLOW_SANDBOX_PAYMENTS` = `true` (if you want demo ₹99 / ₹999 Pro upgrades without live Razorpay keys)

---

## Team & Contributions

| Member | Role | Responsibilities |
|---|---|---|
| **Bhaskar** | Trip Planner Backend Lead | Architected `server.js`, privacy cryptography (`lib/privacy.js`), MongoDB `TripUser` persistence, Open-Meteo weather & Nominatim geocoding, and dual-mode payment verification. |
| **Ajeet** | Trip Planner Frontend Lead | Built the `trip-planner/` experience including the interactive Three.js 3D Earth globe, procedural 3D destination scenes (`scenes-3d.js`), unified planner dashboard, Budget Manager, and floating AI chat UI. |
| **Swastik** | Hotel Agent Backend Lead | Developing the `hotel-agent/` backend logic, room inventory state, availability lookup, and demo reservation handlers. |
| **Krishna** | Hotel Agent Frontend Lead | Designing and building the companion `hotel-agent/` web UI for hotel listings, room availability cards, and demo booking confirmations. |
| **Akhilesh** | Cross-Site Integration & Merge Lead | Bridging and merging the **Trip Planner** and **Partner Hotel Agent** websites into a unified cross-origin flow. |

---

## License

This project is open source under the [MIT License](LICENSE).
