import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  getSharedPbrTextures,
  createEarthSurfaceMaps,
  applyStudioPbrEnvironment,
  createStylizedWaterMaterial,
  createWaterfallCurtainMaterial,
  createSelectiveBloomPipeline,
  createContextualAtmosphereSystem,
  createVehicleWakeParticles,
} from './three-upgrades.js';

function enableShadowHierarchy(root, cast = true, receive = true) {
  root?.traverse?.((node) => {
    if (node.isMesh || node.isInstancedMesh) {
      node.castShadow = cast;
      node.receiveShadow = receive;
    }
  });
}

/* ==========================================================================
   TripPlanner — Unified 3D WebGL Engine (Three.js 0.187.0)
   Combines:
   1. Ambient 3D Space & Particle Depth Field
   2. Home Interactive 3D Earth Globe + Geodesic Flight Arcs + 3D Airplane
   3. My Trips 3D Multi-Agent Orbital Core
   4. Interactive 3D Procedural Terrain & Day-by-Day Route Explorer
   ========================================================================== */

const DESTINATIONS = {
  // Balanced Indian hubs (non-overlapping on Full Earth zoom; any other Indian city auto-pins when searched)
  delhi: { name: 'Delhi', lat: 28.6139, lon: 77.209, color: 0x60a5fa, days: '3 Days', budget: '₹18,000', tag: 'Capital', tier: 'core' },
  indore: { name: 'Indore', lat: 22.7196, lon: 75.8577, color: 0x38bdf8, days: '2 Days', budget: '₹9,500', tag: 'Central Hub', tier: 'core' },
  manali: { name: 'Manali', lat: 32.2432, lon: 77.1892, color: 0xfbbf24, days: '5 Days', budget: '₹27,000', tag: 'Himalayas', tier: 'detail' },
  jaipur: { name: 'Jaipur', lat: 26.9124, lon: 75.7873, color: 0xf472b6, days: '4 Days', budget: '₹21,600', tag: 'Heritage', tier: 'detail' },
  mumbai: { name: 'Mumbai', lat: 19.076, lon: 72.8777, color: 0x22d3ee, days: '3 Days', budget: '₹24,000', tag: 'West Coast', tier: 'core' },
  goa: { name: 'Goa', lat: 15.2993, lon: 74.124, color: 0x34d399, days: '5 Days', budget: '₹32,000', tag: 'Coastal', tier: 'detail' },
  kerala: { name: 'Kerala', lat: 10.0889, lon: 77.0595, color: 0x10b981, days: '5 Days', budget: '₹29,500', tag: 'Backwaters', tier: 'detail' },

  // Global Cities across all continents
  dubai: { name: 'Dubai', lat: 25.2048, lon: 55.2708, color: 0xfbbf24, days: '5 Days', budget: '₹68,000', tag: 'UAE Skyline', tier: 'global' },
  istanbul: { name: 'Istanbul', lat: 41.0082, lon: 28.9784, color: 0xf97316, days: '5 Days', budget: '₹78,000', tag: 'Eurasia', tier: 'global' },
  cairo: { name: 'Cairo', lat: 30.0444, lon: 31.2357, color: 0xfde047, days: '5 Days', budget: '₹74,000', tag: 'Pyramids', tier: 'global' },
  capetown: { name: 'Cape Town', lat: -33.9249, lon: 18.4241, color: 0x2dd4bf, days: '6 Days', budget: '₹95,000', tag: 'Africa Coast', tier: 'global' },
  london: { name: 'London', lat: 51.5072, lon: -0.1276, color: 0xa78bfa, days: '6 Days', budget: '₹1,30,000', tag: 'UK • Thames', tier: 'global' },
  paris: { name: 'Paris', lat: 48.8566, lon: 2.3522, color: 0xf472b6, days: '5 Days', budget: '₹1,20,000', tag: 'Eiffel Tower', tier: 'global' },
  rome: { name: 'Rome', lat: 41.9028, lon: 12.4964, color: 0xfb923c, days: '5 Days', budget: '₹1,12,000', tag: 'Colosseum', tier: 'global' },
  zurich: { name: 'Zurich', lat: 47.3769, lon: 8.5417, color: 0x93c5fd, days: '5 Days', budget: '₹1,35,000', tag: 'Swiss Alps', tier: 'global' },
  newyork: { name: 'New York', lat: 40.7128, lon: -74.006, color: 0x38bdf8, days: '6 Days', budget: '₹1,45,000', tag: 'USA East', tier: 'global' },
  sanfrancisco: { name: 'San Francisco', lat: 37.7749, lon: -122.4194, color: 0x818cf8, days: '6 Days', budget: '₹1,50,000', tag: 'USA West', tier: 'global' },
  toronto: { name: 'Toronto', lat: 43.6532, lon: -79.3832, color: 0x22d3ee, days: '5 Days', budget: '₹1,28,000', tag: 'Canada', tier: 'global' },
  rio: { name: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729, color: 0x34d399, days: '6 Days', budget: '₹1,40,000', tag: 'Brazil', tier: 'global' },
  cusco: { name: 'Cusco', lat: -13.5319, lon: -71.9675, color: 0xfde047, days: '6 Days', budget: '₹1,48,000', tag: 'Andes', tier: 'global' },
  singapore: { name: 'Singapore', lat: 1.3521, lon: 103.8198, color: 0x34d399, days: '5 Days', budget: '₹72,000', tag: 'Asia Hub', tier: 'global' },
  bangkok: { name: 'Bangkok', lat: 13.7563, lon: 100.5018, color: 0xfb923c, days: '4 Days', budget: '₹48,000', tag: 'Thailand', tier: 'global' },
  bali: { name: 'Bali', lat: -8.3405, lon: 115.092, color: 0x2dd4bf, days: '6 Days', budget: '₹64,000', tag: 'Tropical', tier: 'global' },
  maldives: { name: 'Maldives', lat: 3.2028, lon: 73.2207, color: 0x22d3ee, days: '4 Days', budget: '₹75,000', tag: 'Atolls', tier: 'global' },
  tokyo: { name: 'Tokyo', lat: 35.6762, lon: 139.6503, color: 0xf472b6, days: '7 Days', budget: '₹1,25,000', tag: 'Japan', tier: 'global' },
  seoul: { name: 'Seoul', lat: 37.5665, lon: 126.978, color: 0xa78bfa, days: '5 Days', budget: '₹98,000', tag: 'Korea', tier: 'global' },
  sydney: { name: 'Sydney', lat: -33.8688, lon: 151.2093, color: 0x38bdf8, days: '7 Days', budget: '₹1,38,000', tag: 'Australia', tier: 'global' },
  auckland: { name: 'Auckland', lat: -36.8485, lon: 174.7633, color: 0x10b981, days: '7 Days', budget: '₹1,45,000', tag: 'New Zealand', tier: 'global' },
};

const LANDMARK_SUBTITLES = {
  temple: '3D Sacred Mandir Complex & River Ghat • Drag to orbit • Click beacons',
  eiffel: '3D Eiffel Tower & Seine Promenade • Drag to orbit • Click beacons',
  london: '3D Big Ben, Tower Bridge & London Eye • Drag to orbit • Click beacons',
  skyline: '3D Futuristic Harbor Skyscrapers • Drag to orbit • Click beacons',
  palace: '3D Royal Heritage Palace & Lake • Drag to orbit • Click beacons',
  coastal: '3D Tropical Beachfront, Palms & Boats • Drag to orbit • Click beacons',
  alpine: '3D Crystalline Peaks & Alpine Lake • Drag to orbit • Click beacons',
  waterfall: '3D Multi-Tier Waterfall Gorge & Pool • Drag to orbit • Click beacons',
  desert: '3D Golden Sand Dunes & Oasis Camp • Drag to orbit • Click beacons',
  jungle: '3D Wildlife Safari Forest & Watchtower • Drag to orbit • Click beacons',
  monument: '3D Marble Monument Dome & Reflecting Pool • Drag to orbit • Click beacons',
  lake: '3D Emerald Valley Lake & Boathouse Pier • Drag to orbit • Click beacons',
  hilltown: '3D Misty Green Tea Terraces & Toy-Train Bridge • Drag to orbit • Click beacons',
  riverfront: '3D City Riverfront Promenade & Arch Bridge • Drag to orbit • Click beacons',
  plain: '3D Town Square, Gazebo & Open Plains • Drag to orbit • Click beacons',
};

const ALL_LANDMARKS = new Set(Object.keys(LANDMARK_SUBTITLES));

function getLandmarkForDestination(destKey, customTripData) {
  const explicit = customTripData?.landmarkType;
  if (ALL_LANDMARKS.has(explicit)) return explicit;

  const key = String(destKey || '').toLowerCase();
  const rawTitle = String(customTripData?.title || '');
  const destTitlePart = rawTitle.includes('→')
    ? rawTitle.split('→').pop()
    : rawTitle.includes('->')
      ? rawTitle.split('->').pop()
      : rawTitle;
  const destNameOnly = `${key} ${String(customTripData?.to?.name || destTitlePart || '')}`.toLowerCase();
  const tagOnly = String(customTripData?.tag || '').toLowerCase();

  // 1. Named cities & iconic monuments FIRST (so descriptions/tags never hijack e.g. Dubai)
  if (/\b(paris|eiffel|france)\b/.test(destNameOnly)) return 'eiffel';
  if (/\b(london|westminster|big ben)\b/.test(destNameOnly)) return 'london';
  if (/\b(dubai|burj|singapore|marina bay|tokyo|mumbai|bengaluru|bangalore|newyork|new york|nyc|toronto|seoul|hong kong)\b/.test(destNameOnly)) return 'skyline';
  if (/\b(corbett|jim corbett|kaziranga|ranthambore|kanha|bandhavgarh|gir|tadoba|sundarban)\b/.test(destNameOnly)) return 'jungle';
  if (/\b(jaisalmer|pushkar|bikaner|kutch|rann|cairo|giza|sahara)\b/.test(destNameOnly)) return 'desert';
  if (/\b(agra|taj|taj mahal|delhi|new delhi|hampi|rome|colosseum|ajanta|ellora|sanchi|konark)\b/.test(destNameOnly)) return 'monument';
  if (/\b(nainital|bhimtal|pokhara|dal lake|srinagar|kashmir|bhopal|zurich|auckland)\b/.test(destNameOnly)) return 'lake';
  if (/\b(munnar|darjeeling|gangtok|ooty|kodaikanal|coorg|mussoorie|cusco|machu picchu|mount abu|lonavala|mahabaleshwar)\b/.test(destNameOnly)) return 'hilltown';
  if (/\b(meghalaya|cherrapunji|shillong|pachmarhi|dudhsagar|chitrakoot|athirapally|jog falls|niagara|nohkali)\b/.test(destNameOnly)) return 'waterfall';
  if (/\b(ujjain|varanasi|rishikesh|ayodhya|omkareshwar|dwarka|somnath|puri|tirupati|madurai|rameswaram|haridwar|prayagraj|vrindavan|mathura|khajuraho|kathmandu|amritsar|shirdi|kedarnath|badrinath|bangkok|mahakal)\b/.test(destNameOnly)) return 'temple';
  if (/\b(manali|leh|ladakh|spiti|gulmarg|pahalgam|shimla|dharamshala|kasol)\b/.test(destNameOnly)) return 'alpine';
  if (/\b(goa|kerala|kochi|alleppey|andaman|bali|maldives|pondicherry|chennai|kanyakumari|diu|surat|phuket|capetown|cape town|sanfrancisco|san francisco|rio|rio de janeiro|sydney)\b/.test(destNameOnly)) return 'coastal';
  if (/\b(jaipur|udaipur|indore|jodhpur|gwalior|lucknow|mysuru|orchha|mandu|istanbul|hyderabad)\b/.test(destNameOnly)) return 'palace';
  if (/\b(patna|kolkata|guwahati|maheshwar|ahmedabad)\b/.test(destNameOnly)) return 'riverfront';

  // 2. Fallback keyword inference for custom/unknown towns (destination name + tag only)
  const fallbackText = `${destNameOnly} ${tagOnly}`;
  if (/waterfall|falls/.test(fallbackText)) return 'waterfall';
  if (/safari|jungle|wildlife|national park|tiger reserve/.test(fallbackText)) return 'jungle';
  if (/desert|dunes|thar|pyramid/.test(fallbackText)) return 'desert';
  if (/temple|mandir|jyotirlinga|stupa|shrine/.test(fallbackText)) return 'temple';
  if (/lake|shikara|backwater/.test(fallbackText)) return 'lake';
  if (/tea|hill station|mountain/.test(fallbackText)) return 'hilltown';
  if (/snow|glacier|alps|himalaya/.test(fallbackText)) return 'alpine';
  if (/skyline|metropolis|neon towers/.test(fallbackText)) return 'skyline';
  if (/beach|coast|coral|island/.test(fallbackText)) return 'coastal';
  if (/palace|fort|haveli/.test(fallbackText)) return 'palace';
  if (/monument|memorial|colosseum/.test(fallbackText)) return 'monument';
  if (/river|ghat|sabarmati|ganga|narmada/.test(fallbackText)) return 'riverfront';
  return 'plain';
}

const TERRAIN_TRIPS = {
  manali: {
    title: 'Manali • 3D Himalayan Route',
    subtitle: 'Drag to orbit 3D alpine peaks • Scroll to zoom • Click any Day beacon',
    preset: 'alpine',
    days: [
      { day: 'Day 1', title: 'Old Manali Arrival', desc: 'Check-in by the Beas river valley & Mall Road evening stroll.', x: -9.0, z: 7.4, color: 0x38bdf8 },
      { day: 'Day 2', title: 'Solang Valley', desc: 'Paragliding launch ridge, snow sports & gondola ascent.', x: -5.6, z: 3.4, color: 0x818cf8 },
      { day: 'Day 3', title: 'Atal Tunnel & Sissu', desc: 'High-altitude alpine crossing into Lahaul Valley & waterfalls.', x: -0.2, z: -7.4, color: 0x22d3ee },
      { day: 'Day 4', title: 'Hadimba & Vashisht', desc: 'Cedar forest shrine, hot springs & local mountain cafés.', x: 6.2, z: -0.8, color: 0xf472b6 },
      { day: 'Day 5', title: 'Scenic Return', desc: 'Morning valley sunrise view & return journey home.', x: 9.2, z: 6.8, color: 0x34d399 },
    ],
  },
  rishikesh: {
    title: 'Rishikesh • 3D Ganga Canyon Route',
    subtitle: 'Shivalik foothills, turquoise rapids & spiritual ghats',
    preset: 'canyon',
    days: [
      { day: 'Day 1', title: 'Tapovan & Ganga Aarti', desc: 'Arrival along the river gorge & evening Triveni Ghat ceremony.', x: -10, z: 7, color: 0x38bdf8 },
      { day: 'Day 2', title: 'Shivpuri Rafting', desc: '16 km canyon rapids, cliff jump & Laxman Jhula crossing.', x: 0, z: -3, color: 0x22d3ee },
      { day: 'Day 3', title: 'Sunrise Yoga Ridge', desc: 'Morning hilltop meditation, Beatles Ashram & departure.', x: 10, z: 5, color: 0x34d399 },
    ],
  },
  goa: {
    title: 'Goa • 3D Coastal Horizon Route',
    subtitle: 'Western Ghats headlands meeting Arabian Sea waves',
    preset: 'coastal',
    days: [
      { day: 'Day 1', title: 'Calangute Sunset', desc: 'Beachfront check-in along the golden coastal arc.', x: -10, z: 7, color: 0x38bdf8 },
      { day: 'Day 2', title: 'Baga & Fort Aguada', desc: 'Headland cliff fort & water sports across the bay.', x: -1, z: -4, color: 0xfbbf24 },
      { day: 'Day 3', title: 'Old Goa & Cruise', desc: 'Heritage cathedrals & illuminated evening river cruise.', x: 10, z: 4, color: 0xf472b6 },
    ],
  },
  jaipur: {
    title: 'Jaipur • 3D Aravalli Heritage Route',
    subtitle: 'Sandstone ridges, hilltop forts & Pink City skyline',
    preset: 'desert',
    days: [
      { day: 'Day 1', title: 'Hawa Mahal & Old City', desc: 'Bazaars, palace facades & rooftop heritage dining.', x: -8.5, z: 6.8, color: 0xf472b6 },
      { day: 'Day 2', title: 'Amber & Nahargarh', desc: 'Hilltop ramparts overlooking Maota Lake at sunset.', x: -2.5, z: -4.8, color: 0xfbbf24 },
      { day: 'Day 3', title: 'City Palace', desc: 'Royal observatory & Chokhi Dhani cultural evening.', x: 4.8, z: -1.2, color: 0xa78bfa },
      { day: 'Day 4', title: 'Return Journey', desc: 'Morning chai on the terrace & return journey.', x: 8.8, z: 6.8, color: 0x34d399 },
    ],
  },
};

function getPresetForDestination(destKey) {
  const coastalSet = new Set(['goa', 'kerala', 'andaman', 'mumbai', 'bali', 'maldives']);
  const desertSet = new Set(['jaipur', 'udaipur', 'kutch', 'dubai']);
  const canyonSet = new Set(['rishikesh', 'varanasi', 'meghalaya', 'london']);
  if (coastalSet.has(destKey)) return 'coastal';
  if (desertSet.has(destKey)) return 'desert';
  if (canyonSet.has(destKey)) return 'canyon';
  return 'alpine';
}

/* Simplified continent polygons in [lon, lat] for crisp equirectangular Earth texture */
const CONTINENT_POLYGONS = [
  // India + South Asia detailed silhouette
  [
    [68.1, 23.6], [70.0, 20.8], [72.6, 21.6], [72.8, 19.0], [74.0, 15.2],
    [76.2, 9.9], [77.5, 8.1], [79.8, 10.3], [80.3, 13.1], [82.5, 16.9],
    [85.8, 19.8], [88.3, 21.8], [89.1, 22.1], [91.8, 22.3], [92.6, 21.0],
    [94.2, 24.5], [96.5, 27.8], [92.0, 27.6], [88.5, 27.9], [84.0, 28.4],
    [80.2, 30.2], [77.8, 32.5], [75.2, 34.8], [73.0, 33.8], [70.6, 30.5],
    [69.5, 27.0], [68.1, 23.6],
  ],
  // Sri Lanka
  [[79.7, 9.6], [81.8, 7.6], [81.2, 6.0], [79.8, 6.9], [79.7, 9.6]],
  // Eurasia (broad silhouette surrounding Asia & Europe)
  [
    [-9.5, 37.0], [-9.2, 43.0], [-1.8, 43.4], [-4.5, 48.4], [2.0, 51.0],
    [8.5, 54.0], [10.5, 57.7], [5.2, 60.4], [14.0, 68.0], [28.0, 71.0],
    [45.0, 67.5], [68.0, 71.5], [104.0, 77.0], [140.0, 72.5], [176.0, 66.0],
    [162.0, 55.0], [141.0, 53.0], [132.0, 43.0], [126.5, 35.0], [121.0, 31.0],
    [114.0, 22.2], [108.0, 16.0], [103.8, 1.3], [98.5, 8.0], [96.2, 16.5],
    [92.6, 21.0], [94.2, 24.5], [96.5, 27.8], [88.5, 27.9], [80.2, 30.2],
    [75.2, 34.8], [70.6, 30.5], [66.5, 25.1], [56.5, 26.8], [48.5, 29.8],
    [59.5, 22.5], [52.0, 15.0], [43.5, 12.6], [34.8, 29.5], [32.5, 31.2],
    [26.0, 40.5], [19.5, 40.4], [12.5, 42.0], [5.0, 43.3], [-5.5, 36.0], [-9.5, 37.0],
  ],
  // UK & Ireland
  [[-5.8, 50.1], [-3.0, 58.6], [-1.2, 54.0], [1.6, 52.4], [-5.8, 50.1]],
  // Japan
  [[130.5, 31.5], [136.0, 34.5], [141.0, 38.0], [145.0, 44.0], [140.0, 41.0], [130.5, 31.5]],
  // SE Asia / Indonesia simplified
  [[95.5, 5.5], [105.0, -6.0], [114.0, -8.3], [106.0, -2.0], [95.5, 5.5]],
  [[110.0, 1.5], [118.5, 5.0], [117.5, -3.5], [111.0, -2.8], [110.0, 1.5]],
  // Africa
  [
    [-17.2, 14.7], [-13.0, 28.0], [-5.8, 35.8], [10.5, 37.2], [25.0, 31.6],
    [32.5, 31.2], [38.5, 21.0], [43.5, 12.6], [51.2, 11.8], [41.5, -1.5],
    [40.5, -10.5], [35.5, -24.0], [28.0, -33.0], [18.4, -34.4], [14.5, -22.5],
    [12.0, -6.0], [9.2, 4.0], [3.0, 6.4], [-8.0, 4.4], [-17.2, 14.7],
  ],
  // Madagascar
  [[44.2, -25.1], [49.3, -12.2], [50.4, -15.5], [47.0, -25.0], [44.2, -25.1]],
  // Australia
  [
    [114.0, -22.0], [122.0, -17.0], [131.0, -12.0], [142.5, -10.8], [153.5, -28.0],
    [149.8, -37.5], [138.5, -35.5], [129.0, -31.8], [115.1, -34.2], [114.0, -22.0],
  ],
  // North America
  [
    [-166.0, 65.5], [-140.0, 69.5], [-95.0, 70.0], [-64.0, 62.0], [-53.0, 47.0],
    [-67.0, 45.0], [-75.5, 35.5], [-80.5, 25.2], [-90.0, 29.0], [-97.0, 26.0],
    [-87.0, 21.0], [-83.0, 10.0], [-78.0, 8.5], [-92.0, 14.5], [-105.5, 20.5],
    [-117.0, 32.5], [-124.5, 42.0], [-136.0, 58.0], [-162.0, 55.0], [-166.0, 65.5],
  ],
  // Greenland
  [[-52.0, 60.0], [-43.0, 60.2], [-19.0, 72.0], [-30.0, 82.0], [-68.0, 77.0], [-52.0, 60.0]],
  // South America
  [
    [-78.0, 9.0], [-71.0, 12.0], [-61.0, 10.5], [-50.0, 1.5], [-35.0, -6.0],
    [-38.5, -13.0], [-41.0, -22.0], [-53.0, -33.5], [-65.0, -43.0], [-68.0, -54.5],
    [-74.0, -52.0], [-72.0, -36.0], [-70.5, -18.5], [-81.2, -5.0], [-78.0, 9.0],
  ],
];

function isReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Converts geographic (lat, lon) in degrees to 3D Cartesian coordinates
 * matching Three.js SphereGeometry UV mapping (phiStart=0, thetaStart=0).
 */
function latLonToVector3(lat, lon, radius) {
  const phi = (lon + 180) * (Math.PI / 180);
  const theta = (90 - lat) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

/**
 * Creates a soft circular radial sprite texture for glowing stars & particles.
 */
function createGlowSpriteTexture(innerColor = 'rgba(255,255,255,1)', outerColor = 'rgba(56,189,248,0)') {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, 'rgba(165, 243, 252, 0.55)');
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function normalizeTravelMode(rawMode) {
  const m = String(rawMode || '').toLowerCase();
  if (/train|rail|express|shatabdi|rajdhani|vande/.test(m)) return 'train';
  if (/bus|volvo|coach|sleeper/.test(m)) return 'bus';
  if (/car|cab|taxi|suv|road|drive/.test(m)) return 'car';
  if (/flight|air|plane|jet/.test(m)) return 'flight';
  return 'flight';
}

function formatModeLabel(mode) {
  const m = normalizeTravelMode(mode);
  if (m === 'train') return 'Train';
  if (m === 'bus') return 'Bus';
  if (m === 'car') return 'Cab';
  return 'Flight';
}

/**
 * Builds a sleek procedural 3D stylized Airplane mesh facing +Z with Lathe fuselage,
 * engine nacelles, cockpit canopy, PBR clearcoat & HDR emissive wingtips/exhausts.
 */
function create3DAirplaneMesh(scale = 0.085) {
  const plane = new THREE.Group();
  const pbr = getSharedPbrTextures();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughnessMap: pbr.metalRoughness,
    metalness: 0.48,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.35,
    metalness: 0.35,
    roughness: 0.2,
  });
  const cockpitMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.55,
    roughness: 0.08,
    metalness: 0.9,
    clearcoat: 1.0,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfef08a,
    emissiveIntensity: 1.9,
    roughness: 0.2,
  });

  // Sculpted Lathe fuselage profile oriented along +Z
  const lathePts = [
    new THREE.Vector2(0.01, -0.82),
    new THREE.Vector2(0.06, -0.7),
    new THREE.Vector2(0.11, -0.35),
    new THREE.Vector2(0.15, 0.18),
    new THREE.Vector2(0.14, 0.62),
    new THREE.Vector2(0.07, 0.92),
    new THREE.Vector2(0.0, 1.08),
  ];
  const fuselage = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 14), bodyMat);
  fuselage.rotation.x = Math.PI / 2;
  plane.add(fuselage);

  // Glossy wrap cockpit windshield
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 8), cockpitMat);
  canopy.scale.set(0.95, 0.72, 1.85);
  canopy.position.set(0, 0.09, 0.66);
  plane.add(canopy);

  // Swept delta wings (left + right angled aerofoils)
  const wingGeo = new THREE.BoxGeometry(0.96, 0.036, 0.42);
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(wingGeo, bodyMat);
    wing.position.set(side * 0.48, 0.01, 0.06);
    wing.rotation.y = side * -0.26;
    plane.add(wing);

    // Under-wing twin turbofan pod + glowing cyan intake ring
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.34, 10), bodyMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(side * 0.42, -0.05, 0.12);
    plane.add(pod);

    const glowRing = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.012, 8, 14), accentMat);
    glowRing.position.set(side * 0.42, -0.05, 0.29);
    plane.add(glowRing);

    const tipLight = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), side > 0 ? accentMat : beaconMat);
    tipLight.position.set(side * 0.94, 0.015, -0.06);
    plane.add(tipLight);
  });

  // Swept vertical tail fin & horizontal stabilizers
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.46, 0.3), accentMat);
  tail.position.set(0, 0.23, -0.62);
  tail.rotation.x = -0.24;
  plane.add(tail);

  const hTail = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.028, 0.22), bodyMat);
  hTail.position.set(0, 0.04, -0.66);
  plane.add(hTail);

  enableShadowHierarchy(plane, true, true);
  plane.scale.setScalar(scale);
  return plane;
}

/**
 * Builds a sleek 3D Volvo / Tour Bus mesh facing +Z with PBR clearcoat, windows & LED headlamps.
 */
function create3DBusMesh(scale = 0.095) {
  const bus = new THREE.Group();
  const pbr = getSharedPbrTextures();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughnessMap: pbr.metalRoughness,
    metalness: 0.38,
    roughness: 0.24,
    clearcoat: 0.78,
    clearcoatRoughness: 0.16,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 1.15,
    roughness: 0.3,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.45,
    roughness: 0.1,
    metalness: 0.85,
    clearcoat: 1.0,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.25 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfef08a,
    emissiveIntensity: 1.9,
  });

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.58, 1.82), bodyMat);
  cabin.position.set(0, 0.35, 0);
  bus.add(cabin);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 1.72), bodyMat);
  roofCap.position.set(0, 0.66, 0);
  bus.add(roofCap);

  const band = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.11, 1.84), stripeMat);
  band.position.set(0, 0.24, 0);
  bus.add(band);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.3, 0.06), glassMat);
  windshield.position.set(0, 0.43, 0.9);
  windshield.rotation.x = -0.14;
  bus.add(windshield);

  const marquee = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.05), stripeMat);
  marquee.position.set(0, 0.61, 0.9);
  bus.add(marquee);

  const sideWindows = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 1.44), glassMat);
  sideWindows.position.set(0, 0.45, -0.05);
  bus.add(sideWindows);

  const acPod = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 0.68), stripeMat);
  acPod.position.set(0, 0.72, -0.05);
  bus.add(acPod);

  [-0.23, 0.23].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.075, 0.05), headlightMat);
    hl.position.set(hx, 0.17, 0.92);
    bus.add(hl);
  });

  const wheelGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.12, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.13, 10);
  hubGeo.rotateZ(Math.PI / 2);
  [
    [-0.37, 0.145, 0.56],
    [0.37, 0.145, 0.56],
    [-0.37, 0.145, -0.56],
    [0.37, 0.145, -0.56],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    w.position.set(wx, wy, wz);
    const hub = new THREE.Mesh(hubGeo, rimMat);
    hub.position.set(wx, wy, wz);
    bus.add(w, hub);
  });

  enableShadowHierarchy(bus, true, true);
  bus.scale.setScalar(scale);
  return bus;
}

/**
 * Builds a sleek 3D Express Bullet Train (Lathe nose locomotive + coach) facing +Z.
 */
function create3DTrainMesh(scale = 0.095) {
  const train = new THREE.Group();
  const pbr = getSharedPbrTextures();

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    roughnessMap: pbr.metalRoughness,
    metalness: 0.52,
    roughness: 0.2,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x6366f1,
    emissiveIntensity: 1.45,
    roughness: 0.25,
  });
  const cockpitMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.55,
    roughness: 0.08,
    metalness: 0.9,
    clearcoat: 1.0,
  });
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 2.0,
  });
  const railWheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.78, roughness: 0.35 });

  const loco = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.48, 1.08), shellMat);
  loco.position.set(0, 0.31, 0.35);
  train.add(loco);

  // Aerodynamic sculpted bullet nose using LatheGeometry
  const nosePts = [
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.27, 0.18),
    new THREE.Vector2(0.2, 0.38),
    new THREE.Vector2(0.11, 0.54),
    new THREE.Vector2(0.0, 0.62),
  ];
  const nose = new THREE.Mesh(new THREE.LatheGeometry(nosePts, 14), shellMat);
  nose.rotation.x = Math.PI / 2;
  nose.scale.set(1.0, 1.0, 0.82);
  nose.position.set(0, 0.26, 0.88);
  train.add(nose);

  const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.26), cockpitMat);
  cabGlass.position.set(0, 0.45, 0.82);
  cabGlass.rotation.x = -0.35;
  train.add(cabGlass);

  const headlamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), lampMat);
  headlamp.position.set(0, 0.24, 1.46);
  train.add(headlamp);

  const coach = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 1.08), shellMat);
  coach.position.set(0, 0.31, -0.84);
  train.add(coach);

  const coachWindows = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.92), cockpitMat);
  coachWindows.position.set(0, 0.38, -0.84);
  train.add(coachWindows);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.075, 2.2), accentMat);
  stripe.position.set(0, 0.25, -0.2);
  train.add(stripe);

  const panto = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.22), accentMat);
  panto.position.set(0, 0.61, 0.15);
  train.add(panto);

  [-0.98, -0.52, 0.15, 0.7].forEach((wz) => {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.62, 10), railWheelMat);
    axle.rotation.z = Math.PI / 2;
    axle.position.set(0, 0.085, wz);
    train.add(axle);
  });

  enableShadowHierarchy(train, true, true);
  train.scale.setScalar(scale);
  return train;
}

/**
 * Builds a sleek 3D Highway SUV / Intercity Cab facing +Z with PBR clearcoat & HDR headlamps.
 */
function create3DCarMesh(scale = 0.095) {
  const car = new THREE.Group();
  const pbr = getSharedPbrTextures();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    roughnessMap: pbr.metalRoughness,
    metalness: 0.42,
    roughness: 0.22,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  const cabinMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.45,
    roughness: 0.08,
    metalness: 0.88,
    clearcoat: 1.0,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88 });
  const headlightMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 1.9 });
  const tailLightMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 1.6 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.28, 1.38), bodyMat);
  chassis.position.set(0, 0.21, 0);
  car.add(chassis);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.24, 0.76), cabinMat);
  roof.position.set(0, 0.45, -0.06);
  car.add(roof);

  [-0.22, 0.22].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.075, 0.05), headlightMat);
    hl.position.set(hx, 0.22, 0.7);
    car.add(hl);
  });
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.04), tailLightMat);
  tailBar.position.set(0, 0.23, -0.7);
  car.add(tailBar);

  const wGeo = new THREE.CylinderGeometry(0.135, 0.135, 0.11, 12);
  wGeo.rotateZ(Math.PI / 2);
  [
    [-0.36, 0.135, 0.44],
    [0.36, 0.135, 0.44],
    [-0.36, 0.135, -0.44],
    [0.36, 0.135, -0.44],
  ].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wGeo, tireMat);
    w.position.set(x, y, z);
    car.add(w);
  });

  enableShadowHierarchy(car, true, true);
  car.scale.setScalar(scale);
  return car;
}

function createVehicleMeshForMode(mode, scale = 0.095) {
  const m = normalizeTravelMode(mode);
  if (m === 'bus') return create3DBusMesh(scale);
  if (m === 'train') return create3DTrainMesh(scale);
  if (m === 'car') return create3DCarMesh(scale);
  return create3DAirplaneMesh(scale);
}

/* ==========================================================================
   1. AMBIENT 3D BACKGROUND SKY (Lightweight PBR + Low-Count Instancing + Particles)
   ========================================================================== */
