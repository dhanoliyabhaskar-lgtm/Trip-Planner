# Agentic Trip Planner

An open, browser-native **Agentic Trip Planner** built for **The Open Agentic Web Challenge** by Cognizant AI Labs. Users chat naturally with an in-browser AI agent to check destination weather, explore optimal routes on an interactive map, and query an independent partner **Hotel Agent** website for live room availability and demo bookings—all powered by the user's own LLM API key.

---

## Live Demo

* **Trip Planner Agent:** `[Add your Render URL here]`
* **Partner Hotel Agent:** `[Add your Hotel Agent Render URL here]`

---

## Features

* **Conversational Trip Planning:** Ask in plain language (e.g., *"I want to travel from Indore to Ujjain on December 20—how's the weather, which route is best, and are any rooms available?"*).
* **Live Weather Forecasts:** Fetches real-time and date-specific weather data directly from the browser using the **Open-Meteo API**.
* **Interactive Maps & Routing:** Displays routes, distances, and estimated travel times using **Leaflet.js** and **OSRM**.
* **Cross-Site Agent-to-Agent Communication:** Connects over the web to an independent **Agentic Hotel Website** to check available rooms, compare prices, and trigger demo bookings.
* **100% Client-Side & BYOK (Bring Your Own Key):** Runs entirely in the visitor's browser. Users configure their own API key (Google Gemini, OpenRouter, or Mozilla Otari)—zero server-side LLM costs for the host.

---

## How It Works

1. **User Input:** The visitor enters their LLM API key in the settings panel and describes their trip (origin, destination, and date) in the chat interface.
2. **Local Tool Execution (Site 1 - Trip Planner):** The browser agent invokes exposed page actions (`get_weather`, `get_route`) to fetch forecast data and render the optimal route on the Leaflet map.
3. **Agent-to-Agent Delegation (Site 2 - Hotel Agent):** The Trip Planner agent discovers and queries the partner Hotel Agent's public manifest/network URL to check room availability for the requested destination and dates.
4. **User Confirmation:** Available rooms and prices are returned directly in the chat, allowing the user to review and confirm a demo booking.

---

## Open Agentic Web Compliance

This project follows the core principles of the **World Wide Agentic Web MVP Specification**:

* **Declarative Agent Config:** Exposes public `.json` manifest and agent network definitions describing available tools and allowed peer origins.
* **Browser-Native Execution:** All agent reasoning and tool calls execute client-side without proprietary server-side agent logic.
* **User-Controlled AI:** Built-in settings UI lets visitors choose their preferred LLM provider, model, and API key.
* **Interoperable & CORS-Enabled:** Hosted publicly with CORS headers enabled so other open agentic websites can discover and interact with it.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Maps & Routing** | Leaflet.js, OSRM (Open Source Routing Machine) |
| **Weather Data** | Open-Meteo API |
| **Agent Protocol** | Open Agentic Web Spec (`.json` manifests, client-side tool calling) |
| **Hosting & Tooling** | Node.js, Render (with CORS headers) |

---

## Project Structure

```text
.
├── trip-planner/              # Primary Agentic Trip Planner website
│   ├── index.html             # Map, weather panel, chat UI & BYOK settings
│   ├── style.css              # Styling
│   ├── app.js                 # Map, weather, routing & agent logic
│   ├── site-actions.js        # Exposed read/write tools for the agent
│   └── agent-manifest.json    # Public agent capabilities & peer links
│
├── hotel-agent/               # Companion Agentic Hotel Booking website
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

2. **Serve the sites locally (with CORS enabled):**
   You can run a local static server (e.g., VS Code Live Server, Node.js, or the Cognizant `serve_site.mjs` utility) for `trip-planner/` and `hotel-agent/` on separate local ports.

3. **Configure your API key:**
   * Open the Trip Planner site in your browser.
   * Open the **AI Settings** panel and enter your API key (Gemini, OpenRouter, or Otari).
   * Start planning your trip in the chatbox.

---

## Development Roadmap

- [x] Project concept & architecture design
- [ ] Core Trip Planner UI with Leaflet.js map & OSRM routing
- [ ] Open-Meteo live weather integration
- [ ] In-browser AI chat & BYOK settings panel
- [ ] Companion Hotel Agent website with demo room inventory
- [ ] Cross-site agent-to-agent communication (`agent-manifest.json` + CORS)
- [ ] Production deployment on Render

