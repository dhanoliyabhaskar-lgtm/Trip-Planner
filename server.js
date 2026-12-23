const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const mongoose = require('mongoose');
const TripUser = require('./models/TripUser');
const privacy = require('./lib/privacy');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || (process.env.RENDER || process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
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

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tripplanner';
let dbConnected = false;

async function initMongoConnection() {
  try {
    const isRemoteMongo = !/127\.0\.0\.1|localhost/i.test(MONGO_URI);
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: isRemoteMongo ? 10000 : 4000 });
    dbConnected = mongoose.connection.readyState === 1;
    const safeMongoUri = MONGO_URI.replace(/\/\/([^:/@]+):([^@]+)@/, '//$1:****@');
    console.log(`MongoDB connected cleanly (collection: tripusers) -> ${safeMongoUri}`);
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
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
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
  rome: { name: 'Rome', lat: 41.9028, lon: 12.4964, tag: 'Colosseum & Heritage', terrainPreset: 'desert' },
  zurich: { name: 'Zurich', lat: 47.3769, lon: 8.5417, tag: 'Swiss Alps & Lake', terrainPreset: 'alpine' },
  istanbul: { name: 'Istanbul', lat: 41.0082, lon: 28.9784, tag: 'Bosphorus Domes', terrainPreset: 'coastal' },
  cairo: { name: 'Cairo', lat: 30.0444, lon: 31.2357, tag: 'Pyramids & Nile', terrainPreset: 'desert' },
  capetown: { name: 'Cape Town', lat: -33.9249, lon: 18.4241, tag: 'Table Mountain Coast', terrainPreset: 'coastal' },
  'cape town': { name: 'Cape Town', lat: -33.9249, lon: 18.4241, tag: 'Table Mountain Coast', terrainPreset: 'coastal' },
  newyork: { name: 'New York', lat: 40.7128, lon: -74.006, tag: 'Manhattan Skyline', terrainPreset: 'coastal' },
  'new york': { name: 'New York', lat: 40.7128, lon: -74.006, tag: 'Manhattan Skyline', terrainPreset: 'coastal' },
  sanfrancisco: { name: 'San Francisco', lat: 37.7749, lon: -122.4194, tag: 'Golden Gate Bay', terrainPreset: 'coastal' },
  'san francisco': { name: 'San Francisco', lat: 37.7749, lon: -122.4194, tag: 'Golden Gate Bay', terrainPreset: 'coastal' },
  toronto: { name: 'Toronto', lat: 43.6532, lon: -79.3832, tag: 'CN Tower & Lake Ontario', terrainPreset: 'coastal' },
  rio: { name: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729, tag: 'Sugarloaf & Copacabana', terrainPreset: 'coastal' },
  'rio de janeiro': { name: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729, tag: 'Sugarloaf & Copacabana', terrainPreset: 'coastal' },
  cusco: { name: 'Cusco', lat: -13.5319, lon: -71.9675, tag: 'Andes & Machu Picchu', terrainPreset: 'alpine' },
  seoul: { name: 'Seoul', lat: 37.5665, lon: 126.978, tag: 'Bukchon & Namsan Skyline', terrainPreset: 'canyon' },
  sydney: { name: 'Sydney', lat: -33.8688, lon: 151.2093, tag: 'Harbour Bridge & Opera', terrainPreset: 'coastal' },
  auckland: { name: 'Auckland', lat: -36.8485, lon: 174.7633, tag: 'Volcanic Bays & Fjords', terrainPreset: 'coastal' },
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

function inferLandmarkType(cityName, tag = '', fallbackPreset = 'plain', elevationMeters = null) {
  const c = String(cityName || '').toLowerCase();
  const n = `${c} ${String(tag || '').toLowerCase()}`;
  // 1. Named city anchors first so tag/summary words never hijack iconic cities
  if (/\b(paris|eiffel|france)\b/.test(c)) return 'eiffel';
  if (/\b(london|westminster|big ben)\b/.test(c)) return 'london';
  if (/\b(dubai|singapore|tokyo|mumbai|bengaluru|bangalore|new york|toronto|seoul|hong kong)\b/.test(c)) return 'skyline';
  if (/\b(corbett|kaziranga|ranthambore|kanha|bandhavgarh|gir|tadoba|sundarban)\b/.test(c)) return 'jungle';
  if (/\b(jaisalmer|bikaner|kutch|rann|pushkar|cairo|giza)\b/.test(c)) return 'desert';
  if (/\b(agra|delhi|new delhi|hampi|rome|aurangabad|ajanta|ellora|sanchi|konark)\b/.test(c)) return 'monument';
  if (/\b(nainital|bhimtal|pokhara|dal lake|srinagar|kashmir|bhopal|zurich|auckland)\b/.test(c)) return 'lake';
  if (/\b(munnar|darjeeling|gangtok|ooty|kodaikanal|coorg|mussoorie|cusco|mount abu|lonavala|mahabaleshwar)\b/.test(c)) return 'hilltown';
  if (/\b(meghalaya|cherrapunji|shillong|pachmarhi|dudhsagar|chitrakoot|athirapally|jog falls|niagara|nohkali)\b/.test(c)) return 'waterfall';
  if (/\b(ujjain|varanasi|ayodhya|rishikesh|haridwar|dwarka|somnath|omkareshwar|puri|tirupati|madurai|rameswaram|prayagraj|vrindavan|mathura|khajuraho|shirdi|kedarnath|badrinath|kathmandu|amritsar|bangkok)\b/.test(c)) return 'temple';
  if (/\b(manali|leh|ladakh|spiti|gulmarg|pahalgam|shimla|dharamshala|kasol)\b/.test(c)) return 'alpine';
  if (/\b(goa|kerala|kochi|alleppey|andaman|bali|maldives|pondicherry|chennai|kanyakumari|diu|phuket|rio|rio de janeiro|cape town|san francisco|sydney)\b/.test(c)) return 'coastal';
  if (/\b(jaipur|udaipur|jodhpur|gwalior|indore|lucknow|mysuru|orchha|mandu|istanbul|hyderabad)\b/.test(c)) return 'palace';
  if (/\b(patna|kolkata|guwahati|maheshwar|ahmedabad)\b/.test(c)) return 'riverfront';

  // 2. Tag / terrain fallback for unknown custom destinations
  if (/(waterfall|falls)/.test(n)) return 'waterfall';
  if (/(safari|jungle|forest|wildlife)/.test(n)) return 'jungle';
  if (/(desert|dunes|thar|pyramid)/.test(n)) return 'desert';
  if (/(monument|taj|colosseum)/.test(n)) return 'monument';
  if (/(lake|boathouse|shikara)/.test(n)) return 'lake';
  if (/(tea|coffee|hill)/.test(n)) return 'hilltown';
  if (/(temple|mandir|jyotirlinga|shrine)/.test(n)) return 'temple';
  if (/(snow|glacier|andes|alps)/.test(n)) return 'alpine';
  if (/(skyline|neon|burj|marina bay|metropolis)/.test(n)) return 'skyline';
  if (/(beach|coast|coral|island|sea|backwater)/.test(n)) return 'coastal';
  if (/(palace|fort|haveli|royal)/.test(n)) return 'palace';
  if (/(river|ghat|sabarmati|ganga|narmada)/.test(n)) return 'riverfront';

  if (typeof elevationMeters === 'number') {
    if (elevationMeters > 1500) return 'alpine';
    if (elevationMeters >= 680) return 'hilltown';
  }
  if (fallbackPreset === 'coastal') return 'coastal';
  if (fallbackPreset === 'alpine') return 'alpine';
  return 'plain';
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

  return null;
}

function setBoundedCache(cacheMap, key, value, maxSize = 200) {
  if (cacheMap.has(key)) cacheMap.delete(key);
  while (cacheMap.size >= maxSize) {
    const oldestKey = cacheMap.keys().next().value;
    if (oldestKey === undefined) break;
    cacheMap.delete(oldestKey);
  }
  cacheMap.set(key, value);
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
        setBoundedCache(WEATHER_CACHE, cacheKey, { ts: Date.now(), data: weatherObj }, 200);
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

async function enrichCityGeoOnly(cityObj) {
  if (!cityObj || !cityObj.name) return cityObj;
  const weather = await fetchLiveWeather(cityObj.lat, cityObj.lon, cityObj.name);
  const inferred = inferLandmarkType(cityObj.name, cityObj.tag, cityObj.terrainPreset, weather?.elevation);
  return {
    ...cityObj,
    landmarkType: cityObj.landmarkType || inferred,
    landmarkLabel: cityObj.landmarkLabel || `${cityObj.name} 3D Explorer`,
    elevation: weather?.elevation ?? null,
    weather,
  };
}

const ROUTE_GEO_CACHE = new Map();

function haversineDistKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.max(12, Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))));
}

