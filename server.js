const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const TripUser = require('./models/TripUser');
const privacy = require('./lib/privacy');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC_DIR = path.resolve(__dirname, 'trip-planner');

function loadEnvFile() {
  const envPath = path.resolve(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  try {
    const raw = fs.readFileSync(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  } catch {
    // Ignore .env read issues gracefully
  }
}

loadEnvFile();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tripplanner';
let dbConnected = false;

async function initMongoConnection() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 4000 });
    dbConnected = mongoose.connection.readyState === 1;
    console.log(`MongoDB connected cleanly (collection: tripusers) -> ${MONGO_URI}`);
  } catch (err) {
    dbConnected = false;
    console.warn('MongoDB unavailable (private session fallback active):', err.message);
  }
}

mongoose.connection.on('connected', () => {
  dbConnected = true;
});
mongoose.connection.on('disconnected', () => {
  dbConnected = false;
});
initMongoConnection();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

const KNOWN_CITIES = {
  patna: { name: 'Patna', lat: 25.5941, lon: 85.1376, tag: 'Historic Riverfront', terrainPreset: 'canyon' },
  indore: { name: 'Indore', lat: 22.7196, lon: 75.8577, tag: 'Cleanest Food & Heritage Hub', terrainPreset: 'desert' },
  rajod: { name: 'Rajod', lat: 22.6486, lon: 75.1583, tag: 'Malwa Rural Transit', terrainPreset: 'desert' },
  dhar: { name: 'Dhar', lat: 22.6013, lon: 75.3025, tag: 'Historic Dhar Fort', terrainPreset: 'desert' },
  dewas: { name: 'Dewas', lat: 22.9676, lon: 76.0534, tag: 'Chamunda Tekri Hill', terrainPreset: 'desert' },
  ratlam: { name: 'Ratlam', lat: 23.3315, lon: 75.0367, tag: 'Malwa Rail Junction', terrainPreset: 'desert' },
  mandu: { name: 'Mandu', lat: 22.3627, lon: 75.4024, tag: 'Jahaz Mahal Ruins', terrainPreset: 'canyon' },
  maheshwar: { name: 'Maheshwar', lat: 22.1766, lon: 75.588, tag: 'Narmada Ahilya Fort', terrainPreset: 'canyon' },
  ujjain: { name: 'Ujjain', lat: 23.1765, lon: 75.7885, tag: 'Mahakal Jyotirlinga & Shipra', terrainPreset: 'desert' },
  bhopal: { name: 'Bhopal', lat: 23.2599, lon: 77.4126, tag: 'City of Lakes', terrainPreset: 'canyon' },
  pachmarhi: { name: 'Pachmarhi', lat: 22.4674, lon: 78.4346, tag: 'Satpura Hills & Waterfalls', terrainPreset: 'alpine' },
  jabalpur: { name: 'Jabalpur', lat: 23.1815, lon: 79.9864, tag: 'Bhedaghat Marble Rocks', terrainPreset: 'canyon' },
  gwalior: { name: 'Gwalior', lat: 26.2183, lon: 78.1828, tag: 'Hilltop Fort Heritage', terrainPreset: 'desert' },
  omkareshwar: { name: 'Omkareshwar', lat: 22.2455, lon: 76.1506, tag: 'Narmada Island Shrine', terrainPreset: 'canyon' },
  khajuraho: { name: 'Khajuraho', lat: 24.8318, lon: 79.9199, tag: 'UNESCO Temple Architecture', terrainPreset: 'desert' },
  orchha: { name: 'Orchha', lat: 25.3519, lon: 78.6419, tag: 'Betwa Palaces & Cenotaphs', terrainPreset: 'desert' },
  manali: { name: 'Manali', lat: 32.2432, lon: 77.1892, tag: 'Himalayan Escape', terrainPreset: 'alpine' },
  shimla: { name: 'Shimla', lat: 31.1048, lon: 77.1734, tag: 'Pine Ridge & Mall Road', terrainPreset: 'alpine' },
  dharamshala: { name: 'Dharamshala', lat: 32.219, lon: 76.3234, tag: 'Dhauladhar Mountain Retreat', terrainPreset: 'alpine' },
  kasol: { name: 'Kasol', lat: 32.01, lon: 77.315, tag: 'Parvati Valley & Kheerganga', terrainPreset: 'alpine' },
  spiti: { name: 'Spiti Valley', lat: 32.2461, lon: 78.0349, tag: 'Cold Mountain Desert', terrainPreset: 'alpine' },
  leh: { name: 'Leh Ladakh', lat: 34.1526, lon: 77.5771, tag: 'High Altitude Passes', terrainPreset: 'alpine' },
  srinagar: { name: 'Kashmir', lat: 34.0837, lon: 74.7973, tag: 'Dal Lake & Gulmarg', terrainPreset: 'alpine' },
  kashmir: { name: 'Kashmir', lat: 34.0837, lon: 74.7973, tag: 'Dal Lake & Gulmarg', terrainPreset: 'alpine' },
  rishikesh: { name: 'Rishikesh', lat: 30.0869, lon: 78.2676, tag: 'Adventure & Yoga', terrainPreset: 'canyon' },
  haridwar: { name: 'Haridwar', lat: 29.9457, lon: 78.1642, tag: 'Har Ki Pauri & Ganga Aarti', terrainPreset: 'canyon' },
  nainital: { name: 'Nainital', lat: 29.3919, lon: 79.4542, tag: 'Emerald Himalayan Lakes', terrainPreset: 'alpine' },
  mussoorie: { name: 'Mussoorie', lat: 30.4598, lon: 78.0644, tag: 'Queen of Hills', terrainPreset: 'alpine' },
  dehradun: { name: 'Dehradun', lat: 30.3165, lon: 78.0322, tag: 'Foothill Gateway', terrainPreset: 'canyon' },
  kedarnath: { name: 'Kedarnath', lat: 30.7346, lon: 79.0669, tag: 'Sacred Himalayan Trek', terrainPreset: 'alpine' },
  delhi: { name: 'Delhi', lat: 28.6139, lon: 77.209, tag: 'Imperial Capital', terrainPreset: 'desert' },
  'new delhi': { name: 'New Delhi', lat: 28.6139, lon: 77.209, tag: 'Imperial Capital', terrainPreset: 'desert' },
  agra: { name: 'Agra', lat: 27.1767, lon: 78.0081, tag: 'Taj Mahal & Mughal Forts', terrainPreset: 'desert' },
  mathura: { name: 'Mathura', lat: 27.4924, lon: 77.6737, tag: 'Braj Heritage', terrainPreset: 'desert' },
  vrindavan: { name: 'Vrindavan', lat: 27.565, lon: 77.6593, tag: 'Sacred Temples', terrainPreset: 'desert' },
  jaipur: { name: 'Jaipur', lat: 26.9124, lon: 75.7873, tag: 'Pink City Palaces', terrainPreset: 'desert' },
  udaipur: { name: 'Udaipur', lat: 24.5854, lon: 73.7125, tag: 'City of Lakes & Palaces', terrainPreset: 'desert' },
  jodhpur: { name: 'Jodhpur', lat: 26.2389, lon: 73.0243, tag: 'Mehrangarh Blue City', terrainPreset: 'desert' },
  jaisalmer: { name: 'Jaisalmer', lat: 26.9157, lon: 70.9083, tag: 'Golden Thar Sand Dunes', terrainPreset: 'desert' },
  pushkar: { name: 'Pushkar', lat: 26.4897, lon: 74.5511, tag: 'Sacred Lake & Dunes', terrainPreset: 'desert' },
  'mount abu': { name: 'Mount Abu', lat: 24.5926, lon: 72.7156, tag: 'Aravalli Hill Station', terrainPreset: 'alpine' },
  varanasi: { name: 'Varanasi', lat: 25.3176, lon: 82.9739, tag: 'Sacred Ganga Ghats', terrainPreset: 'canyon' },
  ayodhya: { name: 'Ayodhya', lat: 26.7922, lon: 82.1998, tag: 'Ram Janmabhoomi & Sarayu', terrainPreset: 'canyon' },
  prayagraj: { name: 'Prayagraj', lat: 25.4358, lon: 81.8463, tag: 'Triveni Sangam', terrainPreset: 'canyon' },
  lucknow: { name: 'Lucknow', lat: 26.8467, lon: 80.9462, tag: 'Nawabi Heritage & Cuisine', terrainPreset: 'desert' },
  mumbai: { name: 'Mumbai', lat: 19.076, lon: 72.8777, tag: 'Cosmopolitan Coast', terrainPreset: 'coastal' },
  pune: { name: 'Pune', lat: 18.5204, lon: 73.8567, tag: 'Sahyadri Cultural Hub', terrainPreset: 'canyon' },
  lonavala: { name: 'Lonavala', lat: 18.7557, lon: 73.4091, tag: 'Misty Western Ghats', terrainPreset: 'canyon' },
  mahabaleshwar: { name: 'Mahabaleshwar', lat: 17.9307, lon: 73.6477, tag: 'Strawberry Hills & Valleys', terrainPreset: 'alpine' },
  nashik: { name: 'Nashik', lat: 19.9975, lon: 73.7898, tag: 'Vineyards & Trimbakeshwar', terrainPreset: 'canyon' },
  shirdi: { name: 'Shirdi', lat: 19.7645, lon: 74.4762, tag: 'Sai Baba Pilgrimage', terrainPreset: 'desert' },
  nagpur: { name: 'Nagpur', lat: 21.1458, lon: 79.0882, tag: 'Tiger Gateway of India', terrainPreset: 'canyon' },
  aurangabad: { name: 'Aurangabad', lat: 19.8762, lon: 75.3433, tag: 'Ajanta & Ellora Caves', terrainPreset: 'canyon' },
  goa: { name: 'Goa', lat: 15.2993, lon: 74.124, tag: 'Beach & Nightlife', terrainPreset: 'coastal' },
  ahmedabad: { name: 'Ahmedabad', lat: 23.0225, lon: 72.5714, tag: 'Sabarmati Heritage City', terrainPreset: 'desert' },
  surat: { name: 'Surat', lat: 21.1702, lon: 72.8311, tag: 'Coastal Diamond Hub', terrainPreset: 'coastal' },
  vadodara: { name: 'Vadodara', lat: 22.3072, lon: 73.1812, tag: 'Lakshmi Vilas Heritage', terrainPreset: 'desert' },
  dwarka: { name: 'Dwarka', lat: 22.2442, lon: 68.9685, tag: 'Arabian Sea Temple Shore', terrainPreset: 'coastal' },
  somnath: { name: 'Somnath', lat: 20.888, lon: 70.4012, tag: 'Coastal First Jyotirlinga', terrainPreset: 'coastal' },
  kutch: { name: 'Rann of Kutch', lat: 23.7337, lon: 69.8597, tag: 'White Salt Flats', terrainPreset: 'desert' },
  kolkata: { name: 'Kolkata', lat: 22.5726, lon: 88.3639, tag: 'City of Joy', terrainPreset: 'coastal' },
  darjeeling: { name: 'Darjeeling', lat: 27.041, lon: 88.2663, tag: 'Tea Gardens & Kanchenjunga', terrainPreset: 'alpine' },
  gangtok: { name: 'Gangtok', lat: 27.3314, lon: 88.6138, tag: 'Sikkim Alpine Capital', terrainPreset: 'alpine' },
  shillong: { name: 'Shillong', lat: 25.5788, lon: 91.8933, tag: 'Scotland of the East', terrainPreset: 'canyon' },
  meghalaya: { name: 'Meghalaya', lat: 25.5788, lon: 91.8933, tag: 'Waterfalls & Living Bridges', terrainPreset: 'canyon' },
  guwahati: { name: 'Guwahati', lat: 26.1445, lon: 91.7362, tag: 'Brahmaputra & Kamakhya', terrainPreset: 'canyon' },
  puri: { name: 'Puri', lat: 19.8135, lon: 85.8312, tag: 'Jagannath & Golden Beach', terrainPreset: 'coastal' },
  bhubaneswar: { name: 'Bhubaneswar', lat: 20.2961, lon: 85.8245, tag: 'Temple City of India', terrainPreset: 'canyon' },
  hyderabad: { name: 'Hyderabad', lat: 17.385, lon: 78.4867, tag: 'Charminar & Deccan', terrainPreset: 'desert' },
  bengaluru: { name: 'Bengaluru', lat: 12.9716, lon: 77.5946, tag: 'Garden & Tech Capital', terrainPreset: 'canyon' },
  bangalore: { name: 'Bengaluru', lat: 12.9716, lon: 77.5946, tag: 'Garden & Tech Capital', terrainPreset: 'canyon' },
  mysuru: { name: 'Mysuru', lat: 12.2958, lon: 76.6394, tag: 'Royal Palace & Hills', terrainPreset: 'canyon' },
  coorg: { name: 'Coorg', lat: 12.3375, lon: 75.8069, tag: 'Coffee Estates & Mist', terrainPreset: 'alpine' },
  ooty: { name: 'Ooty', lat: 11.4102, lon: 76.695, tag: 'Nilgiri Blue Mountains', terrainPreset: 'alpine' },
  kodaikanal: { name: 'Kodaikanal', lat: 10.2381, lon: 77.4892, tag: 'Princess of Hill Stations', terrainPreset: 'alpine' },
  hampi: { name: 'Hampi', lat: 15.335, lon: 76.46, tag: 'Tungabhadra Boulder Ruins', terrainPreset: 'desert' },
  chennai: { name: 'Chennai', lat: 13.0827, lon: 80.2707, tag: 'Marina Bay Coast', terrainPreset: 'coastal' },
  pondicherry: { name: 'Pondicherry', lat: 11.9416, lon: 79.8083, tag: 'French Quarter & Promenade', terrainPreset: 'coastal' },
  kerala: { name: 'Kerala', lat: 9.9312, lon: 76.2673, tag: 'Backwaters & Munnar', terrainPreset: 'coastal' },
  kochi: { name: 'Kochi', lat: 9.9312, lon: 76.2673, tag: 'Fort Kochi Harbour', terrainPreset: 'coastal' },
  munnar: { name: 'Munnar', lat: 10.0889, lon: 77.0595, tag: 'Rolling Emerald Tea Hills', terrainPreset: 'alpine' },
  alleppey: { name: 'Alleppey', lat: 9.4981, lon: 76.3388, tag: 'Venice of the East', terrainPreset: 'coastal' },
  tirupati: { name: 'Tirupati', lat: 13.6288, lon: 79.4192, tag: 'Tirumala Sacred Hills', terrainPreset: 'canyon' },
  rameswaram: { name: 'Rameswaram', lat: 9.2876, lon: 79.3129, tag: 'Pamban Island Bridge', terrainPreset: 'coastal' },
  kanyakumari: { name: 'Kanyakumari', lat: 8.0883, lon: 77.5385, tag: 'Three Oceans Horizon', terrainPreset: 'coastal' },
  andaman: { name: 'Andaman', lat: 11.6234, lon: 92.7265, tag: 'Coral Island Lagoons', terrainPreset: 'coastal' },
  chandigarh: { name: 'Chandigarh', lat: 30.7333, lon: 76.7794, tag: 'Planned Himalayan Gateway', terrainPreset: 'canyon' },
  amritsar: { name: 'Amritsar', lat: 31.634, lon: 74.8723, tag: 'Golden Temple & Heritage', terrainPreset: 'desert' },
  kathmandu: { name: 'Kathmandu', lat: 27.7172, lon: 85.324, tag: 'Himalayan Stupas', terrainPreset: 'alpine' },
  dubai: { name: 'Dubai', lat: 25.2048, lon: 55.2708, tag: 'Futuristic Skyline', terrainPreset: 'desert' },
  singapore: { name: 'Singapore', lat: 1.3521, lon: 103.8198, tag: 'Garden Metropolis', terrainPreset: 'coastal' },
  bali: { name: 'Bali', lat: -8.3405, lon: 115.092, tag: 'Tropical Terraces', terrainPreset: 'coastal' },
  maldives: { name: 'Maldives', lat: 3.2028, lon: 73.2207, tag: 'Overwater Coral Atolls', terrainPreset: 'coastal' },
  bangkok: { name: 'Bangkok', lat: 13.7563, lon: 100.5018, tag: 'Temples & Chao Phraya', terrainPreset: 'coastal' },
  tokyo: { name: 'Tokyo', lat: 35.6762, lon: 139.6503, tag: 'Neon & Shrines', terrainPreset: 'alpine' },
  london: { name: 'London', lat: 51.5072, lon: -0.1276, tag: 'Historic Thames', terrainPreset: 'coastal' },
  paris: { name: 'Paris', lat: 48.8566, lon: 2.3522, tag: 'Seine & Landmarks', terrainPreset: 'canyon' },
};