function createAmbientSpace() {
  const canvas = document.getElementById('ambient3dCanvas');
  if (!canvas) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  applyStudioPbrEnvironment(renderer, scene, 0.45);
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 16;

  // Soft particle bokeh field
  const count = 190;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [new THREE.Color(0x6366f1), new THREE.Color(0x38bdf8), new THREE.Color(0xa855f7)];

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 34;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    const c = palette[i % palette.length];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pMat = new THREE.PointsMaterial({
    size: 0.44,
    map: createGlowSpriteTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(pGeo, pMat);
  scene.add(points);

  // Lightweight InstancedMesh of 14 floating PBR crystal polyhedra + 2 hero rings
  const crystalCount = 14;
  const crystalGeo = new THREE.OctahedronGeometry(0.55, 0);
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x4f46e5,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.24,
    roughness: 0.14,
    metalness: 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const crystalInst = new THREE.InstancedMesh(crystalGeo, crystalMat, crystalCount);
  const crystalSeeds = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < crystalCount; i++) {
    const x = (Math.random() - 0.5) * 28;
    const y = (Math.random() - 0.5) * 17;
    const z = -3.5 - Math.random() * 7;
    const s = 0.65 + Math.random() * 0.65;
    crystalSeeds.push({ x, y, z, s, speed: 0.22 + Math.random() * 0.28, phase: i * 0.85 });
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    crystalInst.setMatrixAt(i, dummy.matrix);
  }
  crystalInst.instanceMatrix.needsUpdate = true;
  scene.add(crystalInst);

  const rings = [];
  const ringGeo = new THREE.TorusGeometry(0.85, 0.028, 10, 40);
  const wireMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.55,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  for (let r = 0; r < 2; r++) {
    const rm = new THREE.Mesh(ringGeo, wireMat);
    rm.position.set(r === 0 ? -7.5 : 8.2, r === 0 ? 3.2 : -3.4, -5.5);
    scene.add(rm);
    rings.push(rm);
  }

  scene.add(new THREE.AmbientLight(0xcbd5e1, 1.2));
  const ambDir = new THREE.DirectionalLight(0x38bdf8, 1.5);
  ambDir.position.set(6, 8, 6);
  scene.add(ambDir);

  let pointerX = 0;
  let pointerY = 0;
  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = -(e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const reduced = isReducedMotion();
  function render(time) {
    const t = time * 0.001;
    if (!reduced) {
      points.rotation.y = t * 0.015;
      points.rotation.x = Math.sin(t * 0.08) * 0.04;
      camera.position.x += (pointerX * 0.7 - camera.position.x) * 0.04;
      camera.position.y += (pointerY * 0.45 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);
      for (let i = 0; i < crystalCount; i++) {
        const s = crystalSeeds[i];
        dummy.position.set(s.x, s.y + Math.sin(t * 0.6 + s.phase) * 0.4, s.z);
        dummy.rotation.set(t * 0.22 * s.speed, t * 0.28 * s.speed, s.phase * 0.3);
        dummy.scale.setScalar(s.s);
        dummy.updateMatrix();
        crystalInst.setMatrixAt(i, dummy.matrix);
      }
      crystalInst.instanceMatrix.needsUpdate = true;
      rings.forEach((rm, idx) => {
        rm.rotation.x = t * (0.16 + idx * 0.05);
        rm.rotation.y = t * 0.22;
      });
    }
    renderer.render(scene, camera);
  }

  function setCosmic(isCosmic) {
    pMat.opacity = isCosmic ? 0.72 : 0.34;
    wireMat.opacity = isCosmic ? 0.22 : 0.13;
    crystalMat.opacity = isCosmic ? 0.24 : 0.13;
    wireMat.color.setHex(isCosmic ? 0x38bdf8 : 0x6366f1);
  }

  setCosmic(document.body.classList.contains('theme-cosmic'));
  renderer.setAnimationLoop(render);

  return {
    setCosmic,
  };
}

/* ==========================================================================
   2. HOME INTERACTIVE 3D GLOBE & FLIGHT ROUTE STAGE
   ========================================================================== */
function createHeroGlobe() {
  const canvas = document.getElementById('hero3dCanvas');
  const pinLayer = document.getElementById('heroPinOverlay');
  if (!canvas || !pinLayer) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  applyStudioPbrEnvironment(renderer, scene, 0.48);
  const camera = new THREE.PerspectiveCamera(40, 2, 0.1, 100);

  // Start looking cleanly at India with full round Earth visible
  const R = 2.05;
  const MIN_STATE_DIST = 3.15; // Strict state-level zoom cap (prevents single-city street zoom)
  const MAX_EARTH_DIST = 8.6;  // Full globe visible in space
  const DEFAULT_FULL_DIST = MAX_EARTH_DIST; // Start 100% zoomed out by default
  const ROUTE_VIEW_DIST = 4.65;

  const indiaDir = latLonToVector3(23.5, 80.5, 1).normalize();
  camera.position.copy(indiaDir.clone().multiplyScalar(DEFAULT_FULL_DIST));

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.zoomSpeed = 0.85;
  controls.minDistance = MIN_STATE_DIST;
  controls.maxDistance = MAX_EARTH_DIST;
  controls.rotateSpeed = 0.65;
  controls.autoRotate = false;

  // Pause auto-spin when user clicks/drags/zooms the globe, and smoothly resume after 10s idle
  const AUTO_SPIN_RESUME_DELAY_MS = 10000;
  let userDragging = false;
  let userInteracted = false;
  let autoSpinResumeTimer = null;

  function pauseAutoSpinAndScheduleResume(onlyIfNotDragging = true) {
    userInteracted = true;
    if (autoSpinResumeTimer) {
      clearTimeout(autoSpinResumeTimer);
      autoSpinResumeTimer = null;
    }
    if (!onlyIfNotDragging || !userDragging) {
      autoSpinResumeTimer = setTimeout(() => {
        autoSpinResumeTimer = null;
        if (!userDragging) {
          userInteracted = false;
        }
      }, AUTO_SPIN_RESUME_DELAY_MS);
    }
  }

  controls.addEventListener('start', () => {
    userDragging = true;
    userInteracted = true;
    if (autoSpinResumeTimer) {
      clearTimeout(autoSpinResumeTimer);
      autoSpinResumeTimer = null;
    }
  });
  controls.addEventListener('end', () => {
    userDragging = false;
    pauseAutoSpinAndScheduleResume(true);
  });
  canvas.addEventListener(
    'pointerdown',
    () => {
      userInteracted = true;
      if (autoSpinResumeTimer) {
        clearTimeout(autoSpinResumeTimer);
        autoSpinResumeTimer = null;
      }
    },
    { passive: true }
  );
  canvas.addEventListener(
    'pointerup',
    () => {
      if (!userDragging) {
        pauseAutoSpinAndScheduleResume(true);
      }
    },
    { passive: true }
  );
  canvas.addEventListener(
    'wheel',
    () => {
      pauseAutoSpinAndScheduleResume(false);
    },
    { passive: true }
  );

  // Soft studio + planetary rim lighting + shadow casting key sunlight
  scene.add(new THREE.AmbientLight(0xcbd5e1, 1.35));
  const dirLight = new THREE.DirectionalLight(0xe0f2fe, 1.75);
  dirLight.position.set(8, 6, 3);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far = 22;
  dirLight.shadow.camera.left = -3.6;
  dirLight.shadow.camera.right = 3.6;
  dirLight.shadow.camera.top = 3.6;
  dirLight.shadow.camera.bottom = -3.6;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);
  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.45);
  rimLight.position.set(-7, -3, -6);
  scene.add(rimLight);

  // Globe Group
  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  const earthGeo = new THREE.SphereGeometry(R, 72, 54);
  const earthMaps = createEarthSurfaceMaps(DESTINATIONS, CONTINENT_POLYGONS);
  const earthMat = new THREE.MeshPhysicalMaterial({
    map: earthMaps.map,
    bumpMap: earthMaps.bumpMap,
    bumpScale: 0.048,
    roughnessMap: earthMaps.roughnessMap,
    emissiveMap: earthMaps.emissiveMap,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.25,
    metalness: 0.16,
    roughness: 0.72,
    clearcoat: 0.28,
    clearcoatRoughness: 0.28,
  });
  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  earthMesh.castShadow = true;
  earthMesh.receiveShadow = true;
  globeGroup.add(earthMesh);

  // Subtle stylized translucent cloud wisps shell
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = 512;
  cloudCanvas.height = 256;
  const cCtx = cloudCanvas.getContext('2d');
  for (let i = 0; i < 65; i++) {
    const cx = Math.random() * 512;
    const cy = 24 + Math.random() * 208;
    const rx = 24 + Math.random() * 54;
    const ry = 5 + Math.random() * 11;
    const g = cCtx.createRadialGradient(cx, cy, 0, cx, cy, rx);
    g.addColorStop(0, 'rgba(224, 242, 254, 0.22)');
    g.addColorStop(1, 'rgba(224, 242, 254, 0)');
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    cCtx.fill();
  }
  const cloudTex = new THREE.CanvasTexture(cloudCanvas);
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  const cloudShell = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.022, 48, 32),
    new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.55, depthWrite: false })
  );
  globeGroup.add(cloudShell);

  // Smooth BackSide Fresnel Atmospheric Halo (fades to 0 at outer rim)
  const atmosGeo = new THREE.SphereGeometry(R * 1.14, 48, 32);
  const atmosMat = new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float edge = clamp(-dot(vNormal, viewDir), 0.0, 1.0);
        float glow = pow(edge, 2.8) * 1.75;
        gl_FragColor = vec4(0.22, 0.74, 0.98, clamp(glow, 0.0, 0.85));
      }
    `,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
  });
  globeGroup.add(new THREE.Mesh(atmosGeo, atmosMat));

  // Tilted HDR glowing orbital ring around Earth
  const orbitRingGeo = new THREE.TorusGeometry(R * 1.28, 0.009, 12, 120);
  const orbitRingMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.35,
    transparent: true,
    opacity: 0.45,
  });
  const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
  orbitRing.rotation.x = Math.PI * 0.42;
  orbitRing.rotation.y = 0.25;
  globeGroup.add(orbitRing);

  // Lightweight InstancedMesh surface rings under destination beacons (low count <= 48)
  const MAX_GLOBE_RING_INSTANCES = 48;
  const surfaceRingGeo = new THREE.RingGeometry(0.038, 0.056, 18);
  const surfaceRingMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.15,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.72,
  });
  const globeBeaconRings = new THREE.InstancedMesh(surfaceRingGeo, surfaceRingMat, MAX_GLOBE_RING_INSTANCES);
  globeBeaconRings.count = 0;
  globeGroup.add(globeBeaconRings);

  // Contrail wake particle emitter for active route vehicle
  const heroWake = createVehicleWakeParticles(
    globeGroup,
    createGlowSpriteTexture('rgba(255,255,255,1)', 'rgba(56,189,248,0)'),
    48
  );
  heroWake.points.material.size = 0.12;

  const bloomPipeline = createSelectiveBloomPipeline(renderer, scene, camera, {
    strength: 0.42,
    radius: 0.48,
    threshold: 1.05,
    transparentBackground: true,
  });

  // Starfield inside hero canvas
  const starCount = 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 9 + Math.random() * 14;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    starPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    starPos[i * 3 + 2] = r * Math.cos(ph);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.14,
    map: createGlowSpriteTexture('rgba(255,255,255,1)', 'rgba(167,139,250,0)'),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  scene.add(new THREE.Points(starGeo, starMat));

  // Destination Beacon Meshes + Projected HTML Pins
  const pinItems = [];
  const ambientArcsGroup = new THREE.Group();
  globeGroup.add(ambientArcsGroup);

  let activeOriginKey = null;
  let activeRouteKey = null;
  let pinSelectMode = 'to'; // 'to' or 'from'
  let activeRouteMeta = null;
  let activeRouteSegments = [];
  let activeRouteHubPins = [];
  const activeRouteGroup = new THREE.Group();
  globeGroup.add(activeRouteGroup);

  const ambientFlightsGroup = new THREE.Group();
  globeGroup.add(ambientFlightsGroup);

  function buildRouteCurve(startVec, endVec, peakBoost = 0.28) {
    const dist = startVec.distanceTo(endVec);
    const arcBoost = Math.max(0.18, Math.min(0.65, dist * 0.22 + peakBoost * 0.35));
    const mid1 = startVec.clone().lerp(endVec, 0.33).normalize().multiplyScalar(R + arcBoost);
    const mid2 = startVec.clone().lerp(endVec, 0.67).normalize().multiplyScalar(R + arcBoost);
    return new THREE.CatmullRomCurve3([
      startVec.clone().normalize().multiplyScalar(R + 0.015),
      mid1,
      mid2,
      endVec.clone().normalize().multiplyScalar(R + 0.015),
    ]);
  }

  // 6 ambient 3D airplanes cruising global corridors across continents when no route is selected
  const ambientCorridorSpecs = [
    { fromLat: 40.7128, fromLon: -74.006, toLat: 51.5072, toLon: -0.1276, speed: 0.11, offset: 0.08, color: 0x38bdf8 },
    { fromLat: 48.8566, fromLon: 2.3522, toLat: 25.2048, toLon: 55.2708, speed: 0.12, offset: 0.28, color: 0x818cf8 },
    { fromLat: 28.6139, fromLon: 77.209, toLat: 1.3521, toLon: 103.8198, speed: 0.13, offset: 0.46, color: 0x22d3ee },
    { fromLat: 35.6762, fromLon: 139.6503, toLat: -33.8688, toLon: 151.2093, speed: 0.11, offset: 0.64, color: 0xf472b6 },
    { fromLat: 30.0444, fromLon: 31.2357, toLat: -22.9068, toLon: -43.1729, speed: 0.1, offset: 0.8, color: 0x34d399 },
    { fromLat: 19.076, fromLon: 72.8777, toLat: 25.2048, toLon: 55.2708, speed: 0.15, offset: 0.92, color: 0xfbbf24 },
  ];

  const ambientFlights = ambientCorridorSpecs.map((spec) => {
    const startV = latLonToVector3(spec.fromLat, spec.fromLon, R + 0.02);
    const endV = latLonToVector3(spec.toLat, spec.toLon, R + 0.02);
    const curve = buildRouteCurve(startV, endV, 0.24);
    const arcTube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, 0.006, 6, false),
      new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.34 })
    );
    ambientFlightsGroup.add(arcTube);

    const mesh = create3DAirplaneMesh(0.072);
    ambientFlightsGroup.add(mesh);
    return { curve, mesh, speed: spec.speed, offset: spec.offset };
  });

  function rebuildAmbientArcs() {
    while (ambientArcsGroup.children.length > 0) {
      const ch = ambientArcsGroup.children[0];
      ambientArcsGroup.remove(ch);
      ch.geometry?.dispose();
      ch.material?.dispose();
    }
    const orig = activeOriginKey ? DESTINATIONS[activeOriginKey] : null;
    if (!orig || (activeOriginKey && activeRouteKey)) return;
    const origVec = latLonToVector3(orig.lat, orig.lon, R);

    const previewHubs = ['manali', 'goa', 'dubai', 'london'].filter((k) => k !== activeOriginKey && DESTINATIONS[k]);
    previewHubs.forEach((key) => {
      const d = DESTINATIONS[key];
      const pos = latLonToVector3(d.lat, d.lon, R + 0.018);
      const curve = buildRouteCurve(origVec, pos, 0.16);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 28, 0.004, 6, false),
        new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.14 })
      );
      ambientArcsGroup.add(tube);
    });
  }

  const ringDummy = new THREE.Object3D();
  const ringUp = new THREE.Vector3(0, 0, 1);

  function syncGlobeInstancedRings() {
    let idx = 0;
    for (let i = 0; i < pinItems.length && idx < MAX_GLOBE_RING_INSTANCES; i++) {
      const p = pinItems[i];
      if (!p.mesh.visible) continue;
      ringDummy.position.copy(p.mesh.position).normalize().multiplyScalar(R + 0.012);
      ringDummy.quaternion.setFromUnitVectors(ringUp, ringDummy.position.clone().normalize());
      ringDummy.updateMatrix();
      globeBeaconRings.setMatrixAt(idx++, ringDummy.matrix);
    }
    globeBeaconRings.count = idx;
    globeBeaconRings.instanceMatrix.needsUpdate = true;
  }

  function addCityMarker(key, d) {
    const existing = pinItems.find((p) => p.key === key);
    const pos = latLonToVector3(d.lat, d.lon, R + 0.018);

    if (existing) {
      existing.data = d;
      existing.mesh.position.copy(pos);
      existing.mesh.material.color.setHex(d.color || 0x38bdf8);
      existing.mesh.material.emissive?.setHex(d.color || 0x38bdf8);
      existing.el.innerHTML = `<span class="globe-pin-dot" style="background:#${(d.color || 0x38bdf8).toString(16).padStart(6, '0')}"></span><span>${d.name}</span>`;
      syncGlobeInstancedRings();
      return;
    }

    const colHex = d.color || 0x38bdf8;
    const pinMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 14, 14),
      new THREE.MeshStandardMaterial({
        color: colHex,
        emissive: colHex,
        emissiveIntensity: 1.55,
        roughness: 0.25,
      })
    );
    pinMesh.position.copy(pos);
    globeGroup.add(pinMesh);

    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'globe-pin';
    el.dataset.dest = key;
    el.dataset.tier = d.tier || 'core';
    el.innerHTML = `<span class="globe-pin-dot" style="background:#${(d.color || 0x38bdf8).toString(16).padStart(6, '0')}"></span><span>${d.name}</span>`;
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (pinSelectMode === 'from') {
        if (activeRouteKey && key === activeRouteKey) return;
        setRoute(key, activeRouteKey);
        window.onHero3DRouteChange?.(key, activeRouteKey, 'from');
      } else {
        if (activeOriginKey && key === activeOriginKey) return;
        setRoute(activeOriginKey, key);
        window.onHero3DRouteChange?.(activeOriginKey, key, 'to');
      }
    });
    pinLayer.appendChild(el);
    pinItems.push({ key, data: d, mesh: pinMesh, el });
    syncGlobeInstancedRings();
  }

  Object.entries(DESTINATIONS).forEach(([key, d]) => {
    addCityMarker(key, d);
  });

  function upsertDestination(cityObj) {
    if (!cityObj || !cityObj.key) return null;
    const key = String(cityObj.key).toLowerCase();
    const entry = {
      name: cityObj.name || key,
      lat: Number(cityObj.lat) || 23.0,
      lon: Number(cityObj.lon) || 77.0,
      color: cityObj.color || 0x22d3ee,
      days: Number(cityObj.days) || 3,
      budget: cityObj.budget || 'AI Estimated',
      tag: cityObj.tag || 'AI Route',
      tier: cityObj.tier || 'core',
    };
    DESTINATIONS[key] = entry;
    addCityMarker(key, entry);
    return key;
  }

  // Active Route HDR Pulse Orb (mode-matched vehicles live in activeRouteGroup)
  const pulseOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfbbf24,
      emissiveIntensity: 1.9,
      roughness: 0.2,
    })
  );
  globeGroup.add(pulseOrb);

  let targetCamPos = null;

  function clearActiveRouteVisuals() {
    while (activeRouteGroup.children.length > 0) {
      const child = activeRouteGroup.children[0];
      activeRouteGroup.remove(child);
      child.traverse?.((node) => {
        if (node.geometry) node.geometry.dispose();
        if (node.material) node.material.dispose();
      });
    }
    activeRouteHubPins.forEach((h) => h.el?.remove());
    activeRouteHubPins = [];
    activeRouteSegments = [];
  }

  function setRoute(fromKey, toKey, keepZoomDistOrMeta = false, routeMetaOpt = null) {
    const validFrom = fromKey === null ? null : DESTINATIONS[fromKey] ? fromKey : activeOriginKey;
    let validTo = toKey === null ? null : DESTINATIONS[toKey] ? toKey : activeRouteKey;
    if (validFrom && validTo && validFrom === validTo) {
      validTo = null;
    }

    let keepZoomDist = false;
    if (keepZoomDistOrMeta && typeof keepZoomDistOrMeta === 'object') {
      keepZoomDist = Boolean(keepZoomDistOrMeta.keepZoomDist);
      activeRouteMeta = keepZoomDistOrMeta;
    } else {
      keepZoomDist = Boolean(keepZoomDistOrMeta);
      if (routeMetaOpt && typeof routeMetaOpt === 'object') {
        activeRouteMeta = routeMetaOpt;
      } else if (validFrom !== activeOriginKey || validTo !== activeRouteKey) {
        activeRouteMeta = null;
      }
    }

    activeOriginKey = validFrom;
    activeRouteKey = validTo;

    rebuildAmbientArcs();
    clearActiveRouteVisuals();

    const hasFullRoute = Boolean(activeOriginKey && activeRouteKey && DESTINATIONS[activeOriginKey] && DESTINATIONS[activeRouteKey]);
    ambientFlightsGroup.visible = !hasFullRoute;
    pulseOrb.visible = hasFullRoute;

    if (hasFullRoute) {
      const fromObj = DESTINATIONS[activeOriginKey];
      const toObj = DESTINATIONS[activeRouteKey];
      const startPos = latLonToVector3(fromObj.lat, fromObj.lon, R + 0.02);
      const endPos = latLonToVector3(toObj.lat, toObj.lon, R + 0.02);
      const span = startPos.distanceTo(endPos);

      const legs = activeRouteMeta?.hybridRoute?.recommended && Array.isArray(activeRouteMeta.hybridRoute.legs) && activeRouteMeta.hybridRoute.legs.length >= 2
        ? activeRouteMeta.hybridRoute.legs.filter((l) => !Number.isNaN(Number(l.fromLat)) && !Number.isNaN(Number(l.toLat)))
        : null;

      if (legs && legs.length >= 2) {
        const legCount = legs.length;
        const modeColors = { flight: 0x38bdf8, train: 0xfbbf24, bus: 0x10b981, car: 0xf472b6 };
        legs.forEach((leg, idx) => {
          const pA = latLonToVector3(Number(leg.fromLat), Number(leg.fromLon), R + 0.02);
          const pB = latLonToVector3(Number(leg.toLat), Number(leg.toLon), R + 0.02);
          const legMode = normalizeTravelMode(leg.mode);
          const curve = buildRouteCurve(pA, pB, legMode === 'flight' ? 0.26 : 0.09);
          const tube = new THREE.Mesh(
            new THREE.TubeGeometry(curve, 44, 0.014, 8, false),
            new THREE.MeshStandardMaterial({
              color: modeColors[legMode] || 0x38bdf8,
              emissive: modeColors[legMode] || 0x38bdf8,
              emissiveIntensity: 1.45,
              roughness: 0.25,
              transparent: true,
              opacity: 0.96,
            })
          );
          activeRouteGroup.add(tube);

          const vehicleMesh = createVehicleMeshForMode(legMode, legMode === 'flight' ? 0.088 : 0.11);
          vehicleMesh.visible = idx === 0;
          activeRouteGroup.add(vehicleMesh);

          activeRouteSegments.push({
            curve,
            startU: idx / legCount,
            endU: (idx + 1) / legCount,
            mode: legMode,
            mesh: vehicleMesh,
          });

          // Place Transit Hub marker at each intermediate connection point
          if (idx < legCount - 1) {
            const hubMesh = new THREE.Mesh(
              new THREE.SphereGeometry(0.044, 14, 14),
              new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
            );
            hubMesh.position.copy(latLonToVector3(Number(leg.toLat), Number(leg.toLon), R + 0.025));
            activeRouteGroup.add(hubMesh);

            const hubEl = document.createElement('div');
            hubEl.className = 'globe-pin globe-pin-expanded';
            hubEl.innerHTML = `<span class="globe-pin-dot" style="background:#fbbf24;color:#fbbf24;"></span><span class="globe-pin-name">via ${leg.to} • ${formatModeLabel(leg.mode)} ⇄ ${formatModeLabel(legs[idx + 1]?.mode)}</span>`;
            pinLayer.appendChild(hubEl);
            activeRouteHubPins.push({ mesh: hubMesh, el: hubEl });
          }
        });
      } else {
        const directMode = normalizeTravelMode(
          activeRouteMeta?.activeMode || (span > 1.05 || toObj.tier === 'global' || fromObj.tier === 'global' ? 'flight' : 'train')
        );
        const modeColors = { flight: 0x38bdf8, train: 0x818cf8, bus: 0x10b981, car: 0xfacc15 };
        const curve = buildRouteCurve(startPos, endPos, directMode === 'flight' ? 0.28 : 0.08);
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 52, 0.014, 8, false),
          new THREE.MeshStandardMaterial({
            color: modeColors[directMode] || 0x38bdf8,
            emissive: modeColors[directMode] || 0x38bdf8,
            emissiveIntensity: 1.45,
            roughness: 0.25,
            transparent: true,
            opacity: 0.96,
          })
        );
        activeRouteGroup.add(tube);

        const vehicleMesh = createVehicleMeshForMode(directMode, directMode === 'flight' ? 0.088 : 0.115);
        activeRouteGroup.add(vehicleMesh);
        activeRouteSegments.push({ curve, startU: 0, endU: 1, mode: directMode, mesh: vehicleMesh });
      }

      if (!keepZoomDist) {
        userInteracted = false;
        const midVec = startPos.clone().add(endPos).normalize();
        const dist = span > 2.1 ? 6.4 : toObj.tier === 'global' || fromObj.tier === 'global' ? 6.2 : ROUTE_VIEW_DIST;
        targetCamPos = midVec.multiplyScalar(dist);
      }
    } else if (!keepZoomDist) {
      const focusKey = activeRouteKey || activeOriginKey;
      const focusObj = focusKey ? DESTINATIONS[focusKey] : null;
      if (focusObj) {
        userInteracted = false;
        const posVec = latLonToVector3(focusObj.lat, focusObj.lon, 1).normalize();
        const dist = focusObj.tier === 'global' ? 6.0 : ROUTE_VIEW_DIST;
        targetCamPos = posVec.multiplyScalar(dist);
      }
    }

    pinItems.forEach((item) => {
      item.el.classList.toggle('globe-pin-origin', Boolean(activeOriginKey) && item.key === activeOriginKey);
      item.el.classList.toggle('globe-pin-active', Boolean(activeRouteKey) && item.key === activeRouteKey);
    });
  }

  function selectActiveRoute(destKey) {
    setRoute(activeOriginKey, destKey);
  }

  function focusActiveRoute() {
    userInteracted = false;
    const fromObj = activeOriginKey ? DESTINATIONS[activeOriginKey] : null;
    const toObj = activeRouteKey ? DESTINATIONS[activeRouteKey] : null;
    if (fromObj && toObj) {
      const startPos = latLonToVector3(fromObj.lat, fromObj.lon, 1);
      const endPos = latLonToVector3(toObj.lat, toObj.lon, 1);
      const midVec = startPos.add(endPos).normalize();
      const dist = fromObj.tier === 'global' || toObj.tier === 'global' ? 6.4 : DEFAULT_FULL_DIST;
      targetCamPos = midVec.multiplyScalar(dist);
    } else if (toObj || fromObj) {
      const targetObj = toObj || fromObj;
      const posVec = latLonToVector3(targetObj.lat, targetObj.lon, 1).normalize();
      const dist = targetObj.tier === 'global' ? 6.2 : DEFAULT_FULL_DIST;
      targetCamPos = posVec.multiplyScalar(dist);
    } else {
      targetCamPos = indiaDir.clone().multiplyScalar(DEFAULT_FULL_DIST);
    }
  }

  function stepZoom(delta) {
    pauseAutoSpinAndScheduleResume(true);
    const currentDist = camera.position.length();
    const nextDist = Math.max(MIN_STATE_DIST, Math.min(MAX_EARTH_DIST, currentDist + delta));
    targetCamPos = camera.position.clone().normalize().multiplyScalar(nextDist);
  }

  function setFullEarthView() {
    userInteracted = false;
    targetCamPos = camera.position.clone().normalize().multiplyScalar(MAX_EARTH_DIST);
  }

  setRoute(null, null, true);
  // Start on Full Earth overview with 4 ambient airplanes on initial page load
  camera.position.copy(indiaDir.clone().multiplyScalar(DEFAULT_FULL_DIST));
  targetCamPos = null;

  function resizeIfNeeded() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return false;
    if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      bloomPipeline.setSize(w, h);
    }
    return true;
  }

  const tempV = new THREE.Vector3();
  const camDir = new THREE.Vector3();
  const normalVec = new THREE.Vector3();
  const planePos = new THREE.Vector3();
  const planeNext = new THREE.Vector3();
  const reduced = isReducedMotion();
  let heroVisible = true;
  let prevRenderTime = 0;

  const observer = new IntersectionObserver((entries) => {
    heroVisible = entries[0]?.isIntersecting ?? true;
  }, { threshold: 0.05 });
  observer.observe(canvas);

  function render(time) {
    const pageHome = document.getElementById('page-home');
    if (!heroVisible || !pageHome || !pageHome.classList.contains('active')) {
      prevRenderTime = time;
      return;
    }
    if (!resizeIfNeeded()) return;

    const dt = prevRenderTime ? Math.min(0.05, Math.max(0, (time - prevRenderTime) * 0.001)) : 0.016;
    prevRenderTime = time;
    const t = time * 0.001;

    if (targetCamPos && !userDragging) {
      camera.position.lerp(targetCamPos, 0.06);
      if (camera.position.distanceTo(targetCamPos) < 0.05) {
        targetCamPos = null;
      }
    }

    if (!reduced) {
      orbitRing.rotation.z = t * 0.12;
      cloudShell.rotation.y = t * 0.018;
      if (!userInteracted) {
        if (!activeOriginKey && !activeRouteKey) {
          globeGroup.rotation.y += dt * 0.055;
        } else {
          const twoPi = Math.PI * 2;
          let curY = ((globeGroup.rotation.y % twoPi) + twoPi) % twoPi;
          if (curY > Math.PI) curY -= twoPi;
          globeGroup.rotation.y = curY;
          const desiredSway = Math.sin(t * 0.35) * 0.055;
          globeGroup.rotation.y += (desiredSway - globeGroup.rotation.y) * Math.min(1, dt * 3.5);
        }
      }

      if (activeRouteSegments.length > 0) {
        const uGlobal = (t * 0.18) % 1;
        let currentSeg = activeRouteSegments[activeRouteSegments.length - 1];
        activeRouteSegments.forEach((seg) => {
          const isCur = uGlobal >= seg.startU && uGlobal <= seg.endU + 0.0001;
          seg.mesh.visible = isCur;
          if (isCur) currentSeg = seg;
        });
        if (!currentSeg.mesh.visible) currentSeg.mesh.visible = true;
        const spanU = Math.max(0.01, currentSeg.endU - currentSeg.startU);
        const uLocal = THREE.MathUtils.clamp((uGlobal - currentSeg.startU) / spanU, 0, 0.99);
        const uNext = Math.min(uLocal + 0.025, 1);
        currentSeg.curve.getPointAt(uLocal, planePos);
        currentSeg.curve.getPointAt(uNext, planeNext);
        currentSeg.mesh.position.copy(planePos);
        currentSeg.mesh.lookAt(planeNext);

        const uPulse = (uLocal + 0.5) % 1;
        currentSeg.curve.getPointAt(uPulse, tempV);
        pulseOrb.position.copy(tempV);
        heroWake.update(dt, planePos, currentSeg.mode, true);
      } else {
        heroWake.update(dt, null, 'flight', false);
        ambientFlights.forEach((fl) => {
          const u = (t * fl.speed + fl.offset) % 1;
          const uNext = Math.min(u + 0.02, 1);
          fl.curve.getPointAt(u, planePos);
          fl.curve.getPointAt(uNext, planeNext);
          fl.mesh.position.copy(planePos);
          fl.mesh.lookAt(planeNext);
        });
      }
    }

    controls.update();

    // Project 3D city coordinates to 2D HTML pin overlay with horizon occlusion & zoom-tier labels
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const camDist = camera.position.length();
    camDir.copy(camera.position).normalize();

    const zoomBadge = document.getElementById('heroZoomBadge');
    if (zoomBadge) {
      if (camDist >= 5.7) zoomBadge.innerText = 'Full Earth';
      else if (camDist >= 4.0) zoomBadge.innerText = 'Country View';
      else zoomBadge.innerText = 'State View (Max Zoom)';
    }

    const showDetailLabels = camDist <= 4.35;
    const showGlobalLabels = camDist >= 5.0;
    const hasRouteSelected = Boolean(activeOriginKey && activeRouteKey);
    const isFullEarthIdle = !hasRouteSelected && camDist >= 4.9;
    const FEATURED_GLOBAL_LABELS = new Set(['manali', 'dubai', 'london', 'tokyo', 'newyork']);

    const visibleExpandedPins = [];
    pinItems.forEach((item) => {
      const isRoutePin = item.key === activeRouteKey || item.key === activeOriginKey;
      const tier = item.data.tier || 'detail';
      const showPinOnIdle = FEATURED_GLOBAL_LABELS.has(item.key) || tier === 'global' || item.key === 'delhi' || item.key === 'goa';
      if (isFullEarthIdle && !isRoutePin && !showPinOnIdle) {
        item.mesh.visible = false;
        item.el.style.opacity = '0';
        item.el.style.pointerEvents = 'none';
        return;
      }
      item.mesh.visible = true;

      item.mesh.getWorldPosition(tempV);
      normalVec.copy(tempV).normalize();
      const dot = normalVec.dot(camDir);

      // Hide pins near or behind the globe limb so labels never clip
      if (dot < 0.28) {
        item.el.style.opacity = '0';
        item.el.style.pointerEvents = 'none';
        return;
      }

      tempV.project(camera);
      if (Math.abs(tempV.z) > 1) {
        item.el.style.opacity = '0';
        return;
      }

      const expandByZoom = hasRouteSelected
        ? isRoutePin
        : isRoutePin ||
          (showDetailLabels && tier === 'core') ||
          (showGlobalLabels && FEATURED_GLOBAL_LABELS.has(item.key));
      item.el.classList.toggle('globe-pin-expanded', expandByZoom);

      const x = (tempV.x * 0.5 + 0.5) * width;
      const y = (tempV.y * -0.5 + 0.5) * height;
      const baseAlpha = Math.min(1, (dot - 0.18) * 3);
      item.el.style.opacity = String(hasRouteSelected && !isRoutePin ? baseAlpha * 0.28 : baseAlpha);
      item.el.style.pointerEvents = 'auto';
      item.el.style.transform = `translate(-50%, -120%) translate(${x}px, ${y}px)`;
      if (expandByZoom) {
        visibleExpandedPins.push({ x, y });
      }
    });

    activeRouteHubPins.forEach((hub) => {
      hub.mesh.getWorldPosition(tempV);
      normalVec.copy(tempV).normalize();
      const dot = normalVec.dot(camDir);
      if (dot < 0.28) {
        hub.el.style.opacity = '0';
        return;
      }
      tempV.project(camera);
      if (Math.abs(tempV.z) > 1) {
        hub.el.style.opacity = '0';
        return;
      }
      const x = (tempV.x * 0.5 + 0.5) * width;
      const y = (tempV.y * -0.5 + 0.5) * height;
      const nearCityAbove = visibleExpandedPins.some((p) => Math.abs(p.x - x) < 115 && Math.abs((p.y - 18) - (y - 26)) < 36);
      hub.el.style.opacity = String(Math.min(1, (dot - 0.18) * 3));
      hub.el.style.transform = nearCityAbove
        ? `translate(-50%, 42%) translate(${x}px, ${y}px)`
        : `translate(-50%, -145%) translate(${x}px, ${y}px)`;
    });

    syncGlobeInstancedRings();
    bloomPipeline.render();
  }

  renderer.setAnimationLoop(render);

  return {
    selectRoute: selectActiveRoute,
    setRoute,
    setPinMode(mode) {
      pinSelectMode = mode === 'from' ? 'from' : 'to';
    },
    upsertDestination,
    focusActiveRoute,
    zoomIn: () => stepZoom(-0.85),
    zoomOut: () => stepZoom(0.85),
    setFullEarthView,
    getActiveRoute: () => activeRouteKey,
    getActiveOrigin: () => activeOriginKey,
  };
}

/* ==========================================================================
   4. INTERACTIVE 3D RIDGED ALPINE TERRAIN & ROUTE EXPLORER MODAL
   ========================================================================== */
function createTerrainExplorer() {
  const modal = document.getElementById('terrainModal3D');
  const canvas = document.getElementById('terrain3dCanvas');
  const pinOverlay = document.getElementById('terrainPinOverlay');
  if (!modal || !canvas || !pinOverlay) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x071026, 0.015);
  applyStudioPbrEnvironment(renderer, scene, 0.45);

  const camera = new THREE.PerspectiveCamera(45, 1.6, 0.1, 160);
  camera.position.set(0, 15, 25);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.46;
  controls.minDistance = 9;
  controls.maxDistance = 42;

  // Atmospheric twilight sky dome
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(72, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
          vec3 horizon = vec3(0.08, 0.17, 0.36);
          vec3 zenith = vec3(0.02, 0.04, 0.12);
          gl_FragColor = vec4(mix(horizon, zenith, pow(h, 0.65)), 1.0);
        }
      `,
    })
  );
  scene.add(skyDome);

  // Cinematic alpine sunlight (with soft shadows) + cyan sky fill + warm peak rim
  scene.add(new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.72));
  const sun = new THREE.DirectionalLight(0xfff7ed, 1.55);
  sun.position.set(22, 26, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 76;
  sun.shadow.camera.left = -21;
  sun.shadow.camera.right = 21;
  sun.shadow.camera.top = 21;
  sun.shadow.camera.bottom = -21;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x38bdf8, 0.85);
  rim.position.set(-18, 10, -16);
  scene.add(rim);

  const terrainGroup = new THREE.Group();
  scene.add(terrainGroup);

  const bloomPipeline = createSelectiveBloomPipeline(renderer, scene, camera, {
    strength: 0.42,
    radius: 0.42,
    threshold: 1.12,
    transparentBackground: false,
  });

  // Soft feathery volumetric cloud sprites (replaces round gray spheres)
  const cloudsGroup = new THREE.Group();
  const cloudSpriteTex = createGlowSpriteTexture('rgba(241,245,249,0.75)', 'rgba(148,163,184,0)');
  for (let i = 0; i < 12; i++) {
    const mat = new THREE.SpriteMaterial({
      map: cloudSpriteTex,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(5.5 + Math.random() * 4, 2.0 + Math.random() * 1.4, 1);
    sp.position.set((Math.random() - 0.5) * 30, 8.2 + Math.random() * 3.0, (Math.random() - 0.5) * 26);
    sp.userData = { speed: 0.28 + Math.random() * 0.32 };
    cloudsGroup.add(sp);
  }
  scene.add(cloudsGroup);

  // Contextual atmosphere particles (snow, mist, embers, fireflies, twilight bokeh) + vehicle wake
  const fxSpriteTex = createGlowSpriteTexture('rgba(255,255,255,0.95)', 'rgba(186,230,253,0)');
  const atmosphereSystem = createContextualAtmosphereSystem(scene, fxSpriteTex, 220);
  const vehicleWake = createVehicleWakeParticles(scene, fxSpriteTex, 56);

  let activeTripData = null;
  let activeContext = { tripKey: 'manali', customTitle: '', customTripData: null };
  let viewMode = 'route'; // 'route' (Step 1: From -> To corridor) | 'destination' (Step 2: Landmark & Day Beacons)
  const layerState = { terrain: true, weather: true, fx: true, elevation: true };
  let routeCorridorMeshes = { terrainMesh: null, gridMesh: null, rawHeights: null, corridorGeo: null };
  let routeCurve = null;
  let routeVehicleSegments = [];
  let waterMesh = null;
  let waterfallMaterials = [];
  let instancedDiyaSeeds = [];
  let beacons = [];
  let pinItems = [];
  let isOpen = false;
  let tweenTargetCam = null;
  let tweenTargetLook = null;
  let routeFetchNonce = 0;

  // Deterministic 2D value noise + 5-octave Ridged Multifractal for sharp alpine peaks
  function hash2(ix, iz) {
    const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function noise2(x, z) {
    const ix = Math.floor(x);
    const iz = Math.floor(z);
    const fx = x - ix;
    const fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx);
    const uz = fz * fz * (3 - 2 * fz);
    const a = hash2(ix, iz);
    const b = hash2(ix + 1, iz);
    const c = hash2(ix, iz + 1);
    const d = hash2(ix + 1, iz + 1);
    return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
  }

  function ridgedFbm(x, z, octaves = 5) {
    let sum = 0;
    let amp = 0.52;
    let freq = 1;
    let weight = 1;
    for (let i = 0; i < octaves; i++) {
      let n = noise2(x * freq, z * freq);
      n = 1.0 - Math.abs(n * 2.0 - 1.0);
      n = n * n * weight;
      weight = Math.min(1, Math.max(0, n * 1.8));
      sum += n * amp;
      freq *= 2.08;
      amp *= 0.48;
    }
    return sum;
  }

  function sampleHeight(x, z, landmarkType) {
    if (landmarkType === 'temple') {
      if (z < 2.8) return 1.15;
      if (z < 4.2) return 0.92;
      if (z < 5.6) return 0.72;
      return 0.25;
    }
    if (landmarkType === 'eiffel' || landmarkType === 'london' || landmarkType === 'skyline' || landmarkType === 'monument') {
      if (landmarkType === 'monument') return 1.08;
      if (z > 4.4 && z < 11.2) return 0.18;
      return 1.05;
    }
    if (landmarkType === 'palace') {
      if (z > 3.8 && z < 12.2) return 0.22;
      const farHill = z < -12.5 ? Math.max(0, (-12.5 - z) * 0.48) * (0.6 + ridgedFbm(x * 0.14, z * 0.14, 3) * 0.9) : 0;
      return 1.08 + farHill;
    }
    if (landmarkType === 'coastal') {
      if (z > 1.8) return Math.max(0.15, 0.95 - (z - 1.8) * 0.22);
      return Math.max(0, 1.05 + noise2(x * 0.22, z * 0.22) * 0.38);
    }
    if (landmarkType === 'waterfall') {
      if (z < -1.4) return 4.6 + noise2(x * 0.22, z * 0.22) * 0.75;
      if (z < 0.2) return Math.max(0.2, 4.6 - ((z + 1.4) / 1.6) * 4.3);
      const bank = Math.abs(x) > 5.2 ? Math.min(2.2, (Math.abs(x) - 5.2) * 0.45) : 0;
      return 0.22 + bank;
    }
    if (landmarkType === 'desert') {
      const campFlat = Math.exp(-(x * x + (z - 1) * (z - 1)) / 24);
      const dunes = Math.sin(x * 0.26 + z * 0.12) * 1.1 + ridgedFbm(x * 0.12 + 3, z * 0.12 + 4, 3) * 2.4;
      return Math.max(0.45, 0.85 + dunes * (1 - campFlat * 0.72));
    }
    if (landmarkType === 'jungle') {
      const riverCenter = Math.sin(x * 0.22) * 2.2 + 3.2;
      if (Math.abs(z - riverCenter) < 2.1) return 0.22;
      return 1.05 + noise2(x * 0.18, z * 0.18) * 0.65;
    }
    if (landmarkType === 'lake') {
      const distLake = Math.hypot(x * 0.75, z - 1.2);
      if (distLake < 6.4) return 0.2;
      return Math.min(3.1, 0.85 + (distLake - 6.4) * 0.32 + noise2(x * 0.2, z * 0.2) * 0.55);
    }
    if (landmarkType === 'hilltown') {
      const steps = Math.floor((2.5 - z * 0.15 + noise2(x * 0.14, z * 0.14) * 1.8) * 2.5) / 2.5;
      return Math.max(0.85, 1.1 + Math.max(0, steps));
    }
    if (landmarkType === 'riverfront') {
      const riverZ = Math.sin(x * 0.18) * 1.8 + 4.8;
      if (Math.abs(z - riverZ) < 2.8) return 0.2;
      return 1.06 + noise2(x * 0.25, z * 0.25) * 0.18;
    }
    if (landmarkType === 'plain') {
      return 1.02 + noise2(x * 0.18, z * 0.18) * 0.22;
    }
    // 'alpine' (sharp craggy Himalayas + Beas river valley)
    const valleyLine = Math.sin(x * 0.16) * 2.8 + x * 0.15;
    const distValley = Math.abs(z - valleyLine);
    const valleyFactor = Math.min(1, Math.pow(distValley / 4.4, 1.35));
    const ridge = ridgedFbm(x * 0.15 + 4.2, z * 0.15 + 8.7, 5) * 8.4;
    return Math.max(0.22, ridge * (0.25 + 0.75 * valleyFactor));
  }

  let animatedLandmarks = [];

  function buildLandmarkArchitecture(landmarkType, groundBaseY) {
    const root = new THREE.Group();
    root.position.set(0, groundBaseY, -1.2);
    const pbr = getSharedPbrTextures();
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.65,
      roughness: 0.18,
      metalness: 0.9,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
    });

    if (landmarkType === 'temple') {
      const stoneMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        bumpMap: pbr.stoneBump,
        bumpScale: 0.08,
        roughnessMap: pbr.stoneRoughness,
        roughness: 0.68,
        flatShading: true,
      });
      const plinthMat = new THREE.MeshStandardMaterial({
        color: 0xb45309,
        bumpMap: pbr.stoneBump,
        bumpScale: 0.09,
        roughnessMap: pbr.stoneRoughness,
        roughness: 0.78,
        flatShading: true,
      });
      const warmGlow = new THREE.PointLight(0xfbbf24, 3.6, 22);
      warmGlow.position.set(0, 3.5, 1.5);
      root.add(warmGlow);

      const base1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.42, 6.2), plinthMat);
      base1.position.y = 0.21;
      root.add(base1);
      const base2 = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.4, 4.8), stoneMat);
      base2.position.y = 0.62;
      root.add(base2);

      for (let s = 0; s < 4; s++) {
        const stair = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 0.48), plinthMat);
        stair.position.set(0, 0.72 - s * 0.18, 2.55 + s * 0.45);
        root.add(stair);
      }

      const sanctum = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.0, 2.8), stoneMat);
      sanctum.position.set(0, 1.8, -0.5);
      root.add(sanctum);

      const tierSizes = [2.7, 2.35, 2.0, 1.65, 1.32, 0.98, 0.68];
      tierSizes.forEach((w, idx) => {
        const tier = new THREE.Mesh(new THREE.BoxGeometry(w, 0.56, w), idx % 2 === 0 ? stoneMat : plinthMat);
        tier.position.set(0, 3.05 + idx * 0.52, -0.5);
        root.add(tier);
      });

      const amalaka = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.22, 16), stoneMat);
      amalaka.position.set(0, 6.72, -0.5);
      root.add(amalaka);

      // Sculpted LatheGeometry ornate Kalash finial
      const kalashPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.32, 0.18),
        new THREE.Vector2(0.24, 0.42),
        new THREE.Vector2(0.34, 0.58),
        new THREE.Vector2(0.14, 0.78),
        new THREE.Vector2(0.02, 1.05),
      ];
      const kalash = new THREE.Mesh(new THREE.LatheGeometry(kalashPts, 14), goldMat);
      kalash.position.set(0, 6.82, -0.5);
      root.add(kalash);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), goldMat);
      pole.position.set(0, 8.0, -0.5);
      root.add(pole);

      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.42, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xff6b00, emissive: 0xea580c, emissiveIntensity: 0.75, roughness: 0.6 })
      );
      flag.position.set(0.48, 8.5, -0.5);
      flag.userData = { flagWave: true };
      animatedLandmarks.push(flag);
      root.add(flag);

      for (const px of [-1.2, 0, 1.2]) {
        for (const pz of [0.95, 2.0]) {
          if (px === 0 && pz === 2.0) continue;
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.75, 10), plinthMat);
          col.position.set(px, 1.65, pz);
          root.add(col);
        }
      }
      [2.6, 2.0, 1.35, 0.7].forEach((s, idx) => {
        const dome = new THREE.Mesh(new THREE.ConeGeometry(s * 0.68, 0.48, 4), idx % 2 === 0 ? plinthMat : stoneMat);
        dome.rotation.y = Math.PI / 4;
        dome.position.set(0, 2.75 + idx * 0.36, 1.45);
        root.add(dome);
      });

      const doorGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.9, 1.3),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 1.75 })
      );
      doorGlow.position.set(0, 1.5, 0.92);
      root.add(doorGlow);

      const stambhLampMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfbbf24,
        emissiveIntensity: 1.65,
        roughness: 0.2,
      });
      for (const sx of [-4.4, -2.9, 2.9, 4.4]) {
        const stambh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.4, 8), stoneMat);
        stambh.position.set(sx, 1.2, 1.8);
        root.add(stambh);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), stambhLampMat);
        lamp.position.set(sx, 2.52, 1.8);
        root.add(lamp);
      }

      // Low-count InstancedMesh for 10 Floating Glowing Diyas on the Ghat Waters
      const diyaCount = 10;
      const diyaInst = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.13, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 2.1, roughness: 0.15 }),
        diyaCount
      );
      const dummy = new THREE.Object3D();
      instancedDiyaSeeds = [];
      for (let d = 0; d < diyaCount; d++) {
        const dx = -7.5 + d * 1.65;
        const dz = 6.2 + (d % 2) * 1.1;
        const dy = -0.44;
        instancedDiyaSeeds.push({ x: dx, baseY: dy, z: dz, phase: d * 0.9 });
        dummy.position.set(dx, dy, dz);
        dummy.updateMatrix();
        diyaInst.setMatrixAt(d, dummy.matrix);
      }
      diyaInst.instanceMatrix.needsUpdate = true;
      diyaInst.userData = { instancedDiyas: true };
      animatedLandmarks.push(diyaInst);
      root.add(diyaInst);
      enableShadowHierarchy(root, true, true);
      return root;
    }

    if (landmarkType === 'eiffel') {
      const ironMat = new THREE.MeshStandardMaterial({
        color: 0x475569,
        roughnessMap: pbr.metalRoughness,
        roughness: 0.42,
        metalness: 0.78,
        flatShading: true,
      });
      const deckGoldMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.25,
        metalness: 0.75,
        roughness: 0.25,
      });
      const towerGlow = new THREE.PointLight(0xfbbf24, 3.8, 24);
      towerGlow.position.set(0, 5.2, 0.8);
      root.add(towerGlow);

      const plaza = new THREE.Mesh(
        new THREE.BoxGeometry(10, 0.18, 7.5),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughnessMap: pbr.stoneRoughness, roughness: 0.82 })
      );
      plaza.position.y = 0.09;
      root.add(plaza);
      for (const gx of [-6.8, 6.8]) {
        const lawn = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.15, 7.0), new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.9 }));
        lawn.position.set(gx, 0.08, 0);
        root.add(lawn);
      }

      const legOffsets = [[-1.95, -1.95], [1.95, -1.95], [-1.95, 1.95], [1.95, 1.95]];
      legOffsets.forEach(([lx, lz]) => {
        const p1 = new THREE.Vector3(lx, 0.18, lz);
        const p2 = new THREE.Vector3(lx * 0.52, 3.1, lz * 0.52);
        const dir = p2.clone().sub(p1);
        const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, dir.length(), 8), ironMat);
        leg1.position.copy(p1).addScaledVector(dir, 0.5);
        leg1.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        root.add(leg1);

        const p3 = new THREE.Vector3(lx * 0.25, 5.8, lz * 0.25);
        const dir2 = p3.clone().sub(p2);
        const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, dir2.length(), 8), ironMat);
        leg2.position.copy(p2).addScaledVector(dir2, 0.5);
        leg2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir2.clone().normalize());
        root.add(leg2);
      });

      // Decorative arch spans & crisscross braces between base piers
      [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach((rotY) => {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 6, 16, Math.PI), ironMat);
        arch.position.set(Math.sin(rotY) * 1.4, 0.45, Math.cos(rotY) * 1.4);
        arch.rotation.y = rotY;
        root.add(arch);
      });

      const deck1 = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.28, 2.7), deckGoldMat);
      deck1.position.y = 3.15;
      root.add(deck1);
      const deck2 = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.24, 1.55), deckGoldMat);
      deck2.position.y = 5.85;
      root.add(deck2);

      const upperSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.65, 3.6, 8), ironMat);
      upperSpire.position.y = 7.75;
      root.add(upperSpire);

      const beaconOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 2.1 })
      );
      beaconOrb.position.y = 9.9;
      beaconOrb.userData = { pulseBeacon: true };
      animatedLandmarks.push(beaconOrb);
      root.add(beaconOrb);

      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.9, 6), goldMat);
      antenna.position.y = 10.2;
      root.add(antenna);

      const bridgeDeck = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.22, 6.2),
        new THREE.MeshStandardMaterial({ color: 0x64748b, bumpMap: pbr.stoneBump, bumpScale: 0.05, roughness: 0.6 })
      );
      bridgeDeck.position.set(0, 0.35, 6.8);
      root.add(bridgeDeck);
      enableShadowHierarchy(root, true, true);
      return root;
    }

    if (landmarkType === 'london') {
      const stoneMat = new THREE.MeshStandardMaterial({
        color: 0xd6d3d1,
        bumpMap: pbr.stoneBump,
        bumpScale: 0.07,
        roughnessMap: pbr.stoneRoughness,
        roughness: 0.65,
        flatShading: true,
      });
      const slateMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughnessMap: pbr.metalRoughness,
        roughness: 0.45,
        metalness: 0.48,
        flatShading: true,
      });
      const bridgeBlue = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.65 });
      const warmGlow = new THREE.PointLight(0xfef08a, 3.4, 24);
      warmGlow.position.set(-4.2, 5.5, 0.5);
      root.add(warmGlow);

      const westWing = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.45, 2.2), stoneMat);
      westWing.position.set(-6.4, 0.72, -1.2);
      root.add(westWing);

      const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.2, 1.5), stoneMat);
      shaft.position.set(-4.2, 3.1, -1.2);
      root.add(shaft);

      const clockHousing = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.45, 1.72), stoneMat);
      clockHousing.position.set(-4.2, 6.1, -1.2);
      root.add(clockHousing);

      const clockFaceMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfef08a,
        emissiveIntensity: 1.6,
        roughness: 0.25,
      });
      [
        [0, 0, 0.88, 0],
        [0, 0, -0.88, Math.PI],
        [0.88, 0, 0, Math.PI / 2],
        [-0.88, 0, 0, -Math.PI / 2],
      ].forEach(([ox, oy, oz, ry]) => {
        const dial = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), clockFaceMat);
        dial.position.set(-4.2 + ox, 6.1 + oy, -1.2 + oz);
        dial.rotation.y = ry;
        root.add(dial);
      });

      const spireRoof = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.4, 4), slateMat);
      spireRoof.rotation.y = Math.PI / 4;
      spireRoof.position.set(-4.2, 7.95, -1.2);
      root.add(spireRoof);

      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(0.8, 3.75, -2.5);
      const wheelRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.85, 0.11, 10, 44),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.5, roughness: 0.2 })
      );
      wheelPivot.add(wheelRing);

      // Low-count InstancedMesh for 12 London Eye passenger pods
      const podCount = 12;
      const podsInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.18, 10, 10), goldMat, podCount);
      const podDummy = new THREE.Object3D();
      for (let i = 0; i < podCount; i++) {
        const ang = (i / podCount) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 5.6, 6), stoneMat);
        spoke.rotation.z = ang;
        wheelPivot.add(spoke);
        podDummy.position.set(Math.cos(ang) * 2.85, Math.sin(ang) * 2.85, 0);
        podDummy.updateMatrix();
        podsInst.setMatrixAt(i, podDummy.matrix);
      }
      podsInst.instanceMatrix.needsUpdate = true;
      wheelPivot.add(podsInst);
      wheelPivot.userData = { ferrisSpin: true };
      animatedLandmarks.push(wheelPivot);
      root.add(wheelPivot);

      const support1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 4.1, 8), slateMat);
      support1.position.set(0.8, 1.9, -1.8);
      support1.rotation.x = 0.22;
      root.add(support1);

      for (const tx of [3.0, 6.8]) {
        const tBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.2, 1.1), stoneMat);
        tBase.position.set(tx, 1.2, 6.2);
        root.add(tBase);
        const tRoof = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.25, 4), bridgeBlue);
        tRoof.rotation.y = Math.PI / 4;
        tRoof.position.set(tx, 3.4, 6.2);
        root.add(tRoof);
      }
      const skywalk = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.22, 0.6), bridgeBlue);
      skywalk.position.set(4.9, 2.55, 6.2);
      root.add(skywalk);
      const roadway = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.2, 1.1), stoneMat);
      roadway.position.set(4.9, 0.55, 6.2);
      root.add(roadway);

      enableShadowHierarchy(root, true, true);
      return root;
    }

    if (landmarkType === 'skyline') {
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x0ea5e9,
        emissive: 0x1e3a8a,
        emissiveIntensity: 0.5,
        roughness: 0.12,
        metalness: 0.88,
        clearcoat: 1.0,
        flatShading: true,
      });
      const towerLight = new THREE.PointLight(0x38bdf8, 3.5, 24);
      towerLight.position.set(0, 6.5, 1.5);
      root.add(towerLight);

      const tiers = [
        [2.6, 1.4], [2.15, 1.6], [1.75, 1.5], [1.38, 1.5], [1.02, 1.4], [0.68, 1.4], [0.38, 1.3],
      ];
      let curY = 0;
      tiers.forEach(([w, h], idx) => {
        const blk = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.42, w * 0.52, h, 6), idx % 2 === 0 ? glassMat : goldMat);
        blk.position.set(0, curY + h * 0.5, -0.8);
        curY += h * 0.85;
        root.add(blk);
      });
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.14, 1.8, 6),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.95 })
      );
      spire.position.set(0, curY + 0.9, -0.8);
      root.add(spire);

      // Flanking skyscrapers with emissive lit window texture map
      [
        [-4.5, 4.2, -1.2, 0x6366f1],
        [-2.6, 5.4, 0.4, 0x22d3ee],
        [2.8, 5.0, 0.2, 0xa855f7],
        [4.8, 3.8, -1.4, 0x38bdf8],
      ].forEach(([bx, bh, bz, col]) => {
        const bldg = new THREE.Mesh(
          new THREE.BoxGeometry(1.35, bh, 1.35),
          new THREE.MeshPhysicalMaterial({
            color: col,
            emissive: 0xffffff,
            emissiveMap: pbr.skylineWindowsEmissive,
            emissiveIntensity: 1.5,
            roughness: 0.18,
            metalness: 0.82,
            clearcoat: 0.75,
          })
        );
        bldg.position.set(bx, bh * 0.5, bz);
        root.add(bldg);
      });

      const yacht = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.35, 0.55),
        new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, clearcoat: 0.9, roughness: 0.2 })
      );
      yacht.position.set(-2.5, -0.35, 6.8);
      yacht.userData = { floatBaseY: -0.35, phase: 1.2 };
      animatedLandmarks.push(yacht);
      root.add(yacht);
      enableShadowHierarchy(root, true, true);
      return root;
    }

    if (landmarkType === 'palace') {
      const palaceMat = new THREE.MeshStandardMaterial({
        color: 0xf4a261,
        bumpMap: pbr.stoneBump,
        bumpScale: 0.08,
        roughnessMap: pbr.stoneRoughness,
        roughness: 0.62,
        flatShading: true,
      });
      const domeMat = new THREE.MeshPhysicalMaterial({
        color: 0xfef3c7,
        roughness: 0.28,
        clearcoat: 0.35,
        flatShading: true,
      });
      const warmGlow = new THREE.PointLight(0xfbbf24, 3.2, 22);
      warmGlow.position.set(0, 3.4, 2.0);
      root.add(warmGlow);

      const mainWall = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.5, 2.6), palaceMat);
      mainWall.position.set(0, 1.25, -1.4);
      root.add(mainWall);

      const upperPavilion = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.35, 2.1), palaceMat);
      upperPavilion.position.set(0, 3.1, -1.4);
      root.add(upperPavilion);

      // Sculpted Lathe onion dome profile for Rajput chhatris
      const chhatriPts = [
        new THREE.Vector2(0.85, 0.0),
        new THREE.Vector2(0.95, 0.22),
        new THREE.Vector2(0.82, 0.55),
        new THREE.Vector2(0.45, 0.85),
        new THREE.Vector2(0.0, 1.0),
      ];
      const chhatriGeo = new THREE.LatheGeometry(chhatriPts, 14);

      [-3.1, -1.4, 0, 1.4, 3.1].forEach((dx, i) => {
        const yBase = Math.abs(dx) < 2 ? 3.8 : 2.52;
        const r = i === 2 ? 0.86 : 0.6;
        const dome = new THREE.Mesh(chhatriGeo, domeMat);
        dome.scale.setScalar(r);
        dome.position.set(dx, yBase, -1.4);
        root.add(dome);
        const topCone = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 8), goldMat);
        topCone.position.set(dx, yBase + r * 1.15, -1.4);
        root.add(topCone);
      });

      for (const bx of [-4.4, 4.4]) {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 3.2, 8), palaceMat);
        tower.position.set(bx, 1.6, -0.8);
        root.add(tower);
        const cap = new THREE.Mesh(chhatriGeo, domeMat);
        cap.scale.setScalar(0.78);
        cap.position.set(bx, 3.2, -0.8);
        root.add(cap);
      }

      const arch = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.5, 0.2),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xfbbf24, emissiveIntensity: 1.55 })
      );
      arch.position.set(0, 0.85, -0.05);
      root.add(arch);

      const lakeDeck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 2.2), domeMat);
      lakeDeck.position.set(2.2, -0.15, 6.8);
      root.add(lakeDeck);
      const lakeDome = new THREE.Mesh(chhatriGeo, goldMat);
      lakeDome.scale.setScalar(0.72);
      lakeDome.position.set(2.2, 0.3, 6.8);
      root.add(lakeDome);
      enableShadowHierarchy(root, true, true);
      return root;
    }

    if (landmarkType === 'coastal') {
      const trunkMat = new THREE.MeshStandardMaterial({
        color: 0x92400e,
        roughnessMap: pbr.woodRoughness,
        roughness: 0.9,
        flatShading: true,
      });
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.65, flatShading: true });

      [
        [-5.2, -1.8, 0.28],
        [-3.4, 0.4, -0.22],
        [-1.2, -2.4, 0.2],
        [4.2, -1.6, -0.26],
        [5.8, 0.2, 0.24],
      ].forEach(([px, pz, tilt]) => {
        const palm = new THREE.Group();
        palm.position.set(px, 0, pz);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 3.3, 7), trunkMat);
        trunk.position.y = 1.6;
        trunk.rotation.z = tilt;
        palm.add(trunk);

        const crown = new THREE.Group();
        crown.position.set(-Math.sin(tilt) * 1.5, 3.1, 0);
        for (let f = 0; f < 6; f++) {
          const frond = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.5, 5), leafMat);
          frond.rotation.z = Math.PI * 0.42;
          frond.rotation.y = (f / 6) * Math.PI * 2;
          crown.add(frond);
        }
        palm.add(crown);
        root.add(palm);
      });

      // Low-count InstancedMesh for 8 coastal shore rocks
      const rockInst = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(0.38, 0),
        new THREE.MeshStandardMaterial({ color: 0x64748b, bumpMap: pbr.stoneBump, bumpScale: 0.1, roughness: 0.85, flatShading: true }),
        8
      );
      const rDummy = new THREE.Object3D();
      [[-6.5, 3.4], [-4.8, 3.9], [-2.1, 3.6], [0.4, 4.1], [2.8, 3.7], [5.4, 3.5], [-7.8, 4.3], [6.9, 4.1]].forEach(([rx, rz], i) => {
        rDummy.position.set(rx, -0.32, rz);
        rDummy.scale.set(1 + (i % 3) * 0.28, 0.65, 0.9);
        rDummy.rotation.y = i * 0.9;
        rDummy.updateMatrix();
        rockInst.setMatrixAt(i, rDummy.matrix);
      });
      rockInst.instanceMatrix.needsUpdate = true;
      root.add(rockInst);

      const lhBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.75, 4.6, 14),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, bumpMap: pbr.stoneBump, bumpScale: 0.04, roughness: 0.58 })
      );
      lhBase.position.set(1.5, 2.3, -1.5);
      root.add(lhBase);
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.64, 1.2, 14), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }));
      stripe.position.set(1.5, 2.0, -1.5);
      root.add(stripe);
      const lantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 2.3 })
      );
      lantern.position.set(1.5, 4.85, -1.5);
      lantern.userData = { pulseBeacon: true };
      animatedLandmarks.push(lantern);
      root.add(lantern);

      [-4.2, -2.5].forEach((cx, idx) => {
        const hut = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 1.1), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.75 }));
        hut.position.set(cx, 0.37, 0.8);
        root.add(hut);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.65, 4), new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xf97316 : 0x06b6d4, roughness: 0.65 }));
        roof.rotation.y = Math.PI / 4;
        roof.position.set(cx, 1.05, 0.8);
        root.add(roof);
      });

      [-2.8, 3.4].forEach((bx, idx) => {
        const boat = new THREE.Group();
        boat.position.set(bx, -0.25, 6.2 + idx * 0.9);
        const hull = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.32, 0.55), trunkMat);
        const sail = new THREE.Mesh(
          new THREE.ConeGeometry(0.65, 1.6, 3),
          new THREE.MeshPhysicalMaterial({ color: idx === 0 ? 0xf8fafc : 0x38bdf8, roughness: 0.45, clearcoat: 0.25 })
        );
        sail.position.y = 0.95;
        boat.add(hull, sail);
        boat.userData = { floatBaseY: -0.25, phase: idx * 2.1 };
        animatedLandmarks.push(boat);
        root.add(boat);
      });
      enableShadowHierarchy(root, true, true);
      return root;
    }

    if (landmarkType === 'waterfall') {
      const fallGroup = new THREE.Group();
      const foamMat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.15,
        transparent: true,
        opacity: 0.78,
      });
      [-2.1, -0.4, 1.4].forEach((wx, idx) => {
        const w = idx === 1 ? 2.4 : 1.35;
        // Animated cascading GLSL waterfall shader plane
        const wfMat = createWaterfallCurtainMaterial();
        waterfallMaterials.push(wfMat);
        const curtain = new THREE.Mesh(new THREE.PlaneGeometry(w, 4.45, 8, 16), wfMat);
        curtain.position.set(wx, 1.48, 0.72);
        fallGroup.add(curtain);

        const splash = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.72, w * 0.95, 0.35, 14), foamMat);
        splash.position.set(wx, -0.45, 1.15);
        splash.userData = { pulseBeacon: true };
        animatedLandmarks.push(splash);
        fallGroup.add(splash);
      });
      const woodBridgeMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughnessMap: pbr.woodRoughness, roughness: 0.85 });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.18, 0.9), woodBridgeMat);
      bridge.position.set(0, 0.35, 4.4);
      fallGroup.add(bridge);
      for (const px of [-4.5, 4.5]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.8, 8), woodBridgeMat);
        post.position.set(px, 0.85, 4.4);
        fallGroup.add(post);
      }
      root.add(fallGroup);
      enableShadowHierarchy(root, true, true);
      return root;
    }

    if (landmarkType === 'desert') {
      const tentMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78, flatShading: true });
      const stripeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7, flatShading: true });
      const fireLight = new THREE.PointLight(0xf97316, 4.2, 20);
      fireLight.position.set(0, 1.2, 2.2);
      root.add(fireLight);

      [[-3.2, -0.5], [0, -1.6], [3.2, -0.5]].forEach(([tx, tz]) => {
        const tent = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.8, 4), tentMat);
        tent.rotation.y = Math.PI / 4;
        tent.position.set(tx, 0.85, tz);
        root.add(tent);
        const crest = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.55, 4), stripeMat);
        crest.rotation.y = Math.PI / 4;
        crest.position.set(tx, 1.65, tz);
        root.add(crest);
      });

      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.95, 7),
        new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xfb923c, emissiveIntensity: 2.2 })
      );
      flame.position.set(0, 0.48, 2.2);
      flame.userData = { pulseBeacon: true };
      animatedLandmarks.push(flame);
      root.add(flame);

      const trunkM = new THREE.MeshStandardMaterial({ color: 0x78350f, roughnessMap: pbr.woodRoughness, roughness: 0.88 });
      const palmM = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.72, flatShading: true });
      [[-4.8, 2.5], [4.9, 2.4]].forEach(([px, pz]) => {
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 2.9, 7), trunkM);
        tr.position.set(px, 1.45, pz);
        root.add(tr);
        const cr = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.9, 6), palmM);
        cr.position.set(px, 3.0, pz);
        root.add(cr);
      });
      enableShadowHierarchy(root, true, true);
      return root;
    }

    if (landmarkType === 'jungle') {
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughnessMap: pbr.woodRoughness, roughness: 0.85, flatShading: true });
      const canopyMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78, flatShading: true });
      const brightCanopyMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.78, flatShading: true });
      const campGlow = new THREE.PointLight(0xfbbf24, 3.0, 16);
      campGlow.position.set(0, 3.4, -0.5);
      root.add(campGlow);

      for (const [lx, lz] of [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 3.6, 6), woodMat);
        leg.position.set(lx, 1.8, lz);
        root.add(leg);
      }
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 2.4), woodMat);
      deck.position.set(0, 3.2, 0);
      root.add(deck);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.1, 4), new THREE.MeshStandardMaterial({ color: 0xd97706, flatShading: true }));
      roof.rotation.y = Math.PI / 4;
      roof.position.set(0, 4.6, 0);
      root.add(roof);

      [[-4.2, -1.6, 1.3], [-2.8, 1.2, 1.0], [3.6, -1.4, 1.4], [5.1, 0.8, 1.1], [-5.6, 0.4, 1.15], [2.4, 1.9, 0.95]].forEach(([tx, tz, s], idx) => {
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 2.2 * s, 7), woodMat);
        tr.position.set(tx, 1.1 * s, tz);
        root.add(tr);
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25 * s, 0), idx % 2 === 0 ? canopyMat : brightCanopyMat);
        crown.position.set(tx, 2.45 * s, tz);
        root.add(crown);
      });
      enableShadowHierarchy(root, true, true);
      return root;
    }

    if (landmarkType === 'monument') {
      const marbleMat = new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        bumpMap: pbr.stoneBump,
        bumpScale: 0.03,
        roughness: 0.22,
        metalness: 0.08,
        clearcoat: 0.35,
        flatShading: true,
      });
      const plinthMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, bumpMap: pbr.stoneBump, bumpScale: 0.05, roughness: 0.4, flatShading: true });
      const poolGlow = new THREE.PointLight(0xfef08a, 3.2, 20);
      poolGlow.position.set(0, 4.2, 1.6);
      root.add(poolGlow);

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 5.8), plinthMat);
      plinth.position.set(0, 0.27, -1.2);
      root.add(plinth);

      const mainCube = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 3.4), marbleMat);
      mainCube.position.set(0, 1.75, -1.2);
      root.add(mainCube);

      const archPortal = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 1.75, 0.22),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xfbbf24, emissiveIntensity: 1.55 })
      );
      archPortal.position.set(0, 1.5, 0.52);
      root.add(archPortal);

      // Sculpted LatheGeometry true Mughal onion dome
      const onionPts = [
        new THREE.Vector2(1.18, 0.0),
        new THREE.Vector2(1.25, 0.32),
        new THREE.Vector2(1.44, 0.78),
        new THREE.Vector2(1.36, 1.25),
        new THREE.Vector2(0.95, 1.75),
        new THREE.Vector2(0.32, 2.15),
        new THREE.Vector2(0.0, 2.32),
      ];
      const dome = new THREE.Mesh(new THREE.LatheGeometry(onionPts, 20), marbleMat);
      dome.position.set(0, 2.95, -1.2);
      root.add(dome);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 8), goldMat);
      finial.position.set(0, 5.65, -1.2);
      root.add(finial);

      [[-2.9, -3.5], [2.9, -3.5], [-2.9, 1.1], [2.9, 1.1]].forEach(([mx, mz]) => {
        const minar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 3.6, 12), marbleMat);
        minar.position.set(mx, 2.3, mz);
        root.add(minar);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), goldMat);
        cap.position.set(mx, 4.2, mz);
        root.add(cap);
      });

      const pool = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.14, 5.8),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65, roughness: 0.08, clearcoat: 1.0 })
      );
      pool.position.set(0, 0.08, 4.8);
      root.add(pool);
      enableShadowHierarchy(root, true, true);
      return root;
    }

    if (landmarkType === 'lake') {
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughnessMap: pbr.woodRoughness, roughness: 0.78 });
      const cabinMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 });
      const lanternLight = new THREE.PointLight(0xfbbf24, 2.8, 16);
      lanternLight.position.set(0, 2.4, 2.5);
      root.add(lanternLight);

      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 5.4), woodMat);
      pier.position.set(-1.5, -0.1, 1.8);
      root.add(pier);

      const boat = new THREE.Group();
      boat.position.set(1.2, -0.35, 3.6);
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 1.05), woodMat);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.8, 0.82), cabinMat);
      cabin.position.set(0, 0.55, 0);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.45, 4), new THREE.MeshStandardMaterial({ color: 0xf43f5e }));
      canopy.rotation.y = Math.PI / 4;
      canopy.position.set(0, 1.15, 0);
      boat.add(hull, cabin, canopy);
      boat.userData = { floatBaseY: -0.35, phase: 0.8 };
      animatedLandmarks.push(boat);
      root.add(boat);
      enableShadowHierarchy(root, true, true);
      return root;
    }

    if (landmarkType === 'hilltown') {
      const archStone = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, bumpMap: pbr.stoneBump, bumpScale: 0.06, roughness: 0.7, flatShading: true });
      const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.35, 1.25), archStone);
      bridgeDeck.position.set(0, 2.6, 0.2);
      root.add(bridgeDeck);
      for (const px of [-4.5, -1.5, 1.5, 4.5]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.8, 1.0), archStone);
        pier.position.set(px, 1.2, 0.2);
        root.add(pier);
      }
      const train = new THREE.Group();
      train.position.set(-1.5, 3.05, 0.2);
      const engine = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.65, 0.75),
        new THREE.MeshPhysicalMaterial({ color: 0x2563eb, clearcoat: 0.7, roughness: 0.25 })
      );
      const coach1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.58, 0.72), new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35 }));
      coach1.position.x = -1.75;
      train.add(engine, coach1);
      root.add(train);

      [[-4.2, -2.5], [4.0, -2.2]].forEach(([cx, cz]) => {
        const cottage = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.4), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 }));
        cottage.position.set(cx, 1.65, cz);
        root.add(cottage);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.85, 4), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 }));
        roof.rotation.y = Math.PI / 4;
        roof.position.set(cx, 2.55, cz);
        root.add(roof);
      });
      enableShadowHierarchy(root, true, true);
      return root;
    }

    if (landmarkType === 'riverfront') {
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, bumpMap: pbr.stoneBump, bumpScale: 0.06, roughness: 0.6 });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.28, 9.2), stoneMat);
      bridge.position.set(0, 0.75, 5.2);
      root.add(bridge);

      // Low-count InstancedMesh for 8 promenade lampposts + HDR bulbs
      const lampXs = [-5.2, -2.6, 2.6, 5.2];
      const postInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.1, 1.8, 6), stoneMat, lampXs.length);
      const bulbInst = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.18, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 1.85 }),
        lampXs.length
      );
      const lDummy = new THREE.Object3D();
      lampXs.forEach((sx, idx) => {
        lDummy.position.set(sx, 0.9, 1.6);
        lDummy.updateMatrix();
        postInst.setMatrixAt(idx, lDummy.matrix);
        lDummy.position.set(sx, 1.9, 1.6);
        lDummy.updateMatrix();
        bulbInst.setMatrixAt(idx, lDummy.matrix);
      });
      postInst.instanceMatrix.needsUpdate = true;
      bulbInst.instanceMatrix.needsUpdate = true;
      root.add(postInst, bulbInst);

      const ferry = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.38, 0.65),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, clearcoat: 0.75, roughness: 0.25 })
      );
      ferry.position.set(3.2, -0.35, 5.4);
      ferry.userData = { floatBaseY: -0.35, phase: 1.5 };
      animatedLandmarks.push(ferry);
      root.add(ferry);
      enableShadowHierarchy(root, true, true);
      return root;
    }

    // 'plain' — Flat Town Square Gazebo & Park Horizon (NO false mountains!)
    const gazeboMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, bumpMap: pbr.stoneBump, bumpScale: 0.04, roughness: 0.45, flatShading: true });
    const plazaFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.4, 0.22, 20),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughnessMap: pbr.stoneRoughness, roughness: 0.8 })
    );
    plazaFloor.position.y = 0.11;
    root.add(plazaFloor);
    const towerClock = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6, 1.1), gazeboMat);
    towerClock.position.set(0, 1.9, -0.5);
    root.add(towerClock);
    const domeCap = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.15, 4), goldMat);
    domeCap.rotation.y = Math.PI / 4;
    domeCap.position.set(0, 4.25, -0.5);
    root.add(domeCap);
    for (const [bx, bz] of [[-4.8, 0.8], [4.8, 0.8], [-3.2, -2.8], [3.2, -2.8]]) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.2, 6), new THREE.MeshStandardMaterial({ color: 0x78350f, roughnessMap: pbr.woodRoughness }));
      tr.position.set(bx, 0.6, bz);
      root.add(tr);
      const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), new THREE.MeshStandardMaterial({ color: 0x10b981, flatShading: true }));
      lf.position.set(bx, 1.8, bz);
      root.add(lf);
    }
    enableShadowHierarchy(root, true, true);
    return root;
  }

  function clearTerrainGroup() {
    while (terrainGroup.children.length > 0) {
      const child = terrainGroup.children[0];
      terrainGroup.remove(child);
      child.traverse?.((node) => {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          if (Array.isArray(node.material)) {
            node.material.forEach((m) => {
              if (m.map) m.map.dispose();
              m.dispose();
            });
          } else {
            if (node.material.map) node.material.map.dispose();
            node.material.dispose();
          }
        }
      });
    }
    pinOverlay.innerHTML = '';
    beacons = [];
    pinItems = [];
    animatedLandmarks = [];
    waterfallMaterials = [];
    instancedDiyaSeeds = [];
    waterMesh = null;
    routeCurve = null;
    routeVehicleSegments = [];
    routeCorridorMeshes = { terrainMesh: null, gridMesh: null, rawHeights: null, corridorGeo: null };
  }

  function createCorridorRoadTexture(landmarkType) {
    const W = 1024;
    const H = 1024;
    const cvs = document.createElement('canvas');
    cvs.width = W;
    cvs.height = H;
    const ctx = cvs.getContext('2d');

    // Gradual gradient from foreground valley roads/plains -> elevated scenic destination horizon
    const bgGrad = ctx.createLinearGradient(0, H, 0, 0);
    if (landmarkType === 'coastal') {
      bgGrad.addColorStop(0, '#142238');
      bgGrad.addColorStop(0.58, '#19354d');
      bgGrad.addColorStop(0.82, '#0d4f6b');
      bgGrad.addColorStop(1, '#082f49');
    } else if (landmarkType === 'desert' || landmarkType === 'temple' || landmarkType === 'palace') {
      bgGrad.addColorStop(0, '#172033');
      bgGrad.addColorStop(0.55, '#2b2938');
      bgGrad.addColorStop(0.82, '#5c3c24');
      bgGrad.addColorStop(1, '#784824');
    } else {
      bgGrad.addColorStop(0, '#162133');
      bgGrad.addColorStop(0.5, '#1d2d44');
      bgGrad.addColorStop(0.75, '#3b4d68');
      bgGrad.addColorStop(1, '#94a3b8');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle regional highway grid & district borders across foreground plains (bottom 65%)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.17)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 42; i++) {
      const yBase = H * (0.42 + (i / 42) * 0.58);
      ctx.beginPath();
      ctx.moveTo(0, yBase + Math.sin(i * 1.9) * 38);
      ctx.bezierCurveTo(W * 0.3, yBase - Math.cos(i) * 45, W * 0.7, yBase + Math.sin(i * 0.7) * 52, W, yBase - Math.sin(i) * 30);
      ctx.stroke();
    }
    for (let j = 0; j < 26; j++) {
      const xBase = W * (j / 26);
      ctx.beginPath();
      ctx.moveTo(xBase + Math.cos(j) * 28, H * 0.42);
      ctx.bezierCurveTo(xBase - 35, H * 0.65, xBase + 40, H * 0.85, xBase - 18, H);
      ctx.stroke();
    }

    // Highlighted regional border contour line
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.62);
    ctx.bezierCurveTo(W * 0.28, H * 0.54, W * 0.66, H * 0.68, W, H * 0.56);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function sampleCorridorRelief(x, z, landmarkType) {
    // Smooth transition: rolling valley plains near Origin (z > 2), dramatic terrain rising near Destination (z < -1.5)
    const riseBlend = THREE.MathUtils.smoothstep(-z, -1.0, 14.5);
    const plainRipple = noise2(x * 0.16 + 2.1, z * 0.16 - 1.3) * 0.42;
    let peakBoost = 0;
    if (landmarkType === 'alpine' || landmarkType === 'waterfall' || landmarkType === 'hilltown') {
      const ridge = ridgedFbm(x * 0.17 + 4.3, z * 0.17 - 2.2, 5) * 6.4;
      const saddle = Math.exp(-((x - 1.8) * (x - 1.8) + (z + 6.4) * (z + 6.4)) / 18);
      peakBoost = ridge * (1 - saddle * 0.58) + 1.1;
    } else if (landmarkType === 'coastal') {
      peakBoost = z < -9.5 ? 0.15 : ridgedFbm(x * 0.16, z * 0.16, 3) * 2.2;
    } else if (landmarkType === 'desert') {
      peakBoost = Math.sin(x * 0.25 + z * 0.15) * 0.95 + ridgedFbm(x * 0.13, z * 0.13, 3) * 2.4;
    } else {
      peakBoost = ridgedFbm(x * 0.15 + 1.2, z * 0.15, 3) * 3.1;
    }
    return 0.22 + plainRipple * (1 - riseBlend * 0.65) + peakBoost * riseBlend;
  }

  function projectGeoPointsToCorridor(geoPoints, fromCoord, toCoord, originPt, destPt) {
    if (!Array.isArray(geoPoints) || geoPoints.length < 2) {
      return [
        [originPt.x, originPt.z],
        [originPt.x + 2.6, 5.4],
        [originPt.x - 1.6, 1.4],
        [destPt.x + 1.8, -2.5],
        [destPt.x, destPt.z],
      ];
    }
    const dLat = toCoord.lat - fromCoord.lat || 0.001;
    const dLon = toCoord.lon - fromCoord.lon || 0.001;
    const scaleLen = Math.hypot(dLon, dLat) || 0.01;
    const ux = dLon / scaleLen;
    const uy = dLat / scaleLen;
    const vx = -uy;
    const vy = ux;

    return geoPoints.map(([lat, lon], idx) => {
      if (idx === 0) return [originPt.x, originPt.z];
      if (idx === geoPoints.length - 1) return [destPt.x, destPt.z];
      const rx = lon - fromCoord.lon;
      const ry = lat - fromCoord.lat;
      const along = Math.max(0, Math.min(1, (rx * ux + ry * uy) / scaleLen));
      const perpNorm = (rx * vx + ry * vy) / scaleLen;
      const lateralClamp = Math.max(-7.5, Math.min(7.5, perpNorm * 14.0));
      const x = THREE.MathUtils.lerp(originPt.x, destPt.x, along) + lateralClamp;
      const z = THREE.MathUtils.lerp(originPt.z, destPt.z, along);
      return [x, z];
    });
  }

  function syncTerrainStepControlsUI() {
    const isRoute = viewMode === 'route';
    document.getElementById('terrainRouteSidebar')?.classList.toggle('hidden', !isRoute);
    document.getElementById('terrainRouteSidebar')?.classList.toggle('sm:flex', isRoute);
    document.getElementById('terrainRouteStatsPill')?.classList.toggle('hidden', !isRoute);
    document.getElementById('terrainRouteRightHud')?.classList.toggle('hidden', !isRoute);
    document.getElementById('terrainFloatingNextWrap')?.classList.toggle('hidden', !isRoute);
    document.getElementById('terrainDayButtons')?.classList.toggle('hidden', isRoute);
    document.getElementById('terrainDayButtons')?.classList.toggle('flex', !isRoute);
    document.getElementById('terrainDayHudCard')?.classList.toggle('hidden', isRoute);

    const step1Btn = document.getElementById('terrainStep1Btn');
    const nextBtn = document.getElementById('terrainNextStepBtn');
    const nextLabel = document.getElementById('terrainNextStepLabel');
    if (step1Btn) {
      step1Btn.className = isRoute
        ? 'px-3 py-1.5 rounded-xl bg-cyan-500/25 border border-cyan-400/60 text-cyan-200 text-xs font-bold flex items-center gap-1.5 transition'
        : 'px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition';
    }
    if (nextBtn && nextLabel) {
      nextLabel.innerText = isRoute ? 'Next: Destination 3D' : '2. Destination 3D ✓';
      nextBtn.className = isRoute
        ? 'btn-gradient px-3.5 py-1.5 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 shadow-lg transition'
        : 'px-3.5 py-1.5 rounded-xl bg-indigo-600/80 border border-cyan-400/50 text-white text-xs font-bold flex items-center gap-1.5 transition';
    }
  }

  function applyCorridorLayerStates() {
    if (viewMode !== 'route') return;
    const { terrainMesh, gridMesh, rawHeights, corridorGeo } = routeCorridorMeshes;
    if (corridorGeo && rawHeights) {
      const pos = corridorGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        pos.setY(i, layerState.terrain ? rawHeights[i] : 0.22);
      }
      pos.needsUpdate = true;
      corridorGeo.computeVertexNormals();
      if (terrainMesh) terrainMesh.geometry.computeVertexNormals();
    }
    if (gridMesh) {
      gridMesh.visible = Boolean(layerState.elevation);
      if (gridMesh.geometry && rawHeights) {
        const gPos = gridMesh.geometry.attributes.position;
        for (let i = 0; i < gPos.count; i++) {
          gPos.setY(i, (layerState.terrain ? rawHeights[i] : 0.22) + 0.04);
        }
        gPos.needsUpdate = true;
      }
    }
    atmosphereSystem.points.visible = Boolean(layerState.fx);
    vehicleWake.points.visible = Boolean(layerState.fx);
    bloomPipeline.bloomPass.strength = layerState.fx ? 0.42 : 0.0;
    pinItems.forEach((p) => {
      if (p.kind === 'weather') {
        p.el.dataset.layerHidden = layerState.weather ? '0' : '1';
      }
    });
  }

  function buildJourneyRouteScene(tripKey, customTitle, customTripData) {
    clearTerrainGroup();
    viewMode = 'route';
    syncTerrainStepControlsUI();

    const destKey = customTripData?.to?.key || tripKey || 'manali';
    const destObj = customTripData?.to || DESTINATIONS[destKey] || DESTINATIONS.manali || { name: 'Manali', lat: 32.2432, lon: 77.1892 };
    const fromObj =
      customTripData?.from && customTripData.from.name && customTripData.from.name !== 'Your City'
        ? customTripData.from
        : { key: 'origin', name: 'New Delhi', lat: 28.6139, lon: 77.209 };

    const landmarkType = getLandmarkForDestination(destKey, customTripData);
    const destLabel = destObj.name || 'Destination';
    const originLabel = fromObj.name || 'Origin';

    const titleEl = document.getElementById('terrainModalTitle');
    const subEl = document.getElementById('terrainModalSub');
    if (titleEl) titleEl.innerText = customTitle || `${originLabel} → ${destLabel} • Live 3D Journey Route`;
    if (subEl) subEl.innerText = `Step 1: ${originLabel} → ${destLabel} Corridor • Drag to orbit • Click "Next" for ${destLabel} 3D Landmark`;

    const originSidebarEl = document.getElementById('terrainRouteOriginText');
    const destSidebarEl = document.getElementById('terrainRouteDestText');
    if (originSidebarEl) originSidebarEl.innerText = originLabel;
    if (destSidebarEl) destSidebarEl.innerText = destLabel;

    const estKm = Number(customTripData?.distanceKm || 680);
    const hybrid =
      customTripData?.hybridRoute?.recommended &&
      Array.isArray(customTripData.hybridRoute.legs) &&
      customTripData.hybridRoute.legs.length >= 2
        ? customTripData.hybridRoute
        : null;
    const legs = hybrid ? hybrid.legs.slice(0, 3) : null;
    const directMode = normalizeTravelMode(
      customTripData?.activeMode ||
        customTripData?.preferredMode ||
        (estKm > 2200 || customTripData?.isInternational ? 'flight' : estKm < 220 ? 'bus' : 'train')
    );

    const estHoursText =
      hybrid?.totalDuration ||
      customTripData?.transport?.[directMode]?.duration ||
      customTripData?.transport?.train?.duration ||
      customTripData?.transport?.bus?.duration ||
      `${Math.max(1, Math.round(estKm / 55))}h`;
    const distTitleEl = document.getElementById('terrainRouteDistTitle');
    const distSubEl = document.getElementById('terrainRouteDistSub');
    if (distTitleEl) distTitleEl.innerText = `${estHoursText} • ${estKm.toLocaleString('en-IN')} km`;
    if (distSubEl) {
      distSubEl.innerText = legs
        ? `Hybrid: ${legs.map((l) => formatModeLabel(l.mode)).join(' ⇄ ')}`
        : directMode === 'flight'
          ? 'Direct Flight Corridor'
          : directMode === 'bus'
            ? 'Direct Express Bus Corridor'
            : directMode === 'car'
              ? 'Direct Highway Cab Route'
              : 'Direct Express Rail Corridor';
    }

    const hubBlock = document.getElementById('terrainRouteHubBlock');
    const hubTextEl = document.getElementById('terrainRouteHubText');
    if (hubBlock && hubTextEl) {
      if (legs && legs.length >= 2) {
        const hubNames = legs.slice(0, -1).map((l, idx) => `${l.to} (${formatModeLabel(l.mode)} ⇄ ${formatModeLabel(legs[idx + 1]?.mode)})`);
        hubTextEl.innerText = `via ${hubNames.join(' → ')}`;
        hubBlock.classList.remove('hidden');
      } else {
        hubBlock.classList.add('hidden');
      }
    }

    const vehPill = document.getElementById('terrainRouteVehiclePill');
    const vehIcon = document.getElementById('terrainRouteVehicleIcon');
    const vehText = document.getElementById('terrainRouteVehicleText');
    if (vehPill && vehIcon && vehText) {
      if (legs && legs.length >= 2) {
        vehIcon.className = 'fa-solid fa-shuffle text-amber-300';
        vehText.innerText = `3D Multi-Leg: ${legs.map((l) => formatModeLabel(l.mode)).join(' + ')}`;
      } else if (directMode === 'bus') {
        vehIcon.className = 'fa-solid fa-bus text-emerald-300';
        vehText.innerText = '3D Bus Moving on Route';
      } else if (directMode === 'train') {
        vehIcon.className = 'fa-solid fa-train text-indigo-300';
        vehText.innerText = '3D Express Train on Track';
      } else if (directMode === 'car') {
        vehIcon.className = 'fa-solid fa-car-side text-amber-300';
        vehText.innerText = '3D Highway Cab on Route';
      } else {
        vehIcon.className = 'fa-solid fa-plane-departure text-cyan-300';
        vehText.innerText = '3D Flight on Sky Corridor';
      }
    }

    // Sync checkboxes with current layer state
    const tChk = document.getElementById('layerToggleTerrain');
    const wChk = document.getElementById('layerToggleWeather');
    const fChk = document.getElementById('layerToggleFx');
    const eChk = document.getElementById('layerToggleElevation');
    if (tChk) tChk.checked = layerState.terrain;
    if (wChk) wChk.checked = layerState.weather;
    if (fChk) fChk.checked = layerState.fx;
    if (eChk) eChk.checked = layerState.elevation;

    // 1. Build 36x36 Corridor Relief Mesh with road/region texture + snow/mountain ridges
    const corridorGeo = new THREE.PlaneGeometry(36, 36, 96, 96);
    corridorGeo.rotateX(-Math.PI / 2);
    const pos = corridorGeo.attributes.position;
    const rawHeights = new Float32Array(pos.count);
    const colors = new Float32Array(pos.count * 3);

    const cLow = new THREE.Color(0xdbeafe);
    const cValley = new THREE.Color(0x94a3b8);
    const cPeak = new THREE.Color(0xf8fafc);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = sampleCorridorRelief(x, z, landmarkType);
      rawHeights[i] = y;
      pos.setY(i, layerState.terrain ? y : 0.22);

      const hNorm = Math.min(1, Math.max(0, (y - 0.5) / 5.4));
      if (hNorm < 0.45) tmpCol.copy(cLow).lerp(cValley, hNorm / 0.45);
      else tmpCol.copy(cValley).lerp(cPeak, (hNorm - 0.45) / 0.55);
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }
    corridorGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    corridorGeo.computeVertexNormals();

    const pbr = getSharedPbrTextures();
    const mapTex = createCorridorRoadTexture(landmarkType);
    const terrainMesh = new THREE.Mesh(
      corridorGeo,
      new THREE.MeshStandardMaterial({
        map: mapTex,
        bumpMap: pbr.terrainBump,
        bumpScale: 0.22,
        roughnessMap: pbr.stoneRoughness,
        vertexColors: true,
        roughness: 0.78,
        metalness: 0.14,
        flatShading: true,
      })
    );
    terrainMesh.receiveShadow = true;
    terrainGroup.add(terrainMesh);

    if (landmarkType === 'coastal' || landmarkType === 'lake') {
      waterMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(35.8, 12.0, 32, 18),
        createStylizedWaterMaterial({
          deepColor: 0x0369a1,
          shallowColor: 0x22d3ee,
          foamColor: 0xe0f2fe,
          sunDir: sun.position,
          opacity: 0.85,
          waveScale: 0.9,
        })
      );
      waterMesh.rotation.x = -Math.PI / 2;
      waterMesh.position.set(0, 0.36, -11.5);
      waterMesh.receiveShadow = true;
      terrainGroup.add(waterMesh);
    }

    // Low-count InstancedMesh for 16 glowing roadside corridor markers
    const markerCount = 16;
    const markerInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.06, 0.08, 0.65, 8),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x22d3ee,
        emissiveIntensity: 1.45,
        roughness: 0.25,
      }),
      markerCount
    );
    markerInst.castShadow = true;
    markerInst.receiveShadow = true;
    const mDummy = new THREE.Object3D();
    for (let i = 0; i < markerCount; i++) {
      const z = 11.5 - (i / (markerCount - 1)) * 22.0;
      const x = (i % 2 === 0 ? -1 : 1) * (4.2 + (i % 3) * 0.8);
      const y = (layerState.terrain ? sampleCorridorRelief(x, z, landmarkType) : 0.22) + 0.3;
      mDummy.position.set(x, y, z);
      mDummy.updateMatrix();
      markerInst.setMatrixAt(i, mDummy.matrix);
    }
    markerInst.instanceMatrix.needsUpdate = true;
    terrainGroup.add(markerInst);

    // Subtle elevation wireframe overlay toggled by Elevation switch
    const gridGeo = corridorGeo.clone();
    const gridMesh = new THREE.Mesh(
      gridGeo,
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.12,
      })
    );
    gridMesh.visible = Boolean(layerState.elevation);
    terrainGroup.add(gridMesh);

    routeCorridorMeshes = { terrainMesh, gridMesh, rawHeights, corridorGeo };

    // 2. Origin Beacon (Foreground) + Destination Beacon & Miniature Silhouette (Background)
    const originPt = { x: -1.4, z: 9.8 };
    const destPt = { x: 1.8, z: -6.4 };
    const origY = layerState.terrain ? sampleCorridorRelief(originPt.x, originPt.z, landmarkType) : 0.22;
    const destY = layerState.terrain ? sampleCorridorRelief(destPt.x, destPt.z, landmarkType) : 0.22;

    const makeTeardropBeacon = (x, y, z, colHex) => {
      const grp = new THREE.Group();
      grp.position.set(x, y, z);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.72, 24),
        new THREE.MeshBasicMaterial({ color: colHex, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.06;
      grp.add(ring);
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 1.35, 8),
        new THREE.MeshBasicMaterial({ color: colHex })
      );
      stem.position.y = 0.68;
      grp.add(stem);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 16, 16),
        new THREE.MeshStandardMaterial({ color: colHex, emissive: colHex, emissiveIntensity: 1.65, roughness: 0.2 })
      );
      head.castShadow = true;
      head.position.y = 1.45;
      head.userData = { pulseBeacon: true };
      animatedLandmarks.push(head);
      grp.add(head);
      terrainGroup.add(grp);
      return head;
    };

    const origBeacon = makeTeardropBeacon(originPt.x, origY, originPt.z, 0x22d3ee);
    const destBeacon = makeTeardropBeacon(destPt.x, destY, destPt.z, 0x38bdf8);

    // Anchors for Floating Live Weather & Elevation Callout Cards
    const wAnchor = new THREE.Object3D();
    wAnchor.position.set(destPt.x - 3.6, destY + 3.1, destPt.z - 0.8);
    terrainGroup.add(wAnchor);

    const windAnchor = new THREE.Object3D();
    windAnchor.position.set(destPt.x + 4.3, destY + 1.75, destPt.z + 0.7);
    terrainGroup.add(windAnchor);

    // Projected HTML Callouts
    const origEl = document.createElement('div');
    origEl.className = 'route-city-badge';
    origEl.innerHTML = `<span class="w-2 h-2 rounded-full bg-cyan-300"></span><span>${escapeBadgeText(originLabel)}</span>`;
    pinOverlay.appendChild(origEl);

    const destEl = document.createElement('div');
    destEl.className = 'route-city-badge';
    destEl.innerHTML = `<i class="fa-solid fa-location-dot text-cyan-300"></i><span>${escapeBadgeText(destLabel)}</span>`;
    pinOverlay.appendChild(destEl);

    const w = customTripData?.weather;
    const wTemp = w ? `${w.tempC}°C ${w.condition || ''}` : landmarkType === 'alpine' ? 'Crisp Alpine Air' : 'Live Clear Skies';
    const wEmoji = w?.emoji || (landmarkType === 'alpine' ? '❄️' : '⛅');
    const wSub = w ? `Feels like ${w.feelsLikeC ?? w.tempC}°C • Humidity ${w.humidity ?? 45}%` : 'Open-Meteo Weather Ready';

    const wEl = document.createElement('div');
    wEl.className = 'route-callout-pin';
    wEl.innerHTML = `
      <span class="text-lg leading-none">${escapeBadgeText(wEmoji)}</span>
      <div>
        <div class="text-xs font-extrabold text-white">${escapeBadgeText(destLabel)}: ${escapeBadgeText(wTemp)}</div>
        <div class="text-[10px] text-cyan-300">${escapeBadgeText(wSub)}</div>
      </div>`;
    pinOverlay.appendChild(wEl);

    const windKmh = w?.windKmh ?? 12;
    const elevM = w?.elevation ?? (landmarkType === 'alpine' ? 2050 : 420);
    const windEl = document.createElement('div');
    windEl.className = 'route-callout-pin';
    windEl.innerHTML = `
      <i class="fa-solid fa-wind text-cyan-300 text-base"></i>
      <div>
        <div class="text-xs font-extrabold text-white">${escapeBadgeText(destLabel)} Ridge: ${windKmh} km/h Wind</div>
        <div class="text-[10px] text-slate-300">Elevation • ${Number(elevM).toLocaleString('en-IN')}m</div>
      </div>`;
    pinOverlay.appendChild(windEl);

    pinItems.push(
      { crystal: origBeacon, el: origEl, kind: 'city' },
      { crystal: destBeacon, el: destEl, kind: 'city' },
      { crystal: wAnchor, el: wEl, kind: 'weather' },
      { crystal: windAnchor, el: windEl, kind: 'weather' }
    );

    // 3. Route Tube + Outer Neon Halo + Mode-Matched 3D Vehicle(s) + Multi-Leg Hubs
    const hubAnchors = [];
    if (legs && legs.length >= 2) {
      for (let i = 0; i < legs.length - 1; i++) {
        const frac = (i + 1) / legs.length;
        const hx = THREE.MathUtils.lerp(originPt.x, destPt.x, frac) + (i % 2 === 0 ? -1.4 : 1.5);
        const hz = THREE.MathUtils.lerp(originPt.z, destPt.z, frac);
        const hy = layerState.terrain ? sampleCorridorRelief(hx, hz, landmarkType) : 0.22;
        hubAnchors.push({ x: hx, y: hy, z: hz, leg: legs[i], nextLeg: legs[i + 1] });
        const hubBeacon = makeTeardropBeacon(hx, hy, hz, 0xfbbf24);
        const hubEl = document.createElement('div');
        hubEl.className = 'route-callout-pin';
        hubEl.innerHTML = `
          <i class="fa-solid fa-repeat text-amber-300 text-sm"></i>
          <div>
            <div class="text-xs font-extrabold text-white">via ${escapeBadgeText(legs[i].to)}</div>
            <div class="text-[10px] text-amber-300">${escapeBadgeText(formatModeLabel(legs[i].mode))} ⇄ ${escapeBadgeText(formatModeLabel(legs[i + 1].mode))} • ${escapeBadgeText(legs[i + 1].duration || '')}</div>
          </div>`;
        pinOverlay.appendChild(hubEl);
        pinItems.push({ crystal: hubBeacon, el: hubEl, kind: 'weather' });
      }
    }

    const waypoints = [originPt, ...hubAnchors.map((h) => ({ x: h.x, z: h.z })), destPt];
    const legModes = legs ? legs.map((l) => normalizeTravelMode(l.mode)) : [directMode];
    routeVehicleSegments = legModes.map((m, idx) => {
      const sc = m === 'flight' ? 0.78 : 0.9;
      const mesh = createVehicleMeshForMode(m, sc);
      mesh.visible = idx === 0;
      terrainGroup.add(mesh);
      return {
        startU: idx / legModes.length,
        endU: (idx + 1) / legModes.length,
        mode: m,
        mesh,
        yOffset: m === 'flight' ? 0.68 : 0.26,
      };
    });

    let routeTubeMesh = null;
    let routeHaloMesh = null;

    const renderCorridorSpline = (geoLegsList) => {
      if (routeTubeMesh) {
        terrainGroup.remove(routeTubeMesh);
        routeTubeMesh.geometry.dispose();
        routeTubeMesh.material.dispose();
      }
      if (routeHaloMesh) {
        terrainGroup.remove(routeHaloMesh);
        routeHaloMesh.geometry.dispose();
        routeHaloMesh.material.dispose();
      }

      let mapped2D = [];
      if (legs && legs.length >= 2) {
        for (let i = 0; i < legs.length; i++) {
          const pStart = waypoints[i];
          const pEnd = waypoints[i + 1];
          const lFrom = { lat: Number(legs[i].fromLat) || fromObj.lat, lon: Number(legs[i].fromLon) || fromObj.lon };
          const lTo = { lat: Number(legs[i].toLat) || destObj.lat, lon: Number(legs[i].toLon) || destObj.lon };
          const rawPts = Array.isArray(geoLegsList) ? geoLegsList[i] : null;
          let seg2D;
          if (Array.isArray(rawPts) && rawPts.length >= 2) {
            seg2D = projectGeoPointsToCorridor(rawPts, lFrom, lTo, pStart, pEnd);
          } else {
            const mx = (pStart.x + pEnd.x) * 0.5 + (i % 2 === 0 ? 1.4 : -1.2);
            const mz = (pStart.z + pEnd.z) * 0.5;
            seg2D = [
              [pStart.x, pStart.z],
              [mx, mz],
              [pEnd.x, pEnd.z],
            ];
          }
          if (i > 0 && seg2D.length > 0) seg2D = seg2D.slice(1);
          mapped2D.push(...seg2D);
        }
      } else {
        const singlePts = Array.isArray(geoLegsList) ? geoLegsList[0] : geoLegsList;
        mapped2D = projectGeoPointsToCorridor(singlePts, fromObj, destObj, originPt, destPt);
      }

      const pts3D = mapped2D.map(([px, pz]) => {
        const py = (layerState.terrain ? sampleCorridorRelief(px, pz, landmarkType) : 0.22) + 0.26;
        return new THREE.Vector3(px, py, pz);
      });
      routeCurve = new THREE.CatmullRomCurve3(pts3D);

      const segs = 120;
      const mainGeo = new THREE.TubeGeometry(routeCurve, segs, 0.16, 10, false);
      // Gradient vertex colors along route: Cyan (Origin) -> Amber/Blue (Hub) -> Violet (Destination)
      const gPos = mainGeo.attributes.position;
      const gCols = new Float32Array(gPos.count * 3);
      const cStart = new THREE.Color(0x22d3ee);
      const cMid = new THREE.Color(legs ? 0xfbbf24 : 0x38bdf8);
      const cEnd = new THREE.Color(0xa855f7);
      const mixC = new THREE.Color();
      for (let i = 0; i < gPos.count; i++) {
        const t = THREE.MathUtils.clamp((originPt.z - gPos.getZ(i)) / Math.max(1, originPt.z - destPt.z), 0, 1);
        if (t < 0.5) mixC.copy(cStart).lerp(cMid, t * 2);
        else mixC.copy(cMid).lerp(cEnd, (t - 0.5) * 2);
        gCols[i * 3] = mixC.r;
        gCols[i * 3 + 1] = mixC.g;
        gCols[i * 3 + 2] = mixC.b;
      }
      mainGeo.setAttribute('color', new THREE.BufferAttribute(gCols, 3));

      routeTubeMesh = new THREE.Mesh(
        mainGeo,
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          emissive: 0x22d3ee,
          emissiveIntensity: 0.82,
          roughness: 0.25,
        })
      );
      routeTubeMesh.castShadow = true;
      terrainGroup.add(routeTubeMesh);

      const haloGeo = new THREE.TubeGeometry(routeCurve, 96, 0.34, 8, false);
      routeHaloMesh = new THREE.Mesh(
        haloGeo,
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      terrainGroup.add(routeHaloMesh);
    };

    renderCorridorSpline(null);

    // Fetch live OSRM road route asynchronously per leg without blocking 3D open
    const myNonce = ++routeFetchNonce;
    const osrmBadge = document.getElementById('terrainOsrmBadge');
    const geoQueries = legs
      ? legs.map((l) => ({
          fromLat: Number(l.fromLat) || fromObj.lat,
          fromLon: Number(l.fromLon) || fromObj.lon,
          toLat: Number(l.toLat) || destObj.lat,
          toLon: Number(l.toLon) || destObj.lon,
        }))
      : [{ fromLat: fromObj.lat, fromLon: fromObj.lon, toLat: destObj.lat, toLon: destObj.lon }];

    const hasValidCoords = geoQueries.every((q) => q.fromLat && q.toLat && Math.hypot(q.fromLat - q.toLat, q.fromLon - q.toLon) > 0.05);
    if (hasValidCoords) {
      Promise.all(
        geoQueries.map((q) =>
          fetch(`/api/route-geo?fromLat=${encodeURIComponent(q.fromLat)}&fromLon=${encodeURIComponent(q.fromLon)}&toLat=${encodeURIComponent(q.toLat)}&toLon=${encodeURIComponent(q.toLon)}`)
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null)
        )
      )
        .then((results) => {
          if (!isOpen || viewMode !== 'route' || myNonce !== routeFetchNonce) return;
          const legPts = results.map((r) => r?.points || null);
          if (legPts.some(Boolean)) renderCorridorSpline(legPts);
          const totalKm = results.reduce((sum, r) => sum + (Number(r?.distanceKm) || 0), 0);
          const totalMin = results.reduce((sum, r) => sum + (Number(r?.durationMin) || 0), 0);
          if (!legs && distTitleEl && totalKm && totalMin) {
            const hrs = Math.floor(totalMin / 60);
            const mins = totalMin % 60;
            const durStr = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
            distTitleEl.innerText = `${durStr} • ${Number(totalKm).toLocaleString('en-IN')} km`;
          }
          if (distSubEl && !legs) {
            const first = results[0];
            if (first?.source === 'osrm-live') {
              distSubEl.innerText =
                directMode === 'bus'
                  ? 'Live OSRM Highway • Express Bus'
                  : directMode === 'train'
                    ? 'Live Rail & OSRM Corridor'
                    : directMode === 'car'
                      ? 'Live OSRM Road Route'
                      : 'Live OSRM + Air Corridor';
            }
          }
          if (osrmBadge) {
            const anyOsrm = results.some((r) => r?.source === 'osrm-live');
            osrmBadge.innerHTML = anyOsrm
              ? '<span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span><span>OSRM Live • Connected</span>'
              : '<span class="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span><span>Corridor Live • Connected</span>';
          }
        })
        .catch(() => {
          // Graceful fallback spline remains rendered
        });
    }

    atmosphereSystem.setMode(landmarkType);
    atmosphereSystem.points.visible = Boolean(layerState.fx);
    vehicleWake.points.visible = Boolean(layerState.fx);
    bloomPipeline.bloomPass.strength = layerState.fx ? 0.42 : 0.0;
    camera.position.set(0.4, 13.8, 22.8);
    controls.target.set(0, 1.4, 1.5);
    controls.update();
    tweenTargetCam = null;
    tweenTargetLook = null;
  }

  function escapeBadgeText(txt) {
    return String(txt || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildTerrainScene(tripKey, customTitle, customTripData) {
    clearTerrainGroup();
    viewMode = 'destination';
    syncTerrainStepControlsUI();
    const lastLegMode =
      customTripData?.hybridRoute?.recommended &&
      Array.isArray(customTripData.hybridRoute.legs) &&
      customTripData.hybridRoute.legs.length
        ? customTripData.hybridRoute.legs[customTripData.hybridRoute.legs.length - 1].mode
        : customTripData?.activeMode || customTripData?.preferredMode || (customTripData?.isInternational ? 'flight' : 'train');
    const arrivalMode = normalizeTravelMode(lastLegMode);
    const arrivalMesh = createVehicleMeshForMode(arrivalMode, arrivalMode === 'flight' ? 0.88 : 0.98);
    routeVehicleSegments = [{ startU: 0, endU: 1, mode: arrivalMode, mesh: arrivalMesh, yOffset: arrivalMode === 'flight' ? 0.62 : 0.28 }];

    const palette = [0x38bdf8, 0x818cf8, 0x22d3ee, 0xf472b6, 0x34d399];
    const slotCoords = [
      { x: -11.2, z: 7.6 },
      { x: -7.0, z: 2.2 },
      { x: -0.4, z: -8.6 },
      { x: 7.2, z: -1.4 },
      { x: 11.2, z: 7.0 },
    ];
    const baseSpline = new THREE.CatmullRomCurve3(
      slotCoords.map((c) => new THREE.Vector3(c.x, 0, c.z))
    );

    const landmarkType = getLandmarkForDestination(tripKey, customTripData);
    const subtitleText = customTripData?.landmarkLabel
      ? `${customTripData.landmarkLabel} • Drag to orbit • Click beacons`
      : LANDMARK_SUBTITLES[landmarkType] || LANDMARK_SUBTITLES.plain;

    if (customTripData && Array.isArray(customTripData.itinerary) && customTripData.itinerary.length > 0) {
      const preset = customTripData.terrainPreset || getPresetForDestination(tripKey);
      const fullDays = customTripData.itinerary;
      activeTripData = {
        title: customTitle || customTripData.title || 'AI 3D Route Explorer',
        subtitle: subtitleText,
        preset,
        landmarkType,
        days: fullDays.map((d, idx) => {
          let coord;
          if (fullDays.length === 1) {
            coord = baseSpline.getPoint(0.5);
          } else if (fullDays.length <= slotCoords.length) {
            const coordIdx = Math.min(4, Math.round((idx / (fullDays.length - 1)) * 4));
            coord = slotCoords[coordIdx] || baseSpline.getPoint(idx / (fullDays.length - 1));
          } else {
            const t = idx / (fullDays.length - 1);
            const pt = baseSpline.getPoint(t);
            const stagger = (idx % 2 === 0 ? 1 : -1) * 0.65;
            coord = { x: pt.x, z: pt.z + stagger };
          }
          const shortTitle = String(d.t || `Day ${idx + 1}`).length > 34
            ? `${String(d.t).slice(0, 32)}…`
            : String(d.t || `Day ${idx + 1}`);
          return {
            day: d.d || `Day ${idx + 1}`,
            title: shortTitle,
            fullTitle: d.t || `Day ${idx + 1}`,
            desc: d.desc || 'Curated AI sightseeing stop.',
            x: coord.x,
            z: coord.z,
            color: palette[idx % palette.length],
          };
        }),
      };
    } else if (TERRAIN_TRIPS[tripKey]) {
      activeTripData = {
        ...TERRAIN_TRIPS[tripKey],
        title: customTitle || TERRAIN_TRIPS[tripKey].title,
        subtitle: subtitleText,
        landmarkType,
      };
    } else {
      const destObj = DESTINATIONS[tripKey] || DESTINATIONS.manali;
      const preset = getPresetForDestination(tripKey);
      const baseDays = TERRAIN_TRIPS[preset === 'coastal' ? 'goa' : preset === 'desert' ? 'jaipur' : preset === 'canyon' ? 'rishikesh' : 'manali'].days;
      activeTripData = {
        title: customTitle || `${destObj.name} • 3D Landmark Explorer`,
        subtitle: subtitleText,
        preset,
        landmarkType,
        days: baseDays.map((d, i) => ({
          ...d,
          title: i === 0 ? `Arrive in ${destObj.name}` : d.title,
        })),
      };
    }

    const preset = activeTripData.preset;

    // 1. Contextual Terrain Ground Mesh (Alpine Peaks vs Flat Temple Ghat / Riverside / Beach / Palace Lake)
    const geo = new THREE.PlaneGeometry(36, 36, 98, 98);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cPaletteMap = {
      temple: [new THREE.Color(0xb45309), new THREE.Color(0xd97706), new THREE.Color(0xf59e0b), new THREE.Color(0xfde68a)],
      eiffel: [new THREE.Color(0x065f46), new THREE.Color(0x1e293b), new THREE.Color(0x475569), new THREE.Color(0x94a3b8)],
      london: [new THREE.Color(0x1e293b), new THREE.Color(0x334155), new THREE.Color(0x64748b), new THREE.Color(0x94a3b8)],
      skyline: [new THREE.Color(0x0f172a), new THREE.Color(0x1e293b), new THREE.Color(0x334155), new THREE.Color(0x38bdf8)],
      palace: [new THREE.Color(0x9a3412), new THREE.Color(0xd97706), new THREE.Color(0xf4a261), new THREE.Color(0xfef3c7)],
      coastal: [new THREE.Color(0x92400e), new THREE.Color(0xc28e36), new THREE.Color(0xd9a84e), new THREE.Color(0xe6c37a)],
      alpine: [new THREE.Color(0x065f46), new THREE.Color(0x334155), new THREE.Color(0x64748b), new THREE.Color(0xf8fafc)],
      waterfall: [new THREE.Color(0x064e3b), new THREE.Color(0x065f46), new THREE.Color(0x334155), new THREE.Color(0x64748b)],
      desert: [new THREE.Color(0xb45309), new THREE.Color(0xd97706), new THREE.Color(0xf59e0b), new THREE.Color(0xfde68a)],
      jungle: [new THREE.Color(0x064e3b), new THREE.Color(0x047857), new THREE.Color(0x10b981), new THREE.Color(0x34d399)],
      monument: [new THREE.Color(0x065f46), new THREE.Color(0x334155), new THREE.Color(0x94a3b8), new THREE.Color(0xe2e8f0)],
      lake: [new THREE.Color(0x047857), new THREE.Color(0x059669), new THREE.Color(0x34d399), new THREE.Color(0xa7f3d0)],
      hilltown: [new THREE.Color(0x065f46), new THREE.Color(0x059669), new THREE.Color(0x10b981), new THREE.Color(0x6ee7b7)],
      riverfront: [new THREE.Color(0x065f46), new THREE.Color(0x334155), new THREE.Color(0x64748b), new THREE.Color(0x94a3b8)],
      plain: [new THREE.Color(0x065f46), new THREE.Color(0x059669), new THREE.Color(0x10b981), new THREE.Color(0x6ee7b7)],
    };
    const [cValley, cSlope, cRock, cPeak] = cPaletteMap[landmarkType] || cPaletteMap.plain;
    const tempColor = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = sampleHeight(x, z, landmarkType);
      pos.setY(i, y);

      const maxH = landmarkType === 'alpine' ? 6.8 : 2.2;
      const h = Math.min(1, y / maxH);
      if (h < 0.28) {
        tempColor.copy(cValley).lerp(cSlope, h / 0.28);
      } else if (h < 0.65) {
        tempColor.copy(cSlope).lerp(cRock, (h - 0.28) / 0.37);
      } else {
        tempColor.copy(cRock).lerp(cPeak, (h - 0.65) / 0.35);
      }
      colors[i * 3] = tempColor.r;
      colors[i * 3 + 1] = tempColor.g;
      colors[i * 3 + 2] = tempColor.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const pbrTerrain = getSharedPbrTextures();
    const terrainMesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        bumpMap: pbrTerrain.terrainBump,
        bumpScale: 0.26,
        roughnessMap: pbrTerrain.stoneRoughness,
        roughness: 0.8,
        metalness: 0.12,
        flatShading: true,
      })
    );
    terrainMesh.receiveShadow = true;
    terrainGroup.add(terrainMesh);

    // 2. Animated GLSL Water Shader Plane (Stylized Turquoise waves + Fresnel + Sun Specular + Foam)
    const waterLevel =
      landmarkType === 'coastal'
        ? 0.76
        : landmarkType === 'waterfall' || landmarkType === 'lake' || landmarkType === 'riverfront' || landmarkType === 'jungle'
          ? 0.64
          : landmarkType === 'temple'
            ? 0.62
            : landmarkType === 'palace'
              ? 0.56
              : landmarkType === 'eiffel' || landmarkType === 'london' || landmarkType === 'skyline'
                ? 0.52
                : landmarkType === 'plain' || landmarkType === 'monument' || landmarkType === 'hilltown' || landmarkType === 'desert'
                  ? 0.1
                  : 0.78;
    const isTurquoise = landmarkType === 'coastal' || landmarkType === 'waterfall' || landmarkType === 'lake';
    waterMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(35.8, 35.8, 48, 48),
      createStylizedWaterMaterial({
        deepColor: isTurquoise ? 0x0369a1 : landmarkType === 'temple' ? 0x0e7490 : 0x0284c7,
        shallowColor: isTurquoise ? 0x22d3ee : landmarkType === 'temple' ? 0x38bdf8 : 0x2dd4bf,
        foamColor: 0xe0f2fe,
        sunDir: sun.position,
        opacity: landmarkType === 'coastal' ? 0.88 : 0.84,
        waveScale: landmarkType === 'coastal' || landmarkType === 'waterfall' ? 1.25 : 0.85,
      })
    );
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.y = waterLevel;
    waterMesh.userData.baseLevel = waterLevel;
    waterMesh.receiveShadow = true;
    waterMesh.visible = waterLevel > 0.2;
    terrainGroup.add(waterMesh);

    // 2b. Procedural 3D Architectural Landmark (15 contextual types)
    if (landmarkType !== 'alpine') {
      const groundAtCenter = sampleHeight(0, -1.2, landmarkType);
      const landmarkGroup = buildLandmarkArchitecture(landmarkType, groundAtCenter);
      terrainGroup.add(landmarkGroup);
    }

    // 3. Lightweight Low-Count Instanced Trees (capped intentionally low at 16–34 instances)
    if (landmarkType === 'alpine' || landmarkType === 'hilltown' || landmarkType === 'palace' || landmarkType === 'temple') {
      const treeCount = landmarkType === 'alpine' || landmarkType === 'hilltown' ? 34 : 16;
      const treeGeo = new THREE.ConeGeometry(0.26, 0.96, 6);
      treeGeo.translate(0, 0.48, 0);
      const treeMat = new THREE.MeshStandardMaterial({
        color: landmarkType === 'alpine' ? 0x10b981 : 0x059669,
        roughness: 0.85,
        flatShading: true,
      });
      const trees = new THREE.InstancedMesh(treeGeo, treeMat, treeCount);
      trees.castShadow = true;
      trees.receiveShadow = true;
      const dummy = new THREE.Object3D();
      let placed = 0;
      for (let tries = 0; tries < 900 && placed < treeCount; tries++) {
        const tx = (hash2(tries, 1.3) - 0.5) * 28;
        const tz = (hash2(tries, 7.9) - 0.5) * 28;
        if (landmarkType !== 'alpine' && Math.abs(tx) < 6.8 && tz > -5.5 && tz < 5.5) continue;
        const ty = sampleHeight(tx, tz, landmarkType);
        if (ty > waterLevel + 0.15 && ty < 2.65) {
          dummy.position.set(tx, ty - 0.05, tz);
          const s = 0.78 + hash2(tries, 3.7) * 0.72;
          dummy.scale.set(s, s, s);
          dummy.rotation.y = hash2(tries, 5.1) * Math.PI * 2;
          dummy.updateMatrix();
          trees.setMatrixAt(placed++, dummy.matrix);
        }
      }
      trees.count = placed;
      trees.instanceMatrix.needsUpdate = true;
      terrainGroup.add(trees);
    }

    // 4. Route Waypoints & Glowing Spline
    const routePts = activeTripData.days.map((d, idx) => {
      const h = Math.max(waterLevel + 0.3, sampleHeight(d.x, d.z, landmarkType));
      const beaconY = h + 1.55;
      const vec = new THREE.Vector3(d.x, beaconY, d.z);

      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 1.55, 8),
        new THREE.MeshStandardMaterial({ color: d.color, emissive: d.color, emissiveIntensity: 0.75, transparent: true, opacity: 0.78 })
      );
      pillar.castShadow = true;
      pillar.position.set(d.x, h + 0.77, d.z);
      terrainGroup.add(pillar);

      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.46, 0),
        new THREE.MeshStandardMaterial({
          color: d.color,
          emissive: d.color,
          emissiveIntensity: 1.55,
          roughness: 0.15,
          metalness: 0.4,
        })
      );
      crystal.castShadow = true;
      crystal.position.copy(vec);
      crystal.userData = { baseY: beaconY, idx };
      terrainGroup.add(crystal);
      beacons.push(crystal);

      const isCompactMode = activeTripData.days.length > 5;
      const pinEl = document.createElement('button');
      pinEl.type = 'button';
      pinEl.dataset.dayIdx = String(idx);
      pinEl.className = isCompactMode ? 'terrain-pin terrain-pin-compact' : 'terrain-pin';
      pinEl.title = `${d.day}: ${d.fullTitle || d.title}`;
      pinEl.innerHTML = isCompactMode
        ? `<span class="terrain-pin-num">D${idx + 1}</span>`
        : `<span class="terrain-pin-num">${idx + 1}</span><span>${d.day}: ${d.title}</span>`;
      pinEl.addEventListener('click', () => focusDay(idx));
      pinOverlay.appendChild(pinEl);
      pinItems.push({ crystal, el: pinEl, idx });

      return vec;
    });

    routeCurve = new THREE.CatmullRomCurve3(routePts);
    const tubeGeo = new THREE.TubeGeometry(routeCurve, 84, 0.13, 10, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x6366f1,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    tubeMesh.castShadow = true;
    terrainGroup.add(tubeMesh);
    routeVehicleSegments.forEach((s) => terrainGroup.add(s.mesh));

    const titleEl = document.getElementById('terrainModalTitle');
    const subEl = document.getElementById('terrainModalSub');
    const dayBar = document.getElementById('terrainDayButtons');
    if (titleEl) titleEl.innerText = activeTripData.title;
    if (subEl) subEl.innerText = activeTripData.subtitle;
    if (dayBar) {
      dayBar.innerHTML = activeTripData.days
        .map(
          (d, idx) =>
            `<button type="button" data-day-idx="${idx}" class="terrain-day-btn px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition ${
              idx === 0 ? 'bg-indigo-600 text-white' : 'bg-white/10 text-slate-200 hover:bg-white/20'
            }">${d.day}</button>`
        )
        .join('');
      dayBar.querySelectorAll('.terrain-day-btn').forEach((btn) => {
        btn.addEventListener('click', () => focusDay(Number(btn.dataset.dayIdx)));
      });
    }

    atmosphereSystem.setMode(landmarkType);
    atmosphereSystem.points.visible = Boolean(layerState.fx);
    vehicleWake.points.visible = Boolean(layerState.fx);
    bloomPipeline.bloomPass.strength = layerState.fx ? 0.42 : 0.0;
    focusDay(0, true);
  }

  function focusDay(idx, immediate = false) {
    if (!activeTripData || !activeTripData.days[idx]) return;
    const d = activeTripData.days[idx];
    const h = sampleHeight(d.x, d.z, activeTripData.landmarkType || 'alpine');

    const lookTarget = new THREE.Vector3(d.x, h + 1.3, d.z);
    const camGoal = new THREE.Vector3(d.x + 5.2, h + 9.5, d.z + 15.0);

    if (immediate) {
      camera.position.set(0, 15.5, 26.5);
      controls.target.set(0, 2.5, 0.2);
      controls.update();
    } else {
      tweenTargetLook = lookTarget;
      tweenTargetCam = camGoal;
    }

    const hudTitle = document.getElementById('terrainHudDayTitle');
    const hudDesc = document.getElementById('terrainHudDayDesc');
    if (hudTitle) hudTitle.innerText = `${d.day} — ${d.fullTitle || d.title}`;
    if (hudDesc) hudDesc.innerText = d.desc;

    document.querySelectorAll('.terrain-day-btn').forEach((b) => {
      const active = Number(b.dataset.dayIdx) === idx;
      b.classList.toggle('bg-indigo-600', active);
      b.classList.toggle('text-white', active);
      b.classList.toggle('bg-white/10', !active);
      b.classList.toggle('text-slate-200', !active);
      if (active) b.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });

    pinItems.forEach((p) => p.el.classList.toggle('terrain-pin-active', p.idx === idx));
  }

  function resizeIfNeeded() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return false;
    if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      bloomPipeline.setSize(w, h);
    }
    return true;
  }

  const tempV = new THREE.Vector3();
  const dronePos = new THREE.Vector3();
  const droneNext = new THREE.Vector3();
  const diyaAnimDummy = new THREE.Object3D();
  const reduced = isReducedMotion();
  let prevRenderTime = 0;

  function render(time) {
    if (!isOpen) return;
    if (!resizeIfNeeded()) return;

    const dt = prevRenderTime ? Math.min(0.05, Math.max(0, (time - prevRenderTime) * 0.001)) : 0.016;
    prevRenderTime = time;
    const t = time * 0.001;

    if (tweenTargetCam && tweenTargetLook) {
      camera.position.lerp(tweenTargetCam, 0.07);
      controls.target.lerp(tweenTargetLook, 0.07);
      if (camera.position.distanceTo(tweenTargetCam) < 0.15) {
        tweenTargetCam = null;
        tweenTargetLook = null;
      }
    }

    if (!reduced) {
      beacons.forEach((b, i) => {
        b.rotation.y = t * 1.4 + i;
        b.position.y = b.userData.baseY + Math.sin(t * 2.2 + i) * 0.22;
      });

      cloudsGroup.children.forEach((c) => {
        c.position.x += c.userData.speed * 0.015;
        if (c.position.x > 16) c.position.x = -16;
      });

      atmosphereSystem.update(dt, t);

      if (waterMesh && waterMesh.material?.uniforms?.uTime) {
        waterMesh.material.uniforms.uTime.value = t;
      }
      waterfallMaterials.forEach((mat) => {
        if (mat.uniforms?.uTime) mat.uniforms.uTime.value = t;
      });

      animatedLandmarks.forEach((node) => {
        if (node.userData.ferrisSpin) {
          node.rotation.z = t * 0.22;
        } else if (node.userData.flagWave) {
          node.rotation.y = Math.sin(t * 4.5) * 0.22;
        } else if (node.userData.instancedDiyas && instancedDiyaSeeds.length) {
          instancedDiyaSeeds.forEach((seed, idx) => {
            diyaAnimDummy.position.set(
              seed.x,
              seed.baseY + Math.sin(t * 2.1 + seed.phase) * 0.055,
              seed.z
            );
            diyaAnimDummy.updateMatrix();
            node.setMatrixAt(idx, diyaAnimDummy.matrix);
          });
          node.instanceMatrix.needsUpdate = true;
        } else if (node.userData.pulseBeacon) {
          const s = 0.85 + Math.sin(t * 3.8) * 0.25;
          node.scale.set(s, s, s);
        } else if (typeof node.userData.floatBaseY === 'number') {
          node.position.y = node.userData.floatBaseY + Math.sin(t * 2.1 + (node.userData.phase || 0)) * 0.05;
        }
      });

      if (routeCurve && routeVehicleSegments.length > 0) {
        const u = (t * 0.12) % 1;
        const uNext = Math.min(u + 0.02, 1);
        routeCurve.getPointAt(u, dronePos);
        routeCurve.getPointAt(uNext, droneNext);
        let activeSeg = routeVehicleSegments[routeVehicleSegments.length - 1];
        routeVehicleSegments.forEach((seg) => {
          const isCur = u >= seg.startU && u <= seg.endU + 0.0001;
          seg.mesh.visible = isCur;
          if (isCur) activeSeg = seg;
        });
        if (!activeSeg.mesh.visible) activeSeg.mesh.visible = true;
        activeSeg.mesh.position.copy(dronePos).add(new THREE.Vector3(0, activeSeg.yOffset, 0));
        activeSeg.mesh.lookAt(droneNext.clone().add(new THREE.Vector3(0, activeSeg.yOffset, 0)));
        vehicleWake.update(dt, activeSeg.mesh.position, activeSeg.mode, Boolean(layerState.fx));
      } else {
        vehicleWake.update(dt, null, 'flight', false);
      }
    }

    controls.update();

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const placedPins = [];
    pinItems.forEach(({ crystal, el, kind }) => {
      if (el.dataset.layerHidden === '1') {
        el.style.opacity = '0';
        return;
      }
      crystal.getWorldPosition(tempV);
      tempV.project(camera);
      if (Math.abs(tempV.z) > 1) {
        el.style.opacity = '0';
        return;
      }
      const w = el.offsetWidth || 156;
      const h = el.offsetHeight || 30;
      const halfW = Math.min(140, w * 0.5 + 14);
      const rawX = (tempV.x * 0.5 + 0.5) * width;
      const rawY = (tempV.y * -0.5 + 0.5) * height;
      const x = Math.min(Math.max(rawX, halfW), Math.max(halfW, width - halfW));
      const anchorTopOffset = kind === 'city' ? Math.ceil(h * 1.1) : Math.ceil(h * 1.35);
      const minSafeY = viewMode === 'route' ? anchorTopOffset + 68 : anchorTopOffset + 18;
      const maxSafeY = viewMode === 'route' ? Math.max(minSafeY, height - 62) : Math.max(minSafeY, height - 18);
      let y = Math.min(Math.max(rawY, minSafeY), maxSafeY);

      for (let pass = 0; pass < 3; pass++) {
        for (const prev of placedPins) {
          const dx = Math.abs(x - prev.x);
          const dy = Math.abs(y - prev.y);
          const minDx = (w + prev.w) * 0.5 + 10;
          const minDy = (h + prev.h) * 0.5 + 10;
          if (dx < minDx && dy < minDy) {
            y = prev.y - minDy >= minSafeY ? prev.y - minDy : Math.min(maxSafeY, prev.y + minDy);
          }
        }
      }

      placedPins.push({ x, y, w, h });
      el.style.opacity = '1';
      el.style.transform =
        kind === 'city'
          ? `translate(-50%, -110%) translate(${x}px, ${y}px)`
          : `translate(-50%, -135%) translate(${x}px, ${y}px)`;
    });

    bloomPipeline.render();
  }

  renderer.setAnimationLoop(render);

  function setViewMode(mode) {
    const next = mode === 'destination' ? 'destination' : 'route';
    if (next === 'route') {
      buildJourneyRouteScene(activeContext.tripKey, activeContext.customTitle, activeContext.customTripData);
    } else {
      buildTerrainScene(activeContext.tripKey, activeContext.customTitle, activeContext.customTripData);
    }
  }

  return {
    open(tripKey = 'manali', customTitle, customTripData) {
      isOpen = true;
      activeContext = { tripKey: tripKey || 'manali', customTitle: customTitle || '', customTripData: customTripData || null };
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      buildJourneyRouteScene(activeContext.tripKey, activeContext.customTitle, activeContext.customTripData);
    },
    close() {
      isOpen = false;
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    },
    setViewMode,
    setLayer(layerName, enabled) {
      if (Object.prototype.hasOwnProperty.call(layerState, layerName)) {
        layerState[layerName] = Boolean(enabled);
        applyCorridorLayerStates();
      }
    },
    zoom(delta) {
      const dir = camera.position.clone().sub(controls.target);
      const len = dir.length();
      const nextLen = Math.max(9, Math.min(40, len + delta));
      dir.normalize().multiplyScalar(nextLen);
      tweenTargetCam = controls.target.clone().add(dir);
      tweenTargetLook = controls.target.clone();
    },
    resetView() {
      tweenTargetCam = viewMode === 'route' ? new THREE.Vector3(0.4, 13.8, 22.8) : new THREE.Vector3(0, 15.5, 26.5);
      tweenTargetLook = viewMode === 'route' ? new THREE.Vector3(0, 1.4, 1.5) : new THREE.Vector3(0, 2.5, 0.2);
    },
    focusDay,
  };
}

