# TripPlanner 3D — Agentic Trip Planner

An interactive, **3D WebGL-powered Multi-Agent Trip Planner** built for **The Open Agentic Web Challenge** by Cognizant AI Labs. **TripPlanner 3D** combines a Three.js interactive 3D Earth globe, procedural 3D destination landmarks, live weather telemetry, multi-modal transport & budget estimation, and a Groq-powered AI trip planning engine—designed to integrate seamlessly with an independent partner **Hotel Agent** website under the **Open Agentic Web (WWAW)** specification.

---

## Live Demo

* **Trip Planner Agent (`trip-planner/`):** `Work in progress — runs locally via node server.js`
* **Partner Hotel Agent (`hotel-agent/`):** `Work in progress — under active development`

---

## Key Features (Implemented)

* **Interactive 3D Globe & Space Engine (`scenes-3d.js`):** Built with **Three.js (`0.187.0`)** and `OrbitControls`, featuring an ambient starfield, interactive 3D Earth globe with clickable city pins (`From` / `To` modes), geodesic flight arcs, and an animated 3D airplane.
* **15 Procedural 3D Destination Landmarks:** Explore destinations in an interactive 3D terrain & landmark modal (`temple`, `eiffel`, `london`, `skyline`, `palace`, `coastal`, `alpine`, `waterfall`, `desert`, `jungle`, `monument`, `lake`, `hilltown`, `riverfront`, `plain`).
* **AI Multi-Agent Trip Planning (`POST /api/ai-plan`):** Uses the **Groq Chat Completions API** (`openai/gpt-oss-120b` default via `AI_MODEL`) to parse natural-language prompts (e.g., *"Indore to Ujjain"*), generate day-by-day itineraries, compare Train/Flight/Bus options in INR (`₹`), recommend hotels and must-visit places, and update the 3D globe automatically.
* **Resilient Fallback Engine:** Built-in deterministic route, transport, hotel, and itinerary generator when `GROQ_API_KEY` is missing or rate-limited.
* **Live Weather Forecasts (`GET /api/weather`):** Real-time weather, elevation, 5-day forecast, and travel tips via the **Open-Meteo API** with in-memory caching.
* **Global City Geocoding (`POST /api/resolve-city`):** Built-in city catalog backed by online **OpenStreetMap Nominatim** geocoding and AI landmark classification.
* **Full Multi-View Dashboard (`index.html`, `app.js`, `style.css`):** Includes **Home**, **My Trips** (with a 3D Multi-Agent Orbital Core), **Saved**, **Settings & Agents**, **Help & Support**, a draggable **Floating AI Chat**, an **Itinerary & Pricing Inspector Drawer**, budget optimizer, and downloadable itinerary export.
* **Zero-Dependency Node.js Server (`server.js`):** Runs using built-in `node:http`, `node:fs`, `node:path`, and native `fetch`, automatically loading environment variables from `.env`.

---

## Architecture & How It Works

1. **Frontend (`trip-planner/`):** Renders the Tailwind CSS + Three.js 3D workspace, collects origin/destination, trip duration, travelers, and budget—either from quick route pills, 3D globe pin selection, or the floating AI chat assistant.
2. **Backend API (`server.js`):** Exposes `/api/health`, `/api/weather`, `/api/resolve-city`, and `/api/ai-plan` with CORS enabled. Fetches live weather from Open-Meteo, geocodes locations via Nominatim, and orchestrates Groq AI responses into structured trip JSON.
3. **Cross-Site Hotel Agent (`hotel-agent/` — Integration in Progress):** Independent companion hotel website exposing room availability and demo booking actions (`agent-manifest.json` + `site-actions.js`) so the Trip Planner can discover and collaborate with it over the Open Agentic Web.

---

## Backend API Endpoints (`server.js`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Returns server status, `aiConfigured` flag, active `aiModel`, and agent status. |
| `GET` | `/api/weather?city=...` or `?lat=...&lon=...` | Fetches cached/live current conditions and 5-day forecast from Open-Meteo. |
| `POST` | `/api/resolve-city` | Geocodes a city name via Nominatim and enriches `landmarkType` & `terrainPreset`. |
| `POST` | `/api/ai-plan` | Runs Groq AI trip planning (or deterministic fallback) and returns structured route, transport, hotels, places, and itinerary data. |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend UI** | HTML5, CSS3, Vanilla JavaScript, Tailwind CSS (CDN), Font Awesome 6 |
| **3D Graphics** | Three.js `0.187.0` (`OrbitControls`, procedural WebGL globe, 3D terrain & landmarks) |
| **Backend Server** | Node.js (`node:http`, `node:fs`, `node:path`, zero external npm dependencies) |
| **AI Inference** | Groq API (`https://api.groq.com/openai/v1/chat/completions`, configurable via `.env`) |
| **Weather & Geocoding** | Open-Meteo API, OpenStreetMap Nominatim |
| **Agent Protocol** | Open Agentic Web Spec (`agent-manifest.json`, `site-actions.js`, CORS-enabled) |