function slugCity(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-') || 'custom';
}

function titleCase(str) {
  return String(str || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.max(25, Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))));
}

function formatDurationHours(hours) {
  const totalMins = Math.max(25, Math.round(hours * 60));
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

async function geocodeCityOnline(cityName) {
  const query = String(cityName || '').trim();
  if (!query) return null;

  const key = query.toLowerCase();
  if (KNOWN_CITIES[key]) {
    return { key: slugCity(KNOWN_CITIES[key].name), ...KNOWN_CITIES[key] };
  }

  if (key.length >= 4) {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wordRe = new RegExp(`\\b${escaped}\\b`);
    for (const [k, c] of Object.entries(KNOWN_CITIES)) {
      if (wordRe.test(k)) {
        return { key: slugCity(c.name), ...c };
      }
    }
  }

  for (const qCandidate of [query, `${query}, India`]) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(qCandidate)}`;
      const resp = await fetch(url, {
        headers: { 'User-Agent': 'TripPlanner3D-LocalApp/1.0' },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data) && data.length > 0) {
          const lat = Number(data[0].lat);
          const lon = Number(data[0].lon);
          if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
            return {
              key: slugCity(query),
              name: titleCase(query),
              lat,
              lon,
              tag: 'Custom Destination',
              terrainPreset: lat > 29 ? 'alpine' : 'canyon',
            };
          }
        }
      }
    } catch {
      // Try next candidate / fallback
    }
  }

  // Deterministic pseudo-coordinate inside central/regional India so offline custom cities never match origin
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) | 0;
  const lat = 14 + (Math.abs(hash) % 1800) / 100;
  const lon = 72 + (Math.abs(hash >> 5) % 1600) / 100;
  return {
    key: slugCity(query),
    name: titleCase(query),
    lat: Number(lat.toFixed(4)),
    lon: Number(lon.toFixed(4)),
    tag: 'Custom Destination',
    terrainPreset: 'canyon',
  };
}

function buildFallbackTrip({ prompt, fromCity, toCity, days, explicitDays, travelers, budgetCap }) {
  const distKm = haversineKm(fromCity.lat, fromCity.lon, toCity.lat, toCity.lon);
  const roadKm = Math.round(distKm * 1.18);
  const transitOnly = Boolean(prompt && /\b(?:by\s+bus|by\s+train|bus\s+se|train\s+se|fare|ticket|kitna\s+paisa|estimate)\b/i.test(prompt));
  const finalDays = !explicitDays && roadKm < 190 && transitOnly ? 1 : days;
  const isIntl = distKm > 2400;
  const hasDirectTrain = !isIntl && roadKm >= 30;
  const hasDirectFlight = distKm >= 240;

  const trainHours = roadKm / 58;
  const busHours = roadKm / 44;
  const flightHours = distKm / 680 + 1.4;

  const trainMin = Math.round((70 + roadKm * 0.72) / 10) * 10;
  const trainMax = Math.round((150 + roadKm * 1.55) / 10) * 10;
  const busMin = Math.round((60 + roadKm * 0.85) / 10) * 10;
  const busMax = Math.round((120 + roadKm * 1.5) / 10) * 10;
  const flightMin = Math.round((2800 + distKm * 2.5) / 100) * 100;
  const flightMax = Math.round((4600 + distKm * 4.4) / 100) * 100;

  const busSelected = Boolean(prompt && /\b(?:bus|volvo)\b/i.test(prompt));
  const transportNumeric = busSelected
    ? Math.round((busMin + busMax) * 0.5)
    : hasDirectFlight
      ? Math.round((flightMin + trainMin) * 0.5)
      : Math.round((trainMin + trainMax) * 0.5);
  const nights = finalDays <= 1 ? 0 : Math.max(1, finalDays - 1);
  const perNight = isIntl ? 4400 : roadKm < 250 ? 1250 : 1850;
  const rooms = nights === 0 ? 0 : Math.max(1, Math.ceil(travelers / 2));
  const estTotal = Math.round(
    transportNumeric * travelers + perNight * nights * rooms + (finalDays <= 1 ? 250 : 620) * finalDays * travelers
  );

  const presetHotels = {
    ujjain: [
      { name: 'Hotel Shipra Residency', tier: 'Mid-Range', area: 'Near Mahakal Corridor', rating: '4.4', pricePerNight: 1850, highlight: '10 mins walk to Mahakal Lok' },
      { name: 'Anjushree Resort & Spa', tier: 'Premium', area: 'Indore Road Highway', rating: '4.6', pricePerNight: 4200, highlight: 'Family resort, pool & pure-veg dining' },
      { name: 'Meghdoot Yatri Niwas', tier: 'Budget', area: 'Railway Station Road', rating: '4.1', pricePerNight: 950, highlight: 'Clean budget AC rooms near station' },
    ],
    indore: [
      { name: 'Sayaji Hotel Indore', tier: 'Premium', area: 'Vijay Nagar', rating: '4.7', pricePerNight: 5200, highlight: 'Luxury dining & central hub' },
      { name: 'Lemon Tree Hotel', tier: 'Mid-Range', area: 'RNT Marg', rating: '4.4', pricePerNight: 2800, highlight: 'Near Rajwada & Sarafa Market' },
      { name: 'Hotel Sarovar Stay', tier: 'Budget', area: 'Palasia Square', rating: '4.1', pricePerNight: 1200, highlight: 'Ideal for transit & food walks' },
    ],
    manali: [
      { name: 'Old Manali Mountain Homestay', tier: 'Budget', area: 'Old Manali', rating: '4.5', pricePerNight: 1350, highlight: 'Beas riverside wood balconies' },
      { name: 'Snow Valley Resorts', tier: 'Mid-Range', area: 'Log Huts Area', rating: '4.6', pricePerNight: 2900, highlight: 'Panoramic snow peak view' },
      { name: 'Span Resort & Spa', tier: 'Premium', area: 'Kullu–Manali Riverfront', rating: '4.8', pricePerNight: 6400, highlight: 'Private cottages on riverbanks' },
    ],
  };

  const presetPlaces = {
    ujjain: [
      { name: 'Mahakaleshwar Jyotirlinga & Mahakal Lok', category: 'Sacred Jyotirlinga', bestTime: 'Dawn / Evening', tip: 'Book Sheeghra Darshan or Bhasma Aarti slot in advance.' },
      { name: 'Kal Bhairav Temple', category: 'Historic Shrine', bestTime: 'Morning', tip: 'Ancient temple located right on the Shipra riverbank.' },
      { name: 'Ram Ghat (Shipra River)', category: 'Ghat & Aarti', bestTime: 'Sunset (6–7 PM)', tip: 'Evening aarti lamps and peaceful river steps.' },
      { name: 'Sandipani Ashram & Mangalnath', category: 'Heritage', bestTime: 'Late Morning', tip: 'Historic gurukul site and panoramic river overlook.' },
    ],
    indore: [
      { name: 'Rajwada Palace & Lal Bagh', category: 'Holkar Heritage', bestTime: 'Morning', tip: 'Grand Holkar dynasty architecture in central Indore.' },
      { name: 'Sarafa Night Food Bazaar', category: 'Street Food', bestTime: 'After 8:30 PM', tip: 'Try Bhutte Ka Kees, Garadu, and Malpua.' },
      { name: 'Chappan Dukan (56 Shops)', category: 'Food & Cafe Hub', bestTime: 'Evening', tip: 'Iconic pedestrian food street.' },
      { name: 'Ralamandal Wildlife Sanctuary', category: 'Hilltop View', bestTime: 'Morning', tip: 'Short nature trail overlooking the city.' },
    ],
  };

  const toKey = toCity.key || slugCity(toCity.name);
  const hotels = presetHotels[toKey] || [
    { name: `${toCity.name} Central Heritage Stay`, tier: 'Mid-Range', area: 'City Center', rating: '4.4', pricePerNight: perNight, highlight: 'Walkable to key transit & eateries' },
    { name: `Hotel ${toCity.name} Grand Palace`, tier: 'Premium', area: 'Scenic Promenade', rating: '4.7', pricePerNight: Math.round(perNight * 1.9), highlight: 'Rooftop dining & guided tours' },
    { name: `${toCity.name} Traveller Inn`, tier: 'Budget', area: 'Station / Bus Hub', rating: '4.1', pricePerNight: Math.round(perNight * 0.6), highlight: 'Smart clean rooms under budget' },
  ];

  const places = presetPlaces[toKey] || [
    { name: `${toCity.name} Historic Center & Main Monument`, category: 'Must Visit', bestTime: 'Morning', tip: 'Start early for cooler weather and fewer crowds.' },
    { name: `${toCity.name} Scenic Viewpoint & Lakefront`, category: 'Nature & Sunset', bestTime: 'Sunset', tip: 'Best golden-hour photo spot.' },
    { name: `${toCity.name} Cultural Bazaar & Local Cuisine Walk`, category: 'Food & Shopping', bestTime: 'Evening', tip: 'Sample signature regional dishes.' },
    { name: `${toCity.name} Signature Heritage Shrine / Museum`, category: 'Culture', bestTime: 'Afternoon', tip: 'Check local visiting timings before heading out.' },
  ];

  const itinerary = [];
  for (let i = 1; i <= finalDays; i++) {
    if (i === 1 && finalDays === 1) {
      itinerary.push({
        d: 'Day 1 (Same Day / Transit)',
        t: `${fromCity.name} → ${toCity.name} (~${roadKm} km)`,
        desc: `Take Bus (~${formatDurationHours(busHours)}, ₹${busMin}–₹${busMax}/person) or Train (~${formatDurationHours(trainHours)}, ₹${trainMin}–₹${trainMax}) to reach ${toCity.name} and explore top local sights.`,
      });
    } else if (i === 1) {
      itinerary.push({
        d: 'Day 1',
        t: `${fromCity.name} → ${toCity.name} Arrival & ${places[0].name}`,
        desc: `Arrive in ${toCity.name} (~${roadKm} km), check-in at ${hotels[0].name}, and explore ${places[0].name} followed by ${places[1]?.name || 'local promenade'}.`,
      });
    } else if (i === finalDays) {
      itinerary.push({
        d: `Day ${finalDays}`,
        t: `${places[Math.min(i - 1, places.length - 1)].name} & Return to ${fromCity.name}`,
        desc: `Morning visit to ${places[Math.min(i - 1, places.length - 1)].name}, local food stop, and comfortable evening return journey back to ${fromCity.name}.`,
      });
    } else {
      const spot = places[(i - 1) % places.length];
      itinerary.push({
        d: `Day ${i}`,
        t: spot.name,
        desc: `${spot.bestTime}: Visit ${spot.name} (${spot.category}) — ${spot.tip}`,
      });
    }
  }

  return {
    reply: prompt
      ? `Route estimate ready for ${fromCity.name} → ${toCity.name} (~${roadKm} km${finalDays > 1 ? `, ${finalDays} Days` : ', Same-Day'}). ${
          busSelected
            ? `By bus it takes ~${formatDurationHours(busHours)} with estimated fare ₹${busMin}–₹${busMax} per person (~₹${busMin * travelers}–₹${busMax * travelers} for ${travelers}).`
            : hasDirectFlight
              ? `Flight takes ~${formatDurationHours(flightHours)} (₹${flightMin.toLocaleString('en-IN')}+), Train ~${formatDurationHours(trainHours)}, and Bus ~${formatDurationHours(busHours)}.`
              : `Train takes ~${formatDurationHours(trainHours)} (₹${trainMin}–₹${trainMax}) and AC/Express Bus ~${formatDurationHours(busHours)} (₹${busMin}–₹${busMax}); no direct flight for this distance.`
        } Full details are now open in the Right Trip Inspector sidebar!`
      : `${fromCity.name} → ${toCity.name} route loaded!`,
    isTripPlan: true,
    source: 'smart-engine',
    trip: {
      from: { key: fromCity.key, name: fromCity.name, lat: fromCity.lat, lon: fromCity.lon },
      to: { key: toCity.key, name: toCity.name, lat: toCity.lat, lon: toCity.lon },
      days: finalDays,
      travelers,
      budgetCap,
      estimatedTotal: estTotal,
      distanceKm: roadKm,
      tag: toCity.tag || 'AI Planned Route',
      summary: `${finalDays}-Day AI route covering ${places[0].name} and top highlights in ${toCity.name}.`,
      terrainPreset: toCity.terrainPreset || 'canyon',
      landmarkType: inferLandmarkType(toCity.name, toCity.tag, toCity.terrainPreset),
      transport: {
        train: {
          available: hasDirectTrain,
          duration: hasDirectTrain ? formatDurationHours(trainHours) : 'No Direct Rail',
          priceRange: hasDirectTrain ? `₹${trainMin.toLocaleString('en-IN')} – ₹${trainMax.toLocaleString('en-IN')}` : 'Check Flight/Road',
          bestOption: hasDirectTrain ? `Express / Intercity Rail (~${roadKm} km)` : 'Over-sea / International sector',
          numericPerPerson: hasDirectTrain ? Math.round((trainMin + trainMax) * 0.5) : 0,
        },
        flight: {
          available: hasDirectFlight,
          duration: hasDirectFlight ? formatDurationHours(flightHours) : `No Direct Flight (~${roadKm} km)`,
          priceRange: hasDirectFlight ? `₹${flightMin.toLocaleString('en-IN')} – ₹${flightMax.toLocaleString('en-IN')}` : 'Use Train / Road Cab',
          bestOption: hasDirectFlight ? `Non-stop / 1-stop Economy Airfare` : `Short intercity corridor (${roadKm} km) — road/rail faster`,
          numericPerPerson: hasDirectFlight ? flightMin : 0,
        },
        bus: {
          available: !isIntl && roadKm < 1600,
          duration: !isIntl && roadKm < 1600 ? formatDurationHours(busHours) : 'Too far by Bus',
          priceRange: !isIntl && roadKm < 1600 ? `₹${busMin.toLocaleString('en-IN')} – ₹${busMax.toLocaleString('en-IN')}` : 'N/A',
          bestOption: !isIntl && roadKm < 1600 ? `AC Volvo / Intercity Express Bus` : 'Prefer Flight or Train',
          numericPerPerson: !isIntl && roadKm < 1600 ? Math.round((busMin + busMax) * 0.5) : 0,
        },
      },
      hotels,
      places,
      itinerary,
    },
  };
}

const WEATHER_CACHE = new Map();

function mapWeatherCode(code) {
  const c = Number(code);
  if (c === 0) return { label: 'Clear Sky', icon: 'fa-sun', emoji: '☀️', tip: 'Light breathable clothes & sunglasses.' };
  if (c <= 2) return { label: 'Partly Cloudy', icon: 'fa-cloud-sun', emoji: '⛅', tip: 'Pleasant outdoor sightseeing weather.' };
  if (c === 3) return { label: 'Overcast', icon: 'fa-cloud', emoji: '☁️', tip: 'Comfortable walking weather; carry a light layer.' };
  if (c === 45 || c === 48) return { label: 'Misty / Fog', icon: 'fa-smog', emoji: '🌫️', tip: 'Early morning fog possible on highways.' };
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return { label: 'Rain Showers', icon: 'fa-cloud-rain', emoji: '🌧️', tip: 'Pack an umbrella & waterproof footwear.' };
  if (c >= 71 && c <= 77) return { label: 'Snowfall', icon: 'fa-snowflake', emoji: '❄️', tip: 'Heavy winter layers & thermal wear needed.' };
  if (c >= 95) return { label: 'Thunderstorm', icon: 'fa-bolt', emoji: '⛈️', tip: 'Check road conditions before outdoor travel.' };
  return { label: 'Mild Breeze', icon: 'fa-wind', emoji: '🌤️', tip: 'Great travel conditions across the day.' };
}

async function fetchLiveWeather(lat, lon, cityName = '') {
  const cacheKey = `${Number(lat).toFixed(2)},${Number(lon).toFixed(2)}`;
  const cached = WEATHER_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.ts < 600000) {
    return { ...cached.data, city: cityName || cached.data.city };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto&forecast_days=4`;
    const resp = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (resp.ok) {
      const json = await resp.json();
      if (json?.current) {
        const meta = mapWeatherCode(json.current.weather_code);
        const daily = (json.daily?.time || []).map((dateStr, idx) => {
          const dMeta = mapWeatherCode(json.daily.weather_code?.[idx]);
          return {
            date: dateStr,
            maxTemp: Math.round(json.daily.temperature_2m_max?.[idx] ?? 26),
            minTemp: Math.round(json.daily.temperature_2m_min?.[idx] ?? 15),
            rainChance: Math.round(json.daily.precipitation_probability_max?.[idx] ?? 0),
            label: dMeta.label,
            emoji: dMeta.emoji,
          };
        });
        const weatherObj = {
          source: 'open-meteo-live',
          city: cityName,
          elevation: typeof json.elevation === 'number' ? Math.round(json.elevation) : null,
          tempC: Math.round(json.current.temperature_2m * 10) / 10,
          feelsLikeC: Math.round((json.current.apparent_temperature ?? json.current.temperature_2m) * 10) / 10,
          humidity: Math.round(json.current.relative_humidity_2m ?? 45),
          windKmh: Math.round(json.current.wind_speed_10m ?? 8),
          condition: meta.label,
          icon: meta.icon,
          emoji: meta.emoji,
          tip: meta.tip,
          daily,
        };
        WEATHER_CACHE.set(cacheKey, { ts: Date.now(), data: weatherObj });
        return weatherObj;
      }
    }
  } catch {
    // Fallback climate estimate below if external API unreachable
  }

  const approxTemp = Number(lat) > 30 ? 11 : Number(lat) < 16 ? 29 : 24;
  return {
    source: 'climate-estimate',
    city: cityName,
    tempC: approxTemp,
    feelsLikeC: approxTemp,
    humidity: 48,
    windKmh: 9,
    condition: Number(lat) > 30 ? 'Crisp Mountain Air' : 'Clear Sky',
    icon: Number(lat) > 30 ? 'fa-snowflake' : 'fa-sun',
    emoji: Number(lat) > 30 ? '❄️' : '☀️',
    tip: Number(lat) > 30 ? 'Carry warm jackets for mountain evenings.' : 'Pleasant sightseeing conditions.',
    daily: [],
  };
}