function buildFallbackRoutePoints(fromLat, fromLon, toLat, toLon, steps = 28) {
  const pts = [];
  const dLat = toLat - fromLat;
  const dLon = toLon - fromLon;
  const perpLat = -dLon * 0.14;
  const perpLon = dLat * 0.14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const wave = Math.sin(t * Math.PI) * Math.sin(t * Math.PI * 2.2) * 0.55 + Math.sin(t * Math.PI) * 0.45;
    pts.push([fromLat + dLat * t + perpLat * wave, fromLon + dLon * t + perpLon * wave]);
  }
  return pts;
}

async function fetchRouteGeometry(fromLat, fromLon, toLat, toLon) {
  const cacheKey = `${Number(fromLat).toFixed(2)},${Number(fromLon).toFixed(2)}->${Number(toLat).toFixed(2)},${Number(toLon).toFixed(2)}`;
  const cached = ROUTE_GEO_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.ts < 1800000) {
    return cached.data;
  }

  const airKm = haversineDistKm(fromLat, fromLon, toLat, toLon);
  if (airKm < 3200) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3800);
      const url = `https://router.project-osrm.org/route/v1/driving/${encodeURIComponent(fromLon)},${encodeURIComponent(fromLat)};${encodeURIComponent(toLon)},${encodeURIComponent(toLat)}?overview=simplified&geometries=geojson`;
      const resp = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (resp.ok) {
        const json = await resp.json();
        const route = json?.routes?.[0];
        const coords = route?.geometry?.coordinates;
        if (Array.isArray(coords) && coords.length >= 2) {
          const stride = Math.max(1, Math.floor(coords.length / 44));
          const points = [];
          for (let i = 0; i < coords.length; i += stride) {
            points.push([coords[i][1], coords[i][0]]);
          }
          const lastCoord = coords[coords.length - 1];
          if (points[points.length - 1][0] !== lastCoord[1] || points[points.length - 1][1] !== lastCoord[0]) {
            points.push([lastCoord[1], lastCoord[0]]);
          }
          const distanceKm = Math.max(airKm, Math.round((route.distance || 0) / 1000));
          const durationMin = Math.max(25, Math.round((route.duration || 0) / 60));
          const out = {
            source: 'osrm-live',
            mode: 'driving',
            distanceKm,
            durationMin,
            points,
          };
          setBoundedCache(ROUTE_GEO_CACHE, cacheKey, { ts: Date.now(), data: out }, 200);
          return out;
        }
      }
    } catch {
      // Fall back to clean curved corridor points
    }
  }

  const isAir = airKm >= 900;
  const durationMin = isAir ? Math.round((airKm / 680 + 1.4) * 60) : Math.round((airKm * 1.18 / 52) * 60);
  const out = {
    source: isAir ? 'air-corridor' : 'estimated-corridor',
    mode: isAir ? 'flight' : 'highway',
    distanceKm: isAir ? airKm : Math.round(airKm * 1.18),
    durationMin,
    points: buildFallbackRoutePoints(fromLat, fromLon, toLat, toLon),
  };
  setBoundedCache(ROUTE_GEO_CACHE, cacheKey, { ts: Date.now(), data: out }, 200);
  return out;
}

function sanitizeTripUserForClient(doc, includeDecryptedForOwner = false) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const hasAiKey = Boolean(obj.aiConfig?.apiKeyEncrypted);
  const sub = obj.subscription || {};
  const isProActive =
    sub.plan === 'pro' &&
    sub.status === 'active' &&
    (!sub.expiresAt || new Date(sub.expiresAt).getTime() > Date.now());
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
      travelStyle: obj.preferences?.travelStyle || 'Balanced Explorer',
      agentPreferences: normalizeAgentPreferences(obj.preferences?.agentPreferences),
    },
    aiConfig: {
      provider: obj.aiConfig?.provider || 'auto',
      model: obj.aiConfig?.model || '',
      baseUrl: obj.aiConfig?.baseUrl || '',
      apiKey: includeDecryptedForOwner ? privacy.decryptField(obj.aiConfig?.apiKeyEncrypted) : '',
      apiKeyMasked: obj.aiConfig?.apiKeyMasked || '',
      hasKey: hasAiKey,
      encryptedAtRest: hasAiKey,
    },
    subscription: {
      plan: isProActive ? 'pro' : 'free',
      planLabel: isProActive ? sub.planLabel || 'Pro 3D Voyager' : 'Explorer (Free)',
      billingCycle: isProActive ? sub.billingCycle || 'monthly' : 'none',
      gateway: sub.gateway || '',
      status: isProActive ? 'active' : 'inactive',
      lastOrderId: sub.lastOrderId || '',
      lastPaymentIdMasked: sub.lastPaymentIdMasked || '',
      amountPaidInr: Number(sub.amountPaidInr || 0),
      currency: sub.currency || 'INR',
      activatedAt: sub.activatedAt || null,
      expiresAt: sub.expiresAt || null,
      paymentHistory: Array.isArray(sub.paymentHistory) ? sub.paymentHistory.slice(0, 10) : [],
    },
    privacy: {
      consentAccepted: Boolean(obj.privacy?.consentAccepted),
      consentTimestamp: obj.privacy?.consentTimestamp || null,
      consentVersion: obj.privacy?.consentVersion || 'v1-aes256gcm',
      encryptedAtRest: true,
      zeroDbMode: false,
    },
    savedTrips: Array.isArray(obj.savedTrips) ? obj.savedTrips : [],
    savedPlans: Array.isArray(obj.savedPlans) ? obj.savedPlans : [],
    supportTickets: Array.isArray(obj.supportTickets) ? obj.supportTickets : [],
    lastActiveAt: obj.lastActiveAt || obj.updatedAt || null,
  };
}