---

## Project Structure

```text
.
├── server.js                  # Node.js backend, Groq AI planner, Open-Meteo & Nominatim APIs
├── .env                       # Local environment config (ignored by git)
├── .gitignore                 # Excludes .env from version control
│
├── trip-planner/              # Primary 3D Agentic Trip Planner website
│   ├── index.html             # Multi-page dashboard UI, 3D canvas & floating AI chat
│   ├── style.css              # Custom styling & glassmorphism theme
│   ├── app.js                 # UI state, API integration, itinerary & budget calculator
│   ├── scenes-3d.js           # Three.js 3D globe, agent orbital core & 15 3D landmarks
│   ├── site-actions.js        # Exposed Open Agentic Web tools (placeholder - in progress)
│   └── agent-manifest.json    # Public agent manifest (placeholder - in progress)
│
├── hotel-agent/               # Companion Agentic Hotel Booking website (in progress)
│   ├── index.html             # Hotel listings & availability UI
│   ├── app.js                 # Room lookup & demo booking logic
│   ├── site-actions.js        # Exposed hotel tools (check_rooms, book_room)
│   └── agent-manifest.json    # Public manifest for cross-site discovery
│
└── README.md
```

---

## Running Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/dhanoliyabhaskar-lgtm/Trip-Planner
   cd Trip-Planner
   ```

2. **Configure environment variables (`.env` in root):**
   ```env
   PORT=3000
   HOST=127.0.0.1
   GROQ_API_KEY=your_groq_api_key_here
   AI_MODEL=openai/gpt-oss-120b
   ```
   *(If `GROQ_API_KEY` is omitted, the server still runs using the built-in fallback trip planning engine.)*

3. **Start the Trip Planner server:**
   ```bash
   node server.js
   ```

4. **Open in your browser:**
   * Visit `http://localhost:3000` (health check available at `http://localhost:3000/api/health`).

---

## Team & Contributions

| Member | Role | Responsibilities |
|---|---|---|
| **Bhaskar** | Trip Planner Backend Lead | Architected and built `server.js`, Groq AI multi-agent trip planning API, Open-Meteo live weather & Nominatim geocoding integration, fallback planning engine, and `.env` configuration. |
| **Ajeet** | Trip Planner Frontend Lead | Built the `trip-planner/` experience including the interactive Three.js 3D globe, 15 procedural 3D landmark terrains (`scenes-3d.js`), multi-page Tailwind UI, budget optimizer, and floating AI chat interface. |
| **Swastik** | Hotel Agent Backend Lead | Developing the `hotel-agent/` backend logic, room inventory state, availability lookup, and demo reservation handlers (`check_rooms`, `book_room`). |
| **Krishna** | Hotel Agent Frontend Lead | Designing and building the companion `hotel-agent/` web UI for hotel listings, room availability cards, and demo booking confirmations. |
| **Akhilesh** | Cross-Site Integration & Merge Lead | Bridging and merging the **Trip Planner** and **Partner Hotel Agent** websites into a unified cross-origin **Open Agentic Web** flow (`agent-manifest.json`, `site-actions.js`, CORS, and end-to-end A2A testing). |

---

## Development Roadmap

- [x] Project concept & Open Agentic Web architecture design
- [x] Zero-dependency Node.js backend (`server.js`) with Groq AI & fallback engine
- [x] Interactive Three.js 3D globe, orbital core & 15 procedural 3D destination landmarks
- [x] Open-Meteo live weather & Nominatim geocoding integration
- [x] Multi-page Trip Planner dashboard, floating AI chat & budget optimizer
- [ ] Companion Hotel Agent website (`hotel-agent/`) frontend & backend completion
- [ ] Cross-site agent-to-agent integration & merge (`agent-manifest.json` + `site-actions.js` + CORS)
- [ ] Production deployment on Render

---

## License

This project is open source under the [Apache-2.0 License](LICENSE).