function extractJsonObject(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) return null;
  try {
    return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
  } catch {
    return null;
  }
}

let lastGroqIssue = null;

async function callGroqTripPlanner({ prompt, fromName, toName, days, travelers, budgetCap, history, weather }) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    lastGroqIssue = 'missing_api_key';
    return null;
  }

  const model = process.env.AI_MODEL || 'openai/gpt-oss-120b';
  const systemPrompt = `You are TripPlanner 3D's Multi-Agent AI Assistant. ALWAYS respond strictly in clear, concise natural English (even if the user writes casually in Hinglish or another language, keep every word inside "reply", "hotels", "places", and "itinerary" in clean English).
When the user asks about ANY trip, route, destination, hotels, transport, or itinerary (e.g. "Indore to Ujjain", "Bhopal to Pachmarhi", "Goa trip", or follow-up questions), ALWAYS respond ONLY with a single valid JSON object (no markdown fences) using this schema:
{
  "reply": "Concise helpful English answer (2-4 sentences) addressing the user's prompt directly.",
  "isTripPlan": true or false,
  "trip": {
    "from": { "name": "Origin City Name", "lat": number, "lon": number },
    "to": { "name": "Destination City Name", "lat": number, "lon": number },
    "days": integer (1-21),
    "travelers": integer (1-20),
    "budgetCap": integer (INR),
    "estimatedTotal": integer (realistic total INR for all travelers),
    "tag": "Short 2-4 word vibe tag",
    "summary": "1 sentence trip overview",
    "terrainPreset": "alpine" | "coastal" | "desert" | "canyon",
    "landmarkType": "temple" | "eiffel" | "london" | "skyline" | "palace" | "coastal" | "alpine" | "waterfall" | "desert" | "jungle" | "monument" | "lake" | "hilltown" | "riverfront" | "plain",
    "landmarkLabel": "Short 2-4 word label e.g. Marble Taj Monument or Golden Sand Dunes",
    "transport": {
      "train": { "available": boolean, "duration": "e.g. 1h 15m or No Direct Train", "priceRange": "e.g. ₹140 – ₹450", "bestOption": "Real train line/name", "numericPerPerson": integer },
      "flight": { "available": boolean, "duration": "e.g. 1h 40m or No Direct Flight (55 km)", "priceRange": "e.g. ₹4,200 – ₹6,500 or Use Train/Bus", "bestOption": "Airline / nearest airport tip", "numericPerPerson": integer },
      "bus": { "available": boolean, "duration": "e.g. 1h 30m", "priceRange": "e.g. ₹110 – ₹280", "bestOption": "Real bus service e.g. AICTSL / Volvo", "numericPerPerson": integer }
    },
    "hotels": [
      { "name": "Real or realistic hotel name", "tier": "Budget"|"Mid-Range"|"Premium", "area": "Neighborhood", "rating": "4.4", "pricePerNight": integer, "highlight": "Short key perk" }
    ],
    "places": [
      { "name": "Famous attraction", "category": "Category", "bestTime": "Best time", "tip": "Practical tip" }
    ],
    "itinerary": [
      { "d": "Day 1", "t": "Short day title", "desc": "Concrete plan for that day" }
    ]
  }
}
Important:
- If it's just a general travel question not changing a route, set "isTripPlan": false and keep "trip" null (or omit) unless a route is clearly mentioned.
- Provide accurate geographic coordinates (lat, lon) for both Origin and Destination so the 3D globe plots pins accurately!
- Set "landmarkType" accurately from what the place is famous for OR its real geography:
  "temple" (Ujjain, Varanasi, Ayodhya, Kedarnath, Golden Temple, Madurai, Rishikesh),
  "eiffel" (Paris),
  "london" (London),
  "skyline" (Dubai, Singapore, Tokyo, Mumbai, New York),
  "palace" (Jaipur, Udaipur, Indore, Jodhpur, Gwalior, Mysore),
  "coastal" (Goa, Kerala backwaters/coast, Bali, Maldives, Pondicherry, Andaman),
  "waterfall" (Chitrakoot, Dudhsagar, Jog Falls, Athirapally, Meghalaya/Cherrapunji, Niagara),
  "desert" (Jaisalmer, Bikaner, Kutch salt flats, Thar, Pushkar, Sahara),
  "jungle" (Jim Corbett, Kaziranga, Ranthambore, Bandhavgarh, Kanha, forest wildlife safari),
  "monument" (Agra Taj Mahal, Delhi India Gate/Qutub, Rome Colosseum, Hampi, Aurangabad),
  "lake" (Nainital, Dal Lake, Bhimtal, Pokhara, Como),
  "hilltown" (Munnar, Darjeeling, Ooty, Kodaikanal, Coorg, Pachmarhi, Mussoorie),
  "alpine" (Manali, Leh Ladakh, Spiti, Gulmarg snow peaks),
  "riverfront" (towns mainly defined by a major river without a famous temple/palace landmark),
  "plain" (normal flat inland towns/cities like Dewas, Rajod, Lucknow, Kanpur without mountains or beaches).
- Provide realistic transport duration & Indian Rupee (₹) pricing. If cities are <220 km apart (like Indore to Ujjain), flight.available MUST be false and explain clearly.`;

  const messages = [{ role: 'system', content: systemPrompt }];
  if (Array.isArray(history)) {
    for (const h of history.slice(-6)) {
      if (h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string') {
        messages.push({ role: h.role, content: h.content.slice(0, 600) });
      }
    }
  }

  const weatherNote = weather
    ? `Live Weather in ${toName}: ${weather.tempC}°C (${weather.condition}), Humidity ${weather.humidity}%, Wind ${weather.windKmh} km/h.`
    : '';
  const userContext = prompt
    ? `User message: "${prompt}"\nCurrent UI route context: From=${fromName}, To=${toName}, Days=${days}, Travelers=${travelers}, Budget=₹${budgetCap}. ${weatherNote} If the user's message names specific origin/destination cities, use those cities instead! Mention real temperature/weather tips naturally.`
    : `Generate a complete realistic multi-modal trip plan from "${fromName}" to "${toName}" for ${days} days, ${travelers} travelers, budget cap ₹${budgetCap}. ${weatherNote}`;

  messages.push({ role: 'user', content: userContext });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 16000);

  try {
    const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_completion_tokens: 2600,
        reasoning_effort: 'low',
        messages,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!resp.ok) {
      lastGroqIssue = resp.status === 401 ? 'expired_api_key' : `http_${resp.status}`;
      return null;
    }
    lastGroqIssue = null;

    const data = await resp.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) return null;

    const parsed = extractJsonObject(text);
    if (!parsed || typeof parsed.reply !== 'string') return null;

    if (parsed.isTripPlan && parsed.trip) {
      const t = parsed.trip;
      const fromResolved = await geocodeCityOnline(t.from?.name || fromName);
      const toResolved = await geocodeCityOnline(t.to?.name || toName);
      if (typeof t.from?.lat === 'number' && typeof t.from?.lon === 'number' && Math.abs(t.from.lat) > 0.1) {
        fromResolved.lat = t.from.lat;
        fromResolved.lon = t.from.lon;
      }
      if (typeof t.to?.lat === 'number' && typeof t.to?.lon === 'number' && Math.abs(t.to.lat) > 0.1) {
        toResolved.lat = t.to.lat;
        toResolved.lon = t.to.lon;
      }

      const safeDays = Math.min(21, Math.max(1, Number(t.days) || days || 3));
      const safeTravelers = Math.min(20, Math.max(1, Number(t.travelers) || travelers || 2));
      const safeBudget = Math.max(1500, Number(t.budgetCap) || budgetCap || 15000);
      const distKm = haversineKm(fromResolved.lat, fromResolved.lon, toResolved.lat, toResolved.lon);

      parsed.source = 'groq-ai';
      parsed.model = model;
      parsed.trip = {
        ...t,
        from: { key: fromResolved.key, name: t.from?.name || fromResolved.name, lat: fromResolved.lat, lon: fromResolved.lon },
        to: { key: toResolved.key, name: t.to?.name || toResolved.name, lat: toResolved.lat, lon: toResolved.lon },
        days: safeDays,
        travelers: safeTravelers,
        budgetCap: safeBudget,
        estimatedTotal: Number(t.estimatedTotal) || safeBudget,
        distanceKm: Math.round(distKm * 1.15),
        hotels: Array.isArray(t.hotels) ? t.hotels.slice(0, 5) : [],
        places: Array.isArray(t.places) ? t.places.slice(0, 6) : [],
        itinerary: Array.isArray(t.itinerary) ? t.itinerary.slice(0, 10) : [],
      };
    } else {
      parsed.source = 'groq-ai';
      parsed.model = model;
    }

    return parsed;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