function normalizeAgentPreferences(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const arr = (v, def) => (Array.isArray(v) ? v.map((x) => String(x).trim().slice(0, 40)).filter(Boolean).slice(0, 8) : def);
  return {
    transportModes: arr(src.transportModes, ['Train', 'Flight']),
    priority: ['Cheapest', 'Fastest', 'Comfort'].includes(src.priority) ? src.priority : 'Cheapest',
    hotelMinStars: String(src.hotelMinStars || '3 Star & above (Recommended)').slice(0, 60),
    nearCityCenter: src.nearCityCenter !== false,
    stayTypes: arr(src.stayTypes, ['Hotel', 'Homestay']),
    pace: ['Relaxed', 'Balanced', 'Packed'].includes(src.pace) ? src.pace : 'Balanced',
    interests: arr(src.interests, ['Nature', 'Adventure', 'Food']),
  };
}

function buildEphemeralUserObj(name, homeCity = '', theme = 'daylight', subscription = null) {
  const sub = subscription && subscription.plan === 'pro' ? subscription : null;
  const isProActive = Boolean(sub && (!sub.expiresAt || new Date(sub.expiresAt).getTime() > Date.now()));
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
      travelStyle: 'Balanced Explorer',
      agentPreferences: normalizeAgentPreferences(null),
    },
    aiConfig: {
      provider: 'auto',
      model: '',
      baseUrl: '',
      apiKey: '',
      apiKeyMasked: '',
      hasKey: false,
      encryptedAtRest: false,
    },
    subscription: isProActive
      ? {
          plan: 'pro',
          planLabel: sub.planLabel || 'Pro 3D Voyager',
          billingCycle: sub.billingCycle || 'monthly',
          gateway: sub.gateway || 'sandbox',
          status: 'active',
          lastOrderId: sub.lastOrderId || '',
          lastPaymentIdMasked: sub.lastPaymentIdMasked || '',
          amountPaidInr: Number(sub.amountPaidInr || 99),
          currency: 'INR',
          activatedAt: sub.activatedAt || null,
          expiresAt: sub.expiresAt || null,
          paymentHistory: Array.isArray(sub.paymentHistory) ? sub.paymentHistory.slice(0, 5) : [],
        }
      : {
          plan: 'free',
          planLabel: 'Explorer (Free)',
          billingCycle: 'none',
          gateway: '',
          status: 'inactive',
          lastOrderId: '',
          lastPaymentIdMasked: '',
          amountPaidInr: 0,
          currency: 'INR',
          activatedAt: null,
          expiresAt: null,
          paymentHistory: [],
        },
    privacy: {
      consentAccepted: true,
      consentTimestamp: new Date().toISOString(),
      consentVersion: 'v1-zero-db-ephemeral',
      encryptedAtRest: false,
      zeroDbMode: true,
    },
    savedTrips: [],
    savedPlans: [],
    supportTickets: [],
  };
}

const RATE_LIMIT_BUCKETS = new Map();

function getClientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.socket?.remoteAddress || 'local';
}

function checkRateLimit(scope, req, maxHits, windowMs) {
  const now = Date.now();
  if (RATE_LIMIT_BUCKETS.size > 2000) {
    for (const [k, v] of RATE_LIMIT_BUCKETS.entries()) {
      if (!v || now > v.resetAt) RATE_LIMIT_BUCKETS.delete(k);
    }
  }
  const key = `${scope}:${getClientIp(req)}`;
  let entry = RATE_LIMIT_BUCKETS.get(key);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + windowMs };
    RATE_LIMIT_BUCKETS.set(key, entry);
  }
  entry.count += 1;
  return entry.count <= maxHits;
}