/* ==========================================================================
   INITIALIZE ALL 3D SCENES & EXPOSE GLOBAL BRIDGE
   ========================================================================== */
function boot3DEngine() {
  try {
    const ambient = createAmbientSpace();
    const heroGlobe = createHeroGlobe();
    const terrainExplorer = createTerrainExplorer();

    window.TripPlanner3D = {
      destinations: DESTINATIONS,
      setHeroRoute(destKey) {
        heroGlobe?.selectRoute(destKey);
      },
      setRoute(fromKey, toKey, routeMetaOrKeepZoom) {
        heroGlobe?.setRoute(fromKey, toKey, routeMetaOrKeepZoom);
      },
      setPinMode(mode) {
        heroGlobe?.setPinMode(mode);
      },
      upsertCity(cityObj) {
        return heroGlobe?.upsertDestination(cityObj);
      },
      focusHero() {
        heroGlobe?.focusActiveRoute();
      },
      zoomIn() {
        heroGlobe?.zoomIn();
      },
      zoomOut() {
        heroGlobe?.zoomOut();
      },
      viewFullEarth() {
        heroGlobe?.setFullEarthView();
      },
      getHeroRoute() {
        return heroGlobe?.getActiveRoute() ?? null;
      },
      getHeroOrigin() {
        return heroGlobe?.getActiveOrigin() ?? null;
      },
      openTerrain(tripKey, customTitle, customTripData) {
        terrainExplorer?.open(tripKey || 'manali', customTitle, customTripData);
      },
      closeTerrain() {
        terrainExplorer?.close();
      },
      setTerrainViewMode(mode) {
        terrainExplorer?.setViewMode(mode);
      },
      setTerrainLayer(layerName, enabled) {
        terrainExplorer?.setLayer(layerName, enabled);
      },
      zoomTerrain(delta) {
        terrainExplorer?.zoom(delta);
      },
      resetTerrainView() {
        terrainExplorer?.resetView();
      },
      setCosmic(isCosmic) {
        ambient?.setCosmic(isCosmic);
      },
    };
    window.dispatchEvent(new Event('tripplanner3d:ready'));
  } catch (err) {
    console.warn('3D WebGL initialization fallback:', err);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot3DEngine);
} else {
  boot3DEngine();
}