const VALID_LANDMARKS = new Set([
  'temple', 'eiffel', 'london', 'skyline', 'palace', 'coastal', 'alpine',
  'waterfall', 'desert', 'jungle', 'monument', 'lake', 'hilltown', 'riverfront', 'plain',
]);

function inferLandmarkType(cityName, tag = '', fallbackPreset = 'plain', elevationMeters = null) {
  const n = `${cityName} ${tag}`.toLowerCase();
  if (/(paris|eiffel|france)/.test(n)) return 'eiffel';
  if (/(london|thames|big ben)/.test(n)) return 'london';
  if (/(waterfall|falls|dudhsagar|chitrakoot|athirapally|jog falls|niagara|nohkali|meghalaya|cherrapunji|shillong)/.test(n)) return 'waterfall';
  if (/(desert|dunes|jaisalmer|bikaner|kutch|thar|pushkar|sahara|camel)/.test(n)) return 'desert';
  if (/(safari|jungle|forest|corbett|kaziranga|ranthambore|kanha|bandhavgarh|gir|tadoba|sundarban|wildlife)/.test(n)) return 'jungle';
  if (/(monument|agra|taj|india gate|delhi|new delhi|hampi|rome|colosseum|aurangabad|ellora|ajanta|sanchi|konark|chariot)/.test(n)) return 'monument';
  if (/(lake|nainital|bhimtal|pokhara|dal lake|srinagar|boathouse|shikara)/.test(n)) return 'lake';
  if (/(munnar|darjeeling|gangtok|ooty|kodaikanal|coorg|pachmarhi|mussoorie|tea|coffee|hill|mount abu|lonavala|mahabaleshwar)/.test(n)) return 'hilltown';
  if (/(ujjain|varanasi|ayodhya|rishikesh|haridwar|dwarka|somnath|omkareshwar|puri|tirupati|madurai|rameswaram|prayagraj|vrindavan|mathura|khajuraho|shirdi|kedarnath|badrinath|kathmandu|amritsar|golden temple|temple|mandir|jyotirlinga|shrine)/.test(n)) return 'temple';
  if (/(manali|leh|ladakh|spiti|gulmarg|pahalgam|shimla|dharamshala|kasol|alps|snow|glacier)/.test(n)) return 'alpine';
  if (/(dubai|singapore|tokyo|mumbai|bangkok|bengaluru|bangalore|new york|nyc|hong kong|skyline|neon|burj|marina bay|metropolis)/.test(n)) return 'skyline';
  if (/(goa|kerala|kochi|alleppey|andaman|bali|maldives|pondicherry|chennai|kanyakumari|diu|phuket|beach|coast|coral|island|sea|backwater)/.test(n)) return 'coastal';
  if (/(jaipur|udaipur|jodhpur|gwalior|indore|lucknow|mysuru|orchha|mandu|palace|fort|haveli|royal)/.test(n)) return 'palace';
  if (/(bhopal|patna|kolkata|guwahati|maheshwar|ahmedabad|sabarmati|ganga|narmada|shipra|hooghly|river|ghat)/.test(n)) return 'riverfront';

  if (typeof elevationMeters === 'number') {
    if (elevationMeters > 1500) return 'alpine';
    if (elevationMeters >= 680) return 'hilltown';
  }
  if (fallbackPreset === 'coastal') return 'coastal';
  if (fallbackPreset === 'alpine') return 'alpine';
  return 'plain';
}