function applyCorsAndSecurityHeaders(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const origin = String(req.headers.origin || '').trim();
  if (!origin) return;
  const host = String(req.headers.host || '').trim().toLowerCase();
  let allowed = false;
  try {
    const parsed = new URL(origin);
    const originHost = parsed.host.toLowerCase();
    const hostname = parsed.hostname.toLowerCase();
    if (
      (host && originHost === host) ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '[::1]'
    ) {
      allowed = true;
    }
  } catch {
    allowed = false;
  }
  if (allowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Vary', 'Origin');
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

const PAYMENT_PLANS = {
  pro_monthly: {
    code: 'pro_monthly',
    label: 'Pro 3D Voyager (Monthly)',
    cycle: 'monthly',
    amountInr: 99,
    amountPaise: 9900,
    days: 30,
  },
  pro_yearly: {
    code: 'pro_yearly',
    label: 'Pro 3D Voyager (Annual)',
    cycle: 'yearly',
    amountInr: 999,
    amountPaise: 99900,
    days: 365,
  },
};

const PENDING_PAYMENT_ORDERS = new Map();

function isSandboxPaymentAllowed() {
  return process.env.NODE_ENV !== 'production' || String(process.env.ALLOW_SANDBOX_PAYMENTS || '').toLowerCase() === 'true';
}

function getRazorpayConfig() {
  const keyId = String(process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || '').trim();
  return {
    enabled: Boolean(keyId && keySecret),
    keyId,
    keySecret,
  };
}

function getSessionUserKey(session) {
  if (!session) return '';
  return session.mode === 'db' ? `db:${session.userId}` : `ephem:${session.displayName || 'guest'}`;
}

function pruneExpiredOrders() {
  const now = Date.now();
  for (const [k, v] of PENDING_PAYMENT_ORDERS.entries()) {
    if (!v || now > v.expiresAtMs) PENDING_PAYMENT_ORDERS.delete(k);
  }
}

function validateSandboxMethodInput(method, details = {}) {
  const cleanMethod = String(method || 'upi').toLowerCase();
  if (cleanMethod === 'upi') {
    const upiId = String(details.upiId || '').trim();
    if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upiId)) {
      return { ok: false, error: 'Please enter a valid UPI ID (e.g. traveler@upi or success@tripplanner).' };
    }
    return { ok: true, methodLabel: `UPI (${upiId.split('@')[1]})` };
  }
  if (cleanMethod === 'card') {
    const digits = String(details.cardNumber || '').replace(/\D/g, '');
    const expiry = String(details.expiry || '').trim();
    const cvv = String(details.cvv || '').trim();
    if (digits.length < 12 || digits.length > 19) {
      return { ok: false, error: 'Enter a valid 12-19 digit test card number (e.g. 4111 1111 1111 1111).' };
    }
    if (!/^(0[1-9]|1[0-2])\/(\d{2})$/.test(expiry)) {
      return { ok: false, error: 'Enter card expiry in MM/YY format (e.g. 12/29).' };
    }
    if (!/^\d{3,4}$/.test(cvv)) {
      return { ok: false, error: 'Enter a 3 or 4 digit security CVV.' };
    }
    return { ok: true, methodLabel: `Card •••• ${digits.slice(-4)}` };
  }
  if (cleanMethod === 'netbanking') {
    const bank = String(details.bank || 'HDFC Bank').trim().slice(0, 40);
    if (!bank) return { ok: false, error: 'Select a bank for NetBanking.' };
    return { ok: true, methodLabel: `NetBanking (${bank})` };
  }
  return { ok: false, error: 'Unsupported payment method.' };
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
  applyCorsAndSecurityHeaders(req, res);
  const secureReq = privacy.isSecureRequest(req);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const requestPath = (req.url || '/').split('?')[0];

  if (requestPath === '/api/health') {
    const rzp = getRazorpayConfig();
    sendJson(res, 200, {
      status: 'ok',
      service: 'TripPlanner',
      database: dbConnected || mongoose.connection.readyState === 1 ? 'connected' : 'unavailable',
      collection: 'tripusers',
      privacyEncryption: 'AES-256-GCM',
      aiMode: 'browser-byok-only',
      serverAiCalls: false,
      paymentGateway: rzp.enabled ? 'razorpay' : 'sandbox',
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
          user: buildEphemeralUserObj(session.displayName, session.homeCity, session.theme, session.subscription),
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
            { 'Set-Cookie': privacy.buildClearSessionCookieHeader(secureReq) }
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
      console.error('[SessionInspectError]', err.message);
      sendJson(res, 500, { error: 'Failed to inspect session' });
    }
    return;
  }

  if (requestPath === '/api/welcome' && req.method === 'POST') {
    if (!checkRateLimit('welcome', req, 20, 10 * 60 * 1000)) {
      sendJson(res, 429, { error: 'Too many authentication attempts. Please wait a few minutes and try again.' });
      return;
    }
    try {
      const body = await readJsonBody(req);
      const displayNameRaw = String(body.name || '').trim().slice(0, 80);
      const mobileRaw = String(body.mobile || '').trim();
      const passwordRaw = String(body.password || '');
      const emailRaw = String(body.email || '').trim().slice(0, 120);
      const homeCity = String(body.homeCity || '').trim().slice(0, 60);
      const mode = body.mode === 'ephemeral' ? 'ephemeral' : 'db';
      const authAction = body.authAction === 'login' ? 'login' : 'signup';
      const consentAccepted = Boolean(body.consentAccepted);
      const saveTripsToDb = body.saveTripsToDb !== false;
      const travelStyle = String(body.travelStyle || 'Balanced Explorer').trim().slice(0, 60);

      if (mode === 'ephemeral') {
        if (displayNameRaw && displayNameRaw.length < 2) {
          sendJson(res, 400, { error: 'Display name must be at least 2 characters.' });
          return;
        }
        const safeGuestName = displayNameRaw || 'Guest Traveler';
        const token = privacy.signSessionToken(
          {
            mode: 'ephemeral',
            displayName: safeGuestName,
            homeCity,
            theme: 'daylight',
          },
          60 * 60 * 12
        );
        sendJson(
          res,
          200,
          {
            ok: true,
            mode: 'ephemeral',
            returningUser: false,
            user: buildEphemeralUserObj(safeGuestName, homeCity, 'daylight'),
          },
          { 'Set-Cookie': privacy.buildSessionCookieHeader(token, null, secureReq) }
        );
        return;
      }

      const displayName = displayNameRaw;

      const normalizedMob = privacy.normalizeMobile(mobileRaw);
      if (!normalizedMob) {
        sendJson(res, 400, { error: 'Please enter a valid 10-digit mobile number.' });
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

      if (authAction === 'login') {
        if (!passwordRaw) {
          sendJson(res, 400, { error: 'Please enter your password to log in.' });
          return;
        }
        const userDoc = await TripUser.findOne({ mobileHash });
        if (!userDoc || !privacy.verifyPassword(passwordRaw, userDoc.passwordHash)) {
          sendJson(res, 401, { error: 'Invalid mobile number or password. Please try again.' });
          return;
        }
        userDoc.lastActiveAt = new Date();
        await userDoc.save();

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
            returningUser: true,
            user: sanitizeTripUserForClient(userDoc, true),
          },
          { 'Set-Cookie': privacy.buildSessionCookieHeader(token, 60 * 60 * 24 * 7, secureReq) }
        );
        return;
      }

      if (displayName.length < 2) {
        sendJson(res, 400, { error: 'Please enter your full name (at least 2 characters).' });
        return;
      }
      if (passwordRaw.length < 6) {
        sendJson(res, 400, { error: 'Please set a password (minimum 6 characters) to protect your account.' });
        return;
      }
      if (!consentAccepted) {
        sendJson(res, 400, {
          error: 'Please accept the encrypted storage privacy consent box, or switch to Private Session-Only mode.',
        });
        return;
      }

      const existing = await TripUser.findOne({ mobileHash });
      if (existing) {
        sendJson(res, 409, {
          error: 'This mobile number is already registered. Switch to "Log In" and enter your password.',
        });
        return;
      }

      const mobileEncrypted = privacy.encryptField(mobileRaw);
      const mobileMasked = privacy.maskMobile(mobileRaw);
      const emailEncrypted = emailRaw ? privacy.encryptField(emailRaw) : '';
      const emailMasked = emailRaw ? privacy.maskEmail(emailRaw) : '';
      const passwordHash = privacy.hashPassword(passwordRaw);

      const rawAi = body.aiConfig && typeof body.aiConfig === 'object' ? body.aiConfig : {};
      const aiKeyRaw = String(rawAi.apiKey || '').trim();
      const aiProvider = String(rawAi.provider || 'auto').trim().slice(0, 40) || 'auto';
      const aiModel = String(rawAi.model || '').trim().slice(0, 120);
      const aiBaseUrl = String(rawAi.baseUrl || '').trim().slice(0, 200);
      const apiKeyEncrypted = aiKeyRaw ? privacy.encryptField(aiKeyRaw) : '';
      const apiKeyMasked = aiKeyRaw ? privacy.maskApiKey(aiKeyRaw) : '';

      const userDoc = await TripUser.create({
        displayName,
        mobileHash,
        passwordHash,
        mobileEncrypted,
        mobileMasked,
        emailEncrypted,
        emailMasked,
        homeCity,
        preferences: {
          theme: 'daylight',
          saveTripsToDb,
          travelStyle,
        },
        aiConfig: {
          provider: aiProvider,
          model: aiModel,
          baseUrl: aiBaseUrl,
          apiKeyEncrypted,
          apiKeyMasked,
        },
        privacy: {
          consentAccepted: true,
          consentTimestamp: new Date(),
          consentVersion: 'v1-aes256gcm-scrypt',
        },
        savedTrips: [],
        lastActiveAt: new Date(),
      });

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
          returningUser: false,
          user: sanitizeTripUserForClient(userDoc, true),
        },
        { 'Set-Cookie': privacy.buildSessionCookieHeader(token, 60 * 60 * 24 * 7, secureReq) }
      );
    } catch (err) {
      console.error('[WelcomeAuthError]', err.message);
      sendJson(res, 500, { error: 'Authentication failed' });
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
        const reqTheme = body.preferences?.theme;
        const nextTheme =
          reqTheme === 'cosmic' || reqTheme === 'daylight'
            ? reqTheme
            : session.theme || 'daylight';
        const token = privacy.signSessionToken(
          {
            mode: 'ephemeral',
            displayName: nextName,
            homeCity,
            theme: nextTheme,
            subscription: session.subscription || null,
          },
          60 * 60 * 12
        );
        const ephemUser = buildEphemeralUserObj(nextName, homeCity, nextTheme, session.subscription);
        if (body.preferences?.agentPreferences) {
          ephemUser.preferences.agentPreferences = normalizeAgentPreferences(body.preferences.agentPreferences);
        }
        sendJson(
          res,
          200,
          { ok: true, mode: 'ephemeral', user: ephemUser },
          { 'Set-Cookie': privacy.buildSessionCookieHeader(token, null, secureReq) }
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
        if (!norm) {
          sendJson(res, 400, { error: 'Please enter a valid 10-digit mobile number.' });
          return;
        }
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
        if (typeof body.preferences.travelStyle === 'string' && body.preferences.travelStyle.trim()) {
          userDoc.preferences.travelStyle = body.preferences.travelStyle.trim().slice(0, 60);
        }
        if (body.preferences.agentPreferences && typeof body.preferences.agentPreferences === 'object') {
          userDoc.preferences.agentPreferences = normalizeAgentPreferences(body.preferences.agentPreferences);
        }
      }

      if (typeof body.newPassword === 'string' && body.newPassword.length > 0) {
        if (!privacy.verifyPassword(String(body.currentPassword || ''), userDoc.passwordHash)) {
          sendJson(res, 401, { error: 'Current password is incorrect.' });
          return;
        }
        if (body.newPassword.length < 6) {
          sendJson(res, 400, { error: 'New password must be at least 6 characters.' });
          return;
        }
        userDoc.passwordHash = privacy.hashPassword(body.newPassword);
      }

      if (body.aiConfig && typeof body.aiConfig === 'object') {
        if (!userDoc.aiConfig) userDoc.aiConfig = {};
        if (body.aiConfig.clearKey === true) {
          userDoc.aiConfig.apiKeyEncrypted = '';
          userDoc.aiConfig.apiKeyMasked = '';
          userDoc.aiConfig.model = '';
          userDoc.aiConfig.provider = 'auto';
          userDoc.aiConfig.baseUrl = '';
        } else {
          if (typeof body.aiConfig.provider === 'string' && body.aiConfig.provider.trim()) {
            userDoc.aiConfig.provider = body.aiConfig.provider.trim().slice(0, 40);
          }
          if (typeof body.aiConfig.model === 'string') {
            userDoc.aiConfig.model = body.aiConfig.model.trim().slice(0, 120);
          }
          if (typeof body.aiConfig.baseUrl === 'string') {
            userDoc.aiConfig.baseUrl = body.aiConfig.baseUrl.trim().slice(0, 200);
          }
          if (typeof body.aiConfig.apiKey === 'string' && body.aiConfig.apiKey.trim()) {
            const cleanKey = body.aiConfig.apiKey.trim();
            userDoc.aiConfig.apiKeyEncrypted = privacy.encryptField(cleanKey);
            userDoc.aiConfig.apiKeyMasked = privacy.maskApiKey(cleanKey);
          }
        }
      }

      userDoc.lastActiveAt = new Date();
      await userDoc.save();
      sendJson(res, 200, { ok: true, mode: 'db', user: sanitizeTripUserForClient(userDoc, true) });
    } catch (err) {
      console.error('[ProfileUpdateError]', err.message);
      sendJson(res, 500, { error: 'Profile update failed' });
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
        travelers: Math.min(999, Math.max(1, Math.round(Number(body.travelers) || 2))),
        budgetCap: Number(body.budgetCap) || 15000,
        estimatedTotal: Number(body.estimatedTotal) || 12000,
        dateRangeText: String(body.dateRangeText || '').slice(0, 60),
        startDate: String(body.startDate || '').slice(0, 20),
        endDate: String(body.endDate || '').slice(0, 20),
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
      console.error('[TripSaveError]', err.message);
      sendJson(res, 500, { error: 'Could not save trip' });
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
      console.error('[TripUpdateError]', err.message);
      sendJson(res, 500, { error: 'Could not update trip' });
    }
    return;
  }

  if (requestPath === '/api/user/saved-plans' && req.method === 'POST') {
    try {
      const session = privacy.verifySessionCookie(req);
      if (!session) {
        sendJson(res, 401, { error: 'Not authenticated' });
        return;
      }
      if (session.mode !== 'db') {
        sendJson(res, 200, { ok: true, savedToDb: false, reason: 'Zero-DB Private Mode keeps saved drafts only in this browser session.' });
        return;
      }
      const userDoc = await TripUser.findById(session.userId);
      if (!userDoc) {
        sendJson(res, 404, { error: 'Profile not found' });
        return;
      }
      const body = await readJsonBody(req);
      const planKey = String(body.planKey || `plan_${Date.now()}`).slice(0, 64);
      const entry = {
        planKey,
        name: String(body.name || 'Saved Trip Draft').slice(0, 120),
        fromKey: String(body.fromKey || '').slice(0, 64),
        destKey: String(body.destKey || '').slice(0, 64),
        days: Number(body.days) || 4,
        travelers: Math.min(999, Math.max(1, Math.round(Number(body.travelers) || 2))),
        duration: String(body.duration || '').slice(0, 60),
        transport: String(body.transport || '').slice(0, 80),
        stay: String(body.stay || '').slice(0, 80),
        places: String(body.places || '').slice(0, 180),
        budgetValue: Number(body.budgetValue) || 15000,
        budgetCap: Number(body.budgetCap) || 15000,
        img: String(body.img || '').slice(0, 400),
        tags: Array.isArray(body.tags) ? body.tags.map((t) => String(t).slice(0, 32)).slice(0, 8) : [],
        fullDetails: body.fullDetails && typeof body.fullDetails === 'object' ? body.fullDetails : null,
      };
      if (!Array.isArray(userDoc.savedPlans)) userDoc.savedPlans = [];
      const idx = userDoc.savedPlans.findIndex((p) => p.planKey === planKey);
      if (idx >= 0) {
        userDoc.savedPlans[idx] = entry;
      } else {
        userDoc.savedPlans.unshift(entry);
        if (userDoc.savedPlans.length > 30) userDoc.savedPlans.length = 30;
      }
      await userDoc.save();
      sendJson(res, 200, { ok: true, savedToDb: true, plan: entry });
    } catch (err) {
      console.error('[SavedPlanError]', err.message);
      sendJson(res, 500, { error: 'Could not save plan draft' });
    }
    return;
  }

  if (requestPath.startsWith('/api/user/saved-plans/') && req.method === 'DELETE') {
    try {
      const session = privacy.verifySessionCookie(req);
      if (!session || session.mode !== 'db') {
        sendJson(res, 200, { ok: true, savedToDb: false });
        return;
      }
      const planKey = decodeURIComponent(requestPath.slice('/api/user/saved-plans/'.length));
      const userDoc = await TripUser.findById(session.userId);
      if (!userDoc) {
        sendJson(res, 404, { error: 'Profile not found' });
        return;
      }
      userDoc.savedPlans = (userDoc.savedPlans || []).filter((p) => p.planKey !== planKey);
      await userDoc.save();
      sendJson(res, 200, { ok: true, deleted: true });
    } catch (err) {
      console.error('[SavedPlanDeleteError]', err.message);
      sendJson(res, 500, { error: 'Could not remove saved plan' });
    }
    return;
  }

  if (requestPath === '/api/user/tickets' && req.method === 'POST') {
    try {
      const session = privacy.verifySessionCookie(req);
      if (!session) {
        sendJson(res, 401, { error: 'Not authenticated' });
        return;
      }
      const body = await readJsonBody(req);
      const subject = String(body.subject || '').trim().slice(0, 140);
      const description = String(body.description || '').trim().slice(0, 1200);
      if (!subject || !description) {
        sendJson(res, 400, { error: 'Ticket subject and description are required.' });
        return;
      }
      const ticket = {
        ticketId: String(body.ticketId || `TP-${Math.floor(4000 + Math.random() * 5999)}`).slice(0, 32),
        category: String(body.category || 'Booking Help').slice(0, 60),
        tripRef: String(body.tripRef || 'general').slice(0, 64),
        tripLabel: String(body.tripLabel || 'General Inquiry / Current Plan').slice(0, 100),
        subject,
        description,
        status: 'Open',
        createdAt: new Date().toISOString(),
      };
      if (session.mode !== 'db') {
        sendJson(res, 200, { ok: true, savedToDb: false, ticket });
        return;
      }
      const userDoc = await TripUser.findById(session.userId);
      if (!userDoc) {
        sendJson(res, 404, { error: 'Profile not found' });
        return;
      }
      if (!Array.isArray(userDoc.supportTickets)) userDoc.supportTickets = [];
      userDoc.supportTickets.unshift(ticket);
      if (userDoc.supportTickets.length > 30) userDoc.supportTickets.length = 30;
      await userDoc.save();
      sendJson(res, 200, { ok: true, savedToDb: true, ticket });
    } catch (err) {
      console.error('[TicketSaveError]', err.message);
      sendJson(res, 500, { error: 'Could not save support ticket' });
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
        payload = { exportedAt: new Date().toISOString(), user: buildEphemeralUserObj(session.displayName, session.homeCity, session.theme, session.subscription) };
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
      console.error('[ExportError]', err.message);
      sendJson(res, 500, { error: 'Data export failed' });
    }
    return;
  }

  if (requestPath === '/api/auth/logout' && req.method === 'POST') {
    sendJson(
      res,
      200,
      { ok: true, loggedOut: true },
      { 'Set-Cookie': privacy.buildClearSessionCookieHeader(secureReq) }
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
        { 'Set-Cookie': privacy.buildClearSessionCookieHeader(secureReq) }
      );
    } catch (err) {
      console.error('[AccountDeleteError]', err.message);
      sendJson(res, 500, { error: 'Could not erase account' });
    }
    return;
  }

  if (requestPath === '/api/payments/config' && req.method === 'GET') {
    const rzp = getRazorpayConfig();
    const sandboxAllowed = isSandboxPaymentAllowed();
    sendJson(res, 200, {
      activeGateway: rzp.enabled ? 'razorpay' : sandboxAllowed ? 'sandbox' : 'unconfigured',
      sandboxAllowed,
      razorpayKeyId: rzp.enabled ? rzp.keyId : '',
      currency: 'INR',
      plans: Object.values(PAYMENT_PLANS),
    });
    return;
  }

  if (requestPath === '/api/payments/create-order' && req.method === 'POST') {
    if (!checkRateLimit('payment', req, 20, 10 * 60 * 1000)) {
      sendJson(res, 429, { error: 'Too many payment requests. Please wait briefly and retry.' });
      return;
    }
    try {
      const session = privacy.verifySessionCookie(req);
      if (!session) {
        sendJson(res, 401, { error: 'Please sign in first to upgrade your account.' });
        return;
      }
      if (session.mode !== 'db') {
        sendJson(res, 403, {
          error: 'Private Guest sessions cannot hold persistent Pro upgrades. Please Sign Up or Log In to an encrypted account to upgrade.',
          requiresAccount: true,
        });
        return;
      }
      const body = await readJsonBody(req);
      const plan = PAYMENT_PLANS[body.planCode || 'pro_monthly'];
      if (!plan) {
        sendJson(res, 400, { error: 'Invalid subscription plan selected.' });
        return;
      }

      // Guard against duplicate upgrade charges when user already holds an active Pro plan
      let existingSub = session.mode === 'ephemeral' ? session.subscription : null;
      if (session.mode === 'db' && session.userId) {
        const currentUser = await TripUser.findById(session.userId).lean();
        existingSub = currentUser?.subscription || null;
      }
      if (
        existingSub &&
        existingSub.plan === 'pro' &&
        existingSub.status === 'active' &&
        (!existingSub.expiresAt || new Date(existingSub.expiresAt).getTime() > Date.now())
      ) {
        sendJson(res, 400, {
          error: 'Your Pro 3D Voyager plan is already active! View your receipt instead.',
          alreadyPro: true,
        });
        return;
      }

      pruneExpiredOrders();
      const userKey = getSessionUserKey(session);
      const rzp = getRazorpayConfig();

      if (rzp.enabled) {
        const authB64 = Buffer.from(`${rzp.keyId}:${rzp.keySecret}`, 'utf8').toString('base64');
        const rzpResp = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Basic ${authB64}`,
          },
          body: JSON.stringify({
            amount: plan.amountPaise,
            currency: 'INR',
            receipt: `tp_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
            notes: {
              planCode: plan.code,
              userMode: session.mode,
            },
          }),
        });
        const rzpData = await rzpResp.json().catch(() => null);
        if (!rzpResp.ok || !rzpData?.id) {
          sendJson(res, 502, {
            error: rzpData?.error?.description || 'Razorpay could not create order. Check RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET in .env.',
          });
          return;
        }
        const expiresAtMs = Date.now() + 20 * 60 * 1000;
        PENDING_PAYMENT_ORDERS.set(rzpData.id, {
          orderId: rzpData.id,
          userKey,
          planCode: plan.code,
          amountPaise: plan.amountPaise,
          gateway: 'razorpay',
          expiresAtMs,
        });
        sendJson(res, 200, {
          ok: true,
          gateway: 'razorpay',
          keyId: rzp.keyId,
          orderId: rzpData.id,
          amountPaise: rzpData.amount,
          amountInr: plan.amountInr,
          currency: 'INR',
          plan,
        });
        return;
      }

      if (!rzp.enabled && !isSandboxPaymentAllowed()) {
        sendJson(res, 503, { error: 'Razorpay credentials are required in production (sandbox checkout disabled).' });
        return;
      }

      const orderId = `order_tp_${crypto.randomBytes(7).toString('hex')}`;
      const expiresAtMs = Date.now() + 15 * 60 * 1000;
      const orderToken = privacy.signPaymentOrderToken({
        orderId,
        userKey,
        planCode: plan.code,
        amountPaise: plan.amountPaise,
        expiresAtMs,
      });
      PENDING_PAYMENT_ORDERS.set(orderId, {
        orderId,
        userKey,
        planCode: plan.code,
        amountPaise: plan.amountPaise,
        gateway: 'sandbox',
        expiresAtMs,
      });
      sendJson(res, 200, {
        ok: true,
        gateway: 'sandbox',
        orderId,
        orderToken,
        amountPaise: plan.amountPaise,
        amountInr: plan.amountInr,
        currency: 'INR',
        plan,
      });
    } catch (err) {
      console.error('[PaymentCreateError]', err.message);
      sendJson(res, 500, { error: 'Could not initialize payment order' });
    }
    return;
  }

  if (requestPath === '/api/payments/verify' && req.method === 'POST') {
    if (!checkRateLimit('payment', req, 20, 10 * 60 * 1000)) {
      sendJson(res, 429, { error: 'Too many payment verification attempts. Please wait briefly.' });
      return;
    }
    try {
      const session = privacy.verifySessionCookie(req);
      if (!session) {
        sendJson(res, 401, { error: 'Not authenticated' });
        return;
      }
      if (session.mode !== 'db') {
        sendJson(res, 403, { error: 'Private Guest sessions require a persistent account to activate Pro.' });
        return;
      }
      const body = await readJsonBody(req);
      const userKey = getSessionUserKey(session);
      const gateway = body.gateway === 'razorpay' ? 'razorpay' : 'sandbox';
      const orderId = String(body.orderId || body.razorpay_order_id || '').trim();
      const pending = PENDING_PAYMENT_ORDERS.get(orderId);

      if (!pending || pending.userKey !== userKey || pending.gateway !== gateway || Date.now() > pending.expiresAtMs) {
        sendJson(res, 400, { error: 'Payment order missing, expired, or does not belong to your active session.' });
        return;
      }

      const plan = PAYMENT_PLANS[pending.planCode];
      if (!plan) {
        sendJson(res, 400, { error: 'Plan configuration unavailable.' });
        return;
      }

      let paymentId = '';
      let methodLabel = '';

      if (gateway === 'razorpay') {
        const rzp = getRazorpayConfig();
        const rzpPayId = String(body.razorpay_payment_id || '').trim();
        const rzpSig = String(body.razorpay_signature || '').trim();
        if (!rzp.enabled || !privacy.verifyRazorpaySignature(orderId, rzpPayId, rzpSig, rzp.keySecret)) {
          sendJson(res, 400, { error: 'Razorpay signature verification failed. Payment not applied.' });
          return;
        }
        paymentId = rzpPayId;
        methodLabel = 'Razorpay Checkout';
      } else {
        const tokenValid = privacy.verifyPaymentOrderToken(pending, body.orderToken);
        if (!tokenValid) {
          sendJson(res, 400, { error: 'Order HMAC signature mismatch or expired.' });
          return;
        }
        const check = validateSandboxMethodInput(body.method, body.details);
        if (!check.ok) {
          sendJson(res, 400, { error: check.error });
          return;
        }
        paymentId = `pay_tp_${crypto.randomBytes(7).toString('hex')}`;
        methodLabel = check.methodLabel;
      }

      // Single-use order consumed only after cryptographic + method verification succeeds
      PENDING_PAYMENT_ORDERS.delete(orderId);

      const activatedAt = new Date();
      const expiresAt = new Date(activatedAt.getTime() + plan.days * 86400000);
      const paymentIdMasked = privacy.maskPaymentId(paymentId);
      const receipt = {
        orderId,
        paymentId,
        paymentIdMasked,
        planCode: plan.code,
        planLabel: plan.label,
        amountInr: plan.amountInr,
        currency: 'INR',
        gateway,
        method: methodLabel,
        paidAt: activatedAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
      };

      if (session.mode === 'db' && session.userId) {
        const userDoc = await TripUser.findById(session.userId);
        if (!userDoc) {
          sendJson(res, 404, { error: 'Account profile not found.' });
          return;
        }
        const existingHistory = Array.isArray(userDoc.subscription?.paymentHistory)
          ? userDoc.subscription.paymentHistory
          : [];
        userDoc.subscription = {
          plan: 'pro',
          planLabel: plan.label,
          billingCycle: plan.cycle,
          gateway,
          status: 'active',
          lastOrderId: orderId,
          lastPaymentIdMasked: paymentIdMasked,
          amountPaidInr: plan.amountInr,
          currency: 'INR',
          activatedAt,
          expiresAt,
          paymentHistory: [
            {
              orderId,
              paymentIdMasked,
              planCode: plan.code,
              amountInr: plan.amountInr,
              gateway,
              method: methodLabel,
              paidAt: activatedAt,
            },
            ...existingHistory,
          ].slice(0, 15),
        };
        await userDoc.save();
        sendJson(res, 200, {
          ok: true,
          verified: true,
          gateway,
          receipt,
          user: sanitizeTripUserForClient(userDoc, true),
        });
        return;
      }

      const subObj = {
        plan: 'pro',
        planLabel: plan.label,
        billingCycle: plan.cycle,
        gateway,
        status: 'active',
        lastOrderId: orderId,
        lastPaymentIdMasked: paymentIdMasked,
        amountPaidInr: plan.amountInr,
        currency: 'INR',
        activatedAt: activatedAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
        paymentHistory: [
          {
            orderId,
            paymentIdMasked,
            planCode: plan.code,
            amountInr: plan.amountInr,
            gateway,
            method: methodLabel,
            paidAt: activatedAt.toISOString(),
          },
        ],
      };
      const token = privacy.signSessionToken(
        {
          mode: 'ephemeral',
          displayName: session.displayName,
          homeCity: session.homeCity,
          theme: session.theme,
          subscription: subObj,
        },
        60 * 60 * 12
      );
      sendJson(
        res,
        200,
        {
          ok: true,
          verified: true,
          gateway,
          receipt,
          user: buildEphemeralUserObj(session.displayName, session.homeCity, session.theme, subObj),
        },
        { 'Set-Cookie': privacy.buildSessionCookieHeader(token, null, secureReq) }
      );
    } catch (err) {
      console.error('[PaymentVerifyError]', err.message);
      sendJson(res, 500, { error: 'Payment verification error' });
    }
    return;
  }

  if (requestPath === '/api/route-geo' && req.method === 'GET') {
    if (!checkRateLimit('geo', req, 60, 60 * 1000)) {
      sendJson(res, 429, { error: 'Too many route lookups. Please slow down.' });
      return;
    }
    try {
      const fullUrl = new URL(req.url, `http://${HOST}:${PORT}`);
      const fromLat = Number(fullUrl.searchParams.get('fromLat'));
      const fromLon = Number(fullUrl.searchParams.get('fromLon'));
      const toLat = Number(fullUrl.searchParams.get('toLat'));
      const toLon = Number(fullUrl.searchParams.get('toLon'));
      if ([fromLat, fromLon, toLat, toLon].some((v) => Number.isNaN(v))) {
        sendJson(res, 400, { error: 'fromLat, fromLon, toLat, toLon numeric params required' });
        return;
      }
      const routeGeo = await fetchRouteGeometry(fromLat, fromLon, toLat, toLon);
      sendJson(res, 200, routeGeo);
    } catch {
      sendJson(res, 500, { error: 'Route geometry lookup failed' });
    }
    return;
  }

  if (requestPath === '/api/weather' && req.method === 'GET') {
    if (!checkRateLimit('geo', req, 60, 60 * 1000)) {
      sendJson(res, 429, { error: 'Too many weather requests. Please slow down.' });
      return;
    }
    try {
      const fullUrl = new URL(req.url, `http://${HOST}:${PORT}`);
      const cityParam = (fullUrl.searchParams.get('city') || '').trim();
      let lat = Number(fullUrl.searchParams.get('lat'));
      let lon = Number(fullUrl.searchParams.get('lon'));
      let resolvedName = cityParam;
      if ((Number.isNaN(lat) || Number.isNaN(lon)) && cityParam) {
        const c = await geocodeCityOnline(cityParam);
        if (!c) {
          sendJson(res, 404, { error: `Could not locate "${cityParam}" for weather lookup.` });
          return;
        }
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
    if (!checkRateLimit('geo', req, 60, 60 * 1000)) {
      sendJson(res, 429, { error: 'Too many city lookups. Please slow down.' });
      return;
    }
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON request' });
      return;
    }
    try {
      const cityName = String(body.cityName || '').trim();
      if (!cityName) {
        sendJson(res, 400, { error: 'cityName is required' });
        return;
      }
      const baseCity = await geocodeCityOnline(cityName);
      if (!baseCity) {
        sendJson(res, 404, { error: `Could not locate "${cityName}" — choose a suggestion or check spelling.` });
        return;
      }
      const city = await enrichCityGeoOnly(baseCity);
      sendJson(res, 200, { city });
    } catch (err) {
      console.error('[ResolveCityError]', err.message);
      sendJson(res, 500, { error: 'City lookup failed' });
    }
    return;
  }

  if (requestPath === '/api/ai-plan' && req.method === 'POST') {
    sendJson(res, 410, {
      error: 'Server-side AI is disabled. All AI requests run directly in your browser using your own API key.',
    });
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
    const rangeHeader = req.headers.range;
    const isMediaAsset = ['.mp4', '.webm', '.png', '.jpg', '.jpeg', '.webp', '.ico', '.woff2'].includes(ext);
    const cacheHeader = ext === '.html'
      ? 'no-store'
      : isMediaAsset
        ? 'public, max-age=86400'
        : 'public, max-age=0, must-revalidate';
    const etag = `W/"${stats.size.toString(16)}-${Math.floor(stats.mtimeMs).toString(16)}"`;

    if (rangeHeader && (ext === '.mp4' || ext === '.webm')) {
      const match = String(rangeHeader).match(/bytes=(\d*)-(\d*)/);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), stats.size - 1) : stats.size - 1;
        if (start <= end && start < stats.size) {
          res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${stats.size}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': end - start + 1,
            'Content-Type': contentType,
            'Cache-Control': cacheHeader,
          });
          fs.createReadStream(filePath, { start, end }).pipe(res);
          return;
        }
      }
    }

    if (req.headers['if-none-match'] === etag && ext !== '.html') {
      res.writeHead(304, { ETag: etag, 'Cache-Control': cacheHeader });
      res.end();
      return;
    }

    const canGzip =
      ['.html', '.css', '.js', '.mjs', '.json', '.svg'].includes(ext) &&
      /\bgzip\b/i.test(String(req.headers['accept-encoding'] || ''));

    if (canGzip) {
      fs.readFile(filePath, (readErr, rawBuf) => {
        if (readErr) {
          sendJson(res, 500, { error: 'Failed to read file' });
          return;
        }
        zlib.gzip(rawBuf, (gzErr, gzBuf) => {
          if (gzErr) {
            res.writeHead(200, {
              'Content-Type': contentType,
              'Content-Length': rawBuf.length,
              'Accept-Ranges': 'bytes',
              'Cache-Control': cacheHeader,
              ETag: etag,
            });
            res.end(rawBuf);
            return;
          }
          res.writeHead(200, {
            'Content-Type': contentType,
            'Content-Encoding': 'gzip',
            'Content-Length': gzBuf.length,
            Vary: 'Accept-Encoding',
            'Cache-Control': cacheHeader,
            ETag: etag,
          });
          res.end(gzBuf);
        });
      });
      return;
    }

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Accept-Ranges': 'bytes',
      'Cache-Control': cacheHeader,
      ETag: etag,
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
  const displayHost = HOST === '0.0.0.0' ? 'localhost' : HOST;
  console.log(`TripPlanner local server running at http://${displayHost}:${PORT} (bound ${HOST})`);
  console.log(`Serving files from: ${PUBLIC_DIR}`);
  console.log(`Health endpoint: http://${displayHost}:${PORT}/api/health`);
});