const AI_CITY_CLASS_CACHE = new Map();

async function enrichUnknownCityWithAI(cityObj) {
  if (!cityObj || !cityObj.name) return cityObj;
  const cacheKey = cityObj.name.toLowerCase();
  if (AI_CITY_CLASS_CACHE.has(cacheKey)) {
    return { ...cityObj, ...AI_CITY_CLASS_CACHE.get(cacheKey) };
  }

  const weather = await fetchLiveWeather(cityObj.lat, cityObj.lon, cityObj.name);
  const apiKey = process.env.GROQ_API_KEY;
  if (apiKey) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const model = process.env.AI_MODEL || 'openai/gpt-oss-120b';
      const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          max_completion_tokens: 450,
          reasoning_effort: 'low',
          messages: [
            {
              role: 'system',
              content:
                'Return ONLY raw JSON: {"name":"Clean City Name","lat":number,"lon":number,"landmarkType":"temple|eiffel|london|skyline|palace|coastal|alpine|waterfall|desert|jungle|monument|lake|hilltown|riverfront|plain","landmarkLabel":"3-5 words describing signature landmark or geography","tag":"2-3 word vibe","places":"Spot 1, Spot 2, Spot 3","hotelName":"Realistic top hotel name"}. Use "plain", "riverfront", "hilltown", "alpine", or "coastal" if no iconic monument applies.',
            },
            {
              role: 'user',
              content: `Classify destination "${cityObj.name}" (approx coords ${cityObj.lat}, ${cityObj.lon}, elevation ${weather?.elevation ?? 300}m).`,
            },
          ],
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (resp.ok) {
        const json = await resp.json();
        const parsed = extractJsonObject(json?.choices?.[0]?.message?.content);
        if (parsed && VALID_LANDMARKS.has(parsed.landmarkType)) {
          const patch = {
            name: parsed.name || cityObj.name,
            lat: typeof parsed.lat === 'number' && Math.abs(parsed.lat) > 0.1 ? parsed.lat : cityObj.lat,
            lon: typeof parsed.lon === 'number' && Math.abs(parsed.lon) > 0.1 ? parsed.lon : cityObj.lon,
            landmarkType: parsed.landmarkType,
            landmarkLabel: parsed.landmarkLabel || parsed.tag || cityObj.tag,
            tag: parsed.tag || cityObj.tag,
            places: parsed.places || undefined,
            hotelName: parsed.hotelName || undefined,
            aiClassified: true,
          };
          AI_CITY_CLASS_CACHE.set(cacheKey, patch);
          return { ...cityObj, ...patch };
        }
      }
    } catch {
      // Fallback below
    }
  }

  const inferred = inferLandmarkType(cityObj.name, cityObj.tag, cityObj.terrainPreset, weather?.elevation);
  return {
    ...cityObj,
    landmarkType: cityObj.landmarkType || inferred,
    landmarkLabel: cityObj.landmarkLabel || `${cityObj.name} 3D Explorer`,
    elevation: weather?.elevation ?? null,
  };
}

function cleanExtractedCity(raw) {
  return String(raw || '')
    .replace(/\b(?:chalo|hey|hi|please|pls|mereko|mujhe|muze|humko|hame|plan|trip|tour|bana|banao|karo|from|in|mein|me|ka|ki|ke|package|holiday|vacation|family|solo|budget|under|for|with|and|or|jana|jaana|hai)\b/gi, ' ')
    .replace(/[^a-zA-Z\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parsePromptIntent(prompt, defaults) {
  const text = String(prompt || '').trim();
  const result = { ...defaults, explicitDays: false };
  if (!text) return result;

  const daysMatch = text.match(/\b(\d{1,2})\s*(?:din|days?|nights?)\b/i);
  if (daysMatch) {
    result.days = Math.min(21, Math.max(1, parseInt(daysMatch[1], 10)));
    result.explicitDays = true;
  }

  const travMatch = text.match(/\b(\d{1,2})\s*(?:log|logo|people|person|persons|pax|members?|friends?)\b/i);
  if (travMatch) {
    result.travelers = Math.min(20, Math.max(1, parseInt(travMatch[1], 10)));
  } else if (/\bfamily\b/i.test(text)) {
    result.travelers = 4;
  } else if (/\bsolo\b/i.test(text)) {
    result.travelers = 1;
  }

  const kMatch = text.match(/\b(\d+(?:\.\d+)?)\s*k\b/i);
  const numBudgetMatch = text.match(/(?:budget(?:\s+(?:of|is|mein|me|hai))?\s*|under\s+|within\s+|around\s+|₹\s*|rs\.?\s*)(\d[\d,]{2,6})/i)
    || text.match(/\b(\d[\d,]{2,6})\s*(?:budget|rupees|rs|inr|mein|me)\b/i);
  if (kMatch) {
    result.budgetCap = Math.max(1500, Math.round(parseFloat(kMatch[1]) * 1000));
  } else if (numBudgetMatch) {
    result.budgetCap = Math.max(1500, parseInt(numBudgetMatch[1].replace(/,/g, ''), 10));
  }

  const routeRegexes = [
    /\bfrom\s+([a-zA-Z][a-zA-Z\s-]{1,25}?)\s+to\s+([a-zA-Z][a-zA-Z-]{1,24}(?:\s+(?:valley|city|abu|delhi|kutch|pradesh|sahib|nager))?)(?=\s|$|[?,!.])/i,
    /\b([a-zA-Z][a-zA-Z\s-]{1,25}?)\s+(?:se|to|->|→)\s+([a-zA-Z][a-zA-Z-]{1,24}(?:\s+(?:valley|city|abu|delhi|kutch|pradesh|sahib|nager))?)(?=\s|$|[?,!.])/i,
  ];

  let parsedFrom = '';
  let parsedTo = '';
  for (const re of routeRegexes) {
    const m = text.match(re);
    if (m) {
      const f = cleanExtractedCity(m[1]).split(/\s+/).slice(-2).join(' ');
      const t = cleanExtractedCity(m[2]).split(/\s+/).slice(0, 2).join(' ');
      if (f && t && f.toLowerCase() !== t.toLowerCase()) {
        parsedFrom = f;
        parsedTo = t;
        break;
      }
    }
  }

  const lower = text.toLowerCase();
  const hits = [];
  const sortedKeys = Object.keys(KNOWN_CITIES).sort((a, b) => b.length - a.length);
  for (const k of sortedKeys) {
    const esc = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const idx = lower.search(new RegExp(`\\b${esc}\\b`));
    if (idx !== -1 && !hits.some((h) => h.name === KNOWN_CITIES[k].name)) {
      hits.push({ idx, name: KNOWN_CITIES[k].name });
    }
  }
  hits.sort((a, b) => a.idx - b.idx);
  if (hits.length >= 2) {
    parsedFrom = hits[0].name;
    parsedTo = hits[1].name;
  } else if (hits.length === 1 && !parsedTo) {
    const currentFrom = (parsedFrom || result.fromName || '').toLowerCase();
    if (hits[0].name.toLowerCase() !== currentFrom) {
      parsedTo = hits[0].name;
    }
  }

  if (parsedFrom) result.fromName = titleCase(parsedFrom);
  if (parsedTo) result.toName = titleCase(parsedTo);
  return result;
}

function sanitizeTripUserForClient(doc, includeDecryptedForOwner = false) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: String(obj._id || ''),
    mode: 'db',
    displayName: obj.displayName || 'Traveler',
    mobileMasked: obj.mobileMasked || '',
    mobileNumber: includeDecryptedForOwner ? privacy.decryptField(obj.mobileEncrypted) : '',
    emailMasked: obj.emailMasked || '',
    email: includeDecryptedForOwner ? privacy.decryptField(obj.emailEncrypted) : '',
    homeCity: obj.homeCity || '',
    preferences: {
      theme: obj.preferences?.theme === 'cosmic' ? 'cosmic' : 'daylight',
      saveTripsToDb: obj.preferences?.saveTripsToDb !== false,
      strictBudgetCap: obj.preferences?.strictBudgetCap !== false,
      twoFactorEnabled: obj.preferences?.twoFactorEnabled !== false,
      travelStyle: obj.preferences?.travelStyle || 'Balanced Explorer',
    },
    privacy: {
      consentAccepted: Boolean(obj.privacy?.consentAccepted),
      consentTimestamp: obj.privacy?.consentTimestamp || null,
      consentVersion: obj.privacy?.consentVersion || 'v1-aes256gcm',
      encryptedAtRest: true,
      zeroDbMode: false,
    },
    savedTrips: Array.isArray(obj.savedTrips) ? obj.savedTrips : [],
    lastActiveAt: obj.lastActiveAt || obj.updatedAt || null,
  };
}

function buildEphemeralUserObj(name, homeCity = '', theme = 'daylight') {
  return {
    id: 'ephemeral',
    mode: 'ephemeral',
    displayName: name || 'Private Guest',
    mobileMasked: 'Not stored (Zero-DB)',
    mobileNumber: '',
    emailMasked: '',
    email: '',
    homeCity: homeCity || '',
    preferences: {
      theme: theme === 'cosmic' ? 'cosmic' : 'daylight',
      saveTripsToDb: false,
      strictBudgetCap: true,
      twoFactorEnabled: false,
      travelStyle: 'Balanced Explorer',
    },
    privacy: {
      consentAccepted: true,
      consentTimestamp: new Date().toISOString(),
      consentVersion: 'v1-zero-db-ephemeral',
      encryptedAtRest: false,
      zeroDbMode: true,
    },
    savedTrips: [],
  };
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 524288) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const str = Buffer.concat(chunks).toString('utf8');
        resolve(str ? JSON.parse(str) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function resolveSafeFilePath(urlPathname) {
  const cleanPath = decodeURIComponent(urlPathname.split('?')[0]);
  const relativePath = cleanPath === '/' ? 'index.html' : cleanPath.replace(/^\/+/, '');
  const resolved = path.resolve(PUBLIC_DIR, relativePath);
  if (resolved !== PUBLIC_DIR && !resolved.startsWith(PUBLIC_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const requestPath = (req.url || '/').split('?')[0];

  if (requestPath === '/api/health') {
    sendJson(res, 200, {
      status: 'ok',
      service: 'TripPlanner',
      database: dbConnected || mongoose.connection.readyState === 1 ? 'connected' : 'unavailable',
      collection: 'tripusers',
      privacyEncryption: 'AES-256-GCM',
      aiConfigured: Boolean(process.env.GROQ_API_KEY),
      aiModel: process.env.AI_MODEL || 'openai/gpt-oss-120b',
      agentsOnline: 4,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (requestPath === '/api/session' && req.method === 'GET') {
    try {
      const session = privacy.verifySessionCookie(req);
      const isMongoReady = dbConnected || mongoose.connection.readyState === 1;
      if (!session) {
        sendJson(res, 200, { authenticated: false, dbConnected: isMongoReady, user: null });
        return;
      }
      if (session.mode === 'ephemeral') {
        sendJson(res, 200, {
          authenticated: true,
          dbConnected: isMongoReady,
          mode: 'ephemeral',
          user: buildEphemeralUserObj(session.displayName, session.homeCity, session.theme),
        });
        return;
      }
      if (session.mode === 'db' && session.userId && isMongoReady) {
        const userDoc = await TripUser.findById(session.userId);
        if (!userDoc) {
          sendJson(
            res,
            200,
            { authenticated: false, dbConnected: isMongoReady, user: null },
            { 'Set-Cookie': privacy.buildClearSessionCookieHeader() }
          );
          return;
        }
        userDoc.lastActiveAt = new Date();
        await userDoc.save();
        sendJson(res, 200, {
          authenticated: true,
          dbConnected: isMongoReady,
          mode: 'db',
          user: sanitizeTripUserForClient(userDoc, true),
        });
        return;
      }
      sendJson(res, 200, { authenticated: false, dbConnected: isMongoReady, user: null });
    } catch (err) {
      sendJson(res, 500, { error: 'Failed to inspect session', detail: err.message });
    }
    return;
  }

  if (requestPath === '/api/welcome' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const displayName = String(body.name || '').trim().slice(0, 80);
      const mobileRaw = String(body.mobile || '').trim();
      const emailRaw = String(body.email || '').trim().slice(0, 120);
      const homeCity = String(body.homeCity || '').trim().slice(0, 60);
      const mode = body.mode === 'ephemeral' ? 'ephemeral' : 'db';
      const consentAccepted = Boolean(body.consentAccepted);
      const saveTripsToDb = body.saveTripsToDb !== false;
      const travelStyle = String(body.travelStyle || 'Balanced Explorer').trim().slice(0, 60);

      if (displayName.length < 2) {
        sendJson(res, 400, { error: 'Please enter your name (at least 2 characters).' });
        return;
      }

      if (mode === 'ephemeral') {
        const token = privacy.signSessionToken({
          mode: 'ephemeral',
          displayName,
          homeCity,
          theme: 'daylight',
        });
        sendJson(
          res,
          200,
          {
            ok: true,
            mode: 'ephemeral',
            returningUser: false,
            user: buildEphemeralUserObj(displayName, homeCity, 'daylight'),
          },
          { 'Set-Cookie': privacy.buildSessionCookieHeader(token) }
        );
        return;
      }

      if (!consentAccepted) {
        sendJson(res, 400, {
          error: 'Please accept the encrypted storage privacy consent box, or switch to Private Session-Only mode.',
        });
        return;
      }

      const normalizedMob = privacy.normalizeMobile(mobileRaw);
      if (!normalizedMob) {
        sendJson(res, 400, { error: 'Please enter a valid 10-digit mobile number for encrypted profile sync.' });
        return;
      }

      const isMongoReady = dbConnected || mongoose.connection.readyState === 1;
      if (!isMongoReady) {
        sendJson(res, 503, {
          error: 'Local MongoDB is offline right now. Try Private Session-Only mode or ensure mongod is running on port 27017.',
        });
        return;
      }

      const mobileHash = privacy.blindHash(normalizedMob);
      const mobileEncrypted = privacy.encryptField(mobileRaw);
      const mobileMasked = privacy.maskMobile(mobileRaw);
      const emailEncrypted = emailRaw ? privacy.encryptField(emailRaw) : '';
      const emailMasked = emailRaw ? privacy.maskEmail(emailRaw) : '';

      let userDoc = await TripUser.findOne({ mobileHash });
      let returningUser = false;

      if (userDoc) {
        returningUser = true;
        userDoc.displayName = displayName;
        if (homeCity) userDoc.homeCity = homeCity;
        userDoc.mobileEncrypted = mobileEncrypted;
        userDoc.mobileMasked = mobileMasked;
        if (emailRaw) {
          userDoc.emailEncrypted = emailEncrypted;
          userDoc.emailMasked = emailMasked;
        }
        userDoc.preferences.saveTripsToDb = saveTripsToDb;
        userDoc.preferences.travelStyle = travelStyle || userDoc.preferences.travelStyle;
        userDoc.privacy.consentAccepted = true;
        userDoc.privacy.consentTimestamp = new Date();
        userDoc.lastActiveAt = new Date();
        await userDoc.save();
      } else {
        userDoc = await TripUser.create({
          displayName,
          mobileHash,
          mobileEncrypted,
          mobileMasked,
          emailEncrypted,
          emailMasked,
          homeCity,
          preferences: {
            theme: 'daylight',
            saveTripsToDb,
            strictBudgetCap: true,
            twoFactorEnabled: true,
            travelStyle,
          },
          privacy: {
            consentAccepted: true,
            consentTimestamp: new Date(),
            consentVersion: 'v1-aes256gcm',
          },
          savedTrips: [],
          lastActiveAt: new Date(),
        });
      }

      const token = privacy.signSessionToken({
        mode: 'db',
        userId: String(userDoc._id),
      });

      sendJson(
        res,
        200,
        {
          ok: true,
          mode: 'db',
          returningUser,
          user: sanitizeTripUserForClient(userDoc, true),
        },
        { 'Set-Cookie': privacy.buildSessionCookieHeader(token) }
      );
    } catch (err) {
      sendJson(res, 500, { error: 'Could not save encrypted profile', detail: err.message });
    }
    return;
  }

  if (requestPath === '/api/user/profile' && req.method === 'PUT') {
    try {
      const session = privacy.verifySessionCookie(req);
      if (!session) {
        sendJson(res, 401, { error: 'Not authenticated' });
        return;
      }
      const body = await readJsonBody(req);
      const displayName = String(body.displayName || '').trim().slice(0, 80);
      const homeCity = String(body.homeCity || '').trim().slice(0, 60);

      if (session.mode === 'ephemeral') {
        const nextName = displayName || session.displayName;
        const nextTheme = body.preferences?.theme === 'cosmic' ? 'cosmic' : session.theme || 'daylight';
        const token = privacy.signSessionToken({
          mode: 'ephemeral',
          displayName: nextName,
          homeCity,
          theme: nextTheme,
        });
        sendJson(
          res,
          200,
          { ok: true, mode: 'ephemeral', user: buildEphemeralUserObj(nextName, homeCity, nextTheme) },
          { 'Set-Cookie': privacy.buildSessionCookieHeader(token) }
        );
        return;
      }

      const userDoc = await TripUser.findById(session.userId);
      if (!userDoc) {
        sendJson(res, 404, { error: 'User profile not found' });
        return;
      }
      if (displayName.length >= 2) userDoc.displayName = displayName;
      if (typeof body.homeCity === 'string') userDoc.homeCity = homeCity;

      if (typeof body.mobile === 'string' && body.mobile.trim()) {
        const norm = privacy.normalizeMobile(body.mobile);
        if (norm) {
          const nextHash = privacy.blindHash(norm);
          const collision = await TripUser.findOne({ mobileHash: nextHash, _id: { $ne: userDoc._id } });
          if (collision) {
            sendJson(res, 409, { error: 'Another encrypted profile already uses that mobile number.' });
            return;
          }
          userDoc.mobileHash = nextHash;
          userDoc.mobileEncrypted = privacy.encryptField(body.mobile.trim());
          userDoc.mobileMasked = privacy.maskMobile(body.mobile.trim());
        }
      }

      if (typeof body.email === 'string') {
        const em = body.email.trim();
        userDoc.emailEncrypted = em ? privacy.encryptField(em) : '';
        userDoc.emailMasked = em ? privacy.maskEmail(em) : '';
      }

      if (body.preferences && typeof body.preferences === 'object') {
        if (body.preferences.theme === 'cosmic' || body.preferences.theme === 'daylight') {
          userDoc.preferences.theme = body.preferences.theme;
        }
        if (typeof body.preferences.saveTripsToDb === 'boolean') {
          userDoc.preferences.saveTripsToDb = body.preferences.saveTripsToDb;
        }
        if (typeof body.preferences.strictBudgetCap === 'boolean') {
          userDoc.preferences.strictBudgetCap = body.preferences.strictBudgetCap;
        }
        if (typeof body.preferences.twoFactorEnabled === 'boolean') {
          userDoc.preferences.twoFactorEnabled = body.preferences.twoFactorEnabled;
        }
        if (typeof body.preferences.travelStyle === 'string' && body.preferences.travelStyle.trim()) {
          userDoc.preferences.travelStyle = body.preferences.travelStyle.trim().slice(0, 60);
        }
      }

      userDoc.lastActiveAt = new Date();
      await userDoc.save();
      sendJson(res, 200, { ok: true, mode: 'db', user: sanitizeTripUserForClient(userDoc, true) });
    } catch (err) {
      sendJson(res, 500, { error: 'Profile update failed', detail: err.message });
    }
    return;
  }

  if (requestPath === '/api/user/trips' && req.method === 'POST') {
    try {
      const session = privacy.verifySessionCookie(req);
      if (!session) {
        sendJson(res, 401, { error: 'Not authenticated' });
        return;
      }
      if (session.mode !== 'db') {
        sendJson(res, 200, { ok: true, savedToDb: false, reason: 'Zero-DB Private Mode keeps trips only in your browser.' });
        return;
      }
      const userDoc = await TripUser.findById(session.userId);
      if (!userDoc) {
        sendJson(res, 404, { error: 'Profile not found' });
        return;
      }
      if (!userDoc.preferences.saveTripsToDb) {
        sendJson(res, 200, { ok: true, savedToDb: false, reason: 'Trip cloud persistence disabled in your privacy settings.' });
        return;
      }

      const body = await readJsonBody(req);
      const tripId = String(body.tripId || `trip-${Date.now().toString(36)}`).slice(0, 64);
      const entry = {
        tripId,
        fromKey: String(body.fromKey || ''),
        fromName: String(body.fromName || 'Origin').slice(0, 80),
        toKey: String(body.toKey || ''),
        toName: String(body.toName || 'Destination').slice(0, 80),
        days: Number(body.days) || 3,
        travelers: Number(body.travelers) || 2,
        budgetCap: Number(body.budgetCap) || 15000,
        estimatedTotal: Number(body.estimatedTotal) || 12000,
        dateRangeText: String(body.dateRangeText || '').slice(0, 60),
        status: ['upcoming', 'ongoing', 'completed', 'cancelled'].includes(body.status) ? body.status : 'upcoming',
        selectedTransport: String(body.selectedTransport || '').slice(0, 80),
        selectedHotel: String(body.selectedHotel || '').slice(0, 80),
        summary: String(body.summary || '').slice(0, 320),
        fullDetails: body.fullDetails && typeof body.fullDetails === 'object' ? body.fullDetails : null,
      };

      const existingIdx = userDoc.savedTrips.findIndex((t) => t.tripId === tripId);
      if (existingIdx >= 0) {
        userDoc.savedTrips[existingIdx] = entry;
      } else {
        userDoc.savedTrips.unshift(entry);
        if (userDoc.savedTrips.length > 50) userDoc.savedTrips.length = 50;
      }
      await userDoc.save();
      sendJson(res, 200, { ok: true, savedToDb: true, trip: entry });
    } catch (err) {
      sendJson(res, 500, { error: 'Could not save trip', detail: err.message });
    }
    return;
  }

  if (requestPath.startsWith('/api/user/trips/') && (req.method === 'PATCH' || req.method === 'DELETE')) {
    try {
      const session = privacy.verifySessionCookie(req);
      if (!session || session.mode !== 'db') {
        sendJson(res, 200, { ok: true, savedToDb: false });
        return;
      }
      const tripId = decodeURIComponent(requestPath.slice('/api/user/trips/'.length));
      const userDoc = await TripUser.findById(session.userId);
      if (!userDoc) {
        sendJson(res, 404, { error: 'Profile not found' });
        return;
      }
      if (req.method === 'DELETE') {
        userDoc.savedTrips = userDoc.savedTrips.filter((t) => t.tripId !== tripId);
        await userDoc.save();
        sendJson(res, 200, { ok: true, deleted: true });
        return;
      }
      const body = await readJsonBody(req);
      const target = userDoc.savedTrips.find((t) => t.tripId === tripId);
      if (!target) {
        sendJson(res, 404, { error: 'Trip not found' });
        return;
      }
      if (['upcoming', 'ongoing', 'completed', 'cancelled'].includes(body.status)) {
        target.status = body.status;
      }
      if (typeof body.selectedTransport === 'string') target.selectedTransport = body.selectedTransport.slice(0, 80);
      if (typeof body.selectedHotel === 'string') target.selectedHotel = body.selectedHotel.slice(0, 80);
      await userDoc.save();
      sendJson(res, 200, { ok: true, trip: target });
    } catch (err) {
      sendJson(res, 500, { error: 'Could not update trip', detail: err.message });
    }
    return;
  }

  if (requestPath === '/api/user/export' && req.method === 'GET') {
    try {
      const session = privacy.verifySessionCookie(req);
      if (!session) {
        sendJson(res, 401, { error: 'Not authenticated' });
        return;
      }
      let payload;
      if (session.mode === 'ephemeral') {
        payload = { exportedAt: new Date().toISOString(), user: buildEphemeralUserObj(session.displayName, session.homeCity, session.theme) };
      } else {
        const userDoc = await TripUser.findById(session.userId);
        payload = { exportedAt: new Date().toISOString(), user: sanitizeTripUserForClient(userDoc, true) };
      }
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="TripPlanner-Privacy-Export.json"',
      });
      res.end(JSON.stringify(payload, null, 2));
    } catch (err) {
      sendJson(res, 500, { error: 'Data export failed', detail: err.message });
    }
    return;
  }

  if (requestPath === '/api/auth/logout' && req.method === 'POST') {
    sendJson(
      res,
      200,
      { ok: true, loggedOut: true },
      { 'Set-Cookie': privacy.buildClearSessionCookieHeader() }
    );
    return;
  }

  if (requestPath === '/api/user/account' && req.method === 'DELETE') {
    try {
      const session = privacy.verifySessionCookie(req);
      if (session && session.mode === 'db' && session.userId) {
        await TripUser.findByIdAndDelete(session.userId);
      }
      sendJson(
        res,
        200,
        { ok: true, deleted: true },
        { 'Set-Cookie': privacy.buildClearSessionCookieHeader() }
      );
    } catch (err) {
      sendJson(res, 500, { error: 'Could not erase account', detail: err.message });
    }
    return;
  }

  if (requestPath === '/api/weather' && req.method === 'GET') {
    try {
      const fullUrl = new URL(req.url, `http://${HOST}:${PORT}`);
      const cityParam = (fullUrl.searchParams.get('city') || '').trim();
      let lat = Number(fullUrl.searchParams.get('lat'));
      let lon = Number(fullUrl.searchParams.get('lon'));
      let resolvedName = cityParam;
      if ((Number.isNaN(lat) || Number.isNaN(lon)) && cityParam) {
        const c = await geocodeCityOnline(cityParam);
        lat = c.lat;
        lon = c.lon;
        resolvedName = c.name;
      }
      if (Number.isNaN(lat) || Number.isNaN(lon)) {
        sendJson(res, 400, { error: 'lat/lon or city query param required' });
        return;
      }
      const weather = await fetchLiveWeather(lat, lon, resolvedName);
      sendJson(res, 200, { weather });
    } catch {
      sendJson(res, 500, { error: 'Weather lookup failed' });
    }
    return;
  }

  if (requestPath === '/api/resolve-city' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const cityName = String(body.cityName || '').trim();
      if (!cityName) {
        sendJson(res, 400, { error: 'cityName is required' });
        return;
      }
      const baseCity = await geocodeCityOnline(cityName);
      const city = await enrichUnknownCityWithAI(baseCity);
      sendJson(res, 200, { city });
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON request' });
    }
    return;
  }

  if (requestPath === '/api/ai-plan' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const prompt = String(body.prompt || '').trim();
      const rawDefaults = {
        fromName: String(body.from || 'Indore').trim(),
        toName: String(body.to || 'Ujjain').trim(),
        days: Math.min(21, Math.max(1, Number(body.days) || 3)),
        travelers: Math.min(20, Math.max(1, Number(body.travelers) || 2)),
        budgetCap: Math.max(1500, Number(body.budget) || 15000),
      };
      const intent = parsePromptIntent(prompt, rawDefaults);
      const history = Array.isArray(body.history) ? body.history : [];
      const [fromPre, toPre] = await Promise.all([
        geocodeCityOnline(intent.fromName),
        geocodeCityOnline(intent.toName),
      ]);
      const destWeather = await fetchLiveWeather(toPre.lat, toPre.lon, toPre.name);

      const groqResult = await callGroqTripPlanner({
        prompt,
        fromName: fromPre.name || intent.fromName,
        toName: toPre.name || intent.toName,
        days: intent.days,
        travelers: intent.travelers,
        budgetCap: intent.budgetCap,
        history,
        weather: destWeather,
      });

      if (groqResult) {
        if (groqResult.isTripPlan && groqResult.trip) {
          const finalTo = groqResult.trip.to || toPre;
          groqResult.trip.weather = await fetchLiveWeather(finalTo.lat, finalTo.lon, finalTo.name);
          if (!VALID_LANDMARKS.has(groqResult.trip.landmarkType)) {
            groqResult.trip.landmarkType = inferLandmarkType(
              finalTo.name,
              groqResult.trip.tag || '',
              groqResult.trip.terrainPreset,
              groqResult.trip.weather?.elevation
            );
          }
        }
        sendJson(res, 200, groqResult);
        return;
      }

      const fallback = buildFallbackTrip({
        prompt,
        fromCity: fromPre,
        toCity: toPre,
        days: intent.days,
        explicitDays: intent.explicitDays,
        travelers: intent.travelers,
        budgetCap: intent.budgetCap,
      });
      fallback.trip.weather = destWeather;
      fallback.trip.landmarkType = inferLandmarkType(
        toPre.name,
        toPre.tag,
        toPre.terrainPreset,
        destWeather?.elevation
      );
      fallback.aiStatus = lastGroqIssue || 'fallback-engine';
      sendJson(res, 200, fallback);
    } catch {
      sendJson(res, 400, { error: 'Invalid AI plan request' });
    }
    return;
  }

  let filePath;
  try {
    filePath = resolveSafeFilePath(requestPath);
  } catch {
    sendJson(res, 400, { error: 'Bad request path' });
    return;
  }

  if (!filePath) {
    sendJson(res, 403, { error: 'Forbidden' });
    return;
  }

  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      sendJson(res, 404, { error: 'Not found' });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache',
    });

    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Failed to read file' });
      } else {
        res.destroy();
      }
    });
    stream.pipe(res);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`TripPlanner local server running at http://localhost:${PORT}`);
  console.log(`Serving files from: ${PUBLIC_DIR}`);
  console.log(`Health endpoint: http://localhost:${PORT}/api/health`);
});
