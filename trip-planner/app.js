/* ==========================================================================
   TripPlanner 3D — AI Planner, Custom Cities, Draggable Chat & Inspector
   ========================================================================== */

const PAGE_META = {
  home: { label: 'Home', icon: 'fa-solid fa-house' },
  trips: { label: 'My Trips', icon: 'fa-solid fa-suitcase-rolling' },
  saved: { label: 'Saved Plans', icon: 'fa-solid fa-bookmark' },
  settings: { label: 'Settings', icon: 'fa-solid fa-gear' },
  help: { label: 'Help & Support', icon: 'fa-regular fa-circle-question' },
};

const CITY_CATALOG = {
  patna: {
    name: 'Patna',
    lat: 25.5941,
    lon: 85.1376,
    defaultDays: 3,
    dailyStayPerPerson: 1350,
    tag: 'Heritage & Riverfront',
    places: 'Sabhyata Dwar, Takht Sri Patna Sahib, Eco Park',
    hotelName: 'Maurya Heritage Stay',
    img: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80',
    desc: 'Historic capital hub connecting northern hills, beaches & royal palaces!',
    terrainPreset: 'canyon',
    landmarkType: 'riverfront',
  },
  indore: {
    name: 'Indore',
    lat: 22.7196,
    lon: 75.8577,
    defaultDays: 2,
    dailyStayPerPerson: 1550,
    tag: 'Food & Holkar Heritage',
    places: 'Rajwada Palace, Sarafa Night Bazaar, Chappan Dukan',
    hotelName: 'Lemon Tree Hotel Indore',
    img: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80',
    desc: 'Vibrant Malwa hub famed for Rajwada heritage and street food markets!',
    terrainPreset: 'desert',
    landmarkType: 'palace',
  },
  ujjain: {
    name: 'Ujjain',
    lat: 23.1765,
    lon: 75.7885,
    defaultDays: 2,
    dailyStayPerPerson: 1300,
    tag: 'Mahakal Jyotirlinga',
    places: 'Mahakaleshwar Jyotirlinga, Mahakal Lok, Kal Bhairav, Ram Ghat',
    hotelName: 'Hotel Shipra Residency',
    img: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=900&q=80',
    desc: 'Sacred Shipra city home to Shri Mahakaleshwar Jyotirlinga & Mahakal Lok corridor!',
    terrainPreset: 'desert',
    landmarkType: 'temple',
  },
  manali: {
    name: 'Manali',
    lat: 32.2432,
    lon: 77.1892,
    defaultDays: 5,
    dailyStayPerPerson: 1500,
    tag: 'Himalayan Escape',
    places: 'Solang Valley, Hadimba Temple, Atal Tunnel, Old Manali',
    hotelName: 'Old Manali Homestay',
    img: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80',
    desc: 'Snow-capped peaks, glacier rivers & thrilling Himalayan passes!',
    terrainPreset: 'alpine',
    landmarkType: 'alpine',
  },
  rishikesh: {
    name: 'Rishikesh',
    lat: 30.0869,
    lon: 78.2676,
    defaultDays: 3,
    dailyStayPerPerson: 1200,
    tag: 'Adventure & Yoga',
    places: 'Laxman Jhula, Triveni Ghat, Shivpuri Rafting, Beatles Ashram',
    hotelName: 'Tapovan Riverside Lodge',
    img: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=900&q=80',
    desc: 'White-water Ganga rafting, cliff jumping & serene evening Aarti!',
    terrainPreset: 'canyon',
    landmarkType: 'temple',
  },
  goa: {
    name: 'Goa',
    lat: 15.2993,
    lon: 74.124,
    defaultDays: 6,
    dailyStayPerPerson: 1850,
    tag: 'Beach & Nightlife',
    places: 'Calangute Beach, Fort Aguada, Old Goa Basilica, Dudhsagar Falls',
    hotelName: 'Baga Seaside Resort',
    img: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80',
    desc: 'Golden Konkan beaches, water sports, Portuguese forts & sunset cruises!',
    terrainPreset: 'coastal',
    landmarkType: 'coastal',
  },
  jaipur: {
    name: 'Jaipur',
    lat: 26.9124,
    lon: 75.7873,
    defaultDays: 4,
    dailyStayPerPerson: 1450,
    tag: 'Royal Heritage',
    places: 'Amber Fort, Hawa Mahal, City Palace, Nahargarh Sunset',
    hotelName: 'Pink City Haveli',
    img: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=80',
    desc: 'Sandstone palaces, hillside fort sunsets & Rajasthani hospitality!',
    terrainPreset: 'desert',
    landmarkType: 'palace',
  },
  darjeeling: {
    name: 'Darjeeling',
    lat: 27.041,
    lon: 88.2663,
    defaultDays: 5,
    dailyStayPerPerson: 1400,
    tag: 'Tea Gardens & Mist',
    places: 'Tiger Hill, Batasia Loop, Tsomgo Lake, MG Marg',
    hotelName: 'Himalayan Tea View Villa',
    img: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80',
    desc: 'Kanchenjunga sunrises, toy-train loops & lush emerald tea slopes!',
    terrainPreset: 'alpine',
    landmarkType: 'hilltown',
  },
  udaipur: {
    name: 'Udaipur',
    lat: 24.5854,
    lon: 73.7125,
    defaultDays: 4,
    dailyStayPerPerson: 1750,
    tag: 'Lakes & Palaces',
    places: 'City Palace, Lake Pichola, Fateh Sagar Lake, Sajjangarh',
    hotelName: 'Lake Pichola Boutique Stay',
    img: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=900&q=80',
    desc: 'Marble lakeside palaces, boat rides & twilight Aravalli vistas!',
    terrainPreset: 'desert',
    landmarkType: 'palace',
  },
  meghalaya: {
    name: 'Meghalaya',
    lat: 25.5788,
    lon: 91.8933,
    defaultDays: 6,
    dailyStayPerPerson: 1650,
    tag: 'Waterfalls & Bridges',
    places: 'Nohkalikai Falls, Double Decker Root Bridge, Dawki River',
    hotelName: 'Shillong Pine Eco Lodge',
    img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
    desc: 'Crystal-clear Umngot waters, cloud cliffs & bamboo forest treks!',
    terrainPreset: 'canyon',
    landmarkType: 'waterfall',
  },
  varanasi: {
    name: 'Varanasi',
    lat: 25.3176,
    lon: 82.9739,
    defaultDays: 2,
    dailyStayPerPerson: 1250,
    tag: 'Sacred Ghats',
    places: 'Dashashwamedh Ghat, Kashi Vishwanath, Sarnath, Assi Ghat',
    hotelName: 'Ganges Heritage Haveli',
    img: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=900&q=80',
    desc: 'Dawn Ganga boat rides, ancient temple corridors & evening Aarti!',
    terrainPreset: 'canyon',
    landmarkType: 'temple',
  },
  bhopal: {
    name: 'Bhopal',
    lat: 23.2599,
    lon: 77.4126,
    defaultDays: 3,
    dailyStayPerPerson: 1450,
    tag: 'City of Lakes',
    places: 'Upper Lake, Van Vihar, Bhimbetka Caves, Taj-ul-Masajid',
    hotelName: 'Jehan Numa Palace Stay',
    img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
    desc: 'Emerald lakes, UNESCO Bhimbetka rock shelters & lakeside drives!',
    terrainPreset: 'canyon',
    landmarkType: 'lake',
  },
  pachmarhi: {
    name: 'Pachmarhi',
    lat: 22.4674,
    lon: 78.4346,
    defaultDays: 3,
    dailyStayPerPerson: 1550,
    tag: 'Satpura Queen Hills',
    places: 'Bee Falls, Dhoopgarh Peak, Jata Shankar, Pandav Caves',
    hotelName: 'Satpura Retreat Lodge',
    img: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80',
    desc: 'Lush Satpura plateau waterfalls, sandstone caves & sunset peaks!',
    terrainPreset: 'alpine',
    landmarkType: 'waterfall',
  },
  delhi: {
    name: 'Delhi',
    lat: 28.6139,
    lon: 77.209,
    defaultDays: 3,
    dailyStayPerPerson: 1850,
    tag: 'Imperial Capital',
    places: 'India Gate, Qutub Minar, Humayun Tomb, Red Fort',
    hotelName: 'Connaught Heritage Hotel',
    img: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80',
    desc: 'Mughal architecture, lively markets & seamless metro/rail links!',
    terrainPreset: 'desert',
    landmarkType: 'monument',
  },
  leh: {
    name: 'Leh Ladakh',
    lat: 34.1526,
    lon: 77.5771,
    defaultDays: 7,
    dailyStayPerPerson: 2100,
    tag: 'High Altitude Pass',
    places: 'Pangong Tso, Nubra Valley, Khardung La, Shanti Stupa',
    hotelName: 'Leh Alpine Retreat',
    img: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=900&q=80',
    desc: 'Turquoise alpine lakes, double-hump dunes & towering mountain passes!',
    terrainPreset: 'alpine',
    landmarkType: 'alpine',
  },
  srinagar: {
    name: 'Kashmir',
    lat: 34.0837,
    lon: 74.7973,
    defaultDays: 6,
    dailyStayPerPerson: 1950,
    tag: 'Valleys & Shikara',
    places: 'Dal Lake, Gulmarg Gondola, Pahalgam Valley, Sonamarg',
    hotelName: 'Dal Lake Cedar Houseboat',
    img: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=900&q=80',
    desc: 'Floating Shikara mornings, snowmeadow cable cars & saffron valleys!',
    terrainPreset: 'alpine',
    landmarkType: 'lake',
  },
  mumbai: {
    name: 'Mumbai',
    lat: 19.076,
    lon: 72.8777,
    defaultDays: 3,
    dailyStayPerPerson: 2100,
    tag: 'Cosmopolitan Coast',
    places: 'Marine Drive, Gateway of India, Elephanta Caves, Bandra Fort',
    hotelName: 'Colaba Seafront Hotel',
    img: 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?auto=format&fit=crop&w=900&q=80',
    desc: 'Art Deco seafronts, ferry islands & vibrant coastal street food!',
    terrainPreset: 'coastal',
    landmarkType: 'skyline',
  },
  kerala: {
    name: 'Kerala',
    lat: 9.9312,
    lon: 76.2673,
    defaultDays: 5,
    dailyStayPerPerson: 1850,
    tag: 'Backwaters & Munnar',
    places: 'Alleppey Houseboats, Munnar Tea Hills, Fort Kochi',
    hotelName: 'Alleppey Emerald Houseboat',
    img: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80',
    desc: 'Emerald backwater cruises, misty Western Ghats & spice trails!',
    terrainPreset: 'coastal',
    landmarkType: 'coastal',
  },
  andaman: {
    name: 'Andaman',
    lat: 11.6234,
    lon: 92.7265,
    defaultDays: 5,
    dailyStayPerPerson: 2450,
    tag: 'Coral Islands',
    places: 'Radhanagar Beach, Elephant Reef, Cellular Jail',
    hotelName: 'Havelock Island Lagoon Resort',
    img: 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&w=900&q=80',
    desc: 'Bioluminescent lagoons, scuba coral reefs & emerald island coves!',
    terrainPreset: 'coastal',
    landmarkType: 'coastal',
  },
  kutch: {
    name: 'Rann of Kutch',
    lat: 23.7337,
    lon: 69.8597,
    defaultDays: 4,
    dailyStayPerPerson: 1700,
    tag: 'White Salt Desert',
    places: 'Great Rann Salt Flats, Kalo Dungar, Mandvi Beach',
    hotelName: 'Dhordo Starlight Tent',
    img: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=900&q=80',
    desc: 'Moonlit white salt flats, Kutchi crafts & desert horizons!',
    terrainPreset: 'desert',
    landmarkType: 'desert',
  },
  kathmandu: {
    name: 'Kathmandu',
    lat: 27.7172,
    lon: 85.324,
    defaultDays: 4,
    dailyStayPerPerson: 1750,
    tag: 'Himalayan Stupas',
    places: 'Boudhanath Stupa, Swayambhunath, Patan Square',
    hotelName: 'Thamel Courtyard Inn',
    img: 'https://images.unsplash.com/photo-1544735716-247b058fa349?auto=format&fit=crop&w=900&q=80',
    desc: 'Golden stupas, Himalayan viewpoints & centuries-old temple squares!',
    terrainPreset: 'alpine',
    landmarkType: 'temple',
  },
  dubai: {
    name: 'Dubai',
    lat: 25.2048,
    lon: 55.2708,
    defaultDays: 5,
    dailyStayPerPerson: 4200,
    tag: 'Futuristic Skyline',
    places: 'Burj Khalifa, Dubai Marina, Desert Dunes Safari',
    hotelName: 'Downtown Marina Suites',
    img: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80',
    desc: 'Record-breaking towers, golden dune safaris & waterfront promenades!',
    terrainPreset: 'desert',
    landmarkType: 'skyline',
  },
  singapore: {
    name: 'Singapore',
    lat: 1.3521,
    lon: 103.8198,
    defaultDays: 5,
    dailyStayPerPerson: 4500,
    tag: 'Garden Metropolis',
    places: 'Marina Bay Sands, Gardens by the Bay, Sentosa Island',
    hotelName: 'Orchard Skyview Hotel',
    img: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=80',
    desc: 'Supertree skywalks, hawker food heavens & futuristic island parks!',
    terrainPreset: 'coastal',
    landmarkType: 'skyline',
  },
  bali: {
    name: 'Bali',
    lat: -8.3405,
    lon: 115.092,
    defaultDays: 6,
    dailyStayPerPerson: 3100,
    tag: 'Tropical Terraces',
    places: 'Ubud Rice Terraces, Uluwatu Cliff, Nusa Penida',
    hotelName: 'Ubud Jungle Villa',
    img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80',
    desc: 'Cliffside ocean temples, volcanic peaks & emerald jungle pools!',
    terrainPreset: 'coastal',
    landmarkType: 'coastal',
  },
  maldives: {
    name: 'Maldives',
    lat: 3.2028,
    lon: 73.2207,
    defaultDays: 4,
    dailyStayPerPerson: 5600,
    tag: 'Overwater Atolls',
    places: 'Maafushi Coral Atoll, Overwater Deck, Sunset Cruise',
    hotelName: 'Turquoise Atoll Water Villa',
    img: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=80',
    desc: 'Glass-clear reef lagoons, white sandbanks & starlit ocean decks!',
    terrainPreset: 'coastal',
    landmarkType: 'coastal',
  },
  tokyo: {
    name: 'Tokyo',
    lat: 35.6762,
    lon: 139.6503,
    defaultDays: 7,
    dailyStayPerPerson: 5200,
    tag: 'Neon & Shrines',
    places: 'Shibuya Crossing, Senso-ji Temple, Mt Fuji View',
    hotelName: 'Shinjuku Horizon Hotel',
    img: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=900&q=80',
    desc: 'Neon skylines, bullet trains, ancient shrines & serene Mt Fuji views!',
    terrainPreset: 'alpine',
    landmarkType: 'skyline',
  },
  london: {
    name: 'London',
    lat: 51.5072,
    lon: -0.1276,
    defaultDays: 6,
    dailyStayPerPerson: 5400,
    tag: 'Historic Thames',
    places: 'Tower Bridge, London Eye, Big Ben & Westminster',
    hotelName: 'Kensington Boutique Hotel',
    img: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=900&q=80',
    desc: 'Royal landmarks, Big Ben clock tower, London Eye & Thames cruises!',
    terrainPreset: 'canyon',
    landmarkType: 'london',
  },
  paris: {
    name: 'Paris',
    lat: 48.8566,
    lon: 2.3522,
    defaultDays: 5,
    dailyStayPerPerson: 5100,
    tag: 'Eiffel & Seine',
    places: 'Eiffel Tower, Louvre Museum, Seine River Cruise, Montmartre',
    hotelName: 'Le Marais Boutique Hotel',
    img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=80',
    desc: 'Iconic Eiffel Tower skyline, Seine riverfronts & illuminated avenues!',
    terrainPreset: 'canyon',
    landmarkType: 'eiffel',
  },
  istanbul: {
    name: 'Istanbul',
    lat: 41.0082,
    lon: 28.9784,
    defaultDays: 5,
    dailyStayPerPerson: 4200,
    tag: 'Eurasia & Domes',
    places: 'Hagia Sophia, Blue Mosque, Grand Bazaar, Bosphorus Strait Cruise',
    hotelName: 'Sultanahmet Ottoman Suites',
    img: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80',
    desc: 'Two-continent skyline bridging Bosphorus waters, grand domes & spice bazaars!',
    terrainPreset: 'canyon',
    landmarkType: 'palace',
  },
  cairo: {
    name: 'Cairo',
    lat: 30.0444,
    lon: 31.2357,
    defaultDays: 5,
    dailyStayPerPerson: 3800,
    tag: 'Pyramids & Nile',
    places: 'Great Pyramids of Giza, Sphinx, Egyptian Museum, Khan el-Khalili',
    hotelName: 'Nile View Giza Resort',
    img: 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=900&q=80',
    desc: 'Golden desert plateau overlooking the ancient Pyramids & timeless Nile corniche!',
    terrainPreset: 'desert',
    landmarkType: 'desert',
  },
  capetown: {
    name: 'Cape Town',
    lat: -33.9249,
    lon: 18.4241,
    defaultDays: 6,
    dailyStayPerPerson: 4700,
    tag: 'Table Mountain Coast',
    places: 'Table Mountain Cableway, Cape Point, Boulders Beach, V&A Waterfront',
    hotelName: 'Twelve Apostles Sea View Hotel',
    img: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=900&q=80',
    desc: 'Dramatic cliffside ocean drives winding beneath Table Mountain!',
    terrainPreset: 'coastal',
    landmarkType: 'coastal',
  },
  rome: {
    name: 'Rome',
    lat: 41.9028,
    lon: 12.4964,
    defaultDays: 5,
    dailyStayPerPerson: 5200,
    tag: 'Colosseum & Ruins',
    places: 'Colosseum Arena, Pantheon, Trevi Fountain, Vatican Museums',
    hotelName: 'Trastevere Heritage Palazzo',
    img: 'https://images.unsplash.com/photo-1552832231-c0171afdd46a?auto=format&fit=crop&w=900&q=80',
    desc: 'Eternal City avenues linking travertine monuments, fountains & cobbled piazzas!',
    terrainPreset: 'canyon',
    landmarkType: 'monument',
  },
  zurich: {
    name: 'Zurich',
    lat: 47.3769,
    lon: 8.5417,
    defaultDays: 5,
    dailyStayPerPerson: 6400,
    tag: 'Swiss Alps & Lake',
    places: 'Lake Zurich Promenade, Uetliberg Peak, Old Town Lindenhof, Mount Titlis Day Trip',
    hotelName: 'Baur au Lac Alpine Stay',
    img: 'https://images.unsplash.com/photo-1515488764276-beab7607c1e6?auto=format&fit=crop&w=900&q=80',
    desc: 'Snow-capped Swiss Alpine ridges framing glacial lakes & scenic rail corridors!',
    terrainPreset: 'alpine',
    landmarkType: 'lake',
  },
  newyork: {
    name: 'New York',
    lat: 40.7128,
    lon: -74.006,
    defaultDays: 6,
    dailyStayPerPerson: 6800,
    tag: 'Manhattan Skyline',
    places: 'Times Square, Central Park, Statue of Liberty, Brooklyn Bridge',
    hotelName: 'Midtown Hudson Skyline Hotel',
    img: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=900&q=80',
    desc: 'Iconic glass-tower canyons, harbor ferries & illuminated avenues across Manhattan!',
    terrainPreset: 'canyon',
    landmarkType: 'skyline',
  },
  sanfrancisco: {
    name: 'San Francisco',
    lat: 37.7749,
    lon: -122.4194,
    defaultDays: 6,
    dailyStayPerPerson: 6600,
    tag: 'Golden Gate Bay',
    places: 'Golden Gate Bridge, Alcatraz Island, Fisherman Wharf, Twin Peaks',
    hotelName: 'Embarcadero Bayfront Inn',
    img: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=900&q=80',
    desc: 'Steep coastal hills & suspension bridge spans above the misty Pacific bay!',
    terrainPreset: 'coastal',
    landmarkType: 'coastal',
  },
  toronto: {
    name: 'Toronto',
    lat: 43.6532,
    lon: -79.3832,
    defaultDays: 5,
    dailyStayPerPerson: 5600,
    tag: 'CN Tower & Lakeshore',
    places: 'CN Tower EdgeWalk, Toronto Islands, Distillery District, Niagara Day Route',
    hotelName: 'Harbourfront Yorkville Suites',
    img: 'https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&fit=crop&w=900&q=80',
    desc: 'Waterfront towers overlooking Lake Ontario islands and vibrant multicultural quarters!',
    terrainPreset: 'canyon',
    landmarkType: 'skyline',
  },
  rio: {
    name: 'Rio de Janeiro',
    lat: -22.9068,
    lon: -43.1729,
    defaultDays: 6,
    dailyStayPerPerson: 4900,
    tag: 'Sugarloaf & Coast',
    places: 'Christ the Redeemer, Sugarloaf Mountain, Copacabana Beach, Tijuca Forest',
    hotelName: 'Copacabana Oceanfront Palace',
    img: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=900&q=80',
    desc: 'Granite peaks soaring straight above Atlantic coves & sweeping golden beaches!',
    terrainPreset: 'coastal',
    landmarkType: 'coastal',
  },
  cusco: {
    name: 'Cusco',
    lat: -13.5319,
    lon: -71.9675,
    defaultDays: 6,
    dailyStayPerPerson: 4600,
    tag: 'Andes & Machu Picchu',
    places: 'Machu Picchu Citadel, Sacred Valley, Plaza de Armas, Rainbow Mountain',
    hotelName: 'Sacred Valley Andean Lodge',
    img: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=900&q=80',
    desc: 'High-altitude Andean mountain ridges leading to cloud-forest Incan citadels!',
    terrainPreset: 'alpine',
    landmarkType: 'hilltown',
  },
  bangkok: {
    name: 'Bangkok',
    lat: 13.7563,
    lon: 100.5018,
    defaultDays: 4,
    dailyStayPerPerson: 3100,
    tag: 'Golden Temples & River',
    places: 'Grand Palace, Wat Arun, Chao Phraya River Cruise, Chatuchak Market',
    hotelName: 'Riverside Siam Heritage Hotel',
    img: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=900&q=80',
    desc: 'Gilded temple spires glowing beside bustling river canals and modern skytrains!',
    terrainPreset: 'coastal',
    landmarkType: 'temple',
  },
  seoul: {
    name: 'Seoul',
    lat: 37.5665,
    lon: 126.978,
    defaultDays: 5,
    dailyStayPerPerson: 5200,
    tag: 'Namsan & Palaces',
    places: 'Gyeongbokgung Palace, N Seoul Tower, Bukchon Hanok Village, Myeongdong',
    hotelName: 'Gangnam Hanok Boutique Stay',
    img: 'https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=900&q=80',
    desc: 'Mountain-ringed neon metropolis blending royal palaces with high-speed rail corridors!',
    terrainPreset: 'mountain',
    landmarkType: 'skyline',
  },
  sydney: {
    name: 'Sydney',
    lat: -33.8688,
    lon: 151.2093,
    defaultDays: 7,
    dailyStayPerPerson: 6200,
    tag: 'Harbour & Coast',
    places: 'Sydney Opera House, Harbour Bridge, Bondi Beach Walk, Darling Harbour',
    hotelName: 'Circular Quay Harbour Hotel',
    img: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=900&q=80',
    desc: 'Sunlit sparkling harbour sails, coastal sandstone cliffs & iconic ocean walks!',
    terrainPreset: 'coastal',
    landmarkType: 'coastal',
  },
  auckland: {
    name: 'Auckland',
    lat: -36.8485,
    lon: 174.7633,
    defaultDays: 7,
    dailyStayPerPerson: 5900,
    tag: 'Fjords & Volcano Bays',
    places: 'Sky Tower, Waiheke Island Ferry, Mount Eden Crater, Waitomo Day Route',
    hotelName: 'Viaduct Harbour Waterfront Stay',
    img: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=900&q=80',
    desc: 'Emerald volcanic cones & Pacific sailing bays linking North Island wonders!',
    terrainPreset: 'coastal',
    landmarkType: 'lake',
  },
  nainital: {
    name: 'Nainital',
    lat: 29.3919,
    lon: 79.4542,
    defaultDays: 4,
    dailyStayPerPerson: 1650,
    tag: 'Emerald Lake Hills',
    places: 'Naini Lake Boating, Mall Road, Snow View Point, Bhimtal & Kainchi Dham',
    hotelName: 'Naini Lakefront Inn',
    img: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80',
    desc: 'Kumaon hill bowl ringed by pine ridges & emerald boating lakes via Kathgodam/Delhi!',
    terrainPreset: 'alpine',
    landmarkType: 'lake',
  },
};

const savedPlanCatalog = {};

const CURATED_HOTELS = {
  manali: [
    { name: 'Old Manali Mountain Homestay', tier: 'Budget', area: 'Old Manali', rating: '4.5', pricePerNight: 1350, highlight: 'Beas riverside wood balconies & bonfires' },
    { name: 'Snow Valley Resorts', tier: 'Mid-Range', area: 'Log Huts Road', rating: '4.6', pricePerNight: 2900, highlight: 'Heated valley-view rooms & breakfast' },
    { name: 'Span Resort & Spa', tier: 'Premium', area: 'Kullu–Manali Bank', rating: '4.8', pricePerNight: 6400, highlight: 'Luxury riverfront cottages & spa' },
  ],
  ujjain: [
    { name: 'Meghdoot Yatri Niwas', tier: 'Budget', area: 'Railway Station Road', rating: '4.2', pricePerNight: 950, highlight: 'Clean AC rooms 6 mins from station' },
    { name: 'Hotel Shipra Residency', tier: 'Mid-Range', area: 'Near Mahakal Lok', rating: '4.4', pricePerNight: 1850, highlight: 'Walking proximity to Mahakal Corridor' },
    { name: 'Anjushree Resort & Spa', tier: 'Premium', area: 'Indore Road', rating: '4.6', pricePerNight: 4200, highlight: 'Pure-veg fine dining, pool & family suites' },
  ],
  goa: [
    { name: 'Calangute Palm Inn', tier: 'Budget', area: 'North Goa', rating: '4.2', pricePerNight: 1450, highlight: '5-minute walk to Calangute shoreline' },
    { name: 'Baga Seaside Boutique Villa', tier: 'Mid-Range', area: 'Baga Beach', rating: '4.5', pricePerNight: 3100, highlight: 'Pool deck & complimentary scooter desk' },
    { name: 'Taj Fort Aguada Resort', tier: 'Premium', area: 'Sinquerim Cliff', rating: '4.9', pricePerNight: 9200, highlight: 'Iconic headland sunset ocean view' },
  ],
  jaipur: [
    { name: 'Pink City Heritage Haveli', tier: 'Budget', area: 'Bani Park', rating: '4.3', pricePerNight: 1350, highlight: 'Courtyard breakfast & fort cab desk' },
    { name: 'Alsisar Haveli', tier: 'Mid-Range', area: 'Sansar Chandra Rd', rating: '4.6', pricePerNight: 3600, highlight: 'Hand-painted Rajputana arches & pool' },
    { name: 'Rambagh Palace Stay', tier: 'Premium', area: 'Bhawani Singh Rd', rating: '4.9', pricePerNight: 12500, highlight: 'Royal garden suites & heritage dining' },
  ],
  rishikesh: [
    { name: 'Tapovan Riverside Lodge', tier: 'Budget', area: 'Tapovan', rating: '4.3', pricePerNight: 1150, highlight: 'Steps from Laxman Jhula & rafting' },
    { name: 'Aloha On The Ganges', tier: 'Mid-Range', area: 'Lakshman Jhula', rating: '4.6', pricePerNight: 3800, highlight: 'Infinity pool facing Ganga hills' },
    { name: 'Taj Rishikesh Resort', tier: 'Premium', area: 'Singthali Shore', rating: '4.9', pricePerNight: 11000, highlight: 'Private river beach & wellness pavilion' },
  ],
};

const CURATED_PLACES = {
  ujjain: [
    { name: 'Mahakaleshwar Jyotirlinga & Mahakal Lok', category: 'Sacred Shrine', bestTime: 'Dawn / Evening', tip: 'Book Bhasma Aarti or Sheeghra Darshan pass online ahead.' },
    { name: 'Kal Bhairav Temple', category: 'Ancient Temple', bestTime: 'Morning', tip: 'Historic shrine overlooking the Shipra riverfront.' },
    { name: 'Ram Ghat (Shipra River)', category: 'Evening Aarti', bestTime: 'Sunset (6–7 PM)', tip: 'Peaceful sandstone ghats illuminated with oil lamps.' },
    { name: 'Sandipani Ashram & Mangalnath', category: 'Heritage', bestTime: 'Late Morning', tip: 'Ancient Vedic learning site and river viewpoint.' },
  ],
  manali: [
    { name: 'Solang Valley & Paragliding Ridge', category: 'Snow & Adventure', bestTime: 'Morning (9 AM)', tip: 'Take ropeway early before afternoon cloud cover.' },
    { name: 'Atal Tunnel & Sissu Waterfall', category: 'Alpine Pass', bestTime: 'Midday', tip: 'Cross 9 km Himalayan tunnel into snowy Lahaul Valley.' },
    { name: 'Hadimba Devi Temple', category: 'Forest Shrine', bestTime: 'Morning', tip: 'Quiet cedar forest pagoda away from Mall traffic.' },
    { name: 'Old Manali Cafés & Vashisht Hot Springs', category: 'Culture & Relax', bestTime: 'Evening', tip: 'Warm sulfur springs followed by riverside live music.' },
  ],
  goa: [
    { name: 'Calangute & Baga Coast', category: 'Beaches & Watersports', bestTime: 'Morning / Sunset', tip: 'Try parasailing & coastal sunset shacks.' },
    { name: 'Fort Aguada Headland', category: 'Sea Fort', bestTime: 'Late Afternoon', tip: 'Panoramic Arabian Sea cliffs and historic lighthouse.' },
    { name: 'Old Goa Basilica & Fontainhas', category: 'Portuguese Heritage', bestTime: 'Morning', tip: 'Colorful Latin Quarter lanes & UNESCO cathedrals.' },
    { name: 'Dudhsagar Falls / Palolem Kayak', category: 'Nature', bestTime: 'Morning', tip: 'Calm southern cove or lush jungle waterfall trail.' },
  ],
  jaipur: [
    { name: 'Amber Fort & Maota Lake', category: 'Hilltop Fort', bestTime: '8:30 AM', tip: 'Visit Sheesh Mahal early to avoid tour rush.' },
    { name: 'Hawa Mahal & Johari Bazaar', category: 'Pink City Landmark', bestTime: 'Morning Light', tip: 'Best facade photos from across the street rooftop café.' },
    { name: 'Nahargarh Fort Sunset Viewpoint', category: 'Panorama', bestTime: '5:15 PM', tip: 'Watch the illuminated Pink City skyline from Aravalli ridge.' },
    { name: 'City Palace & Jantar Mantar', category: 'Royal Heritage', bestTime: 'Noon', tip: 'UNESCO astronomical instruments & royal courtyard.' },
  ],
};

/* ==================== STATE ==================== */
let currentUserSession = null;
let welcomeStorageMode = 'db';
let welcomeAuthMode = 'login';
let userManuallyEditedDates = false;

function computeSmartRouteDays(fromKey, destKey) {
  const fromCity = getCity(fromKey);
  const toCity = getCity(destKey);
  if (!toCity) return 3;
  if (fromCity && toCity) {
    const distKm = haversineKm(fromCity.lat, fromCity.lon, toCity.lat, toCity.lon);
    if (distKm < 120) return 2;
    if (distKm < 450) return Math.min(3, Number(toCity.defaultDays) || 3);
  }
  return Math.max(2, Number(toCity.defaultDays) || 4);
}

function applySmartDefaultDates(fromKey, destKey) {
  if (userManuallyEditedDates) return;
  const startEl = document.getElementById('homeStartDate');
  const endEl = document.getElementById('homeEndDate');
  if (!startEl || !endEl) return;
  const targetDays = computeSmartRouteDays(fromKey, destKey);
  const today = new Date();
  const baseStartMs = Date.parse(startEl.value || '');
  const startDate = !Number.isNaN(baseStartMs) && baseStartMs >= today.getTime() - 86400000
    ? new Date(baseStartMs)
    : new Date(today.getTime() + 5 * 86400000);
  const endDate = new Date(startDate.getTime() + (targetDays - 1) * 86400000);
  startEl.value = getLocalIsoDate(startDate);
  endEl.value = getLocalIsoDate(endDate);
  endEl.min = startEl.value;
  document.getElementById('homeDateError')?.classList.add('hidden');
}
let activeOriginKey = null;
let activeDestKey = null;
let activePinMode = 'to';
let activeHomeMode = 'plan';
let selectedTransportTier = 'balanced';
let selectedTransportMode = 'auto'; // 'auto' | 'hybrid' | 'train' | 'bus' | 'flight' | 'car'
let activeTripStatusFilter = 'all';
let activeDrawerTripKey = null;
let activeInspectorTab = 'all';
let managedTripId = null;
let toastTimer = null;
let supportTicketsList = [];
const TRIP_STATUS_META = {
  upcoming: { label: 'Upcoming', badgeClass: 'bg-blue-600' },
  ongoing: { label: 'Ongoing', badgeClass: 'bg-amber-500' },
  completed: { label: 'Completed', badgeClass: 'bg-emerald-600' },
  cancelled: { label: 'Cancelled', badgeClass: 'bg-rose-500' },
};
const DEFAULT_AGENT_PREFERENCES = {
  transportModes: ['Train', 'Flight'],
  priority: 'Cheapest',
  hotelMinStars: '3 Star & above (Recommended)',
  nearCityCenter: true,
  stayTypes: ['Hotel', 'Homestay'],
  pace: 'Balanced',
  interests: ['Nature', 'Adventure', 'Food'],
};
let floatingChatOpen = false;
let floatingChatBusy = false;
const floatingChatHistory = [];
let userAiState = {
  apiKey: '',
  provider: 'auto',
  model: '',
  baseUrl: '',
  apiKeyMasked: '',
  hasKey: false,
};

const CITY_WEATHER_CACHE = {};
const customTripDetails = {};
const managedTripBookings = {};
const customBudgetLimitsByRoute = {};

const BUDGET_CATEGORIES = [
  { key: 'transport', label: 'Intercity Transport', icon: 'fa-solid fa-route', color: '#3b82f6', badgeBg: 'bg-blue-500/10 text-blue-700', hint: 'Train, Flight, Bus or Hybrid legs' },
  { key: 'stay', label: 'Hotels & Stays', icon: 'fa-solid fa-hotel', color: '#6366f1', badgeBg: 'bg-indigo-500/10 text-indigo-700', hint: 'Rooms across trip nights' },
  { key: 'food', label: 'Food & Dining', icon: 'fa-solid fa-utensils', color: '#f59e0b', badgeBg: 'bg-amber-500/10 text-amber-700', hint: 'Meals, street food & cafés' },
  { key: 'localTransit', label: 'Local Cab & Auto', icon: 'fa-solid fa-taxi', color: '#06b6d4', badgeBg: 'bg-cyan-500/10 text-cyan-700', hint: 'Station pickup, sightseeing cab & metro' },
  { key: 'sightseeing', label: 'Sightseeing & Tickets', icon: 'fa-solid fa-ticket', color: '#8b5cf6', badgeBg: 'bg-violet-500/10 text-violet-700', hint: 'Monuments, museums & passes' },
  { key: 'shopping', label: 'Shopping & Souvenirs', icon: 'fa-solid fa-bag-shopping', color: '#ec4899', badgeBg: 'bg-pink-500/10 text-pink-700', hint: 'Local markets, gifts & clothes' },
  { key: 'misc', label: 'Emergency & Misc Buffer', icon: 'fa-solid fa-shield-heart', color: '#10b981', badgeBg: 'bg-emerald-500/10 text-emerald-700', hint: 'Tips, water & unplanned extras' },
];

function getShoppingBasePerPerson(toKey, isIntl) {
  const highShop = new Set(['dubai', 'paris', 'london', 'newyork', 'sanfrancisco', 'tokyo', 'seoul', 'singapore', 'istanbul', 'bangkok']);
  const midShop = new Set(['jaipur', 'mumbai', 'delhi', 'indore', 'udaipur', 'goa', 'sydney', 'rome', 'toronto', 'hyderabad', 'kolkata', 'bali']);
  const k = String(toKey || '').toLowerCase();
  if (highShop.has(k) || isIntl) return 3200;
  if (midShop.has(k)) return 1600;
  return 1000;
}

/* ==================== CORE HELPERS ==================== */
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = String(str ?? '');
  return div.innerHTML;
}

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

function formatINR(amount) {
  return '₹' + Math.round(Number(amount) || 0).toLocaleString('en-IN');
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

function getCity(key) {
  return (key && CITY_CATALOG[key]) || null;
}

function ensureCityIn3D(key, colorHex = 0x22d3ee) {
  const entry = CITY_CATALOG[key];
  if (!entry || !window.TripPlanner3D?.upsertCity) return;
  window.TripPlanner3D.upsertCity({
    key,
    name: entry.name,
    lat: entry.lat,
    lon: entry.lon,
    color: colorHex,
    days: entry.defaultDays,
    tag: entry.tag,
    tier: 'core',
  });
}

function syncActiveRouteTo3DGlobe(keepZoomDist = false) {
  if (!window.TripPlanner3D) return;
  if (activeOriginKey && CITY_CATALOG[activeOriginKey]) ensureCityIn3D(activeOriginKey, 0xfbbf24);
  if (activeDestKey && CITY_CATALOG[activeDestKey]) ensureCityIn3D(activeDestKey, 0x22d3ee);
  const est = getActiveRouteDetails(true);
  const resolved = resolveEffectiveRouteTransport(est);
  window.TripPlanner3D.setRoute(activeOriginKey, activeDestKey, {
    keepZoomDist: Boolean(keepZoomDist),
    activeMode: resolved.activeMode,
    hybridRoute: resolved.hybridRoute,
  });
}

const HYBRID_GATEWAYS = {
  nainital: { hubName: 'New Delhi', hubLat: 28.6139, hubLon: 77.209, minDistKm: 260, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Overnight Superfast / Express Rail', note2Bus: 'Volvo AC Coach / Kathgodam Foothill Link' },
  bhimtal: { hubName: 'New Delhi', hubLat: 28.6139, hubLon: 77.209, minDistKm: 260, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Express Rail to Delhi', note2Bus: 'Overnight Volvo Bus to Bhimtal' },
  corbett: { hubName: 'New Delhi', hubLat: 28.6139, hubLon: 77.209, minDistKm: 260, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Rail Connection to Delhi/Ramnagar', note2Bus: 'AC Coach / Safari Gate Transfer' },
  mussoorie: { hubName: 'New Delhi', hubLat: 28.6139, hubLon: 77.209, minDistKm: 320, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Express Train to New Delhi', note2Bus: 'Dehradun–Mussoorie Volvo AC Bus' },
  manali: { hubName: 'New Delhi', hubLat: 28.6139, hubLon: 77.209, minDistKm: 420, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'bus', leg2Base: 'bus', note1Train: 'Superfast Express Rail to Delhi', note2Bus: 'Overnight Semi-Sleeper Volvo to Manali' },
  kasol: { hubName: 'Chandigarh', hubLat: 30.7333, hubLon: 76.7794, minDistKm: 420, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Express Rail to Chandigarh', note2Bus: 'HRTC Volvo AC up to Bhuntar / Kasol' },
  shimla: { hubName: 'Chandigarh', hubLat: 30.7333, hubLon: 76.7794, minDistKm: 420, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Rail to Chandigarh Junction', note2Bus: 'Himalayan Highway Coach / Toy Train Link' },
  dharamshala: { hubName: 'Chandigarh', hubLat: 30.7333, hubLon: 76.7794, minDistKm: 450, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Express Rail to Chandigarh', note2Bus: 'Overnight Kangra Valley Volvo Bus' },
  spiti: { hubName: 'Chandigarh', hubLat: 30.7333, hubLon: 76.7794, minDistKm: 350, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Rail/Flight to Chandigarh Hub', note2Bus: 'Himalayan High-Pass Coach & 4x4 Transfer' },
  leh: { hubName: 'New Delhi', hubLat: 28.6139, hubLon: 77.209, minDistKm: 520, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'flight', leg2Base: 'flight', note1Train: 'Rail/Air to Delhi IGI Hub', note2Bus: 'High-Altitude Himalayan Flight (DEL → IXL)' },
  srinagar: { hubName: 'New Delhi', hubLat: 28.6139, hubLon: 77.209, minDistKm: 520, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'flight', leg2Base: 'bus', note1Train: 'Express Rail/Air to Delhi', note2Bus: 'Connecting Kashmir Link / Jammu Valley Coach' },
  darjeeling: { hubName: 'Siliguri (NJP)', hubLat: 26.7271, hubLon: 88.3953, minDistKm: 350, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Rail/Flight to NJP / Bagdogra', note2Bus: 'Toy Train / Hill Coach up to Darjeeling' },
  gangtok: { hubName: 'Siliguri (NJP)', hubLat: 26.7271, hubLon: 88.3953, minDistKm: 350, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Rail/Flight to NJP / Bagdogra', note2Bus: 'Teesta Highway Cab / Coach to Gangtok' },
  meghalaya: { hubName: 'Guwahati', hubLat: 26.1445, hubLon: 91.7362, minDistKm: 320, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Express Rail/Air to Guwahati', note2Bus: 'Shillong Plateau Tourist Coach / Cab' },
  rishikesh: { hubName: 'New Delhi', hubLat: 28.6139, hubLon: 77.209, minDistKm: 420, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Overnight Express Train to Delhi', note2Bus: 'Haridwar–Rishikesh AC Bus Corridor' },
  pachmarhi: { hubName: 'Bhopal', hubLat: 23.2599, hubLon: 77.4126, minDistKm: 280, leg1Express: 'train', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Intercity Express via Bhopal / Pipariya', note2Bus: 'Satpura Hill Bus / Private Cab' },
  coorg: { hubName: 'Bengaluru', hubLat: 12.9716, hubLon: 77.5946, minDistKm: 380, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Express Rail/Flight to Bengaluru', note2Bus: 'KSRTC Airavat Volvo to Madikeri / Coorg' },
  ooty: { hubName: 'Bengaluru', hubLat: 12.9716, hubLon: 77.5946, minDistKm: 380, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Rail/Flight to Bengaluru Hub', note2Bus: 'Nilgiri Ghat Bus / Cab Ascent' },
  munnar: { hubName: 'Kochi', hubLat: 9.9312, hubLon: 76.2673, minDistKm: 350, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Express Rail/Flight to Kochi', note2Bus: 'Western Ghats Spice Trail Bus / Cab' },
  kodaikanal: { hubName: 'Madurai', hubLat: 9.9252, hubLon: 78.1198, minDistKm: 350, leg1Express: 'flight', leg1Base: 'train', leg2Express: 'car', leg2Base: 'bus', note1Train: 'Rail/Flight to Madurai Hub', note2Bus: 'Palani Hills AC Coach / Taxi' },
  cusco: { hubName: 'Lima', hubLat: -12.0464, hubLon: -77.0428, minDistKm: 900, leg1Express: 'flight', leg1Base: 'flight', leg2Express: 'flight', leg2Base: 'bus', note1Train: 'International Long-Haul Flight to Lima', note2Bus: 'Domestic Andean Link (Flight / Cruz del Sur Coach)' },
};

function computeLegStats(fromLat, fromLon, toLat, toLon, mode, isIntl) {
  const straight = haversineKm(fromLat, fromLon, toLat, toLon);
  const roadKm = Math.round(straight * 1.18);
  const m = String(mode || 'train').toLowerCase();
  if (m === 'flight') {
    const hrs = straight / 680 + 1.4;
    const minP = Math.round((2800 + straight * 2.5) / 100) * 100;
    const maxP = Math.round((4200 + straight * 3.8) / 100) * 100;
    return { duration: formatDurationHours(hrs), priceRange: `₹${minP.toLocaleString('en-IN')} – ₹${maxP.toLocaleString('en-IN')}`, numericPerPerson: minP };
  }
  if (m === 'bus') {
    const hrs = roadKm / 46;
    const minP = Math.round((90 + roadKm * 0.72) / 10) * 10;
    const maxP = Math.round((180 + roadKm * 1.35) / 10) * 10;
    return { duration: formatDurationHours(hrs), priceRange: `₹${minP.toLocaleString('en-IN')} – ₹${maxP.toLocaleString('en-IN')}`, numericPerPerson: Math.round((minP + maxP) * 0.5) };
  }
  if (m === 'car') {
    const hrs = roadKm / 52;
    const minP = Math.round((450 + roadKm * 2.2) / 50) * 50;
    const maxP = Math.round((750 + roadKm * 3.4) / 50) * 50;
    return { duration: formatDurationHours(hrs), priceRange: `₹${minP.toLocaleString('en-IN')} – ₹${maxP.toLocaleString('en-IN')}`, numericPerPerson: Math.round((minP + maxP) * 0.5) };
  }
  const hrs = roadKm / 60;
  const minP = Math.round((110 + roadKm * (isIntl ? 1.5 : 0.75)) / 10) * 10;
  const maxP = Math.round((240 + roadKm * (isIntl ? 2.6 : 1.6)) / 10) * 10;
  return { duration: formatDurationHours(hrs), priceRange: `₹${minP.toLocaleString('en-IN')} – ₹${maxP.toLocaleString('en-IN')}`, numericPerPerson: Math.round((minP + maxP) * 0.5) };
}

function buildHybridRoutePlan(fromCity, toCity, toKey, distKm, isIntl, tier, forceHybrid = false) {
  if (!fromCity || !toCity || fromCity.name === 'Your City') return null;
  const key = String(toKey || slugCity(toCity.name)).toLowerCase();
  let spec = HYBRID_GATEWAYS[key];
  if (!spec && forceHybrid && distKm > 150) {
    spec = {
      hubName: 'New Delhi',
      hubLat: 28.6139,
      hubLon: 77.209,
      minDistKm: 150,
      leg1Express: 'flight',
      leg1Base: 'train',
      leg2Express: 'car',
      leg2Base: 'bus',
      note1Train: 'Express Rail / Air Link via Transit Hub',
      note2Bus: 'Connecting Volvo AC Bus / Highway Cab',
    };
  }
  if (!spec) return null;

  const distToHub = haversineKm(fromCity.lat, fromCity.lon, spec.hubLat, spec.hubLon);
  const distHubToDest = haversineKm(spec.hubLat, spec.hubLon, toCity.lat, toCity.lon);
  const isSensible = distKm >= spec.minDistKm && distToHub > 95 && distHubToDest > 45;
  if (!isSensible && !forceHybrid) return null;
  if (distToHub <= 50 || distHubToDest <= 30) return null;

  const mode1 = tier === 'express' ? spec.leg1Express : distToHub > 1700 ? 'flight' : spec.leg1Base;
  const mode2 = tier === 'express' ? spec.leg2Express : spec.leg2Base;
  const leg1Stats = computeLegStats(fromCity.lat, fromCity.lon, spec.hubLat, spec.hubLon, mode1, isIntl);
  const leg2Stats = computeLegStats(spec.hubLat, spec.hubLon, toCity.lat, toCity.lon, mode2, isIntl);

  const leg1Label = mode1 === 'flight' ? 'Flight' : mode1 === 'train' ? 'Train' : 'Bus';
  const leg2Label = mode2 === 'flight' ? 'Flight' : mode2 === 'car' ? 'Cab' : 'Volvo AC Bus';

  const totalHrsEstimate =
    (distToHub * 1.18) / (mode1 === 'flight' ? 560 : mode1 === 'bus' ? 46 : 60) +
    (distHubToDest * 1.18) / (mode2 === 'flight' ? 540 : mode2 === 'car' ? 52 : 46) +
    1.2;

  return {
    recommended: true,
    hubName: spec.hubName,
    summary: `${leg1Label} to ${spec.hubName} + ${leg2Label} to ${toCity.name}`,
    totalDuration: formatDurationHours(totalHrsEstimate),
    totalCostPerPerson: leg1Stats.numericPerPerson + leg2Stats.numericPerPerson,
    legs: [
      {
        from: fromCity.name,
        to: spec.hubName,
        fromLat: fromCity.lat,
        fromLon: fromCity.lon,
        toLat: spec.hubLat,
        toLon: spec.hubLon,
        mode: mode1,
        duration: leg1Stats.duration,
        priceRange: leg1Stats.priceRange,
        numericPerPerson: leg1Stats.numericPerPerson,
        note: mode1 === 'flight' ? `Fast Air Leg to ${spec.hubName}` : spec.note1Train,
      },
      {
        from: spec.hubName,
        to: toCity.name,
        fromLat: spec.hubLat,
        fromLon: spec.hubLon,
        toLat: toCity.lat,
        toLon: toCity.lon,
        mode: mode2,
        duration: leg2Stats.duration,
        priceRange: leg2Stats.priceRange,
        numericPerPerson: leg2Stats.numericPerPerson,
        note: mode2 === 'flight' ? `Connecting Flight to ${toCity.name}` : spec.note2Bus,
      },
    ],
  };
}

function resolveEffectiveRouteTransport(est) {
  if (!est) return { activeMode: 'flight', hybridRoute: null, modeKey: 'auto' };
  const modePref = selectedTransportMode || 'auto';
  if (modePref === 'hybrid') {
    const hybrid =
      est.hybridRoute ||
      (est.from && est.to
        ? buildHybridRoutePlan(est.from, est.to, est.to.key, est.distanceKm || 500, est.isInternational, selectedTransportTier, true)
        : null);
    if (hybrid) {
      return {
        activeMode: 'hybrid',
        hybridRoute: { ...hybrid, recommended: true },
        modeKey: 'hybrid',
      };
    }
  }
  if (modePref === 'train' || modePref === 'bus' || modePref === 'flight' || modePref === 'car') {
    return {
      activeMode: modePref,
      hybridRoute: est.hybridRoute ? { ...est.hybridRoute, recommended: false } : null,
      modeKey: modePref,
    };
  }
  if (est.hybridRoute?.recommended && est.hybridRoute?.legs?.length >= 2) {
    return { activeMode: 'hybrid', hybridRoute: est.hybridRoute, modeKey: 'hybrid' };
  }
  const direct = est.activeMode || est.preferredMode || (est.isInternational || (est.distanceKm || 0) > 1500 ? 'flight' : (est.distanceKm || 0) < 120 ? 'bus' : 'train');
  return {
    activeMode: direct,
    hybridRoute: est.hybridRoute || null,
    modeKey: direct,
  };
}

function registerCityEntry(cityObj, colorHex = 0x22d3ee) {
  if (!cityObj || !cityObj.name) return activeDestKey;
  const key = cityObj.key || slugCity(cityObj.name);
  const existing = CITY_CATALOG[key];
  const entry = {
    name: cityObj.name,
    lat: Number(cityObj.lat) || existing?.lat || 23.0,
    lon: Number(cityObj.lon) || existing?.lon || 77.0,
    defaultDays: Number(cityObj.days) || existing?.defaultDays || 3,
    dailyStayPerPerson: existing?.dailyStayPerPerson || 1450,
    tag: cityObj.tag || existing?.tag || 'Custom Route',
    places: cityObj.places || existing?.places || `${cityObj.name} Heritage & Scenic Highlights`,
    hotelName: cityObj.hotelName || existing?.hotelName || `${cityObj.name} Central Stay`,
    img: existing?.img || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
    desc: existing?.desc || `AI-personalized 3D route & stay explorer for ${cityObj.name}.`,
    terrainPreset: cityObj.terrainPreset || existing?.terrainPreset || 'canyon',
    landmarkType: cityObj.landmarkType || existing?.landmarkType || undefined,
    landmarkLabel: cityObj.landmarkLabel || existing?.landmarkLabel || undefined,
  };
  CITY_CATALOG[key] = entry;
  populateCityDatalist();
  ensureCityIn3D(key, colorHex);
  return key;
}

async function resolveCityToKey(rawText, roleColor = 0x22d3ee) {
  const clean = String(rawText || '').trim();
  if (!clean) return roleColor === 0xfbbf24 ? activeOriginKey : activeDestKey;

  const lower = clean.toLowerCase();
  const matched = Object.keys(CITY_CATALOG).find(
    (k) => k === lower || CITY_CATALOG[k].name.toLowerCase() === lower
  );
  if (matched) {
    ensureCityIn3D(matched, roleColor);
    return matched;
  }

  try {
    const resp = await fetch('/api/resolve-city', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cityName: clean }),
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data?.city) {
        return registerCityEntry(data.city, roleColor);
      }
    } else {
      const errData = await resp.json().catch(() => null);
      if (errData?.error) {
        showToast(errData.error);
        return null;
      }
    }
  } catch {
    // Handled cleanly below
  }

  showToast(`Could not locate "${clean}" — choose a suggestion or check spelling.`);
  return null;
}

function getLocalIsoDate(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const MAX_TRAVELERS_LIMIT = 999;

function clampTravelersCount(rawVal, fallback = 2) {
  const parsed = parseInt(String(rawVal ?? '').trim(), 10);
  if (Number.isNaN(parsed)) {
    return Math.min(MAX_TRAVELERS_LIMIT, Math.max(1, parseInt(String(fallback), 10) || 2));
  }
  return Math.min(MAX_TRAVELERS_LIMIT, Math.max(1, parsed));
}

function setHomeTravelersValue(count) {
  const safe = clampTravelersCount(count, 2);
  const travEl = document.getElementById('homeTravelers');
  const unitEl = document.getElementById('homeTravelersUnit');
  if (travEl) travEl.value = String(safe);
  if (unitEl) unitEl.innerText = safe === 1 ? 'Solo' : 'People';
  return safe;
}

function onHomeTravelersInput(commit = false) {
  const travEl = document.getElementById('homeTravelers');
  const unitEl = document.getElementById('homeTravelersUnit');
  if (!travEl) return;

  const raw = String(travEl.value ?? '').trim();
  if (!raw) {
    if (commit) {
      setHomeTravelersValue(2);
      updatePlannerCalculations();
    }
    return;
  }

  const parsed = parseInt(raw, 10);
  if (Number.isNaN(parsed) || parsed < 1) {
    if (commit) {
      setHomeTravelersValue(1);
      updatePlannerCalculations();
    }
    return;
  }

  if (parsed > MAX_TRAVELERS_LIMIT) {
    setHomeTravelersValue(MAX_TRAVELERS_LIMIT);
    showToast(`Maximum group limit is ${MAX_TRAVELERS_LIMIT} travelers.`);
    updatePlannerCalculations();
    return;
  }

  if (commit && String(parsed) !== raw) {
    travEl.value = String(parsed);
  }
  if (unitEl) unitEl.innerText = parsed === 1 ? 'Solo' : 'People';
  updatePlannerCalculations();
}

function getActivePlannerInputs() {
  const startVal = document.getElementById('homeStartDate')?.value;
  const endVal = document.getElementById('homeEndDate')?.value;
  let days = getCity(activeDestKey)?.defaultDays || 3;
  let isDateOrderValid = true;

  if (startVal && endVal) {
    const startMs = Date.parse(startVal);
    const endMs = Date.parse(endVal);
    if (!Number.isNaN(startMs) && !Number.isNaN(endMs)) {
      if (endMs < startMs) {
        isDateOrderValid = false;
      } else {
        days = Math.min(30, Math.max(1, Math.round((endMs - startMs) / 86400000) + 1));
      }
    }
  }

  const travelers = clampTravelersCount(document.getElementById('homeTravelers')?.value, 2);

  return { days, travelers, budgetCap: null, startVal, endVal, isDateOrderValid };
}

function buildRichTripDetails(fromKey, toKey, days, travelers, budgetCap) {
  const fromCity = getCity(fromKey) || {
    key: 'origin',
    name: 'Your City',
    lat: 23.2599,
    lon: 77.4126,
    tag: 'Departure Hub',
    places: '',
    hotelName: '',
    desc: '',
  };
  const toCity = getCity(toKey) || CITY_CATALOG.manali;
  const distKm = haversineKm(fromCity.lat, fromCity.lon, toCity.lat, toCity.lon);
  const roadKm = Math.round(distKm * 1.18);
  const isIntl =
    distKm > 2400 ||
    [
      'dubai', 'singapore', 'bali', 'maldives', 'tokyo', 'london', 'paris',
      'istanbul', 'cairo', 'capetown', 'rome', 'zurich', 'newyork',
      'sanfrancisco', 'toronto', 'rio', 'cusco', 'bangkok', 'seoul',
      'sydney', 'auckland',
    ].includes(toKey);
  const hasDirectFlight = distKm >= 240;
  const hasDirectTrain = !isIntl && roadKm >= 30;
  const hasBus = !isIntl && roadKm < 1600;

  const trainHours = roadKm / 58;
  const busHours = roadKm / 46;
  const flightHours = distKm / 680 + 1.4;

  const trainMin = Math.round((80 + roadKm * 0.75) / 10) * 10;
  const trainMax = Math.round((160 + roadKm * 1.65) / 10) * 10;
  const busMin = Math.round((70 + roadKm * 0.65) / 10) * 10;
  const busMax = Math.round((140 + roadKm * 1.25) / 10) * 10;
  const flightMin = Math.round((2800 + distKm * 2.5) / 100) * 100;
  const flightMax = Math.round((4600 + distKm * 4.4) / 100) * 100;

  const nights = Math.max(1, days - 1);
  const rooms = Math.max(1, Math.ceil(travelers / 2));
  const stayFactor = selectedTransportTier === 'budget' ? 0.72 : selectedTransportTier === 'express' ? 1.55 : 1.0;

  const perPersonTrain = hasDirectTrain ? Math.round((trainMin + trainMax) * 0.5) : flightMin;
  const perPersonBus = hasBus ? Math.round((busMin + busMax) * 0.5) : perPersonTrain;
  const perPersonFlight = flightMin;

  const noDirectHillRail = ['manali', 'nainital', 'kasol', 'spiti', 'mussoorie', 'leh', 'coorg', 'ooty', 'munnar', 'kodaikanal', 'meghalaya'].includes(String(toKey || '').toLowerCase());
  let preferredMode = isIntl || distKm > 1400 ? 'flight' : (roadKm < 140 || (noDirectHillRail && hasBus)) ? 'bus' : 'train';
  let transportPerPerson = hasDirectTrain ? perPersonTrain : perPersonFlight;
  let transportLabel = isIntl ? 'Economy Flight' : hasDirectFlight ? 'Train • Bus • Flight' : 'Train • AC Bus • Cab';
  if (selectedTransportTier === 'budget') {
    transportPerPerson = perPersonBus;
    preferredMode = hasBus ? 'bus' : hasDirectTrain ? 'train' : 'flight';
    transportLabel = hasBus ? 'AC Sleeper / Volvo Bus' : 'Saver Economy Flight';
  } else if (selectedTransportTier === 'express') {
    transportPerPerson = hasDirectFlight ? perPersonFlight : Math.round(perPersonTrain * 1.35);
    preferredMode = hasDirectFlight ? 'flight' : hasDirectTrain ? 'train' : 'car';
    transportLabel = hasDirectFlight ? 'Direct Express Flight' : 'Express Chair Car / Private Cab';
  } else if (!hasDirectTrain && hasBus) {
    preferredMode = 'bus';
    transportPerPerson = perPersonBus;
  }

  const hybridRoute = buildHybridRoutePlan(fromCity, toCity, toKey, distKm, isIntl, selectedTransportTier, selectedTransportMode === 'hybrid');
  const effectiveHybridRecommended =
    selectedTransportMode === 'hybrid'
      ? Boolean(hybridRoute)
      : selectedTransportMode === 'auto'
        ? Boolean(hybridRoute?.recommended)
        : false;
  const activeMode =
    selectedTransportMode !== 'auto'
      ? selectedTransportMode
      : effectiveHybridRecommended
        ? 'hybrid'
        : preferredMode;

  if (effectiveHybridRecommended && hybridRoute) {
    transportPerPerson = hybridRoute.totalCostPerPerson || transportPerPerson;
    transportLabel = hybridRoute.summary;
  } else if (activeMode === 'bus' && hasBus) {
    transportPerPerson = perPersonBus;
    transportLabel = 'AC Volvo / Express Bus';
  } else if (activeMode === 'train' && hasDirectTrain) {
    transportPerPerson = perPersonTrain;
    transportLabel = 'Superfast / Express Rail';
  } else if (activeMode === 'flight' && hasDirectFlight) {
    transportPerPerson = perPersonFlight;
    transportLabel = 'Direct / Connecting Flight';
  }

  const hotels = CURATED_HOTELS[toKey] || [
    { name: `${toCity.name} Traveller Stay`, tier: 'Budget', area: 'Station / Transit Hub', rating: '4.1', pricePerNight: Math.round(toCity.dailyStayPerPerson * 0.72), highlight: 'Clean budget AC rooms close to transport' },
    { name: toCity.hotelName || `${toCity.name} Central Hotel`, tier: 'Mid-Range', area: 'City Center', rating: '4.5', pricePerNight: toCity.dailyStayPerPerson, highlight: 'Highly rated stay near top sightseeing spots' },
    { name: `Hotel ${toCity.name} Grand Resort`, tier: 'Premium', area: 'Scenic Promenade', rating: '4.8', pricePerNight: Math.round(toCity.dailyStayPerPerson * 1.85), highlight: 'Rooftop dining, pool & guided excursions' },
  ];

  const places =
    CURATED_PLACES[toKey] ||
    toCity.places.split(',').map((p, idx) => ({
      name: p.trim(),
      category: idx === 0 ? 'Top Landmark' : idx === 1 ? 'Culture & Heritage' : 'Local Experience',
      bestTime: idx % 2 === 0 ? 'Morning' : 'Evening / Sunset',
      tip: `Must-visit stop in ${toCity.name} (${toCity.tag}).`,
    }));

  const extraDayThemes = [
    'Morning Highlights & Local Markets',
    'Scenic Viewpoints & Café Trail',
    'Hidden Gems & Cultural Walk',
    'Leisure Retreat & Sunset Promenade',
    'Day Excursion & Regional Cuisine',
  ];
  const itinerary = [];
  for (let i = 1; i <= days; i++) {
    if (i === 1) {
      itinerary.push({
        d: 'Day 1',
        t: `${fromCity.name} → ${toCity.name} & ${places[0]?.name || 'Arrival'}`,
        desc: `Depart ${fromCity.name} (~${roadKm} km), check-in at ${hotels[1]?.name || hotels[0].name}, and evening visit to ${places[0]?.name || toCity.name}.`,
      });
    } else if (i === days) {
      const lastSpot = places[(i - 1) % places.length]?.name || toCity.name;
      itinerary.push({
        d: `Day ${days}`,
        t: `${lastSpot} & Return to ${fromCity.name}`,
        desc: `Morning exploration of ${lastSpot}, local street food pickup & evening return to ${fromCity.name}.`,
      });
    } else {
      const spot = places[(i - 1) % places.length];
      const cyclePass = Math.floor((i - 1) / Math.max(1, places.length));
      const baseTitle = spot?.name || `${toCity.name} Explorer`;
      const dayTitle = cyclePass === 0 ? baseTitle : `${toCity.name} ${extraDayThemes[(i - 2) % extraDayThemes.length]}`;
      itinerary.push({
        d: `Day ${i}`,
        t: dayTitle,
        desc: cyclePass === 0
          ? `${spot?.bestTime || 'Daytime'}: ${spot?.tip || 'Full-day local sightseeing & cafés.'}`
          : `Extended trip focus around ${baseTitle} — ${spot?.tip || 'relaxed sightseeing, local cuisine & shopping.'}`,
      });
    }
  }

  const budgetTierFood = 460 * days * travelers;
  const budgetTierLocal = 220 * days * travelers;
  const budgetTierAct = (isIntl ? 650 : 320) * days * travelers;
  const shopBase = getShoppingBasePerPerson(toKey, isIntl);
  const budgetTierShop = Math.round(shopBase * 0.65 * Math.max(1, travelers * 0.85) / 100) * 100;
  const budgetTierMisc = Math.round(250 * days * travelers / 100) * 100;

  const balancedTierFood = 620 * days * travelers;
  const balancedTierLocal = 340 * days * travelers;
  const balancedTierAct = (isIntl ? 1150 : 480) * days * travelers;
  const balancedTierShop = Math.round(shopBase * Math.max(1, travelers * 0.9) / 100) * 100;
  const balancedTierMisc = Math.round(350 * days * travelers / 100) * 100;

  const expressTierFood = 950 * days * travelers;
  const expressTierLocal = 620 * days * travelers;
  const expressTierAct = (isIntl ? 1850 : 800) * days * travelers;
  const expressTierShop = Math.round(shopBase * 1.85 * Math.max(1, travelers * 0.95) / 100) * 100;
  const expressTierMisc = Math.round(550 * days * travelers / 100) * 100;

  const budgetStayCost = Math.round(toCity.dailyStayPerPerson * 0.72 * nights * rooms);
  const balancedStayCost = Math.round(toCity.dailyStayPerPerson * nights * rooms);
  const expressStayCost = Math.round(toCity.dailyStayPerPerson * 1.55 * nights * rooms);

  const balancedHybrid = buildHybridRoutePlan(fromCity, toCity, toKey, distKm, isIntl, 'balanced', selectedTransportMode === 'hybrid');
  const expressHybrid = buildHybridRoutePlan(fromCity, toCity, toKey, distKm, isIntl, 'express', selectedTransportMode === 'hybrid');

  const budgetTravelCost = Math.round((hasBus ? perPersonBus : perPersonTrain) * travelers);
  const balancedTravelCost = Math.round(((balancedHybrid?.recommended ? balancedHybrid.totalCostPerPerson : null) || (hasDirectTrain ? perPersonTrain : perPersonBus)) * travelers);
  const expressTravelCost = Math.round(((hasDirectFlight ? perPersonFlight : (expressHybrid?.recommended ? expressHybrid.totalCostPerPerson : Math.round(perPersonTrain * 1.45)))) * travelers);

  const makeBreakdown = (trC, stC, foC, loC, siC, shC, miC) => ({
    transport: trC,
    stay: stC,
    food: foC,
    localTransit: loC,
    sightseeing: siC,
    shopping: shC,
    misc: miC,
  });
  const sumBreakdown = (b) => b.transport + b.stay + b.food + b.localTransit + b.sightseeing + b.shopping + b.misc;

  const bdBudget = makeBreakdown(budgetTravelCost, budgetStayCost, budgetTierFood, budgetTierLocal, budgetTierAct, budgetTierShop, budgetTierMisc);
  const bdBalanced = makeBreakdown(balancedTravelCost, balancedStayCost, balancedTierFood, balancedTierLocal, balancedTierAct, balancedTierShop, balancedTierMisc);
  const bdExpress = makeBreakdown(expressTravelCost, expressStayCost, expressTierFood, expressTierLocal, expressTierAct, expressTierShop, expressTierMisc);

  const tiersObj = {
    budget: {
      key: 'budget',
      badge: 'Pocket Friendly',
      name: hasBus ? 'Budget Saver (Bus / Sleeper)' : 'Budget Saver Tier',
      transportCost: budgetTravelCost,
      stayCost: budgetStayCost,
      foodCost: budgetTierFood,
      localTransitCost: budgetTierLocal,
      activityCost: budgetTierAct,
      shoppingCost: budgetTierShop,
      miscCost: budgetTierMisc,
      costBreakdown: bdBudget,
      total: sumBreakdown(bdBudget),
      transportDetail: hasBus ? 'Volvo AC / Express Sleeper Bus or 2S Rail' : 'Saver Economy Air / Rail',
      stayDetail: `${hotels[0]?.name || `${toCity.name} Traveller Stay`} (${hotels[0]?.tier || 'Budget'})`,
      foodDetail: 'Street food hubs, local thalis & self-guided walks',
      activitiesDetail: 'Free public ghats, markets & sunset viewpoints',
    },
    balanced: {
      key: 'balanced',
      badge: 'Most Popular',
      name: balancedHybrid?.recommended ? 'AI Balanced (Hybrid + Boutique)' : isIntl ? 'AI Balanced Standard' : 'AI Balanced (3AC / Bus + Stay)',
      transportCost: balancedTravelCost,
      stayCost: balancedStayCost,
      foodCost: balancedTierFood,
      localTransitCost: balancedTierLocal,
      activityCost: balancedTierAct,
      shoppingCost: balancedTierShop,
      miscCost: balancedTierMisc,
      costBreakdown: bdBalanced,
      total: sumBreakdown(bdBalanced),
      transportDetail: balancedHybrid?.recommended ? balancedHybrid.summary : isIntl ? 'Round-Trip Economy Flight + Local Metro' : '3AC Express Train / AC Chair Car',
      stayDetail: `${hotels[1]?.name || toCity.hotelName || `${toCity.name} Central`} (${hotels[1]?.tier || 'Mid-Range'})`,
      foodDetail: 'Curated local cafés, breakfast-included hotel & rides',
      activitiesDetail: 'Entry passes for top 3–4 attractions & heritage tours',
    },
    express: {
      key: 'express',
      badge: 'Comfort & Luxury',
      name: hasDirectFlight ? 'Premium Luxury (Flight + Resort)' : 'Comfort Luxury (Private Cab + Resort)',
      transportCost: expressTravelCost,
      stayCost: expressStayCost,
      foodCost: expressTierFood,
      localTransitCost: expressTierLocal,
      activityCost: expressTierAct,
      shoppingCost: expressTierShop,
      miscCost: expressTierMisc,
      costBreakdown: bdExpress,
      total: sumBreakdown(bdExpress),
      transportDetail: hasDirectFlight ? 'Direct / Fast Flight + Private Airport Transfer' : 'Chauffeured Private SUV / 1AC / 2AC Express',
      stayDetail: `${hotels[2]?.name || `${toCity.name} Grand Resort`} (${hotels[2]?.tier || 'Premium'})`,
      foodDetail: 'Fine dining, rooftop dinners & private local cab',
      activitiesDetail: 'Guided excursions, ropeways/cruises & VIP passes',
    },
  };

  const activeTierObj = tiersObj[selectedTransportTier] || tiersObj.balanced;
  const hotelNightPerRoom = Math.round(activeTierObj.stayCost / Math.max(1, nights * rooms));
  const transportTotal = activeTierObj.transportCost;
  const stayTotal = activeTierObj.stayCost;
  const foodAndLocalTotal = activeTierObj.foodCost + activeTierObj.localTransitCost;
  const activityTotal = activeTierObj.activityCost + activeTierObj.shoppingCost + activeTierObj.miscCost;
  const estimatedTotal = activeTierObj.total;
  const effectiveCap = budgetCap || tiersObj.balanced.total;

  return {
    title: `${fromCity.name} → ${toCity.name} (${days} Days)`,
    from: { key: fromKey || 'origin', name: fromCity.name, lat: fromCity.lat, lon: fromCity.lon },
    to: { key: toKey || 'manali', name: toCity.name, lat: toCity.lat, lon: toCity.lon },
    days,
    nights,
    travelers,
    budgetCap: effectiveCap,
    estimatedTotal,
    delta: effectiveCap - estimatedTotal,
    distanceKm: roadKm,
    isInternational: isIntl,
    terrainPreset: toCity.terrainPreset || 'canyon',
    landmarkType: toCity.landmarkType || undefined,
    landmarkLabel: toCity.landmarkLabel || undefined,
    transportLabel,
    transportPerPerson,
    hotelNightPerRoom,
    transportTotal,
    stayTotal,
    foodAndLocalTotal,
    activityTotal,
    costBreakdown: activeTierObj.costBreakdown,
    summary: toCity.desc,
    activeMode,
    preferredMode,
    hybridRoute: hybridRoute ? { ...hybridRoute, recommended: effectiveHybridRecommended } : null,
    transport: {
      train: {
        available: hasDirectTrain,
        duration: hasDirectTrain ? formatDurationHours(trainHours) : 'No Direct Rail',
        priceRange: hasDirectTrain ? `₹${trainMin.toLocaleString('en-IN')} – ₹${trainMax.toLocaleString('en-IN')}` : 'Prefer Flight',
        bestOption: hasDirectTrain ? `Superfast / Intercity Express (~${roadKm} km)` : 'Over-sea / International corridor',
        numericPerPerson: perPersonTrain,
      },
      flight: {
        available: hasDirectFlight,
        duration: hasDirectFlight ? formatDurationHours(flightHours) : `No Direct Flight (${roadKm} km)`,
        priceRange: hasDirectFlight ? `₹${flightMin.toLocaleString('en-IN')} – ₹${flightMax.toLocaleString('en-IN')}` : 'Use Train / Road Cab',
        bestOption: hasDirectFlight ? `Direct / 1-Stop Economy Airfare` : `Short corridor — Train or Volvo Bus is faster`,
        numericPerPerson: hasDirectFlight ? perPersonFlight : 0,
      },
      bus: {
        available: hasBus,
        duration: hasBus ? formatDurationHours(busHours) : 'Too far for Bus',
        priceRange: hasBus ? `₹${busMin.toLocaleString('en-IN')} – ₹${busMax.toLocaleString('en-IN')}` : 'N/A',
        bestOption: hasBus ? `AC Sleeper / Volvo Express` : 'Prefer Train or Flight',
        numericPerPerson: perPersonBus,
      },
    },
    hotels,
    places,
    itinerary,
    tiers: tiersObj,
  };
}

function getActiveRouteDetails(allowDestOnly = false) {
  if (!activeDestKey || (!activeOriginKey && !allowDestOnly)) return null;
  const inputs = getActivePlannerInputs();
  const routeKey = `${activeOriginKey || 'origin'}->${activeDestKey}`;
  const cached = customTripDetails[routeKey];
  if (cached && cached.days === inputs.days && cached.travelers === inputs.travelers) {
    const resolvedCap = inputs.budgetCap || cached.budgetCap || cached.estimatedTotal;
    return {
      ...cached,
      budgetCap: resolvedCap,
      delta: resolvedCap - cached.estimatedTotal,
    };
  }
  return buildRichTripDetails(activeOriginKey, activeDestKey, inputs.days, inputs.travelers, inputs.budgetCap);
}

/* ==================== 3D CARD TILT ENGINE ==================== */
function initCard3DTilt(rootEl) {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  if (reduced || coarse) return;

  const scope = rootEl || document;
  scope.querySelectorAll('.card-3d').forEach((card) => {
    if (card.dataset.tiltBound === '1') return;
    card.dataset.tiltBound = '1';

    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * 9;
      const rotateX = (0.5 - py) * 9;
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      card.style.setProperty('--glare-opacity', '1');
      card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--glare-opacity', '0');
      card.style.transform = '';
    });
  });
}

/* ==================== COSMIC 3D / DAYLIGHT 3D THEME ==================== */
function applyCosmicThemeState(isCosmic, persist = false) {
  document.body.classList.toggle('theme-cosmic', Boolean(isCosmic));
  const icon = document.getElementById('cosmicToggleIcon');
  const label = document.getElementById('cosmicToggleLabel');
  const btn = document.getElementById('cosmicToggleBtn');

  if (icon) icon.className = isCosmic ? 'fa-solid fa-sun text-amber-300' : 'fa-solid fa-moon text-cyan-300';
  if (label) label.innerText = isCosmic ? 'Daylight 3D' : 'Cosmic 3D';
  if (btn) {
    btn.classList.toggle('bg-indigo-600', Boolean(isCosmic));
    btn.classList.toggle('bg-slate-900', !isCosmic);
  }

  window.TripPlanner3D?.setCosmic(Boolean(isCosmic));

  if (persist && currentUserSession) {
    fetch('/api/user/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName: currentUserSession.displayName,
        homeCity: currentUserSession.homeCity || '',
        preferences: { theme: isCosmic ? 'cosmic' : 'daylight' },
      }),
    }).catch(() => {});
  }
}

function toggleCosmicMode() {
  const isCosmic = !document.body.classList.contains('theme-cosmic');
  applyCosmicThemeState(isCosmic, true);
  showToast(isCosmic ? 'Cosmic 3D Space theme activated!' : 'Daylight 3D Glass theme activated!');
}

/* ==================== DUAL CUSTOM CITY INPUTS & 3D GLOBE SYNC ==================== */
function populateCityDatalist() {
  const dl = document.getElementById('cityDatalist');
  if (!dl) return;
  const entries = Object.values(CITY_CATALOG).sort((a, b) => a.name.localeCompare(b.name));
  dl.innerHTML = entries.map((c) => `<option value="${escapeHTML(c.name)}"></option>`).join('');
}

function syncCityInputValues() {
  const fromName = getCity(activeOriginKey)?.name || '';
  const toName = getCity(activeDestKey)?.name || '';
  const fromEl = document.getElementById('homeFromInput');
  const toEl = document.getElementById('homeToInput');
  if (fromEl) fromEl.value = fromName;
  if (toEl) toEl.value = toName;
}

function highlightHeroPills() {
  document.querySelectorAll('.hero-route-pill').forEach((b) => {
    const match = Boolean(activeDestKey) && b.innerText.trim().toLowerCase() === activeDestKey;
    b.classList.toggle('bg-cyan-400/20', match);
    b.classList.toggle('border-cyan-300/60', match);
    b.classList.toggle('text-white', match);
    b.classList.toggle('font-bold', match);
    b.classList.toggle('bg-white/10', !match);
    b.classList.toggle('border-white/15', !match);
    b.classList.toggle('text-slate-200', !match);
    b.classList.toggle('font-semibold', !match);
  });
}

function setGlobePinMode(mode) {
  activePinMode = mode === 'from' ? 'from' : 'to';
  const fromBtn = document.getElementById('pinModeFromBtn');
  const toBtn = document.getElementById('pinModeToBtn');

  if (fromBtn) {
    fromBtn.classList.toggle('bg-amber-400', activePinMode === 'from');
    fromBtn.classList.toggle('text-slate-950', activePinMode === 'from');
    fromBtn.classList.toggle('text-slate-300', activePinMode !== 'from');
  }
  if (toBtn) {
    toBtn.classList.toggle('bg-cyan-500', activePinMode === 'to');
    toBtn.classList.toggle('text-slate-950', activePinMode === 'to');
    toBtn.classList.toggle('text-slate-300', activePinMode !== 'to');
  }

  window.TripPlanner3D?.setPinMode(activePinMode);
  showToast(
    activePinMode === 'from'
      ? 'Globe Pin Mode: Click any city on the 3D Earth to set Origin (From).'
      : 'Globe Pin Mode: Click any city on the 3D Earth to set Destination (To).'
  );
}

async function onCityInputChanged(role, rawValue) {
  selectedTransportMode = 'auto';
  const clean = String(rawValue || '').trim();
  if (!clean) {
    if (role === 'from') activeOriginKey = null;
    else activeDestKey = null;
    syncCityInputValues();
    highlightHeroPills();
    syncActiveRouteTo3DGlobe();
    updatePlannerCalculations();
    if (activeHomeMode !== 'plan') renderHomeModePanel(activeHomeMode);
    return;
  }

  const key = await resolveCityToKey(clean, role === 'from' ? 0xfbbf24 : 0x22d3ee);
  if (!key) {
    syncCityInputValues();
    return;
  }
  if (role === 'from') {
    if (activeDestKey && key === activeDestKey) activeDestKey = activeOriginKey || null;
    activeOriginKey = key;
  } else {
    if (activeOriginKey && key === activeOriginKey) activeOriginKey = activeDestKey || null;
    activeDestKey = key;
  }

  applySmartDefaultDates(activeOriginKey, activeDestKey);
  syncCityInputValues();
  highlightHeroPills();
  syncActiveRouteTo3DGlobe();
  updatePlannerCalculations();
  if (activeHomeMode !== 'plan') renderHomeModePanel(activeHomeMode);

  const fCity = getCity(activeOriginKey);
  const tCity = getCity(activeDestKey);
  if (fCity && tCity) {
    showToast(`Route updated: ${fCity.name} → ${tCity.name}`);
  } else if (tCity) {
    showToast(`Destination set to ${tCity.name}. Enter Origin (From) to calculate route fares.`);
  } else if (fCity) {
    showToast(`Origin set to ${fCity.name}. Choose a Destination (To) on the globe or input.`);
  }
}

async function selectCustomQuickRoute(fromName, toName) {
  selectedTransportMode = 'auto';
  const [fKey, tKey] = await Promise.all([
    resolveCityToKey(fromName, 0xfbbf24),
    resolveCityToKey(toName, 0x22d3ee),
  ]);
  if (fKey) activeOriginKey = fKey;
  if (tKey) activeDestKey = tKey;
  applySmartDefaultDates(activeOriginKey, activeDestKey);
  syncCityInputValues();
  highlightHeroPills();
  syncActiveRouteTo3DGlobe();
  updatePlannerCalculations();
  if (activeHomeMode !== 'plan') renderHomeModePanel(activeHomeMode);
  showToast(`3D Globe flying ${getCity(fKey)?.name || fromName} → ${getCity(tKey)?.name || toName}!`);
}

function swapRouteCities() {
  selectedTransportMode = 'auto';
  if (!activeOriginKey && !activeDestKey) {
    showToast('Select Origin and Destination cities first.');
    return;
  }
  const prevOrigin = activeOriginKey;
  activeOriginKey = activeDestKey;
  activeDestKey = prevOrigin;

  syncCityInputValues();
  highlightHeroPills();
  syncActiveRouteTo3DGlobe();
  updatePlannerCalculations();
  if (activeHomeMode !== 'plan') renderHomeModePanel(activeHomeMode);

  const fName = getCity(activeOriginKey)?.name;
  const tName = getCity(activeDestKey)?.name;
  showToast(fName && tName ? `Swapped route: ${fName} → ${tName}` : 'Swapped city selection.');
}

function selectHeroRoutePill(destKey) {
  if (!CITY_CATALOG[destKey]) return;
  selectedTransportMode = 'auto';
  if (activeOriginKey && destKey === activeOriginKey) activeOriginKey = activeDestKey || null;
  activeDestKey = destKey;

  applySmartDefaultDates(activeOriginKey, activeDestKey);
  syncCityInputValues();
  highlightHeroPills();
  syncActiveRouteTo3DGlobe();
  updatePlannerCalculations();
  if (activeHomeMode !== 'plan') renderHomeModePanel(activeHomeMode);
  const fName = getCity(activeOriginKey)?.name;
  const tName = getCity(activeDestKey)?.name;
  showToast(fName ? `Route set: ${fName} → ${tName}` : `Destination set to ${tName}. Enter From city to calculate fares.`);
}

window.onHero3DRouteChange = function (fromKey, toKey, role) {
  selectedTransportMode = 'auto';
  if (fromKey === null) activeOriginKey = null;
  else if (fromKey && CITY_CATALOG[fromKey]) activeOriginKey = fromKey;

  if (toKey === null) activeDestKey = null;
  else if (toKey && CITY_CATALOG[toKey]) activeDestKey = toKey;

  applySmartDefaultDates(activeOriginKey, activeDestKey);
  syncCityInputValues();
  highlightHeroPills();
  syncActiveRouteTo3DGlobe(true);
  updatePlannerCalculations();
  if (activeHomeMode !== 'plan') renderHomeModePanel(activeHomeMode);

  const fCity = getCity(activeOriginKey);
  const tCity = getCity(activeDestKey);
  if (fCity && tCity) {
    showToast(
      role === 'from'
        ? `Origin set to ${fCity.name} → flying to ${tCity.name}!`
        : `Destination set to ${tCity.name} from ${fCity.name}!`
    );
  } else if (tCity) {
    showToast(`Destination pinned: ${tCity.name}. Pick Origin (Pin Origin) or type From city.`);
  } else if (fCity) {
    showToast(`Origin pinned: ${fCity.name}. Click any Destination pin on the 3D Earth!`);
  }
};

window.onHero3DSelectDest = function (destKey) {
  window.onHero3DRouteChange(activeOriginKey, destKey, 'to');
};

function openActiveHeroTerrain() {
  const trip = getActiveRouteDetails(true);
  if (!trip || !activeDestKey) {
    showToast('Select a Destination city first (or click a Globe pin) to open 3D Scene View!');
    return;
  }
  const resolved = resolveEffectiveRouteTransport(trip);
  const cachedWeather = CITY_WEATHER_CACHE[activeDestKey] || null;
  const safeWeather =
    cachedWeather ||
    (trip.weather && String(trip.weather.city || '').toLowerCase() === String(trip.to?.name || '').toLowerCase()
      ? trip.weather
      : null);
  const enriched = {
    ...trip,
    activeMode: resolved.activeMode,
    hybridRoute: resolved.hybridRoute,
    weather: safeWeather,
  };
  const title = activeOriginKey
    ? `${trip.from.name} → ${trip.to.name} • 3D Route`
    : `${trip.to.name} • 3D Scene Preview`;
  window.TripPlanner3D?.openTerrain(activeDestKey, title, enriched);
}

function openActiveHeroDrawer(initialTab = 'all') {
  const trip = getActiveRouteDetails(true);
  if (!trip || !activeDestKey) {
    showToast('Choose a Destination (and Origin) city first, or ask the AI Planner!');
    return;
  }
  const routeKey = `${activeOriginKey || 'origin'}->${activeDestKey}`;
  customTripDetails[routeKey] = trip;
  openItineraryDrawer(routeKey, activeDestKey, initialTab);
}

function open3DTerrainModal(tripKey, customTitle, customTripData) {
  const key = tripKey || activeDestKey;
  if (!key) {
    showToast('Select a Destination city first to explore its 3D scene.');
    return;
  }
  let details =
    customTripData ||
    (activeDestKey === key ? getActiveRouteDetails(true) : null) ||
    customTripDetails[key] ||
    customTripDetails[`${activeOriginKey || 'origin'}->${key}`];
  if (!details && CITY_CATALOG[key]) {
    details = buildRichTripDetails(activeOriginKey || null, key, getActivePlannerInputs().days, getActivePlannerInputs().travelers, getActivePlannerInputs().budgetCap);
  }
  if (details) {
    const resolved = resolveEffectiveRouteTransport(details);
    const cachedWeather = CITY_WEATHER_CACHE[key] || null;
    const safeWeather =
      cachedWeather ||
      (details.weather && String(details.weather.city || '').toLowerCase() === String(details.to?.name || CITY_CATALOG[key]?.name || '').toLowerCase()
        ? details.weather
        : null);
    details = {
      ...details,
      activeMode: selectedTransportMode !== 'auto' ? resolved.activeMode : (details.activeMode || resolved.activeMode),
      hybridRoute: selectedTransportMode !== 'auto' ? resolved.hybridRoute : (details.hybridRoute || resolved.hybridRoute),
      weather: safeWeather,
    };
  }
  const resolvedTitle = customTitle || (details?.from?.name && details?.to?.name
    ? `${details.from.name} → ${details.to.name} • 3D Route`
    : `${CITY_CATALOG[key]?.name || key} • 3D Scene Preview`);
  window.TripPlanner3D?.openTerrain(key, resolvedTitle, details);
}

function setRouteTransportMode(mode) {
  const normalized = ['auto', 'hybrid', 'train', 'bus', 'flight', 'car'].includes(mode) ? mode : 'auto';
  selectedTransportMode = normalized;
  const routeKey = `${activeOriginKey || 'origin'}->${activeDestKey || ''}`;
  const activeKey = activeDrawerTripKey || routeKey;
  [routeKey, activeKey].forEach((k) => {
    const target = k ? customTripDetails[k] : null;
    if (!target || normalized === 'auto') return;
    target.activeMode = normalized;
    if (normalized === 'hybrid') {
      if (!target.hybridRoute && target.from && target.to) {
        target.hybridRoute = buildHybridRoutePlan(target.from, target.to, target.to.key, target.distanceKm || 500, target.isInternational, selectedTransportTier, true);
      }
      if (target.hybridRoute) target.hybridRoute.recommended = true;
    } else if (target.hybridRoute) {
      target.hybridRoute.recommended = false;
    }
  });
  syncActiveRouteTo3DGlobe(true);
  updatePlannerCalculations();
  const drawer = document.getElementById('itineraryDrawer');
  if (drawer && !drawer.classList.contains('translate-x-full')) {
    const activeData = customTripDetails[activeKey] || customTripDetails[routeKey] || getActiveRouteDetails(true);
    if (activeData) renderInspectorBody(activeData);
  }
  if (activeHomeMode !== 'plan') renderHomeModePanel(activeHomeMode);
  const label = normalized === 'hybrid' ? 'Hybrid Multi-Leg' : normalized === 'auto' ? 'Smart Auto' : normalized.toUpperCase();
  showToast(`3D Travel Mode switched to ${label}!`);
}
window.setRouteTransportMode = setRouteTransportMode;

function close3DTerrainModal() {
  window.TripPlanner3D?.closeTerrain();
}

function updateWeatherUI(weatherObj, cityKey) {
  if (!weatherObj) return;
  const key = cityKey || slugCity(weatherObj.city || activeDestKey);
  CITY_WEATHER_CACHE[key] = weatherObj;

  if (key === activeDestKey) {
    const emojiEl = document.getElementById('heroWeatherEmoji');
    const textEl = document.getElementById('heroWeatherText');
    const badgeEl = document.getElementById('bestPickWeatherBadge');
    const cityLabel = weatherObj.city || getCity(key)?.name || 'Destination';
    const isEst = weatherObj.source === 'climate-estimate';
    if (emojiEl) emojiEl.innerText = weatherObj.emoji || '⛅';
    if (textEl) textEl.innerText = `${weatherObj.tempC}°C • ${weatherObj.condition} (${cityLabel}${isEst ? ' • Est.' : ''})`;
    if (badgeEl) {
      badgeEl.innerText = `${weatherObj.emoji || '⛅'} ${weatherObj.tempC}°C • ${weatherObj.condition}${isEst ? ' (Est.)' : ''}`;
      badgeEl.title = isEst ? 'Estimated seasonal average (live weather API unavailable)' : 'Live weather from Open-Meteo';
    }
  }

  const activeDetails = customTripDetails[activeDrawerTripKey];
  if (activeDetails && activeDetails.to?.key === key) {
    activeDetails.weather = weatherObj;
    const drawer = document.getElementById('itineraryDrawer');
    if (drawer && !drawer.classList.contains('translate-x-full')) {
      renderInspectorBody(activeDetails);
    }
  }
}

async function refreshActiveDestWeather(targetKey = activeDestKey) {
  const city = getCity(targetKey);
  if (!city) return null;
  if (CITY_WEATHER_CACHE[targetKey]) {
    updateWeatherUI(CITY_WEATHER_CACHE[targetKey], targetKey);
    return CITY_WEATHER_CACHE[targetKey];
  }
  try {
    const url = `/api/weather?lat=${encodeURIComponent(city.lat)}&lon=${encodeURIComponent(city.lon)}&city=${encodeURIComponent(city.name)}`;
    const resp = await fetch(url);
    if (resp.ok) {
      const data = await resp.json();
      if (data?.weather) {
        updateWeatherUI(data.weather, targetKey);
        return data.weather;
      }
    }
  } catch {
    // Ignore transient weather lookup failure
  }
  return null;
}

/* ==================== LIVE PLANNER CALCULATIONS ==================== */
function updatePlannerCalculations() {
  const inputs = getActivePlannerInputs();
  const daysBadge = document.getElementById('homeDaysBadge');
  if (daysBadge) daysBadge.innerText = `${inputs.days} Days`;

  const est = getActiveRouteDetails(true);
  const fromCity = getCity(activeOriginKey);
  const toCity = getCity(activeDestKey);

  const emojiEl = document.getElementById('heroWeatherEmoji');
  const weatherTextEl = document.getElementById('heroWeatherText');
  const badgeEl = document.getElementById('bestPickWeatherBadge');
  const hudLabel = document.getElementById('heroRouteHudLabel');
  const pickImg = document.getElementById('bestPickImg');
  const pickTitle = document.getElementById('bestPickTitle');
  const pickDays = document.getElementById('bestPickDays');
  const pickPeople = document.getElementById('bestPickPeople');
  const pickBudget = document.getElementById('bestPickBudget');
  const pickDesc = document.getElementById('bestPickDesc');
  const tTransport = document.getElementById('tileTransportText');
  const tHotel = document.getElementById('tileHotelText');
  const tPlaces = document.getElementById('tilePlacesText');
  const tBudget = document.getElementById('tileBudgetText');
  const itTitle = document.getElementById('homeItineraryTitle');
  const itList = document.getElementById('homeItineraryList');

  if (!toCity || !est) {
    if (emojiEl) emojiEl.innerText = '🌤️';
    if (weatherTextEl) weatherTextEl.innerText = 'Pick a destination for weather';
    if (badgeEl) badgeEl.innerText = '🌦️ Weather Forecast Ready';
    if (hudLabel) {
      hudLabel.innerText = fromCity
        ? `Origin: ${fromCity.name} • Pick a Destination`
        : 'Global Sky Traffic • 4 Live AI Routes';
    }
    if (pickImg) {
      pickImg.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=80';
      pickImg.alt = 'Global Travel Preview';
    }
    if (pickTitle) {
      pickTitle.innerText = fromCity ? `From ${fromCity.name} → Pick Destination` : 'Choose Origin & Destination';
    }
    if (pickDays) pickDays.innerHTML = `<i class="fa-regular fa-clock mr-1"></i>${inputs.days} Days`;
    if (pickPeople) pickPeople.innerHTML = `<i class="fa-solid fa-user-group mr-1"></i>${inputs.travelers} ${inputs.travelers === 1 ? 'Person' : 'People'}`;
    if (pickBudget) pickBudget.innerText = 'Awaiting route';
    if (pickDesc) {
      pickDesc.innerText = 'Type any From & To city above, click a pin on the 3D Earth, or ask the floating AI Trip Assistant to build your personalized route.';
    }
    if (tTransport) tTransport.innerText = 'Trains, flights & AC buses appear once a route is selected.';
    if (tHotel) tHotel.innerText = 'Curated budget to luxury stays load per destination.';
    if (tPlaces) tPlaces.innerText = 'Top attractions & local gems load after choosing a city.';
    if (tBudget) {
      tBudget.className = 'text-xs text-slate-600 font-semibold';
      tBudget.innerText = 'Select cities to see Budget, Balanced & Luxury packages.';
    }
    if (itTitle) itTitle.innerText = 'Interactive Day-by-Day Itinerary';
    if (itList) {
      itList.innerHTML = `
        <div class="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 text-center">
          Select an Origin and Destination above (or ask the AI Assistant) to generate your complete multi-agent itinerary, hotel picks &amp; live weather forecast.
        </div>`;
    }
    return;
  }

  refreshActiveDestWeather(activeDestKey);
  const hasOrigin = Boolean(fromCity);
  const routeTitle = hasOrigin ? `${fromCity.name} → ${toCity.name}` : `Explore ${toCity.name}`;

  if (hudLabel) {
    hudLabel.innerText = hasOrigin
      ? `${routeTitle} • ${est.days} Days • ${formatINR(est.estimatedTotal)}`
      : `Destination: ${toCity.name} • Pick Origin for fares`;
  }

  if (pickImg) {
    pickImg.src = toCity.img;
    pickImg.alt = est.to.name;
  }

  if (pickTitle) pickTitle.innerText = routeTitle;
  if (pickDays) pickDays.innerHTML = `<i class="fa-regular fa-clock mr-1"></i>${est.days} Days`;
  if (pickPeople) pickPeople.innerHTML = `<i class="fa-solid fa-user-group mr-1"></i>${est.travelers} ${est.travelers === 1 ? 'Person' : 'People'}`;
  const tierMinTotal = est.tiers?.budget?.total || est.estimatedTotal;
  const tierMaxTotal = est.tiers?.express?.total || Math.round(est.estimatedTotal * 1.65);
  if (pickBudget) pickBudget.innerText = hasOrigin ? `${formatINR(tierMinTotal)} – ${formatINR(tierMaxTotal)} (3 Tiers)` : 'Set Origin for tiers';
  if (pickDesc) pickDesc.innerText = est.summary || toCity.desc;

  if (tTransport) {
    if (!hasOrigin) {
      tTransport.innerText = 'Enter a From city above to compare Train, Flight & Bus times.';
    } else if (est.hybridRoute?.recommended && est.hybridRoute?.legs?.length >= 2) {
      tTransport.innerText = `Hybrid: ${est.hybridRoute.summary} (~${est.hybridRoute.totalDuration})`;
    } else {
      const trainInfo = est.transport?.train?.available ? `Train ${est.transport.train.duration}` : '';
      const busInfo = est.transport?.bus?.available ? `Bus ${est.transport.bus.duration}` : '';
      tTransport.innerText = [trainInfo, busInfo].filter(Boolean).join(' • ') || `${est.transportLabel} from ${formatINR(est.transportPerPerson || 600)}`;
    }
  }

  if (tHotel) {
    const minRate = est.hotels?.reduce((m, h) => Math.min(m, h.pricePerNight || m), est.hotels[0]?.pricePerNight || 1200) || 1200;
    tHotel.innerText = `${est.hotels?.length || 3} Stays • From ${formatINR(minRate)}/night`;
  }

  if (tPlaces) {
    tPlaces.innerText = est.places?.slice(0, 3).map((p) => p.name).join(', ') || toCity.places;
  }

  if (tBudget) {
    if (!hasOrigin) {
      tBudget.className = 'text-xs text-slate-600 font-semibold';
      tBudget.innerText = 'Enter an Origin city to view all budget tiers & packages.';
    } else if (est.tiers?.budget && est.tiers?.balanced && est.tiers?.express) {
      tBudget.className = 'text-xs text-indigo-600 font-bold';
      tBudget.innerText = `Budget ${formatINR(est.tiers.budget.total)} • Balanced ${formatINR(est.tiers.balanced.total)} • Luxury ${formatINR(est.tiers.express.total)}`;
    } else {
      tBudget.className = 'text-xs text-emerald-600 font-semibold';
      tBudget.innerText = `Est. ${formatINR(est.estimatedTotal)} • Click to view all options`;
    }
  }

  if (itTitle) itTitle.innerText = hasOrigin ? `${routeTitle} Itinerary` : `${toCity.name} Sightseeing Preview`;

  if (itList) {
    const colors = ['border-indigo-400', 'border-cyan-400', 'border-emerald-400', 'border-amber-400', 'border-pink-400'];
    const dotBgs = ['bg-indigo-600', 'bg-cyan-500', 'bg-emerald-500', 'bg-amber-500', 'bg-pink-500'];
    const labelColors = ['text-indigo-600', 'text-cyan-600', 'text-emerald-600', 'text-amber-600', 'text-pink-600'];

    itList.innerHTML = (est.itinerary || [])
      .map((item, idx) => {
        const isLast = idx === (est.itinerary || []).length - 1;
        return `
          <div class="relative pl-6 ${isLast ? '' : 'pb-4 border-l-2 ' + colors[idx % colors.length]}">
            <span class="absolute -left-[9px] top-0.5 w-4 h-4 rounded-full ${dotBgs[idx % dotBgs.length]} text-white text-[9px] font-bold flex items-center justify-center">${idx + 1}</span>
            <div class="text-xs font-extrabold ${labelColors[idx % labelColors.length]}">${escapeHTML(item.d)} — ${escapeHTML(item.t)}</div>
            <div class="text-xs text-slate-600 mt-0.5">${escapeHTML(item.desc)}</div>
          </div>`;
      })
      .join('');
  }
}

function selectHomeMode(mode, btn, { forceOpen = false } = {}) {
  const nextMode = mode || 'plan';
  if (!btn && !forceOpen && nextMode !== 'plan' && activeHomeMode === nextMode) {
    activeHomeMode = 'plan';
  } else {
    activeHomeMode = nextMode;
  }
  renderHomeModePanel(activeHomeMode);
  if (activeHomeMode !== 'plan') {
    const scrollTarget = () =>
      document.getElementById('homeModePanel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    requestAnimationFrame(() => setTimeout(scrollTarget, forceOpen ? 120 : 0));
  }
}

function setTransportTier(tier) {
  if (!activeOriginKey || !activeDestKey) {
    showToast('Select both Origin (From) and Destination (To) cities first!');
    return;
  }
  selectedTransportTier = tier;
  const rKey = `${activeOriginKey}->${activeDestKey}`;
  delete customTripDetails[rKey];
  delete customBudgetLimitsByRoute[rKey];
  syncActiveRouteTo3DGlobe(true);
  updatePlannerCalculations();
  renderHomeModePanel(activeHomeMode);
  const drawer = document.getElementById('itineraryDrawer');
  if (drawer && !drawer.classList.contains('translate-x-full')) {
    const freshData = getActiveRouteDetails(true);
    if (freshData) {
      customTripDetails[activeDrawerTripKey || rKey] = freshData;
      const metaEl = document.getElementById('drawerMetaSummary');
      if (metaEl) metaEl.innerText = `${freshData.days} Days • ${freshData.travelers} Travelers • Est. ${formatINR(freshData.estimatedTotal)}`;
      renderInspectorBody(freshData);
    }
  }
  showToast(`Applied ${tier.toUpperCase()} tier to ${getCity(activeOriginKey)?.name || ''} → ${getCity(activeDestKey)?.name || ''}!`);
}

function autoOptimizeBudget() {
  if (!activeOriginKey || !activeDestKey) {
    showToast('Select both Origin and Destination cities first!');
    return;
  }
  selectedTransportTier = 'budget';
  delete customTripDetails[`${activeOriginKey}->${activeDestKey}`];
  syncActiveRouteTo3DGlobe(true);
  updatePlannerCalculations();
  renderHomeModePanel('budget');
  showToast('Budget Saver tier highlighted — compare all packages below!');
}

function renderHomeModePanel(mode) {
  const panel = document.getElementById('homeModePanel');
  if (!panel) return;
  if (mode === 'plan') {
    panel.classList.add('hidden');
    panel.innerHTML = '';
    return;
  }

  const est = getActiveRouteDetails(mode === 'itinerary');
  panel.classList.remove('hidden');

  if (!est) {
    panel.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 class="text-sm font-extrabold text-slate-900">Select a Route to Unlock Live Comparison &amp; Breakdown</h4>
          <p class="text-xs text-slate-500 mt-0.5">Choose your Origin and Destination above, or try one of these instant routes:</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="selectCustomQuickRoute('Indore', 'Ujjain')" class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">Indore → Ujjain</button>
          <button type="button" onclick="selectCustomQuickRoute('Delhi', 'Manali')" class="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold">Delhi → Manali</button>
          <button type="button" onclick="selectHomeMode('plan')" class="text-xs font-bold text-slate-500 hover:text-indigo-500 px-2">✕</button>
        </div>
      </div>`;
    return;
  }

  const routeTitle = est.from?.name && est.from.name !== 'Your City' ? `${est.from.name} → ${est.to.name}` : est.to.name;

  if (mode === 'compare') {
    const freshTiers = buildRichTripDetails(activeOriginKey, activeDestKey, est.days, est.travelers, est.budgetCap).tiers;
    const entries = [
      { key: 'budget', badge: 'Cheapest', ...freshTiers.budget },
      { key: 'balanced', badge: 'Recommended', ...freshTiers.balanced },
      { key: 'express', badge: 'Fastest', ...freshTiers.express },
    ];
    panel.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h4 class="text-sm font-extrabold text-slate-900">AI Transport & Stay Comparison • ${escapeHTML(routeTitle)}</h4>
          <p class="text-xs text-slate-500">Live estimate for ${est.days} Days • ${est.travelers} ${est.travelers === 1 ? 'Person' : 'People'} • ~${est.distanceKm.toLocaleString('en-IN')} km</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="openActiveHeroDrawer('transport')" class="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold">Open Full Details Sidebar</button>
          <button type="button" onclick="selectHomeMode('plan')" class="text-xs font-bold text-slate-500 hover:text-indigo-500">✕</button>
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        ${entries
          .map((t) => {
            const active = selectedTransportTier === t.key;
            return `
            <div class="p-4 rounded-2xl border ${active ? 'border-cyan-400 bg-indigo-50/60' : 'border-slate-200 bg-slate-50/60'} flex flex-col justify-between gap-3">
              <div>
                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <span class="text-xs font-extrabold text-slate-900">${escapeHTML(t.name)}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${active ? 'bg-cyan-500 text-slate-950' : 'bg-indigo-100 text-indigo-700'}">${t.badge}</span>
                </div>
                <div class="text-lg font-extrabold text-indigo-600">${formatINR(t.total)}</div>
                <div class="text-[11px] text-slate-500 mt-1">Travel: ${formatINR(t.transportCost)} • Stay: ${formatINR(t.stayCost)}</div>
              </div>
              <button type="button" onclick="setTransportTier('${t.key}')" class="w-full py-2 rounded-xl text-xs font-bold transition ${
                active ? 'bg-emerald-500 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }">${active ? 'Selected Tier ✓' : 'Select This Tier'}</button>
            </div>`;
          })
          .join('')}
      </div>`;
  } else if (mode === 'itinerary') {
    const bpRouteKey = `${activeOriginKey || 'origin'}->${activeDestKey || 'dest'}`;
    if (!customTripDetails[bpRouteKey]) {
      customTripDetails[bpRouteKey] = { ...est };
    }
    const bpDays = customTripDetails[bpRouteKey].itinerary || est.itinerary || [];
    panel.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h4 class="text-sm font-extrabold text-slate-900">Full Route Blueprint • ${escapeHTML(routeTitle)} (${est.days} Days)</h4>
          <p class="text-xs text-slate-500 flex flex-wrap items-center gap-2">
            <span>${escapeHTML(est.places?.slice(0, 3).map((p) => p.name).join(' • ') || '')}</span>
            <span class="px-2 py-0.5 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 text-[10px] font-bold"><i class="fa-solid fa-grip-vertical mr-1"></i>Drag any day to reorder schedule</span>
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="openActiveHeroDrawer('all')" class="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold">Open Right Sidebar</button>
          <button type="button" onclick="openActiveHeroTerrain()" class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">Explore 3D</button>
          <button type="button" onclick="selectHomeMode('plan')" class="text-xs font-bold text-slate-500 hover:text-indigo-500">✕</button>
        </div>
      </div>
      <div id="blueprintItineraryGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${bpDays
          .map(
            (d, idx) => `
            <div draggable="true" data-day-idx="${idx}" data-route-key="${escapeHTML(bpRouteKey)}" class="itinerary-drag-item p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 cursor-grab active:cursor-grabbing select-none">
              <div class="flex items-center justify-between gap-2">
                <div class="text-[11px] font-extrabold text-cyan-600 uppercase flex items-center gap-1.5">
                  <i class="fa-solid fa-grip-vertical text-slate-400"></i>
                  <span>${escapeHTML(d.d)}</span>
                </div>
                <div class="flex items-center gap-1">
                  <button type="button" onclick="event.stopPropagation(); moveItineraryDay('${escapeHTML(bpRouteKey)}', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Move earlier" class="w-6 h-6 rounded-md bg-slate-200/80 hover:bg-indigo-100 border border-slate-300 text-[10px] font-bold text-slate-800 hover:text-indigo-700 disabled:opacity-35 transition"><i class="fa-solid fa-arrow-up"></i></button>
                  <button type="button" onclick="event.stopPropagation(); moveItineraryDay('${escapeHTML(bpRouteKey)}', ${idx}, 1)" ${idx === bpDays.length - 1 ? 'disabled' : ''} title="Move later" class="w-6 h-6 rounded-md bg-slate-200/80 hover:bg-indigo-100 border border-slate-300 text-[10px] font-bold text-slate-800 hover:text-indigo-700 disabled:opacity-35 transition"><i class="fa-solid fa-arrow-down"></i></button>
                </div>
              </div>
              <div class="text-xs font-bold text-slate-900 mt-1">${escapeHTML(d.t)}</div>
              <p class="text-[11px] text-slate-600 mt-1 leading-relaxed">${escapeHTML(d.desc)}</p>
            </div>`
          )
          .join('')}
      </div>`;
    bindItineraryDragContainer(document.getElementById('blueprintItineraryGrid'), bpRouteKey);
  } else if (mode === 'budget') {
    const tierModel = buildRichTripDetails(activeOriginKey, activeDestKey, est.days, est.travelers, null).tiers;
    const budgetEntries = [
      { key: 'budget', accent: 'emerald', ...tierModel.budget },
      { key: 'balanced', accent: 'indigo', ...tierModel.balanced },
      { key: 'express', accent: 'amber', ...tierModel.express },
    ];
    panel.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h4 class="text-sm font-extrabold text-slate-900">All Budget Options • ${escapeHTML(routeTitle)} (${est.days} Days • ${est.travelers} ${est.travelers === 1 ? 'Person' : 'People'})</h4>
          <p class="text-xs text-slate-500">Pick any budget level below — click Customize in Sidebar to allocate exact Spend Limits (Food, Shopping, Travel...)</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="openActiveHeroDrawer('budget')" class="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold">Open Budget Manager</button>
          <button type="button" onclick="selectHomeMode('plan')" class="text-xs font-bold text-slate-500 hover:text-indigo-500">✕</button>
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        ${budgetEntries
          .map((b) => {
            const isActive = selectedTransportTier === b.key;
            const perPerson = Math.round(b.total / Math.max(1, est.travelers));
            const bd = b.costBreakdown || {};
            return `
            <div class="p-4 rounded-2xl border-2 ${isActive ? 'border-cyan-400 bg-indigo-50/70 shadow-md' : 'border-slate-200 bg-slate-50/70'} flex flex-col justify-between gap-3">
              <div class="space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-extrabold text-slate-900">${escapeHTML(b.name)}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-cyan-500 text-slate-950' : 'bg-indigo-100 text-indigo-700'}">${escapeHTML(b.badge)}</span>
                </div>
                <div>
                  <div class="text-xl font-extrabold text-indigo-600">${formatINR(b.total)}</div>
                  <div class="text-[11px] text-slate-500 font-semibold">${formatINR(perPerson)} / person • Total for ${est.travelers} ${est.travelers === 1 ? 'traveler' : 'travelers'}</div>
                </div>
                <ul class="space-y-1 text-[11px] text-slate-700 border-t border-slate-200/80 pt-2">
                  <li><strong class="text-slate-900">Transport (${formatINR(bd.transport ?? b.transportCost)}):</strong> ${escapeHTML(b.transportDetail)}</li>
                  <li><strong class="text-slate-900">Stay (${formatINR(bd.stay ?? b.stayCost)}):</strong> ${escapeHTML(b.stayDetail)}</li>
                  <li><strong class="text-slate-900">Food (${formatINR(bd.food ?? b.foodCost)}):</strong> ${escapeHTML(b.foodDetail)}</li>
                  <li><strong class="text-slate-900">Local Cab (${formatINR(bd.localTransit ?? 0)}):</strong> Station/local transfers</li>
                  <li><strong class="text-slate-900">Sightseeing (${formatINR(bd.sightseeing ?? b.activityCost)}):</strong> ${escapeHTML(b.activitiesDetail)}</li>
                  <li><strong class="text-slate-900">Shopping (${formatINR(bd.shopping ?? 0)}) • Misc (${formatINR(bd.misc ?? 0)})</strong></li>
                </ul>
              </div>
              <button type="button" onclick="setTransportTier('${b.key}')" class="w-full py-2.5 rounded-xl text-xs font-bold transition ${
                isActive ? 'bg-emerald-600 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }">${isActive ? 'Active Budget Option ✓' : `Choose ${formatINR(b.total)} Plan`}</button>
            </div>`;
          })
          .join('')}
      </div>
      ${(() => {
        const bd = est.costBreakdown || getAiCostBreakdownForTrip(est);
        return `
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-xs pt-2 border-t border-slate-200/70">
          ${BUDGET_CATEGORIES.map((cat) => `
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <div class="text-[10px] text-slate-500 font-semibold truncate">${escapeHTML(cat.label)}</div>
              <div class="text-xs font-extrabold text-slate-900 mt-0.5">${formatINR(bd[cat.key] || 0)}</div>
            </div>`).join('')}
        </div>`;
      })()}`;
  }
}

/* ==================== CATEGORY SPEND SPLIT & BUDGET MANAGER ==================== */
function getAiCostBreakdownForTrip(data) {
  if (!data) {
    return { transport: 0, stay: 0, food: 0, localTransit: 0, sightseeing: 0, shopping: 0, misc: 0 };
  }
  const cb = data.costBreakdown;
  if (cb && typeof cb.transport === 'number' && typeof cb.shopping === 'number') {
    return {
      transport: Math.max(0, Math.round(cb.transport || 0)),
      stay: Math.max(0, Math.round(cb.stay || 0)),
      food: Math.max(0, Math.round(cb.food || 0)),
      localTransit: Math.max(0, Math.round(cb.localTransit || 0)),
      sightseeing: Math.max(0, Math.round(cb.sightseeing || 0)),
      shopping: Math.max(0, Math.round(cb.shopping || 0)),
      misc: Math.max(0, Math.round(cb.misc || 0)),
    };
  }
  const est = Math.max(4000, Math.round(Number(data.estimatedTotal || 18000)));
  const tr = Math.round(Number(data.transportTotal || est * 0.25));
  const st = Math.round(Number(data.stayTotal || est * 0.36));
  const rem = Math.max(1000, est - tr - st);
  return {
    transport: tr,
    stay: st,
    food: Math.round(rem * 0.34),
    localTransit: Math.round(rem * 0.16),
    sightseeing: Math.round(rem * 0.22),
    shopping: Math.round(rem * 0.18),
    misc: Math.max(0, est - tr - st - Math.round(rem * 0.34) - Math.round(rem * 0.16) - Math.round(rem * 0.22) - Math.round(rem * 0.18)),
  };
}

function getRouteBudgetStoreKey(data) {
  return activeDrawerTripKey || `${data?.from?.key || activeOriginKey || 'origin'}->${data?.to?.key || activeDestKey || 'dest'}`;
}

function getOrInitCustomCategoryBudgets(data) {
  const aiBd = getAiCostBreakdownForTrip(data);
  const storeKey = getRouteBudgetStoreKey(data);
  if (!customBudgetLimitsByRoute[storeKey]) {
    if (data?.customBudget && typeof data.customBudget === 'object') {
      const seeded = {};
      BUDGET_CATEGORIES.forEach((cat) => {
        const v = Number(data.customBudget[cat.key]);
        seeded[cat.key] = Number.isFinite(v) && v >= 0 ? Math.round(v) : Number(aiBd[cat.key] || 0);
      });
      customBudgetLimitsByRoute[storeKey] = seeded;
    } else {
      customBudgetLimitsByRoute[storeKey] = { ...aiBd };
    }
  }
  const stored = customBudgetLimitsByRoute[storeKey];
  data.customBudget = stored;
  return { aiBd, customBd: stored, storeKey };
}

function computeBudgetSummaryTotals(aiBd, customBd) {
  let aiTotal = 0;
  let customTotal = 0;
  for (const cat of BUDGET_CATEGORIES) {
    aiTotal += Number(aiBd[cat.key] || 0);
    customTotal += Number(customBd[cat.key] || 0);
  }
  return { aiTotal, customTotal, diff: customTotal - aiTotal };
}

function resolveTripPlannedBudget(details, explicitBudgetCap = 0) {
  const aiEst = Math.round(Number(details?.estimatedTotal || 0));
  let customTotal = 0;
  if (details?.customBudget && typeof details.customBudget === 'object') {
    for (const cat of BUDGET_CATEGORIES) {
      customTotal += Math.max(0, Math.round(Number(details.customBudget[cat.key] || 0)));
    }
  }
  if (customTotal > 0) return customTotal;
  const capNum = Math.round(Number(explicitBudgetCap || 0));
  if (capNum > 0) return capNum;
  const detailCap = Math.round(Number(details?.budgetCap || 0));
  if (detailCap > 0) return detailCap;
  return Math.max(0, aiEst);
}

function getTripCardCostSubHtml(aiEst, plannedBudget) {
  const savedDelta = aiEst - plannedBudget;
  if (savedDelta > 0) {
    return `${formatINR(aiEst)} <span class="text-[11px] text-emerald-600 font-semibold">• Planned ${formatINR(plannedBudget)}</span>`;
  }
  if (savedDelta < 0) {
    return `${formatINR(aiEst)} <span class="text-[11px] text-amber-600 font-semibold">• Planned ${formatINR(plannedBudget)}</span>`;
  }
  return `${formatINR(aiEst)} <span class="text-[11px] text-indigo-600 font-semibold">• Planned ${formatINR(plannedBudget)}</span>`;
}

function syncSavedCardBudgetDisplay(tripKey, details) {
  if (!tripKey || !details) return;
  const card = document.querySelector(`.trip-card-item[data-trip-id="${tripKey}"]`);
  if (!card) return;
  const priceEl = card.querySelector('.trip-card-cost-line');
  const aiEst = Math.round(Number(details.estimatedTotal || 0));
  const planned = resolveTripPlannedBudget(details, details.budgetCap);
  details.budgetCap = planned;
  if (priceEl) priceEl.innerHTML = getTripCardCostSubHtml(aiEst, planned);
}

function syncBudgetManagerDomInPlace(aiBd, customBd, travelersCount) {
  const { aiTotal, customTotal, diff } = computeBudgetSummaryTotals(aiBd, customBd);
  const travelers = Math.max(1, Number(travelersCount || 2));

  const customTotalEl = document.getElementById('bmCustomTotalVal');
  const perPersonEl = document.getElementById('bmCustomPerPersonVal');
  const diffBadgeEl = document.getElementById('bmOverallDiffBadge');
  const barSegWrap = document.getElementById('bmSplitBar');

  if (customTotalEl) customTotalEl.innerText = formatINR(customTotal);
  if (perPersonEl) perPersonEl.innerText = `${formatINR(Math.round(customTotal / travelers))} / person`;
  if (diffBadgeEl) {
    if (diff === 0) {
      diffBadgeEl.className = 'px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-indigo-100 text-indigo-700';
      diffBadgeEl.innerText = 'Matches AI Estimate';
    } else if (diff > 0) {
      diffBadgeEl.className = 'px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-700';
      diffBadgeEl.innerText = `+${formatINR(diff)} Buffer Over AI`;
    } else {
      diffBadgeEl.className = 'px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800';
      diffBadgeEl.innerText = `${formatINR(Math.abs(diff))} Saved vs AI`;
    }
  }

  if (barSegWrap) {
    const denom = Math.max(1, customTotal);
    barSegWrap.innerHTML = BUDGET_CATEGORIES.map((cat) => {
      const val = Number(customBd[cat.key] || 0);
      const pct = Math.max(0, (val / denom) * 100);
      if (pct <= 0) return '';
      return `<div title="${cat.label}: ${formatINR(val)} (${pct.toFixed(1)}%)" style="width:${pct.toFixed(2)}%;background:${cat.color};" class="h-full transition-all duration-200"></div>`;
    }).join('');
  }

  BUDGET_CATEGORIES.forEach((cat) => {
    const aiVal = Number(aiBd[cat.key] || 0);
    const curVal = Number(customBd[cat.key] || 0);
    const sharePct = Math.round((curVal / Math.max(1, customTotal)) * 100);
    const d = curVal - aiVal;

    const shareEl = document.getElementById(`bmShare_${cat.key}`);
    const deltaEl = document.getElementById(`bmDelta_${cat.key}`);
    if (shareEl) shareEl.innerText = `${sharePct}% share`;
    if (deltaEl) {
      if (d === 0) {
        deltaEl.className = 'text-[10px] font-bold text-slate-500';
        deltaEl.innerText = 'Matches AI';
      } else if (d > 0) {
        deltaEl.className = 'text-[10px] font-bold text-emerald-600';
        deltaEl.innerText = `+${formatINR(d)} extra`;
      } else {
        deltaEl.className = 'text-[10px] font-bold text-amber-600';
        deltaEl.innerText = `${formatINR(Math.abs(d))} tight`;
      }
    }
  });
}

function updateCategoryBudget(catKey, rawValue, sourceType = 'number') {
  const data = customTripDetails[activeDrawerTripKey] || getActiveRouteDetails(true);
  if (!data) return;
  const { aiBd, customBd } = getOrInitCustomCategoryBudgets(data);
  const parsed = Math.max(0, Math.round(Number(rawValue) || 0));
  customBd[catKey] = parsed;
  data.customBudget = customBd;

  const numEl = document.getElementById(`bmInput_${catKey}`);
  const rangeEl = document.getElementById(`bmRange_${catKey}`);
  if (sourceType !== 'number' && numEl) numEl.value = String(parsed);
  if (sourceType !== 'range' && rangeEl) {
    if (parsed > Number(rangeEl.max)) rangeEl.max = String(Math.ceil(parsed / 5000) * 5000);
    rangeEl.value = String(parsed);
  }
  syncBudgetManagerDomInPlace(aiBd, customBd, data.travelers);
  const { customTotal } = computeBudgetSummaryTotals(aiBd, customBd);
  data.budgetCap = customTotal;
  syncSavedCardBudgetDisplay(activeDrawerTripKey, data);
  refreshTripCounts();
}
window.updateCategoryBudget = updateCategoryBudget;

function resetCategoryBudgets() {
  const data = customTripDetails[activeDrawerTripKey] || getActiveRouteDetails(true);
  if (!data) return;
  const aiBd = getAiCostBreakdownForTrip(data);
  const storeKey = getRouteBudgetStoreKey(data);
  customBudgetLimitsByRoute[storeKey] = { ...aiBd };
  data.customBudget = customBudgetLimitsByRoute[storeKey];
  data.budgetCap = computeBudgetSummaryTotals(aiBd, data.customBudget).customTotal;
  syncSavedCardBudgetDisplay(activeDrawerTripKey, data);
  refreshTripCounts();
  renderInspectorBody(data);
  showToast('Budget Manager reset to AI estimated spend across all 7 categories!');
}
window.resetCategoryBudgets = resetCategoryBudgets;

function renderBudgetManagerSection(data) {
  const { aiBd, customBd } = getOrInitCustomCategoryBudgets(data);
  const { aiTotal, customTotal, diff } = computeBudgetSummaryTotals(aiBd, customBd);
  const travelers = Math.max(1, Number(data.travelers || 2));

  const diffClass =
    diff === 0 ? 'bg-indigo-100 text-indigo-700' : diff > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800';
  const diffLabel =
    diff === 0 ? 'Matches AI Estimate' : diff > 0 ? `+${formatINR(diff)} Buffer Over AI` : `${formatINR(Math.abs(diff))} Saved vs AI`;

  const barHtml = BUDGET_CATEGORIES.map((cat) => {
    const val = Number(customBd[cat.key] || 0);
    const pct = Math.max(0, (val / Math.max(1, customTotal)) * 100);
    if (pct <= 0) return '';
    return `<div title="${cat.label}: ${formatINR(val)} (${pct.toFixed(1)}%)" style="width:${pct.toFixed(2)}%;background:${cat.color};" class="h-full transition-all duration-200"></div>`;
  }).join('');

  return `
    <div id="inspectorBudgetManager" class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-indigo-500 flex items-center gap-1.5">
          <i class="fa-solid fa-sliders"></i> Spend Split &amp; Interactive Budget Manager
        </h4>
        <button type="button" id="bmResetBtn" onclick="window.resetCategoryBudgets()" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition">
          <i class="fa-solid fa-rotate-left mr-1"></i>Reset to AI Estimate
        </button>
      </div>

      <!-- Top Summary Comparison Card + Segmented Share Bar -->
      <div class="p-3.5 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-slate-50 to-indigo-50/50 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-[10px] font-bold text-slate-400 uppercase">Your Planned Budget</div>
            <div class="flex items-baseline gap-2">
              <span id="bmCustomTotalVal" class="text-lg font-extrabold text-indigo-700">${formatINR(customTotal)}</span>
              <span id="bmCustomPerPersonVal" class="text-[11px] font-semibold text-slate-500">${formatINR(Math.round(customTotal / travelers))} / person</span>
            </div>
          </div>
          <div class="text-right">
            <div class="text-[10px] font-bold text-slate-400 uppercase">AI Total Est: <strong class="text-slate-700">${formatINR(aiTotal)}</strong></div>
            <span id="bmOverallDiffBadge" class="inline-block mt-0.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold ${diffClass}">${diffLabel}</span>
          </div>
        </div>
        <div id="bmSplitBar" class="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden flex">${barHtml}</div>
        <div class="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-600">
          ${BUDGET_CATEGORIES.map((c) => `
            <span class="inline-flex items-center gap-1 font-semibold">
              <span class="w-2 h-2 rounded-full" style="background:${c.color};"></span>${escapeHTML(c.label.split(' ')[0])}
            </span>`).join('')}
        </div>
      </div>

      <!-- 7 Editable Category Spend Sliders & Rupee Boxes -->
      <div class="space-y-2">
        ${BUDGET_CATEGORIES.map((cat) => {
          const aiVal = Number(aiBd[cat.key] || 0);
          const curVal = Number(customBd[cat.key] || 0);
          const maxSlider = Math.max(20000, Math.ceil(Math.max(aiVal, curVal) * 2.5 / 1000) * 1000);
          const sharePct = Math.round((curVal / Math.max(1, customTotal)) * 100);
          const d = curVal - aiVal;
          const dClass = d === 0 ? 'text-slate-500' : d > 0 ? 'text-emerald-600' : 'text-amber-600';
          const dText = d === 0 ? 'Matches AI' : d > 0 ? `+${formatINR(d)} extra` : `${formatINR(Math.abs(d))} tight`;
          return `
          <div class="p-3 rounded-2xl border border-slate-200 bg-white space-y-1.5" data-budget-cat="${cat.key}">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-2 text-xs font-extrabold text-slate-900">
                  <span class="w-6 h-6 rounded-lg ${cat.badgeBg} flex items-center justify-center text-[11px] shrink-0"><i class="${cat.icon}"></i></span>
                  <span class="truncate">${escapeHTML(cat.label)}</span>
                </div>
                <div class="text-[10px] text-slate-400 pl-8 truncate">AI Est: <strong class="text-slate-600">${formatINR(aiVal)}</strong> • <span id="bmShare_${cat.key}">${sharePct}% share</span></div>
              </div>
              <div class="text-right shrink-0">
                <div class="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 focus-within:border-indigo-500">
                  <span class="text-xs font-bold text-slate-400 mr-1">₹</span>
                  <input id="bmInput_${cat.key}" type="number" min="0" step="500" value="${curVal}" oninput="window.updateCategoryBudget('${cat.key}', this.value, 'number')" aria-label="${escapeHTML(cat.label)} budget INR" class="w-20 bg-transparent text-xs font-extrabold text-slate-900 text-right focus:outline-none" />
                </div>
                <div id="bmDelta_${cat.key}" class="text-[10px] font-bold ${dClass}">${dText}</div>
              </div>
            </div>
            <input id="bmRange_${cat.key}" type="range" min="0" max="${maxSlider}" step="500" value="${curVal}" oninput="window.updateCategoryBudget('${cat.key}', this.value, 'range')" style="accent-color:${cat.color};" aria-label="${escapeHTML(cat.label)} slider" class="w-full h-1.5 cursor-pointer" />
          </div>`;
        }).join('')}
      </div>
    </div>`;
}

/* ==================== RIGHT TRIP DETAILS INSPECTOR SIDEBAR ==================== */
function renderInspectorBody(data) {
  const bodyEl = document.getElementById('drawerBody');
  if (!bodyEl || !data) return;

  const showAll = activeInspectorTab === 'all';
  const showBudget = showAll || activeInspectorTab === 'budget';
  const showWeather = showAll || activeInspectorTab === 'weather';
  const showTransport = showAll || activeInspectorTab === 'transport';
  const showHotels = showAll || activeInspectorTab === 'hotels';
  const showPlaces = showAll || activeInspectorTab === 'places';
  const showItinerary = showAll || activeInspectorTab === 'itinerary';

  const parts = [];

  parts.push(`
    <div class="grid grid-cols-3 gap-2.5 text-center">
      <div class="p-2.5 rounded-xl bg-indigo-50 border border-indigo-100">
        <div class="text-[10px] font-bold text-slate-400 uppercase">Distance</div>
        <div class="text-xs font-extrabold text-slate-900 mt-0.5">~${(data.distanceKm || 180).toLocaleString('en-IN')} km</div>
      </div>
      <div class="p-2.5 rounded-xl bg-indigo-50 border border-indigo-100">
        <div class="text-[10px] font-bold text-slate-400 uppercase">Duration</div>
        <div class="text-xs font-extrabold text-slate-900 mt-0.5">${data.days} Days • ${data.travelers}P</div>
      </div>
      <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
        <div class="text-[10px] font-bold text-slate-400 uppercase">Approx. Est. Cost</div>
        <div class="text-xs font-extrabold text-emerald-600 mt-0.5">${formatINR(data.estimatedTotal)}</div>
      </div>
    </div>`);

  if (showAll && data.tiers?.budget && data.tiers?.balanced && data.tiers?.express) {
    const tList = [
      { key: 'budget', label: 'Budget', data: data.tiers.budget },
      { key: 'balanced', label: 'Balanced', data: data.tiers.balanced },
      { key: 'express', label: 'Luxury', data: data.tiers.express },
    ];
    parts.push(`
      <div class="p-3 rounded-2xl border border-slate-200 bg-slate-50/80 space-y-2">
        <div class="text-[10px] font-extrabold uppercase tracking-wider text-indigo-500 flex items-center justify-between">
          <span><i class="fa-solid fa-layer-group mr-1"></i>What You Get at Every Budget</span>
          <span class="text-slate-400">${data.days}D • ${data.travelers}P</span>
        </div>
        <div class="grid grid-cols-3 gap-2">
          ${tList
            .map((t) => {
              const active = selectedTransportTier === t.key;
              return `
              <button type="button" onclick="setTransportTier('${t.key}');" class="p-2 rounded-xl border text-left transition ${
                active ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white hover:border-indigo-300'
              }">
                <div class="text-[10px] font-extrabold ${active ? 'text-indigo-700' : 'text-slate-500'} uppercase">${t.label}</div>
                <div class="text-xs font-extrabold text-slate-900 mt-0.5">${formatINR(t.data.total)}</div>
                <div class="text-[9px] text-slate-500 truncate mt-0.5">${escapeHTML(t.data.stayDetail?.split('(')[0]?.trim() || '')}</div>
              </button>`;
            })
            .join('')}
        </div>
      </div>`);
  }

  if (showBudget) {
    parts.push(renderBudgetManagerSection(data));
  }

  if (showWeather) {
    const destKey = data.to?.key || activeDestKey;
    const w = data.weather || CITY_WEATHER_CACHE[destKey];
    if (w) {
      const isLiveW = w.source !== 'climate-estimate';
      parts.push(`
        <div class="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/80 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <span class="text-2xl leading-none">${escapeHTML(w.emoji || '⛅')}</span>
              <div>
                <div class="flex items-center gap-1.5">
                  <span class="text-xs font-extrabold text-slate-900">${escapeHTML(w.city || data.to?.name || 'Destination')} ${isLiveW ? 'Live Weather' : 'Seasonal Estimate'}</span>
                  <span class="px-1.5 py-0.5 rounded text-[9px] font-bold ${isLiveW ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}">${isLiveW ? 'Live' : 'Est. Climate'}</span>
                </div>
                <div class="text-[11px] text-cyan-600 font-bold">${escapeHTML(String(w.tempC))}°C • ${escapeHTML(w.condition || '')}</div>
              </div>
            </div>
            <div class="text-right text-[10px] text-slate-400 font-semibold">
              <div>Feels like ${escapeHTML(String(w.feelsLikeC ?? w.tempC))}°C</div>
              <div>Humidity ${escapeHTML(String(w.humidity))}% • Wind ${escapeHTML(String(w.windKmh))} km/h</div>
            </div>
          </div>
          <div class="text-[11px] text-slate-500 border-t border-slate-200 pt-2">
            <i class="fa-solid fa-suitcase text-cyan-500 mr-1.5"></i>${escapeHTML(w.tip || 'Comfortable sightseeing weather.')}
          </div>
          ${
            Array.isArray(w.daily) && w.daily.length
              ? `<div class="grid grid-cols-4 gap-1.5 pt-1 text-center">
                  ${w.daily
                    .slice(0, 4)
                    .map(
                      (d, idx) => `
                    <div class="p-2 rounded-xl bg-slate-100/70 border border-slate-200">
                      <div class="text-[9px] font-bold text-slate-400 uppercase">${idx === 0 ? 'Today' : escapeHTML(d.date.slice(5))}</div>
                      <div class="text-sm my-0.5">${escapeHTML(d.emoji || '⛅')}</div>
                      <div class="text-[11px] font-extrabold text-slate-900">${d.maxTemp}° / ${d.minTemp}°</div>
                      <div class="text-[9px] text-cyan-600 font-bold">${d.rainChance}% rain</div>
                    </div>`
                    )
                    .join('')}
                </div>`
              : ''
          }
        </div>`);
    } else {
      parts.push(`
        <div class="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/80 text-xs text-slate-500 flex items-center gap-2">
          <i class="fa-solid fa-spinner fa-spin text-cyan-500"></i> Fetching live weather forecast for ${escapeHTML(data.to?.name || 'destination')}...
        </div>`);
    }
  }

  if (showTransport) {
    const tr = data.transport || {};
    const resolvedModeInfo = resolveEffectiveRouteTransport(data);
    const curMode = resolvedModeInfo.activeMode;
    const hybrid = resolvedModeInfo.hybridRoute;

    const modePills = [
      { id: 'auto', label: 'Smart Auto', icon: 'fa-solid fa-wand-magic-sparkles' },
      { id: 'hybrid', label: 'Hybrid Multi-Leg', icon: 'fa-solid fa-shuffle' },
      { id: 'train', label: '3D Train', icon: 'fa-solid fa-train' },
      { id: 'bus', label: '3D Bus', icon: 'fa-solid fa-bus' },
      { id: 'flight', label: '3D Flight', icon: 'fa-solid fa-plane' },
    ];
    const switcherHtml = `
      <div class="mb-3 p-2.5 rounded-2xl border border-indigo-200/70 bg-indigo-50/50">
        <div class="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 mb-1.5 flex items-center justify-between">
          <span>Active 3D Transport Vehicle</span>
          <span id="drawerActiveModeLabel" class="text-cyan-600">${escapeHTML(curMode.toUpperCase())}</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${modePills
            .map((p) => {
              const isSelected = selectedTransportMode === p.id || (selectedTransportMode === 'auto' && curMode === p.id);
              return `<button type="button" data-transport-pill="${p.id}" onclick="window.setRouteTransportMode('${p.id}')" class="transport-mode-pill px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition ${
                isSelected ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:border-indigo-400'
              }"><i class="${p.icon}"></i><span>${p.label}</span></button>`;
            })
            .join('')}
        </div>
      </div>`;

    const hybridCardHtml =
      hybrid && Array.isArray(hybrid.legs) && hybrid.legs.length >= 2
        ? `<div class="mb-3 p-3.5 rounded-2xl border-2 ${hybrid.recommended ? 'border-amber-400/70 bg-amber-50/60' : 'border-slate-200 bg-slate-50/70'} space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="w-6 h-6 rounded-lg bg-amber-500 text-slate-950 text-xs flex items-center justify-center"><i class="fa-solid fa-shuffle"></i></span>
                <div>
                  <div class="text-xs font-extrabold text-slate-900">Smart Hybrid Route</div>
                  <div class="text-[11px] font-semibold text-amber-700">${escapeHTML(hybrid.summary || '')}</div>
                </div>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${hybrid.recommended ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700'}">
                ${escapeHTML(hybrid.totalDuration || '')} • ${formatINR(hybrid.totalCostPerPerson || 0)}
              </span>
            </div>
            <div class="space-y-1.5">
              ${hybrid.legs
                .map((leg, i) => {
                  const mLow = String(leg.mode || '').toLowerCase();
                  const legIcon = mLow === 'bus' ? 'fa-bus text-emerald-600' : mLow === 'train' ? 'fa-train text-indigo-600' : mLow === 'car' ? 'fa-car-side text-amber-600' : 'fa-plane text-cyan-600';
                  return `
                  <div class="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2 text-xs">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-extrabold text-slate-700 shrink-0">Leg ${i + 1}</span>
                      <i class="fa-solid ${legIcon} shrink-0"></i>
                      <div class="min-w-0">
                        <div class="font-extrabold text-slate-900 truncate">${escapeHTML(leg.from)} → ${escapeHTML(leg.to)}</div>
                        <div class="text-[10px] text-slate-500 truncate">${escapeHTML(leg.note || leg.mode)}</div>
                      </div>
                    </div>
                    <div class="text-right shrink-0">
                      <div class="font-bold text-slate-900">${escapeHTML(leg.duration || '')}</div>
                      <div class="text-[10px] font-extrabold text-cyan-700">${escapeHTML(leg.priceRange || formatINR(leg.numericPerPerson || 0))}</div>
                    </div>
                  </div>`;
                })
                .join('')}
            </div>
            <div class="flex flex-wrap gap-2 pt-0.5">
              ${
                !hybrid.recommended
                  ? `<button type="button" onclick="setRouteTransportMode('hybrid')" class="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-[11px] font-extrabold">Activate Hybrid on 3D Globe</button>`
                  : `<button type="button" onclick="closeItineraryDrawer(); openActiveHeroTerrain();" class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-bold">Preview Hybrid in 3D Scene →</button>`
              }
            </div>
          </div>`
        : '';

    const modes = [
      { key: 'train', label: 'Train', icon: 'fa-solid fa-train', accent: 'text-cyan-500', data: tr.train },
      { key: 'flight', label: 'Aeroplane / Flight', icon: 'fa-solid fa-plane', accent: 'text-indigo-500', data: tr.flight },
      { key: 'bus', label: 'Bus', icon: 'fa-solid fa-bus', accent: 'text-emerald-500', data: tr.bus },
    ];
    parts.push(`
      <div>
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-indigo-500 mb-2.5 flex items-center gap-1.5">
          <i class="fa-solid fa-route"></i> Transport Time, Hybrid Legs &amp; Fares
        </h4>
        ${switcherHtml}
        ${hybridCardHtml}
        <div class="space-y-2.5">
          ${modes
            .map((m) => {
              const info = m.data || {};
              const avail = info.available !== false;
              const isModeActive = curMode === m.key;
              return `
              <div class="p-3.5 rounded-2xl border ${isModeActive ? 'border-cyan-400 ring-2 ring-cyan-400/30 bg-cyan-50/40' : avail ? 'border-slate-200 bg-slate-50/80' : 'border-slate-200/60 bg-slate-100/60 opacity-85'}">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 font-extrabold text-xs text-slate-900">
                    <i class="${m.icon} ${m.accent}"></i>
                    <span>${m.label}</span>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <button type="button" onclick="setRouteTransportMode('${m.key}')" class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isModeActive ? 'bg-cyan-500 text-slate-950' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'}">${isModeActive ? '3D Active ✓' : `Use 3D ${m.label.split(' ')[0]}`}</button>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      avail ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-500'
                    }">${avail ? 'Est. Route' : 'Alternate'}</span>
                  </div>
                </div>
                <div class="mt-2 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <div class="text-[10px] text-slate-400 font-semibold uppercase">Estimated Time</div>
                    <div class="font-bold text-slate-900">${escapeHTML(info.duration || 'Check timetable')}</div>
                  </div>
                  <div>
                    <div class="text-[10px] text-slate-400 font-semibold uppercase">Approx. Est. Fare</div>
                    <div class="font-extrabold text-cyan-600">${escapeHTML(info.priceRange || 'Varies')}</div>
                  </div>
                </div>
                <div class="text-[11px] text-slate-500 mt-1.5">${escapeHTML(info.bestOption || '')}</div>
              </div>`;
            })
            .join('')}
        </div>
      </div>`);
  }

  if (showHotels) {
    const hotels = data.hotels || [];
    parts.push(`
      <div>
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-indigo-500 mb-2.5 flex items-center gap-1.5">
          <i class="fa-solid fa-hotel"></i> Available Hotels in ${escapeHTML(data.to?.name || 'Destination')}
        </h4>
        <div class="space-y-2.5">
          ${hotels
            .map(
              (h) => `
              <div class="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/80 flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="text-xs font-extrabold text-slate-900">${escapeHTML(h.name)}</span>
                    <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold">${escapeHTML(h.tier || 'Stay')}</span>
                    <span class="text-[10px] font-bold text-amber-500">★ ${escapeHTML(h.rating || '4.4')}</span>
                  </div>
                  <div class="text-[11px] text-slate-500 mt-0.5"><i class="fa-solid fa-location-dot mr-1"></i>${escapeHTML(h.area || 'Central')} • ${escapeHTML(h.highlight || '')}</div>
                </div>
                <div class="text-right shrink-0">
                  <div class="text-xs font-extrabold text-emerald-600">${formatINR(h.pricePerNight || 1500)}</div>
                  <div class="text-[10px] text-slate-400">est. / night • Sample</div>
                </div>
              </div>`
            )
            .join('')}
        </div>
      </div>`);
  }

  if (showPlaces) {
    const places = data.places || [];
    parts.push(`
      <div>
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-indigo-500 mb-2.5 flex items-center gap-1.5">
          <i class="fa-solid fa-compass"></i> Top Places to Visit
        </h4>
        <div class="space-y-2">
          ${places
            .map(
              (p, i) => `
              <div class="p-3 rounded-2xl border border-slate-200 bg-slate-50/80 flex items-start gap-2.5">
                <div class="w-6 h-6 rounded-full bg-cyan-500 text-slate-950 text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">${i + 1}</div>
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center justify-between gap-1">
                    <span class="text-xs font-extrabold text-slate-900">${escapeHTML(p.name)}</span>
                    <span class="text-[10px] font-bold text-cyan-600">${escapeHTML(p.bestTime || 'Daytime')}</span>
                  </div>
                  <div class="text-[11px] text-slate-500 mt-0.5">${escapeHTML(p.category || 'Sightseeing')} — ${escapeHTML(p.tip || '')}</div>
                </div>
              </div>`
            )
            .join('')}
        </div>
      </div>`);
  }

  if (showItinerary) {
    const itRouteKey = activeDrawerTripKey || `${data.from?.key || activeOriginKey || 'origin'}->${data.to?.key || activeDestKey || 'dest'}`;
    if (!customTripDetails[itRouteKey]) {
      customTripDetails[itRouteKey] = data;
    }
    const days = customTripDetails[itRouteKey].itinerary || data.itinerary || [];
    parts.push(`
      <div>
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <h4 class="text-xs font-extrabold uppercase tracking-wider text-indigo-500 flex items-center gap-1.5">
            <i class="fa-solid fa-calendar-days"></i> Day-by-Day Plan
          </h4>
          <span class="px-2 py-0.5 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 text-[10px] font-bold">
            <i class="fa-solid fa-grip-vertical mr-1"></i>Drag to reorder days
          </span>
        </div>
        <div id="drawerItineraryDragList" class="space-y-2.5">
          ${days
            .map(
              (item, idx) => `
              <div draggable="true" data-day-idx="${idx}" data-route-key="${escapeHTML(itRouteKey)}" class="itinerary-drag-item p-3 rounded-2xl border border-slate-200 bg-slate-50/70 flex gap-3 cursor-grab active:cursor-grabbing select-none">
                <div class="flex flex-col items-center shrink-0">
                  <div class="w-7 h-7 rounded-full bg-indigo-600 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">${idx + 1}</div>
                  <i class="fa-solid fa-grip-vertical text-[11px] text-slate-400 mt-1.5"></i>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between gap-2">
                    <div class="text-[11px] font-bold text-cyan-600 uppercase">${escapeHTML(item.d)}</div>
                    <div class="flex items-center gap-1">
                      <button type="button" onclick="event.stopPropagation(); moveItineraryDay('${escapeHTML(itRouteKey)}', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Move earlier" class="w-6 h-6 rounded-md bg-slate-200/80 hover:bg-indigo-100 border border-slate-300 text-[10px] font-bold text-slate-800 hover:text-indigo-700 disabled:opacity-35 transition"><i class="fa-solid fa-arrow-up"></i></button>
                      <button type="button" onclick="event.stopPropagation(); moveItineraryDay('${escapeHTML(itRouteKey)}', ${idx}, 1)" ${idx === days.length - 1 ? 'disabled' : ''} title="Move later" class="w-6 h-6 rounded-md bg-slate-200/80 hover:bg-indigo-100 border border-slate-300 text-[10px] font-bold text-slate-800 hover:text-indigo-700 disabled:opacity-35 transition"><i class="fa-solid fa-arrow-down"></i></button>
                    </div>
                  </div>
                  <div class="text-xs font-extrabold text-slate-900 mt-0.5">${escapeHTML(item.t)}</div>
                  <p class="text-[11px] text-slate-600 mt-0.5 leading-relaxed">${escapeHTML(item.desc)}</p>
                </div>
              </div>`
            )
            .join('')}
        </div>
      </div>`);
  }

  bodyEl.innerHTML = parts.join('');
  const drawerDragList = document.getElementById('drawerItineraryDragList');
  if (drawerDragList) {
    const itRouteKey = activeDrawerTripKey || `${data.from?.key || activeOriginKey || 'origin'}->${data.to?.key || activeDestKey || 'dest'}`;
    bindItineraryDragContainer(drawerDragList, itRouteKey);
  }
}

let activeDraggingDayIdx = null;
let activeEditingSavedPlanKey = null;

function reorderTripItineraryDay(routeKey, fromIdx, toIdx) {
  const f = Number(fromIdx);
  const t = Number(toIdx);
  if (Number.isNaN(f) || Number.isNaN(t) || f === t) return;

  const target = customTripDetails[routeKey] || getActiveRouteDetails(true);
  if (!target || !Array.isArray(target.itinerary)) return;
  if (f < 0 || f >= target.itinerary.length || t < 0 || t >= target.itinerary.length) return;

  const cloned = target.itinerary.map((item) => ({ ...item }));
  const [moved] = cloned.splice(f, 1);
  cloned.splice(t, 0, moved);
  const renumbered = cloned.map((item, idx) => ({
    ...item,
    d: `Day ${idx + 1}`,
  }));

  target.itinerary = renumbered;
  customTripDetails[routeKey] = target;
  const activeRouteKey = `${activeOriginKey}->${activeDestKey}`;
  if (customTripDetails[activeRouteKey] && activeRouteKey !== routeKey) {
    const ar = customTripDetails[activeRouteKey];
    if (ar.from?.key === target.from?.key && ar.to?.key === target.to?.key && ar.days === target.days) {
      ar.itinerary = renumbered.map((item) => ({ ...item }));
    }
  }

  if (activeEditingSavedPlanKey && savedPlanCatalog[activeEditingSavedPlanKey]) {
    const sp = savedPlanCatalog[activeEditingSavedPlanKey];
    sp.fullDetails = { ...(sp.fullDetails || target), itinerary: renumbered.map((item) => ({ ...item })) };
    if (isZeroDbSession()) {
      persistEphemeralSavedPlansToSession();
    } else if (currentUserSession?.mode === 'db') {
      fetch('/api/user/saved-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planKey: activeEditingSavedPlanKey, ...sp }),
      }).catch(() => {});
    }
  }

  const tripCardEl = document.querySelector(`.trip-card-item[data-trip-id="${routeKey}"]`);
  if (tripCardEl && typeof persistTripToMongo === 'function') {
    persistTripToMongo(routeKey, {
      fromKey: target.from?.key || '',
      fromName: target.from?.name || 'Origin',
      toKey: target.to?.key || '',
      toName: target.to?.name || 'Destination',
      days: target.days,
      travelers: target.travelers,
      budgetCap: target.budgetCap || target.estimatedTotal,
      estimatedTotal: target.estimatedTotal,
      dateRangeText: tripCardEl.querySelector('p')?.innerText || `${target.days} Days Planned`,
      status: tripCardEl.dataset.status || 'upcoming',
      summary: target.summary || '',
      fullDetails: target,
    });
  }

  updatePlannerCalculations();
  if (activeHomeMode === 'itinerary') {
    renderHomeModePanel('itinerary');
  }
  const drawer = document.getElementById('itineraryDrawer');
  if (drawer && !drawer.classList.contains('translate-x-full')) {
    renderInspectorBody(customTripDetails[activeDrawerTripKey || routeKey] || target);
  }
  showToast(`Schedule updated: moved activity to Day ${t + 1}!`);
}

function moveItineraryDay(routeKey, fromIdx, delta) {
  reorderTripItineraryDay(routeKey, fromIdx, Number(fromIdx) + Number(delta));
}

function bindItineraryDragContainer(container, routeKey) {
  if (!container || container.dataset.dragBound === '1') return;
  container.dataset.dragBound = '1';

  container.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.itinerary-drag-item');
    if (!card) return;
    activeDraggingDayIdx = Number(card.dataset.dayIdx);
    card.classList.add('dragging');
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(activeDraggingDayIdx));
    }
  });

  container.addEventListener('dragover', (e) => {
    const card = e.target.closest('.itinerary-drag-item');
    if (!card) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    container.querySelectorAll('.itinerary-drag-item.drag-over').forEach((el) => {
      if (el !== card) el.classList.remove('drag-over');
    });
    if (Number(card.dataset.dayIdx) !== activeDraggingDayIdx) {
      card.classList.add('drag-over');
    }
  });

  container.addEventListener('dragleave', (e) => {
    const card = e.target.closest('.itinerary-drag-item');
    if (card && !card.contains(e.relatedTarget)) {
      card.classList.remove('drag-over');
    }
  });

  container.addEventListener('drop', (e) => {
    const card = e.target.closest('.itinerary-drag-item');
    if (!card) return;
    e.preventDefault();
    card.classList.remove('drag-over');
    const fromIdx = activeDraggingDayIdx !== null ? activeDraggingDayIdx : Number(e.dataTransfer?.getData('text/plain'));
    const toIdx = Number(card.dataset.dayIdx);
    activeDraggingDayIdx = null;
    if (!Number.isNaN(fromIdx) && !Number.isNaN(toIdx) && fromIdx !== toIdx) {
      reorderTripItineraryDay(routeKey, fromIdx, toIdx);
    }
  });

  container.addEventListener('dragend', () => {
    activeDraggingDayIdx = null;
    container.querySelectorAll('.itinerary-drag-item').forEach((el) => {
      el.classList.remove('dragging', 'drag-over');
    });
  });
}

function switchInspectorTab(tab) {
  activeInspectorTab = tab || 'all';
  document.querySelectorAll('.inspector-tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.itab === activeInspectorTab);
  });
  const data = customTripDetails[activeDrawerTripKey] || getActiveRouteDetails(true);
  if (!data) return;
  renderInspectorBody(data);
  if (!data.weather) {
    refreshActiveDestWeather(data.to?.key || activeDestKey);
  }
}

function nudgeFloatingPanelClearOfRightDrawer() {
  const panel = document.getElementById('floatingAiChatPanel');
  if (!panel || panel.classList.contains('hidden')) return;
  const rect = panel.getBoundingClientRect();
  if (rect.right > window.innerWidth - 576 && window.innerWidth > 980) {
    panel.style.left = `${Math.max(16, window.innerWidth - 576 - rect.width - 18)}px`;
  }
}

let isDrawerFullscreen = false;

function setDrawerFullscreenState(expanded) {
  isDrawerFullscreen = Boolean(expanded);
  const drawer = document.getElementById('itineraryDrawer');
  const expandBtn = document.getElementById('drawerExpandBtn');
  const expandIcon = document.getElementById('drawerExpandIcon');
  const floatingRoot = document.getElementById('floatingAiRoot');

  if (drawer) {
    drawer.classList.toggle('max-w-xl', !isDrawerFullscreen);
    drawer.classList.toggle('max-w-none', isDrawerFullscreen);
    drawer.classList.toggle('drawer-fullscreen', isDrawerFullscreen);
    drawer.classList.toggle('z-[57]', isDrawerFullscreen);
    drawer.classList.toggle('z-50', !isDrawerFullscreen);
  }
  if (expandBtn) {
    expandBtn.setAttribute('aria-pressed', String(isDrawerFullscreen));
    expandBtn.setAttribute('aria-label', isDrawerFullscreen ? 'Restore sidebar size' : 'Expand to full screen');
    expandBtn.title = isDrawerFullscreen ? 'Restore sidebar size' : 'Expand to full screen';
  }
  if (expandIcon) {
    expandIcon.className = isDrawerFullscreen
      ? 'fa-solid fa-compress text-xs'
      : 'fa-solid fa-expand text-xs';
  }
  if (floatingRoot && drawer && !drawer.classList.contains('translate-x-full')) {
    if (isDrawerFullscreen) {
      floatingRoot.classList.add('pointer-events-none', 'opacity-0');
    } else {
      floatingRoot.classList.remove('pointer-events-none', 'opacity-0');
      floatingRoot.style.right = window.innerWidth > 768 ? '600px' : '24px';
    }
  }
}

function toggleDrawerFullscreen(forceExpanded) {
  const next = typeof forceExpanded === 'boolean' ? forceExpanded : !isDrawerFullscreen;
  setDrawerFullscreenState(next);
}

function openItineraryDrawer(key, terrainCityKey, initialTab = 'all') {
  activeDrawerTripKey = key || `${activeOriginKey || 'origin'}->${activeDestKey || 'manali'}`;
  activeInspectorTab = initialTab || 'all';

  let data = customTripDetails[activeDrawerTripKey];
  if (!data) {
    const resolvedDest = terrainCityKey || (CITY_CATALOG[activeDrawerTripKey] ? activeDrawerTripKey : activeDestKey);
    if (!resolvedDest) {
      showToast('Select a destination city first to open Trip Inspector.');
      return;
    }
    data = buildRichTripDetails(
      activeOriginKey,
      resolvedDest,
      getActivePlannerInputs().days,
      getActivePlannerInputs().travelers,
      getActivePlannerInputs().budgetCap
    );
    customTripDetails[activeDrawerTripKey] = data;
  }

  const titleEl = document.getElementById('drawerTitle');
  const metaEl = document.getElementById('drawerMetaSummary');
  const fallbackFromName = getCity(activeOriginKey)?.name || 'Your City';
  const fallbackToName = getCity(activeDestKey)?.name || 'Destination';
  if (titleEl) titleEl.innerText = `${data.from?.name || fallbackFromName} → ${data.to?.name || fallbackToName}`;
  if (metaEl) metaEl.innerText = `${data.days} Days • ${data.travelers} Travelers • Est. ${formatINR(data.estimatedTotal)}`;

  document.querySelectorAll('.inspector-tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.itab === activeInspectorTab);
  });

  renderInspectorBody(data);
  if (!data.weather) {
    refreshActiveDestWeather(data.to?.key || terrainCityKey || activeDestKey);
  }

  const resolvedCityKey = data.to?.key || terrainCityKey || activeDestKey;
  const btn3d = document.getElementById('drawerOpen3DBtn');
  if (btn3d) {
    btn3d.onclick = () => {
      const latestData = customTripDetails[activeDrawerTripKey] || data;
      closeItineraryDrawer();
      open3DTerrainModal(resolvedCityKey, `${latestData.from?.name || ''} → ${latestData.to?.name || ''} • 3D Route`, latestData);
    };
  }

  setDrawerFullscreenState(false);
  document.getElementById('itineraryDrawerBackdrop')?.classList.remove('hidden');
  document.getElementById('itineraryDrawer')?.classList.remove('translate-x-full');
  const floatingRoot = document.getElementById('floatingAiRoot');
  if (floatingRoot && window.innerWidth > 768) {
    floatingRoot.classList.remove('pointer-events-none', 'opacity-0');
    floatingRoot.style.right = '600px';
  }
  nudgeFloatingPanelClearOfRightDrawer();
}

function closeItineraryDrawer() {
  setDrawerFullscreenState(false);
  document.getElementById('itineraryDrawerBackdrop')?.classList.add('hidden');
  document.getElementById('itineraryDrawer')?.classList.add('translate-x-full');
  const floatingRoot = document.getElementById('floatingAiRoot');
  if (floatingRoot) {
    floatingRoot.classList.remove('pointer-events-none', 'opacity-0');
    floatingRoot.style.right = '24px';
  }
}

function saveInspectedPlanToMyTrips() {
  const data = customTripDetails[activeDrawerTripKey] || getActiveRouteDetails(true);
  if (!data) return;
  const { customBd } = getOrInitCustomCategoryBudgets(data);
  const { customTotal } = computeBudgetSummaryTotals(getAiCostBreakdownForTrip(data), customBd);
  const plannedCap = customTotal || data.budgetCap || data.estimatedTotal;
  const clonedDetails = {
    ...data,
    budgetCap: plannedCap,
    customBudget: { ...customBd },
  };
  const inputs = getActivePlannerInputs();
  createTripCardInMyTrips({
    fromKey: data.from?.key || activeOriginKey || 'origin',
    toKey: data.to?.key || activeDestKey || 'manali',
    days: data.days,
    travelers: data.travelers,
    budgetCap: plannedCap,
    totalCost: data.estimatedTotal,
    dateRangeText: inputs.startVal && inputs.endVal ? `${formatDateShort(inputs.startVal)} – ${formatDateShort(inputs.endVal)}` : `${data.days} Days AI Plan`,
    startDate: inputs.startVal || data.startDate || '',
    endDate: inputs.endVal || data.endDate || '',
    status: 'upcoming',
    fullDetails: clonedDetails,
  });
  closeItineraryDrawer();
  switchPage('trips');
  applyTripFilters();
  showToast(`Saved ${data.from?.name} → ${data.to?.name} into My Trips!`);
}

function saveCurrentRouteToSavedPlans() {
  const details = getActiveRouteDetails(true);
  if (!details) {
    showToast('Select a destination city first to save a draft.');
    return;
  }
  addSavedPlanCard(details);
}

function saveInspectedPlanToSavedPlans() {
  const data = customTripDetails[activeDrawerTripKey] || getActiveRouteDetails(true);
  if (!data) {
    showToast('Select a destination city first to save a draft.');
    return;
  }
  const { customBd } = getOrInitCustomCategoryBudgets(data);
  const { customTotal } = computeBudgetSummaryTotals(getAiCostBreakdownForTrip(data), customBd);
  const cloned = {
    ...data,
    budgetCap: customTotal || data.budgetCap || data.estimatedTotal,
    customBudget: { ...customBd },
  };
  addSavedPlanCard(cloned);
  closeItineraryDrawer();
}

function openSavedPlanInspector(planKey) {
  const plan = savedPlanCatalog[planKey];
  if (!plan) return;
  const destKey = plan.destKey || planKey;
  const details =
    plan.fullDetails ||
    buildRichTripDetails(plan.fromKey || activeOriginKey, destKey, plan.days || 4, plan.travelers || 2, plan.budgetValue);
  details.estimatedTotal = plan.budgetValue;
  const key = `saved:${planKey}`;
  customTripDetails[key] = details;
  openItineraryDrawer(key, destKey, 'all');
}

/* ==================== FLOATING DRAGGABLE AI ORB & BROWSER-ONLY BYOK AI ==================== */
function hasActiveUserAiKey() {
  return Boolean(userAiState.apiKey && String(userAiState.apiKey).trim().length >= 8);
}

function populateAiModelSelect(selectId, models = [], preferredModel = '') {
  const selectEl = document.getElementById(selectId);
  if (!selectEl) return;
  const unique = Array.from(new Set((models || []).filter(Boolean)));
  const currentVal = preferredModel || selectEl.value || '';
  selectEl.innerHTML = '<option value="">Auto-select verified active model</option>';
  unique.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = m;
    selectEl.appendChild(opt);
  });
  if (currentVal && unique.includes(currentVal)) {
    selectEl.value = currentVal;
  } else if (unique.length && !currentVal) {
    selectEl.value = unique[0];
  }
}

function updateAiStatusUI() {
  const active = hasActiveUserAiKey();
  const providerId = window.TripPlannerAI?.resolveProviderId(userAiState.provider, userAiState.apiKey) || 'auto';
  const providerName = window.TripPlannerAI?.AI_PROVIDERS?.[providerId]?.name || 'Custom AI';
  const modelShort = userAiState.model ? userAiState.model.split('/').pop() : 'Auto';

  const headerBtn = document.getElementById('headerAiEngineBtn');
  const headerDot = document.getElementById('headerAiDot');
  const headerLabel = document.getElementById('headerAiLabel');
  if (headerBtn && headerDot && headerLabel) {
    if (active) {
      headerBtn.className =
        'hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition';
      headerDot.className = 'w-2 h-2 rounded-full bg-emerald-500 agent-dot';
      headerLabel.innerText = `AI: ${providerName}`;
    } else {
      headerBtn.className =
        'hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-semibold hover:bg-amber-100 transition';
      headerDot.className = 'w-2 h-2 rounded-full bg-amber-500';
      headerLabel.innerText = 'AI Key: Not Set';
    }
  }

  const chatBadge = document.getElementById('floatingAiModelBadge');
  if (chatBadge) {
    if (active) {
      chatBadge.className = 'px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold';
      chatBadge.innerText = `${providerName} • ${modelShort}`;
    } else {
      chatBadge.className = 'px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold';
      chatBadge.innerText = 'API Key Needed';
    }
  }

  const profileBadge = document.getElementById('profileAiStatusBadge');
  const savedWrap = document.getElementById('profileAiSavedKeyWrap');
  const maskedText = document.getElementById('profileAiMaskedText');
  const provSelect = document.getElementById('settingAiProviderSelect');
  const baseUrlInput = document.getElementById('settingAiBaseUrlInput');
  const keyInput = document.getElementById('settingAiKeyInput');

  if (profileBadge) {
    if (active) {
      profileBadge.className = 'px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold shrink-0';
      profileBadge.innerText = `Active • ${providerName}`;
    } else {
      profileBadge.className = 'px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold shrink-0';
      profileBadge.innerText = 'No Key Configured';
    }
  }
  if (savedWrap && maskedText) {
    savedWrap.classList.toggle('hidden', !active);
    if (active) {
      maskedText.innerText = userAiState.apiKeyMasked || window.TripPlannerAI?.maskKeyPreview(userAiState.apiKey) || '••••••••';
    }
  }
  if (keyInput) {
    keyInput.placeholder = active
      ? 'Saved securely — paste new key only to replace'
      : 'Paste key (e.g. gsk_..., AIza..., sk-or-...)';
  }
  if (provSelect) provSelect.value = userAiState.provider || 'auto';
  if (baseUrlInput) baseUrlInput.value = userAiState.baseUrl || '';
  document.getElementById('settingAiBaseUrlWrap')?.classList.toggle('hidden', provSelect?.value !== 'custom');

  if (active && window.TripPlannerAI?.AI_PROVIDERS?.[providerId]) {
    populateAiModelSelect('settingAiModelSelect', window.TripPlannerAI.AI_PROVIDERS[providerId].preferredModels, userAiState.model);
  }
}

function toggleWelcomeAiOptional(forceOpen) {
  const sec = document.getElementById('welcomeAiKeySection');
  const chev = document.getElementById('welcomeAiChevron');
  if (!sec) return;
  const open = typeof forceOpen === 'boolean' ? forceOpen : sec.classList.contains('hidden');
  sec.classList.toggle('hidden', !open);
  if (chev) chev.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
}

function getAiScopeIds(scope) {
  return scope === 'welcome'
    ? {
        keyId: 'welcomeAiKeyInput',
        provId: 'welcomeAiProviderSelect',
        baseWrapId: 'welcomeAiBaseUrlWrap',
        baseId: 'welcomeAiBaseUrlInput',
        modelId: 'welcomeAiModelSelect',
        badgeId: 'welcomeAiDetectedBadge',
        msgId: 'welcomeAiVerifyMsg',
        btnId: 'welcomeFetchModelsBtn',
      }
    : {
        keyId: 'settingAiKeyInput',
        provId: 'settingAiProviderSelect',
        baseWrapId: 'settingAiBaseUrlWrap',
        baseId: 'settingAiBaseUrlInput',
        modelId: 'settingAiModelSelect',
        badgeId: 'settingAiDetectedBadge',
        msgId: 'settingAiVerifyMsg',
        btnId: 'settingFetchModelsBtn',
      };
}

function onAiKeyInputChanged(scope) {
  const ids = getAiScopeIds(scope);
  const key = document.getElementById(ids.keyId)?.value.trim() || '';
  const provEl = document.getElementById(ids.provId);
  const badgeEl = document.getElementById(ids.badgeId);
  const msgEl = document.getElementById(ids.msgId);
  if (msgEl) msgEl.classList.add('hidden');

  if (!key) {
    if (badgeEl) {
      badgeEl.innerText = scope === 'welcome' ? 'Auto-detect' : 'Auto-detects provider';
      badgeEl.className = 'text-[10px] font-bold text-indigo-600';
    }
    return;
  }

  const detected = window.TripPlannerAI?.detectProviderFromKey(key) || { confidence: 'unknown' };
  if (badgeEl) {
    if (detected.confidence === 'high') {
      badgeEl.innerText = `Detected: ${detected.name}`;
      badgeEl.className = 'text-[10px] font-bold text-emerald-600';
    } else if (detected.confidence === 'ambiguous') {
      badgeEl.innerText = 'Detected: OpenAI / DeepSeek (select below)';
      badgeEl.className = 'text-[10px] font-bold text-amber-600';
    } else {
      badgeEl.innerText = 'Pick AI Provider below';
      badgeEl.className = 'text-[10px] font-bold text-slate-500';
    }
  }

  const resolvedId = window.TripPlannerAI?.resolveProviderId(provEl?.value || 'auto', key);
  if (resolvedId && provEl && provEl.value === 'auto' && detected.confidence === 'high') {
    const models = window.TripPlannerAI?.AI_PROVIDERS?.[resolvedId]?.preferredModels || [];
    populateAiModelSelect(ids.modelId, models, '');
  } else if (resolvedId && window.TripPlannerAI?.AI_PROVIDERS?.[resolvedId]) {
    const models = window.TripPlannerAI.AI_PROVIDERS[resolvedId].preferredModels || [];
    populateAiModelSelect(ids.modelId, models, '');
  }
}

function onAiProviderChanged(scope) {
  const ids = getAiScopeIds(scope);
  const provEl = document.getElementById(ids.provId);
  const provVal = provEl?.value || 'auto';
  document.getElementById(ids.baseWrapId)?.classList.toggle('hidden', provVal !== 'custom');

  const typedKey = document.getElementById(ids.keyId)?.value.trim() || (scope === 'settings' ? userAiState.apiKey : '');
  const resolvedId = window.TripPlannerAI?.resolveProviderId(provVal, typedKey);
  const models = window.TripPlannerAI?.AI_PROVIDERS?.[resolvedId]?.preferredModels || [];
  populateAiModelSelect(ids.modelId, models, '');
}

async function verifyAndLoadModels(scope) {
  const ids = getAiScopeIds(scope);
  const typedKey = document.getElementById(ids.keyId)?.value.trim() || '';
  const apiKey = typedKey || (scope === 'settings' ? userAiState.apiKey : '');
  const provEl = document.getElementById(ids.provId);
  const baseUrl = document.getElementById(ids.baseId)?.value.trim() || '';
  const msgEl = document.getElementById(ids.msgId);
  const btnEl = document.getElementById(ids.btnId);

  if (!apiKey) {
    if (msgEl) {
      msgEl.className = 'text-[11px] font-semibold mt-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800';
      msgEl.innerText = 'Paste an API key first to fetch active models from your browser.';
      msgEl.classList.remove('hidden');
    }
    document.getElementById(ids.keyId)?.focus();
    return;
  }

  if (btnEl) btnEl.disabled = true;
  if (msgEl) {
    msgEl.className = 'text-[11px] font-semibold mt-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700';
    msgEl.innerText = 'Connecting directly from browser & verifying active models...';
    msgEl.classList.remove('hidden');
  }

  const res = await window.TripPlannerAI.fetchLiveModelsForProvider(provEl?.value || 'auto', apiKey, baseUrl);
  if (btnEl) btnEl.disabled = false;

  if (res.ok) {
    if (provEl && provEl.value === 'auto' && res.providerId) {
      provEl.value = res.providerId;
    }
    populateAiModelSelect(ids.modelId, res.models, document.getElementById(ids.modelId)?.value || '');
    const pName = window.TripPlannerAI.AI_PROVIDERS[res.providerId]?.name || res.providerId;
    if (msgEl) {
      msgEl.className = 'text-[11px] font-semibold mt-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800';
      msgEl.innerText = `Verified ${pName} directly in browser — loaded ${res.models.length} active models!`;
    }
  } else {
    if (res.models?.length) populateAiModelSelect(ids.modelId, res.models, '');
    if (msgEl) {
      msgEl.className = 'text-[11px] font-semibold mt-1.5 px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700';
      msgEl.innerText = res.error || 'Could not verify API key.';
    }
  }
}

async function clearSavedAiKey() {
  userAiState = { apiKey: '', provider: 'auto', model: '', baseUrl: '', apiKeyMasked: '', hasKey: false };
  const keyInput = document.getElementById('settingAiKeyInput');
  const modelSel = document.getElementById('settingAiModelSelect');
  const msgEl = document.getElementById('settingAiVerifyMsg');
  if (keyInput) keyInput.value = '';
  if (modelSel) modelSel.innerHTML = '<option value="">Auto-select verified active model</option>';
  if (msgEl) msgEl.classList.add('hidden');
  window.TripPlannerAI?.clearEphemeralAiConfig();

  if (currentUserSession?.mode === 'db') {
    try {
      const resp = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aiConfig: { clearKey: true } }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.user) currentUserSession = data.user;
      }
    } catch {
      // Ignore transient network failure
    }
  }
  updateAiStatusUI();
  showToast('Personal AI API key removed from your profile.');
}

function openProfileAiKeySection({ highlight = true, reason = '' } = {}) {
  closeItineraryDrawer();
  if (floatingChatOpen) toggleFloatingAiChat(false);
  switchPage('settings', 'profile');

  setTimeout(() => {
    const card = document.getElementById('profileAiKeyCard');
    const keyInput = document.getElementById('settingAiKeyInput');
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (highlight) {
        card.classList.add('ring-4', 'ring-indigo-500', 'shadow-2xl');
        setTimeout(() => card.classList.remove('ring-4', 'ring-indigo-500', 'shadow-2xl'), 2600);
      }
    }
    keyInput?.focus();
  }, 80);

  showToast(reason || 'Add your personal AI API Key here — runs 100% directly in your browser!');
}

function requireUserAiKey(featureName = 'AI Trip Planner') {
  if (hasActiveUserAiKey()) return true;
  openProfileAiKeySection({
    highlight: true,
    reason: `${featureName} requires your personal AI API key. Paste it in your Profile settings below!`,
  });
  return false;
}

function toggleFloatingAiChat(forceState) {
  const orb = document.getElementById('floatingAiOrbBtn');
  const panel = document.getElementById('floatingAiChatPanel');
  const root = document.getElementById('floatingAiRoot');
  if (!orb || !panel || !root) return;

  const nextOpen = typeof forceState === 'boolean' ? forceState : !floatingChatOpen;
  if (nextOpen && !hasActiveUserAiKey()) {
    requireUserAiKey('AI Trip Chat');
    return;
  }

  floatingChatOpen = nextOpen;

  if (floatingChatOpen) {
    const orbRect = orb.getBoundingClientRect();
    const panelW = Math.min(390, window.innerWidth - 24);
    const panelH = Math.min(530, window.innerHeight - 96);

    let targetLeft = orbRect.right - panelW;
    let targetTop = orbRect.bottom - panelH;
    targetLeft = Math.min(Math.max(12, targetLeft), Math.max(12, window.innerWidth - panelW - 12));
    targetTop = Math.min(Math.max(12, targetTop), Math.max(12, window.innerHeight - panelH - 12));

    panel.style.left = `${targetLeft}px`;
    panel.style.top = `${targetTop}px`;
    panel.style.right = 'auto';
    panel.style.bottom = 'auto';

    panel.classList.remove('hidden');
    panel.classList.add('flex');
    orb.classList.add('hidden');
    updateFloatingAiWelcomeGreeting();
    nudgeFloatingPanelClearOfRightDrawer();
    setTimeout(() => document.getElementById('floatingAiInput')?.focus(), 50);
  } else {
    panel.classList.add('hidden');
    panel.classList.remove('flex');
    orb.classList.remove('hidden');
  }
}

function getFloatingAiWelcomeGreetingText() {
  const rawName = String(currentUserSession?.displayName || '').trim();
  if (!rawName || /^guest/i.test(rawName)) {
    return 'Hey there!';
  }
  const firstName = rawName.split(/\s+/)[0];
  return `Hey ${firstName}!`;
}

function updateFloatingAiWelcomeGreeting() {
  const el = document.getElementById('floatingAiWelcomeGreeting');
  if (el) {
    el.innerText = getFloatingAiWelcomeGreetingText();
  }
}

function buildFloatingAiWelcomeMarkup() {
  const greeting = escapeHTML(getFloatingAiWelcomeGreetingText());
  return `
    <div id="floatingAiWelcome" class="min-h-full flex flex-col items-center justify-center text-center px-2 py-3">
      <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500/35 via-cyan-500/30 to-teal-400/20 border border-cyan-400/40 flex items-center justify-center shadow-lg shadow-cyan-500/15 mb-3">
        <i class="fa-solid fa-compass text-lg text-cyan-300"></i>
      </div>
      <h5 id="floatingAiWelcomeGreeting" class="text-[17px] font-extrabold text-white tracking-tight">${greeting}</h5>
      <p class="text-[13px] font-bold bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300 bg-clip-text text-transparent mt-0.5">
        Where do you want to go today?
      </p>
      <p class="text-[11px] text-slate-300/90 mt-2 max-w-[265px] leading-relaxed">
        Tell me a destination, days, or budget — I'll craft your 3D Globe route, live weather, stays &amp; itinerary.
      </p>
      <div class="w-full grid grid-cols-1 gap-1.5 mt-4 text-left">
        <button type="button" onclick="sendFloatingQuickPrompt('Plan a 2-day trip from Indore to Ujjain under 8000 budget')" class="group px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-400/35 flex items-center justify-between gap-2 transition">
          <span class="text-[11px] font-semibold text-slate-200 group-hover:text-white truncate">✨ "2-day Indore → Ujjain under ₹8,000"</span>
          <i class="fa-solid fa-arrow-right text-[10px] text-cyan-300 opacity-70 group-hover:opacity-100"></i>
        </button>
        <button type="button" onclick="sendFloatingQuickPrompt('Plan a 5-day adventure trip from Delhi to Manali for 2 people')" class="group px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-indigo-500/20 border border-white/10 hover:border-indigo-400/35 flex items-center justify-between gap-2 transition">
          <span class="text-[11px] font-semibold text-slate-200 group-hover:text-white truncate">🏔️ "5-day Manali getaway for 2 people"</span>
          <i class="fa-solid fa-arrow-right text-[10px] text-indigo-300 opacity-70 group-hover:opacity-100"></i>
        </button>
        <button type="button" onclick="sendFloatingQuickPrompt('Weekend beach trip from Mumbai to Goa under 15000')" class="group px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-emerald-500/15 border border-white/10 hover:border-emerald-400/35 flex items-center justify-between gap-2 transition">
          <span class="text-[11px] font-semibold text-slate-200 group-hover:text-white truncate">🌊 "Weekend Goa escape under ₹15,000"</span>
          <i class="fa-solid fa-arrow-right text-[10px] text-emerald-300 opacity-70 group-hover:opacity-100"></i>
        </button>
      </div>
    </div>`;
}

function appendFloatingAiMessage(htmlContent, sender) {
  const box = document.getElementById('floatingAiMessages');
  if (!box) return null;
  document.getElementById('floatingAiWelcome')?.remove();
  const div = document.createElement('div');
  if (sender === 'user') {
    div.className = 'flex justify-end';
    div.innerHTML = `<div class="rounded-2xl rounded-tr-sm bg-indigo-600 text-white px-3.5 py-2.5 max-w-[85%] shadow">${htmlContent}</div>`;
  } else {
    div.className = 'flex items-start gap-2';
    div.innerHTML = `
      <div class="w-7 h-7 rounded-full bg-indigo-500/30 border border-indigo-400/40 text-cyan-300 flex items-center justify-center shrink-0 text-[11px]">
        <i class="fa-solid fa-robot"></i>
      </div>
      <div class="rounded-2xl rounded-tl-sm bg-slate-800/90 border border-white/10 px-3.5 py-2.5 text-slate-100 max-w-[88%] space-y-2 leading-relaxed">${htmlContent}</div>`;
  }
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

function clearFloatingAiChat() {
  floatingChatHistory.length = 0;
  const box = document.getElementById('floatingAiMessages');
  if (box) {
    box.innerHTML = buildFloatingAiWelcomeMarkup();
  }
}

async function applyAiTripToWorkspace(tripObj, openSidebar = false) {
  if (!tripObj || !tripObj.from || !tripObj.to) return null;

  let fromData = { ...tripObj.from };
  let toData = { ...tripObj.to };
  if (Number.isNaN(Number(fromData.lat)) || Number.isNaN(Number(fromData.lon))) {
    const resolvedFromKey = await resolveCityToKey(fromData.name, 0xfbbf24);
    const resolvedFrom = resolvedFromKey ? getCity(resolvedFromKey) : null;
    if (resolvedFrom) fromData = { ...fromData, ...resolvedFrom };
  }
  if (Number.isNaN(Number(toData.lat)) || Number.isNaN(Number(toData.lon))) {
    const resolvedToKey = await resolveCityToKey(toData.name, 0x22d3ee);
    const resolvedTo = resolvedToKey ? getCity(resolvedToKey) : null;
    if (resolvedTo) toData = { ...toData, ...resolvedTo };
  }

  const fromKey = registerCityEntry({ ...fromData, days: tripObj.days, terrainPreset: tripObj.terrainPreset }, 0xfbbf24);
  const toKey = registerCityEntry({ ...toData, days: tripObj.days, tag: tripObj.tag, terrainPreset: tripObj.terrainPreset, landmarkType: tripObj.landmarkType, landmarkLabel: tripObj.landmarkLabel }, 0x22d3ee);

  activeOriginKey = fromKey;
  activeDestKey = toKey;

  const inputs = getActivePlannerInputs();
  const days = Math.min(30, Math.max(1, Number(tripObj.days) || inputs.days || 3));
  const travelers = clampTravelersCount(tripObj.travelers || inputs.travelers, 2);

  const startEl = document.getElementById('homeStartDate');
  const endEl = document.getElementById('homeEndDate');
  if (startEl && endEl) {
    const todayStr = getLocalIsoDate(new Date());
    startEl.min = todayStr;
    const baseStartMs = Date.parse(startEl.value || '');
    const startDate = !Number.isNaN(baseStartMs) && baseStartMs >= Date.now() - 86400000
      ? new Date(baseStartMs)
      : new Date(Date.now() + 5 * 86400000);
    const endDate = new Date(startDate.getTime() + (days - 1) * 86400000);
    startEl.value = getLocalIsoDate(startDate);
    endEl.value = getLocalIsoDate(endDate);
    endEl.min = startEl.value;
    document.getElementById('homeDateError')?.classList.add('hidden');
  }

  setHomeTravelersValue(travelers);

  const routeKey = `${fromKey}->${toKey}`;
  if (tripObj.activeMode && ['hybrid', 'train', 'bus', 'flight', 'car'].includes(String(tripObj.activeMode).toLowerCase())) {
    selectedTransportMode = String(tripObj.activeMode).toLowerCase();
  } else {
    selectedTransportMode = 'auto';
  }
  const richFallback = buildRichTripDetails(fromKey, toKey, days, travelers, inputs.budgetCap);
  const aiEstimated = tripObj.estimatedTotal || richFallback.estimatedTotal;
  const budgetCap = Number(tripObj.budgetCap || inputs.budgetCap || richFallback.budgetCap || aiEstimated);
  const aiHybrid = tripObj.hybridRoute && Array.isArray(tripObj.hybridRoute.legs) && tripObj.hybridRoute.legs.length >= 2
    ? tripObj.hybridRoute
    : richFallback.hybridRoute;
  const normalizeItineraryDays = (aiArr, fbArr, totalDays) => {
    const cleanedAi = Array.isArray(aiArr)
      ? aiArr.filter((it) => it && it.d && it.t && it.desc && String(it.desc).trim().length > 4)
      : [];
    const base = cleanedAi.length ? [...cleanedAi] : [...(fbArr || [])];
    const targetLen = Math.max(1, Number(totalDays || base.length || 3));
    if (base.length < targetLen && Array.isArray(fbArr)) {
      for (let idx = base.length; idx < targetLen; idx++) {
        base.push(fbArr[idx] || { d: `Day ${idx + 1}`, t: `${tripObj.to.name} Highlights`, desc: 'Explore local landmarks, cuisine & scenic sunset spots.' });
      }
    }
    return base.slice(0, targetLen);
  };

  const merged = {
    ...richFallback,
    title: `${tripObj.from.name} → ${tripObj.to.name} (${days} Days)`,
    from: { key: fromKey, name: tripObj.from.name, lat: tripObj.from.lat, lon: tripObj.from.lon },
    to: { key: toKey, name: tripObj.to.name, lat: tripObj.to.lat, lon: tripObj.to.lon },
    days,
    travelers,
    budgetCap,
    estimatedTotal: aiEstimated,
    delta: budgetCap - aiEstimated,
    distanceKm: tripObj.distanceKm || richFallback.distanceKm,
    summary: tripObj.summary || richFallback.summary,
    terrainPreset: tripObj.terrainPreset || richFallback.terrainPreset,
    landmarkType: tripObj.landmarkType || richFallback.landmarkType,
    landmarkLabel: tripObj.landmarkLabel || richFallback.landmarkLabel,
    activeMode: tripObj.activeMode || richFallback.activeMode,
    hybridRoute: aiHybrid || null,
    costBreakdown: tripObj.costBreakdown && typeof tripObj.costBreakdown.transport === 'number' ? tripObj.costBreakdown : richFallback.costBreakdown,
    transport: tripObj.transport || richFallback.transport,
    hotels: Array.isArray(tripObj.hotels) && tripObj.hotels.length ? tripObj.hotels : richFallback.hotels,
    places: Array.isArray(tripObj.places) && tripObj.places.length ? tripObj.places : richFallback.places,
    itinerary: normalizeItineraryDays(tripObj.itinerary, richFallback.itinerary, days),
    weather: tripObj.weather || CITY_WEATHER_CACHE[toKey] || null,
  };
  customTripDetails[routeKey] = merged;
  if (merged.weather) updateWeatherUI(merged.weather, toKey);

  syncCityInputValues();
  highlightHeroPills();
  syncActiveRouteTo3DGlobe();
  updatePlannerCalculations();
  if (activeHomeMode !== 'plan') renderHomeModePanel(activeHomeMode);

  if (openSidebar) {
    openItineraryDrawer(routeKey, toKey, 'all');
  }
  return routeKey;
}

async function sendFloatingQuickPrompt(promptText) {
  if (!requireUserAiKey('AI Trip Chat')) return;
  if (!floatingChatOpen) toggleFloatingAiChat(true);
  const prompt = String(promptText || '').trim();
  if (!prompt || floatingChatBusy) return;

  floatingChatBusy = true;
  const sendBtn = document.getElementById('floatingAiSendBtn');
  if (sendBtn) sendBtn.disabled = true;

  appendFloatingAiMessage(escapeHTML(prompt), 'user');
  floatingChatHistory.push({ role: 'user', content: prompt });

  const providerLabel =
    window.TripPlannerAI?.AI_PROVIDERS?.[
      window.TripPlannerAI.resolveProviderId(userAiState.provider, userAiState.apiKey)
    ]?.name || 'Browser AI';

  const loaderNode = appendFloatingAiMessage(
    `<span class="inline-flex items-center gap-2 text-cyan-300"><i class="fa-solid fa-spinner fa-spin"></i> Calling ${escapeHTML(providerLabel)} directly from browser...</span>`,
    'ai'
  );

  try {
    const inputs = getActivePlannerInputs();
    const destCity = getCity(activeDestKey);
    const cachedWeather = activeDestKey ? CITY_WEATHER_CACHE[activeDestKey] : null;
    const data = await window.TripPlannerAI.planTripWithBrowserAi({
      userConfig: userAiState,
      prompt,
      fromName: getCity(activeOriginKey)?.name || '',
      toName: destCity?.name || '',
      days: inputs.days,
      travelers: inputs.travelers,
      budgetCap: inputs.budgetCap,
      history: floatingChatHistory.slice(-6),
      weather: cachedWeather,
      agentPreferences: readAgentPreferencesFromDOM(),
    });

    if (loaderNode) loaderNode.remove();

    if (!data || !data.ok) {
      if (data?.authFailed || data?.missingKey) {
        appendFloatingAiMessage(
          `<div>${escapeHTML(data?.error || 'API key authentication failed.')}</div>
           <button type="button" onclick="openProfileAiKeySection({ highlight: true })" class="mt-1 px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold text-[11px]">Fix API Key in Profile</button>`,
          'ai'
        );
      } else {
        appendFloatingAiMessage(escapeHTML(data?.error || 'Could not reach your AI provider from browser.'), 'ai');
      }
    } else {
      userAiState.model = data.model || userAiState.model;
      updateAiStatusUI();
      floatingChatHistory.push({ role: 'assistant', content: data.reply });

      if (data.isTripPlan && data.trip) {
        const routeKey = await applyAiTripToWorkspace(data.trip, false);
        const appliedDetails = customTripDetails[routeKey] || data.trip;
        const fromLabel = appliedDetails.from?.name || data.trip.from.name;
        const toLabel = appliedDetails.to?.name || data.trip.to.name;
        const toCatKey = appliedDetails.to?.key || data.trip.to.key || '';
        const estCost = Number(appliedDetails.estimatedTotal || data.trip.estimatedTotal || 0);
        const daysCount = Number(appliedDetails.days || data.trip.days || 3);
        const travCount = Number(appliedDetails.travelers || data.trip.travelers || 2);

        if (!document.getElementById('page-home')?.classList.contains('active')) {
          switchPage('home');
        }
        document.getElementById('homeSearchGrid')?.scrollIntoView({ behavior: 'smooth', block: 'center' });

        const engineTag = `${data.providerName || 'Browser AI'} • ${data.model || 'Active'}`;
        const hr = appliedDetails.hybridRoute || data.trip.hybridRoute;
        const hybridBadge = hr?.recommended && Array.isArray(hr.legs) && hr.legs.length >= 2
          ? `<div class="p-2 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-200 text-[10px] font-semibold">🔀 ${escapeHTML(hr.summary || 'Hybrid Route')}</div>`
          : '';
        appendFloatingAiMessage(
          `<div>${escapeHTML(data.reply)}</div>
           <div class="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-400/35 text-[11px] space-y-2 mt-1.5">
             <div class="flex items-center justify-between gap-2">
               <span class="font-extrabold text-cyan-300">${escapeHTML(fromLabel)} → ${escapeHTML(toLabel)}</span>
               <span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">Home Filled ✓</span>
             </div>
             <div class="text-slate-300 text-[10px]">
               ${daysCount} Days • ${travCount} ${travCount === 1 ? 'Person' : 'People'}${estCost ? ` • Est. ${formatINR(estCost)}` : ''} • ${escapeHTML(engineTag)}
             </div>
             ${hybridBadge}
             <div class="flex flex-wrap gap-1.5 pt-0.5">
               <button type="button" onclick="openItineraryDrawer('${escapeHTML(routeKey)}', '${escapeHTML(toCatKey)}', 'all'); toggleFloatingAiChat(false);" class="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-[10px] transition">See Full Plan →</button>
               <button type="button" onclick="open3DTerrainModal('${escapeHTML(toCatKey)}', '${escapeHTML(fromLabel + ' → ' + toLabel + ' • 3D Route')}'); toggleFloatingAiChat(false);" class="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] transition">3D Scene</button>
             </div>
           </div>`,
          'ai'
        );
      } else {
        appendFloatingAiMessage(escapeHTML(data.reply), 'ai');
      }
    }
  } catch {
    if (loaderNode) loaderNode.remove();
    appendFloatingAiMessage('Unexpected browser network error calling your AI provider.', 'ai');
  } finally {
    floatingChatBusy = false;
    if (sendBtn) sendBtn.disabled = false;
  }
}

function handleFloatingAiSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('floatingAiInput');
  const val = input?.value.trim();
  if (!val) return;
  input.value = '';
  sendFloatingQuickPrompt(val);
}

function initFloatingAiDrag() {
  const root = document.getElementById('floatingAiRoot');
  const orb = document.getElementById('floatingAiOrbBtn');
  const panel = document.getElementById('floatingAiChatPanel');
  const header = document.getElementById('floatingAiHeader');
  if (!root || !orb || !panel || !header) return;

  // 1. Draggable Orb + Click Detection
  let orbDragging = false;
  let orbMoved = false;
  let orbStartX = 0;
  let orbStartY = 0;
  let rootStartLeft = 0;
  let rootStartTop = 0;

  orb.addEventListener('pointerdown', (e) => {
    orbDragging = true;
    orbMoved = false;
    orbStartX = e.clientX;
    orbStartY = e.clientY;
    const rect = root.getBoundingClientRect();
    rootStartLeft = rect.left;
    rootStartTop = rect.top;
    orb.setPointerCapture(e.pointerId);
    orb.classList.add('dragging');
  });

  orb.addEventListener('pointermove', (e) => {
    if (!orbDragging) return;
    const dx = e.clientX - orbStartX;
    const dy = e.clientY - orbStartY;
    if (Math.hypot(dx, dy) > 6) orbMoved = true;
    if (!orbMoved) return;

    const maxL = Math.max(8, window.innerWidth - 68);
    const maxT = Math.max(8, window.innerHeight - 68);
    root.style.left = `${Math.min(Math.max(8, rootStartLeft + dx), maxL)}px`;
    root.style.top = `${Math.min(Math.max(8, rootStartTop + dy), maxT)}px`;
    root.style.right = 'auto';
    root.style.bottom = 'auto';
  });

  const endOrbDrag = (e) => {
    if (!orbDragging) return;
    orbDragging = false;
    orb.classList.remove('dragging');
    if (orb.hasPointerCapture(e.pointerId)) orb.releasePointerCapture(e.pointerId);
    if (!orbMoved) {
      toggleFloatingAiChat(true);
    }
  };
  orb.addEventListener('pointerup', endOrbDrag);
  orb.addEventListener('pointercancel', endOrbDrag);

  // 2. Draggable Chat Box Header
  let panelDragging = false;
  let pStartX = 0;
  let pStartY = 0;
  let pOrigLeft = 0;
  let pOrigTop = 0;

  header.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    panelDragging = true;
    pStartX = e.clientX;
    pStartY = e.clientY;
    const rect = panel.getBoundingClientRect();
    pOrigLeft = rect.left;
    pOrigTop = rect.top;
    header.setPointerCapture(e.pointerId);
  });

  header.addEventListener('pointermove', (e) => {
    if (!panelDragging) return;
    const rect = panel.getBoundingClientRect();
    const maxL = Math.max(8, window.innerWidth - rect.width - 8);
    const maxT = Math.max(8, window.innerHeight - rect.height - 8);
    const nextL = Math.min(Math.max(8, pOrigLeft + (e.clientX - pStartX)), maxL);
    const nextT = Math.min(Math.max(8, pOrigTop + (e.clientY - pStartY)), maxT);
    panel.style.left = `${nextL}px`;
    panel.style.top = `${nextT}px`;
  });

  const endPanelDrag = (e) => {
    if (!panelDragging) return;
    panelDragging = false;
    if (header.hasPointerCapture(e.pointerId)) header.releasePointerCapture(e.pointerId);
  };
  header.addEventListener('pointerup', endPanelDrag);
  header.addEventListener('pointercancel', endPanelDrag);
}

/* ==================== NAVIGATION ==================== */
function switchPage(pageId, settingsSubTab) {
  document.querySelectorAll('.page-section').forEach((sec) => sec.classList.remove('active'));
  const target = document.getElementById('page-' + pageId);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    const isActive = btn.dataset.page === pageId;
    btn.classList.toggle('nav-item-active', isActive);
    btn.classList.toggle('font-semibold', isActive);
    btn.classList.toggle('text-white', isActive);
    btn.classList.toggle('text-slate-300', !isActive);
    btn.classList.toggle('font-medium', !isActive);
  });

  const meta = PAGE_META[pageId] || PAGE_META.home;
  const topBadge = document.getElementById('topBarPageBadge');
  if (topBadge) topBadge.innerHTML = `<i class="${meta.icon} text-[11px]"></i> ${meta.label}`;

  if (pageId === 'home') window.TripPlanner3D?.focusHero();
  if (pageId === 'settings' && settingsSubTab) switchSettingsTab(settingsSubTab);
  if (pageId === 'help') requestAnimationFrame(updateFaqScrollHint);

  toggleMobileSidebar(false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMobileSidebar(show) {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('sidebarBackdrop');
  if (!sb || !bd) return;
  if (show) {
    sb.classList.remove('-translate-x-full');
    bd.classList.remove('hidden');
  } else {
    sb.classList.add('-translate-x-full');
    bd.classList.add('hidden');
  }
}

/* ==================== TRIP CREATION & DOWNLOAD ==================== */
function formatDateShort(dateStr) {
  if (!dateStr) return 'Flexible Dates';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

async function persistTripToMongo(tripId, payload) {
  if (!currentUserSession || currentUserSession.mode !== 'db' || currentUserSession.preferences?.saveTripsToDb === false) {
    return;
  }
  try {
    await fetch('/api/user/trips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tripId, ...payload }),
    });
  } catch {
    // Graceful local-only fallback if offline
  }
}

async function deleteSavedTripCard(routeKey) {
  const card = document.querySelector(`.trip-card-item[data-trip-id="${routeKey}"]`);
  if (card) card.remove();
  delete customTripDetails[routeKey];
  refreshTripCounts();
  try {
    await fetch(`/api/user/trips/${encodeURIComponent(routeKey)}`, { method: 'DELETE' });
  } catch {
    // Ignore transient failure
  }
  showToast('Trip removed from your list.');
}

function resolveEffectiveTripStatus({ status = 'upcoming', startDate = '', endDate = '', fullDetails = null, selectedTransport = '', selectedHotel = '' }) {
  if (status === 'cancelled' || status === 'completed') return status;
  if (!startDate) return status || 'upcoming';

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const cleanStart = String(startDate).slice(0, 10);
  const cleanEnd = String(endDate || startDate).slice(0, 10);
  const hasTravel = Boolean(selectedTransport || fullDetails?.transport?.train || fullDetails?.transport?.bus || fullDetails?.transport?.flight);
  const hasHotel = Boolean(selectedHotel || (Array.isArray(fullDetails?.hotels) && fullDetails.hotels.length > 0));

  if (todayStr > cleanEnd && hasTravel && hasHotel) return 'completed';
  if (todayStr >= cleanStart && todayStr <= cleanEnd) return 'ongoing';
  return 'upcoming';
}

function applyTripStatusToCard(card, nextStatus) {
  if (!card) return;
  const safeStatus = TRIP_STATUS_META[nextStatus] ? nextStatus : 'upcoming';
  const meta = TRIP_STATUS_META[safeStatus];
  card.dataset.status = safeStatus;

  const badge = card.querySelector('.trip-status-pill');
  if (badge) {
    badge.className = `trip-status-pill absolute top-3 left-3 px-2.5 py-1 rounded-full ${meta.badgeClass} text-white text-[10px] font-bold`;
    badge.innerText = meta.label;
  }

  const completeBtn = card.querySelector('.trip-complete-btn');
  if (completeBtn) {
    const isDone = safeStatus === 'completed';
    completeBtn.className = isDone
      ? 'trip-complete-btn px-2.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold transition'
      : 'trip-complete-btn px-2.5 py-2 rounded-xl border border-emerald-200 hover:bg-emerald-50 text-emerald-700 text-xs font-bold transition';
    completeBtn.title = isDone ? 'Completed ✓ (Click to mark Upcoming)' : 'Mark Trip Completed';
    completeBtn.innerHTML = isDone ? '<i class="fa-solid fa-circle-check"></i>' : '<i class="fa-regular fa-circle-check"></i>';
  }
}

function toggleCompleteTrip(routeKey) {
  const card = document.querySelector(`.trip-card-item[data-trip-id="${routeKey}"]`);
  if (!card) return;
  const nextStatus = card.dataset.status === 'completed' ? 'upcoming' : 'completed';
  applyTripStatusToCard(card, nextStatus);
  if (managedTripBookings[routeKey]) managedTripBookings[routeKey].status = nextStatus;

  fetch(`/api/user/trips/${encodeURIComponent(routeKey)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: nextStatus }),
  }).catch(() => {});

  refreshTripCounts();
  applyTripFilters();
  showToast(nextStatus === 'completed' ? 'Trip marked as Completed! Moved to Completed tab.' : 'Trip moved back to Upcoming.');
}

function createTripCardInMyTrips({ tripId, fromKey, toKey, days, travelers, budgetCap, totalCost, dateRangeText, startDate = '', endDate = '', status = 'upcoming', fullDetails, skipDbSync = false }) {
  const fromCity = getCity(fromKey) || { name: fullDetails?.from?.name || 'Your City', lat: 23.26, lon: 77.41 };
  const toCity = getCity(toKey) || {
    name: fullDetails?.to?.name || 'Destination',
    tag: 'AI Trip',
    img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
  };
  const routeKey = tripId || `custom-${Date.now().toString(36)}`;
  const routeTitle = `${fromCity.name} → ${toCity.name}`;
  const richDetails = fullDetails || buildRichTripDetails(fromKey, toKey, days, travelers, budgetCap);
  if (startDate) richDetails.startDate = startDate;
  if (endDate) richDetails.endDate = endDate;
  const resolvedAiCost = Math.round(Number(totalCost || richDetails?.estimatedTotal || 0));
  const resolvedPlannedBudget = resolveTripPlannedBudget(richDetails, budgetCap);
  richDetails.estimatedTotal = resolvedAiCost;
  richDetails.budgetCap = resolvedPlannedBudget;
  customTripDetails[routeKey] = richDetails;

  const effectiveStatus = resolveEffectiveTripStatus({
    status,
    startDate: richDetails.startDate || startDate,
    endDate: richDetails.endDate || endDate,
    fullDetails: richDetails,
    selectedTransport: managedTripBookings[routeKey]?.transport || '',
    selectedHotel: managedTripBookings[routeKey]?.hotel || '',
  });
  const statusMeta = TRIP_STATUS_META[effectiveStatus] || TRIP_STATUS_META.upcoming;

  const grid = document.getElementById('tripsGrid');
  if (grid && !grid.querySelector(`.trip-card-item[data-trip-id="${routeKey}"]`)) {
    const isCompleted = effectiveStatus === 'completed';
    const completeBtnClass = isCompleted
      ? 'trip-complete-btn px-2.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold transition'
      : 'trip-complete-btn px-2.5 py-2 rounded-xl border border-emerald-200 hover:bg-emerald-50 text-emerald-700 text-xs font-bold transition';
    const cardHtml = `
      <div class="trip-card-item db-synced-trip tp-card tp-card-interactive card-3d overflow-hidden flex flex-col group" data-trip-id="${routeKey}" data-status="${effectiveStatus}" data-search="${escapeHTML((fromCity.name + ' ' + toCity.name + ' ' + toCity.tag + ' ' + dateRangeText).toLowerCase())}">
        <div class="relative h-44 overflow-hidden">
          <img src="${escapeHTML(toCity.img)}" alt="${escapeHTML(toCity.name)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onerror="this.src='https://placehold.co/600x400/0f172a/ffffff?text=${encodeURIComponent(toCity.name)}'" />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent"></div>
          <span class="trip-status-pill absolute top-3 left-3 px-2.5 py-1 rounded-full ${statusMeta.badgeClass} text-white text-[10px] font-bold">${statusMeta.label}</span>
          <button type="button" onclick="open3DTerrainModal('${toKey}', '${escapeHTML(routeTitle + ' • 3D Route')}')" class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/70 backdrop-blur border border-white/20 text-cyan-300 text-[10px] font-bold hover:bg-indigo-600 hover:text-white transition">
            <i class="fa-solid fa-cube mr-1"></i>3D Map
          </button>
          <div class="absolute bottom-3 left-3 right-3 text-white">
            <h4 class="text-lg font-extrabold">${escapeHTML(routeTitle)}</h4>
            <div class="text-[11px] text-slate-200">${escapeHTML(dateRangeText)} • ${days} Days • ${travelers} ${travelers === 1 ? 'Person' : 'People'}</div>
          </div>
        </div>
        <div class="p-4 flex-1 flex flex-col justify-between gap-3">
          <div class="flex items-center justify-between gap-2 min-w-0">
            <div class="min-w-0">
              <div class="text-[10px] text-slate-400 font-semibold uppercase">AI Estimate • Your Plan</div>
              <div class="trip-card-cost-line text-sm sm:text-base font-extrabold text-slate-900 break-words">${getTripCardCostSubHtml(resolvedAiCost, resolvedPlannedBudget)}</div>
            </div>
            <span class="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg shrink-0">${skipDbSync ? 'Vault Synced' : '4/4 Agents Ready'}</span>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button type="button" onclick="openItineraryDrawer('${routeKey}', '${toKey}', 'all')" class="flex-1 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition">Full Details</button>
            <button type="button" onclick="toggleCompleteTrip('${routeKey}')" class="${completeBtnClass}" title="${isCompleted ? 'Completed ✓ (Click to mark Upcoming)' : 'Mark Trip Completed'}"><i class="${isCompleted ? 'fa-solid' : 'fa-regular'} fa-circle-check"></i></button>
            <button type="button" onclick="openManageBookingModal('${routeKey}', '${escapeHTML(routeTitle)}')" class="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold" title="Trip &amp; Booking Tracker"><i class="fa-solid fa-ticket"></i></button>
            <button type="button" onclick="downloadTripFile('${routeKey}', '${escapeHTML(routeTitle)}')" class="px-2.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold" title="Download Itinerary"><i class="fa-solid fa-download"></i></button>
            <button type="button" onclick="open3DTerrainModal('${toKey}', '${escapeHTML(routeTitle + ' • 3D Route')}')" class="px-2.5 py-2 rounded-xl border border-indigo-200 hover:bg-indigo-50 text-indigo-700 text-xs font-bold">3D</button>
            <button type="button" onclick="deleteSavedTripCard('${routeKey}')" class="px-2.5 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-bold" title="Delete Trip"><i class="fa-solid fa-trash-can"></i></button>
          </div>
        </div>
      </div>`;
    grid.insertAdjacentHTML('afterbegin', cardHtml);
    initCard3DTilt(grid);
  }

  refreshTripCounts();
  applyTripFilters();

  if (!skipDbSync) {
    persistTripToMongo(routeKey, {
      fromKey: fromKey || '',
      fromName: fromCity.name,
      toKey: toKey || '',
      toName: toCity.name,
      days,
      travelers,
      budgetCap: resolvedPlannedBudget,
      estimatedTotal: resolvedAiCost,
      dateRangeText,
      startDate: richDetails.startDate || startDate || '',
      endDate: richDetails.endDate || endDate || '',
      status: effectiveStatus,
      summary: richDetails?.summary || '',
      fullDetails: richDetails,
    });
  }
  return routeKey;
}

let pendingManualPlanContext = null;

function openPlanModeChoiceModal(est, inputs) {
  pendingManualPlanContext = { est, inputs };
  const summaryEl = document.getElementById('planChoiceRouteSummary');
  if (summaryEl && est) {
    summaryEl.innerText = `${est.from.name} → ${est.to.name} • ${est.days} Days • ${est.travelers} ${est.travelers === 1 ? 'Person' : 'People'} • Est. ${formatINR(est.estimatedTotal)}`;
  }
  const modal = document.getElementById('planModeChoiceModal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closePlanModeChoiceModal() {
  const modal = document.getElementById('planModeChoiceModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function choosePlaceTripWithAi() {
  closePlanModeChoiceModal();
  openProfileAiKeySection({
    highlight: true,
    reason: 'Add your personal AI API key below, then click Plan My Trip to generate a customized AI itinerary.',
  });
}

function placeTripWithoutAi() {
  closePlanModeChoiceModal();
  const ctx = pendingManualPlanContext;
  const est = ctx?.est || getActiveRouteDetails();
  const inputs = ctx?.inputs || getActivePlannerInputs();
  pendingManualPlanContext = null;
  if (!est) return;

  const dateRangeText =
    inputs.startVal && inputs.endVal
      ? `${formatDateShort(inputs.startVal)} – ${formatDateShort(inputs.endVal)}`
      : `${est.days} Days Planned`;

  const instantTrip = {
    ...est,
    plannerSource: 'preview-no-ai',
  };

  const cardKey = createTripCardInMyTrips({
    fromKey: activeOriginKey,
    toKey: activeDestKey,
    days: instantTrip.days || est.days,
    travelers: instantTrip.travelers || est.travelers,
    budgetCap: resolveTripPlannedBudget(instantTrip, instantTrip.budgetCap || est.budgetCap),
    totalCost: instantTrip.estimatedTotal || est.estimatedTotal,
    dateRangeText,
    startDate: inputs.startVal || '',
    endDate: inputs.endVal || '',
    status: 'upcoming',
    fullDetails: instantTrip,
  });

  customTripDetails[cardKey] = instantTrip;
  customTripDetails[`${activeOriginKey}->${activeDestKey}`] = instantTrip;
  if (instantTrip.weather) updateWeatherUI(instantTrip.weather, activeDestKey);

  switchPage('trips');
  applyTripFilters();
  showToast(`Placed ${est.from.name} → ${est.to.name} into My Trips (Preview Mode — no AI key used)!`);
}

async function handlePlanMyTrip() {
  if (!activeOriginKey || !activeDestKey) {
    showToast('Please enter both Origin (From) and Destination (To) cities first!');
    const targetInput = !activeOriginKey ? document.getElementById('homeFromInput') : document.getElementById('homeToInput');
    targetInput?.focus();
    return;
  }
  const inputs = getActivePlannerInputs();
  if (!inputs.isDateOrderValid) {
    const errEl = document.getElementById('homeDateError');
    if (errEl) errEl.classList.remove('hidden');
    showToast('Return date cannot be earlier than departure date.');
    document.getElementById('homeEndDate')?.focus();
    return;
  }
  const est = getActiveRouteDetails();
  if (!est) return;

  if (!hasActiveUserAiKey()) {
    openPlanModeChoiceModal(est, inputs);
    return;
  }

  const dateRangeText =
    inputs.startVal && inputs.endVal
      ? `${formatDateShort(inputs.startVal)} – ${formatDateShort(inputs.endVal)}`
      : `${est.days} Days Planned`;

  showToast(`Browser AI building ${est.from.name} → ${est.to.name} plan...`);

  try {
    const data = await window.TripPlannerAI.planTripWithBrowserAi({
      userConfig: userAiState,
      prompt: '',
      fromName: est.from.name,
      toName: est.to.name,
      days: est.days,
      travelers: est.travelers,
      budgetCap: est.budgetCap,
      weather: CITY_WEATHER_CACHE[activeDestKey] || null,
      agentPreferences: readAgentPreferencesFromDOM(),
    });

    if (!data?.ok) {
      if (data?.authFailed || data?.missingKey) {
        openProfileAiKeySection({ highlight: true, reason: data.error });
      } else {
        showToast(data?.error || 'Could not reach your AI provider.');
      }
      return;
    }

    userAiState.model = data.model || userAiState.model;
    updateAiStatusUI();

    const mergedTrip = data.trip
      ? {
          ...est,
          ...data.trip,
          activeMode: data.trip.activeMode || est.activeMode,
          hybridRoute: data.trip.hybridRoute && Array.isArray(data.trip.hybridRoute.legs) && data.trip.hybridRoute.legs.length >= 2
            ? data.trip.hybridRoute
            : est.hybridRoute,
        }
      : est;
    const cardKey = createTripCardInMyTrips({
      fromKey: activeOriginKey,
      toKey: activeDestKey,
      days: mergedTrip.days || est.days,
      travelers: mergedTrip.travelers || est.travelers,
      budgetCap: resolveTripPlannedBudget(mergedTrip, mergedTrip.budgetCap || est.budgetCap),
      totalCost: mergedTrip.estimatedTotal || est.estimatedTotal,
      dateRangeText,
      startDate: inputs.startVal || '',
      endDate: inputs.endVal || '',
      status: 'upcoming',
      fullDetails: mergedTrip,
    });

    customTripDetails[cardKey] = mergedTrip;
    customTripDetails[`${activeOriginKey}->${activeDestKey}`] = mergedTrip;
    if (mergedTrip.weather) updateWeatherUI(mergedTrip.weather, activeDestKey);

    switchPage('trips');
    applyTripFilters();
    showToast(`${data.providerName} (${data.model}) planned ${est.from.name} → ${est.to.name} (${formatINR(mergedTrip.estimatedTotal)})!`);
  } catch {
    showToast('Network error while calling your AI provider directly from browser.');
  }
}

async function exportHtmlReportAsPdf(htmlMarkup, filename, fallbackTitle) {
  if (typeof window.html2pdf === 'function') {
    const container = document.createElement('div');
    container.style.cssText =
      'width:700px;margin:0 auto;padding:8px;background:#ffffff;color:#0f172a;font-family:"Plus Jakarta Sans",Inter,-apple-system,Segoe UI,sans-serif;box-sizing:border-box;';
    container.innerHTML = htmlMarkup;

    try {
      const pdfPromise = window
        .html2pdf()
        .set({
          margin: [8, 8, 10, 8],
          filename,
          image: { type: 'jpeg', quality: 0.96 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: '#ffffff',
            scrollX: 0,
            scrollY: 0,
            logging: false,
          },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['css', 'legacy'], avoid: ['.pdf-avoid-break'] },
        })
        .from(container)
        .save();

      await Promise.race([
        pdfPromise,
        new Promise((_, reject) => setTimeout(() => reject(new Error('PDF timeout')), 15000)),
      ]);
      return true;
    } finally {
      document.querySelectorAll('.html2pdf__overlay').forEach((el) => el.remove());
    }
  }

  const win = window.open('', '_blank', 'width=820,height=920');
  if (!win) {
    showToast('Unable to open PDF generator — please allow popups or check network.');
    return false;
  }
  win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHTML(fallbackTitle || filename)}</title><style>*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;box-sizing:border-box;}body{margin:0;padding:18px;background:#fff;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;}</style></head><body>${htmlMarkup}<script>window.onload=function(){window.focus();window.print();};</script></body></html>`);
  win.document.close();
  return true;
}

async function downloadTripFile(key, title) {
  const data =
    customTripDetails[key] ||
    buildRichTripDetails(activeOriginKey, key && CITY_CATALOG[key] ? key : activeDestKey || 'manali', getActivePlannerInputs().days, 2, 30000);

  const heading = title || `${data.from?.name || 'Origin'} → ${data.to?.name || 'Destination'}`;
  const bookingInfo = managedTripBookings[key];
  const tr = data.transport || {};
  const destKey = data.to?.key || activeDestKey;
  const w = data.weather || (destKey ? CITY_WEATHER_CACHE[destKey] : null);
  const aiBd = getAiCostBreakdownForTrip(data);
  const customBd = data.customBudget || aiBd;
  const { aiTotal, customTotal } = computeBudgetSummaryTotals(aiBd, customBd);
  const diffBd = aiTotal - customTotal;
  const dayColors = ['#4f46e5', '#0891b2', '#059669', '#d97706', '#db2777'];
  const daySoftBg = ['#eef2ff', '#ecfeff', '#ecfdf5', '#fffbeb', '#fdf2f8'];

  const weatherBannerHtml = w
    ? `<div class="pdf-avoid-break" style="margin-bottom:14px;padding:12px 14px;border-radius:12px;background:linear-gradient(135deg,#ecfeff 0%,#eef2ff 100%);border:1px solid #bae6fd;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <div style="font-size:12px;font-weight:800;color:#0f172a;">Weather Snapshot • ${escapeHTML(w.city || data.to?.name || '')}</div>
            <div style="font-size:11px;font-weight:700;color:#0284c7;margin-top:2px;">${escapeHTML(String(w.tempC))}°C • ${escapeHTML(w.condition || '')} • Tip: ${escapeHTML(w.tip || 'Comfortable sightseeing weather.')}</div>
          </div>
          <div style="text-align:right;font-size:10px;font-weight:700;color:#475569;white-space:nowrap;">
            Humidity ${escapeHTML(String(w.humidity))}%<br/>Wind ${escapeHTML(String(w.windKmh))} km/h
          </div>
        </div>
      </div>`
    : '';

  const hybridHtml =
    data.hybridRoute?.recommended && Array.isArray(data.hybridRoute.legs) && data.hybridRoute.legs.length >= 2
      ? `<div style="margin-bottom:10px;padding:10px 12px;border-radius:10px;background:#fffbeb;border:1px solid #fcd34d;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-size:11px;font-weight:800;color:#92400e;">Smart Hybrid Multi-Leg Route</span>
            <span style="font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;background:#f59e0b;color:#0f172a;">${escapeHTML(data.hybridRoute.totalDuration || '')} • ${formatINR(data.hybridRoute.totalCostPerPerson || 0)}/person</span>
          </div>
          <div style="font-size:10px;color:#78350f;font-weight:600;margin-bottom:6px;">${escapeHTML(data.hybridRoute.summary || '')}</div>
          ${data.hybridRoute.legs
            .map(
              (l, i) => `<div style="display:flex;justify-content:space-between;padding:5px 8px;border-radius:7px;background:#ffffff;border:1px solid #fde68a;margin-top:4px;font-size:10px;">
                <span><strong>Leg ${i + 1} [${escapeHTML(String(l.mode || '').toUpperCase())}]:</strong> ${escapeHTML(l.from)} → ${escapeHTML(l.to)} (${escapeHTML(l.note || '')})</span>
                <span style="font-weight:800;color:#0369a1;white-space:nowrap;margin-left:8px;">${escapeHTML(l.duration || '')} • ${escapeHTML(l.priceRange || '')}</span>
              </div>`
            )
            .join('')}
        </div>`
      : '';

  const bookingHtml = bookingInfo
    ? `<div class="pdf-avoid-break" style="margin-bottom:14px;padding:11px 14px;border-radius:12px;background:#ecfdf5;border:1px solid #6ee7b7;">
        <div style="font-size:11px;font-weight:800;color:#065f46;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:5px;">Selected Booking Status • ${escapeHTML(String(bookingInfo.status || 'upcoming').toUpperCase())}</div>
        <div style="font-size:11px;color:#064e3b;"><strong>Transport:</strong> ${escapeHTML(bookingInfo.transport || '-')} &nbsp;|&nbsp; <strong>Stay:</strong> ${escapeHTML(bookingInfo.hotel || '-')}</div>
      </div>`
    : '';

  const htmlReport = `
    <div style="width:100%;font-family:'Plus Jakarta Sans',Inter,-apple-system,Segoe UI,sans-serif;color:#0f172a;background:#ffffff;box-sizing:border-box;">
      <!-- Vibrant Gradient Header Banner -->
      <div class="pdf-avoid-break" style="padding:20px 22px;border-radius:16px;background:linear-gradient(135deg,#0f172a 0%,#312e81 52%,#0891b2 100%);color:#ffffff;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
          <div>
            <div style="display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(34,211,238,0.22);border:1px solid rgba(103,232,249,0.45);color:#a5f3fc;font-size:9px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:7px;">TripPlanner 3D • Multi-Agent Blueprint</div>
            <h1 style="margin:0;font-size:21px;font-weight:800;line-height:1.2;color:#ffffff;">${escapeHTML(heading)}</h1>
            <p style="margin:6px 0 0;font-size:11px;color:#e0f2fe;">${Number(data.days || 4)} Days • ${Number(data.travelers || 2)} ${Number(data.travelers || 2) === 1 ? 'Traveler' : 'Travelers'}${data.distanceKm ? ` • ~${Number(data.distanceKm).toLocaleString('en-IN')} km` : ''}</p>
          </div>
          <div style="text-align:right;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.22);padding:8px 12px;border-radius:12px;">
            <div style="font-size:9px;color:#bae6fd;text-transform:uppercase;font-weight:700;">Your Planned Budget</div>
            <div style="font-size:17px;font-weight:800;color:#ffffff;margin-top:2px;">${formatINR(customTotal)}</div>
          </div>
        </div>
      </div>

      ${weatherBannerHtml}
      ${bookingHtml}

      <!-- 7-Category Budget & Spend Split -->
      <div class="pdf-avoid-break" style="margin-bottom:14px;padding:14px;border-radius:14px;border:1px solid #c7d2fe;background:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div style="font-size:12px;font-weight:800;color:#3730a3;text-transform:uppercase;letter-spacing:0.04em;">Budget &amp; 7-Category Spend Split</div>
          <span style="font-size:10px;font-weight:800;padding:3px 9px;border-radius:999px;background:${diffBd >= 0 ? '#d1fae5' : '#fef3c7'};color:${diffBd >= 0 ? '#065f46' : '#92400e'};">
            AI Est: ${formatINR(aiTotal)} • ${diffBd >= 0 ? `Saving ${formatINR(diffBd)}` : `Over by ${formatINR(Math.abs(diffBd))}`}
          </span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;">
          ${BUDGET_CATEGORIES.map(
            (c) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 9px;border-radius:8px;background:#ffffff;border:1px solid #e2e8f0;font-size:10px;">
              <span style="font-weight:700;color:#334155;">${escapeHTML(c.label)}</span>
              <span style="font-weight:800;color:#4f46e5;">${formatINR(customBd[c.key] || 0)} <span style="font-weight:600;color:#64748b;font-size:9px;">(AI ${formatINR(aiBd[c.key] || 0)})</span></span>
            </div>`
          ).join('')}
        </div>
      </div>

      <!-- Transport Options -->
      <div class="pdf-avoid-break" style="margin-bottom:14px;padding:14px;border-radius:14px;border:1px solid #bae6fd;background:#f0f9ff;">
        <div style="font-size:12px;font-weight:800;color:#0369a1;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:9px;">Transport Time &amp; Fare Comparison</div>
        ${hybridHtml}
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;">
          ${[
            { title: 'Train', bg: '#eef2ff', border: '#c7d2fe', color: '#4338ca', info: tr.train },
            { title: 'Flight', bg: '#ecfeff', border: '#a5f3fc', color: '#0e7490', info: tr.flight },
            { title: 'Bus', bg: '#ecfdf5', border: '#a7f3d0', color: '#047857', info: tr.bus },
          ]
            .map(
              (m) => `<div style="padding:9px 10px;border-radius:10px;background:${m.bg};border:1px solid ${m.border};">
                <div style="font-size:11px;font-weight:800;color:${m.color};">${m.title}</div>
                <div style="font-size:11px;font-weight:800;color:#0f172a;margin-top:3px;">${escapeHTML(m.info?.duration || '-')}</div>
                <div style="font-size:10px;font-weight:700;color:${m.color};margin-top:2px;">${escapeHTML(m.info?.priceRange || '-')}</div>
                <div style="font-size:9px;color:#475569;margin-top:3px;line-height:1.3;">${escapeHTML(m.info?.bestOption || '')}</div>
              </div>`
            )
            .join('')}
        </div>
      </div>

      <!-- Hotels & Must-Visit Places -->
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px;">
        <div class="pdf-avoid-break" style="padding:12px;border-radius:14px;border:1px solid #ddd6fe;background:#faf5ff;">
          <div style="font-size:11px;font-weight:800;color:#6d28d9;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:8px;">Available Hotels</div>
          ${(data.hotels || [])
            .map(
              (h) => `<div style="padding:7px 9px;border-radius:9px;background:#ffffff;border:1px solid #ede9fe;margin-bottom:6px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <span style="font-size:10px;font-weight:800;color:#0f172a;">${escapeHTML(h.name)}</span>
                  <span style="font-size:9px;font-weight:800;padding:1px 6px;border-radius:999px;background:#ede9fe;color:#5b21b6;">${escapeHTML(h.tier || 'Stay')}</span>
                </div>
                <div style="font-size:9px;color:#475569;margin-top:2px;">${escapeHTML(h.area || '')}${h.rating ? ` • ★ ${escapeHTML(String(h.rating))}` : ''}</div>
                <div style="font-size:10px;font-weight:800;color:#059669;margin-top:2px;">${formatINR(h.pricePerNight || 0)}/night</div>
              </div>`
            )
            .join('')}
        </div>
        <div class="pdf-avoid-break" style="padding:12px;border-radius:14px;border:1px solid #fbcfe8;background:#fdf2f8;">
          <div style="font-size:11px;font-weight:800;color:#be185d;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:8px;">Must-Visit Places</div>
          ${(data.places || [])
            .map(
              (p, idx) => `<div style="padding:7px 9px;border-radius:9px;background:#ffffff;border:1px solid #fce7f3;margin-bottom:6px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <span style="font-size:10px;font-weight:800;color:#0f172a;">${idx + 1}. ${escapeHTML(p.name)}</span>
                  <span style="font-size:9px;font-weight:700;color:#be185d;">${escapeHTML(p.bestTime || '')}</span>
                </div>
                <div style="font-size:9px;color:#475569;margin-top:2px;line-height:1.35;">${escapeHTML(p.tip || '')}</div>
              </div>`
            )
            .join('')}
        </div>
      </div>

      <!-- Colorful Day-by-Day Itinerary Timeline -->
      <div style="padding:14px;border-radius:14px;border:1px solid #cbd5e1;background:#ffffff;">
        <div style="font-size:12px;font-weight:800;color:#0f172a;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:10px;">Day-by-Day Travel Schedule</div>
        ${(data.itinerary || [])
          .map((d, idx) => {
            const accent = dayColors[idx % dayColors.length];
            const soft = daySoftBg[idx % daySoftBg.length];
            return `<div class="pdf-avoid-break" style="display:flex;gap:10px;padding:9px 11px;border-radius:10px;background:${soft};border-left:4px solid ${accent};margin-bottom:8px;">
              <div style="min-width:22px;height:22px;border-radius:999px;background:${accent};color:#ffffff;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0;">${idx + 1}</div>
              <div>
                <div style="font-size:11px;font-weight:800;color:${accent};">${escapeHTML(d.d)} — <span style="color:#0f172a;">${escapeHTML(d.t)}</span></div>
                <div style="font-size:10px;color:#334155;margin-top:3px;line-height:1.45;">${escapeHTML(d.desc)}</div>
              </div>
            </div>`;
          })
          .join('')}
      </div>

      <div style="margin-top:12px;text-align:center;font-size:9px;color:#64748b;">
        Generated by <strong>TripPlanner 3D</strong> • Multi-Agent Travel Blueprint
      </div>
    </div>`;

  const slug = heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const filename = `${slug || 'trip-itinerary'}.pdf`;
  showToast('Generating colorful PDF itinerary...');
  try {
    const ok = await exportHtmlReportAsPdf(htmlReport, filename, `${heading} — TripPlanner 3D`);
    if (ok) showToast(`Downloaded ${filename}!`);
  } catch {
    showToast('Could not generate PDF cleanly — please try again.');
  }
}

function downloadActiveItinerary() {
  const details = getActiveRouteDetails(true);
  if (!details || !activeDestKey) {
    showToast('Choose a Destination city first before downloading an itinerary.');
    return;
  }
  const key = `${activeOriginKey || 'origin'}->${activeDestKey}`;
  customTripDetails[key] = details;
  downloadTripFile(key, `${details.from.name} to ${details.to.name}`);
}

function downloadActiveDrawer() {
  const title = document.getElementById('drawerTitle')?.innerText || 'Trip Itinerary';
  downloadTripFile(activeDrawerTripKey, title);
}

/* ==================== TOAST NOTIFICATION ==================== */
function showToast(msg) {
  const el = document.getElementById('toast');
  const textEl = document.getElementById('toastText');
  if (!el || !textEl) return;
  textEl.innerText = msg;
  el.classList.remove('translate-y-20', 'opacity-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('translate-y-20', 'opacity-0');
  }, 3200);
}

/* ==================== MY TRIPS FILTER, BOOKINGS & SEARCH ==================== */
function refreshTripCounts() {
  const allCards = Array.from(document.querySelectorAll('.trip-card-item'));
  const upcomingCount = allCards.filter((c) => c.dataset.status === 'upcoming').length;
  const completedCount = allCards.filter((c) => c.dataset.status === 'completed').length;
  const activeCount = allCards.filter(
    (c) => c.dataset.status === 'upcoming' || c.dataset.status === 'ongoing'
  ).length;

  let savedBudget = 0;
  allCards.forEach((c) => {
    if (c.dataset.status === 'cancelled') return;
    const id = c.dataset.tripId;
    const d = id ? customTripDetails[id] : null;
    if (d && d.estimatedTotal) {
      const aiEst = Number(d.estimatedTotal);
      const planned = resolveTripPlannedBudget(d, d.budgetCap);
      const balancedTotal = Number(d.tiers?.balanced?.total || 0);
      const tierSaving = balancedTotal > aiEst ? balancedTotal - aiEst : 0;
      const customSaving = aiEst > planned ? aiEst - planned : 0;
      savedBudget += tierSaving + customSaving;
    }
  });

  const badge = document.getElementById('sidebarTripsBadge');
  if (badge) badge.innerText = activeCount;
  const statCount = document.getElementById('upcomingTripsCount');
  if (statCount) statCount.innerText = upcomingCount;
  const completedEl = document.getElementById('completedTripsCount');
  if (completedEl) completedEl.innerText = completedCount;
  const savedBudgetEl = document.getElementById('savedBudgetTotal');
  if (savedBudgetEl) {
    const formatted = formatINR(savedBudget);
    savedBudgetEl.innerText = formatted;
    savedBudgetEl.title = formatted;
    if (formatted.length >= 10) {
      savedBudgetEl.className = 'text-xs sm:text-xl lg:text-2xl font-extrabold text-slate-900 leading-tight tabular-nums break-words';
    } else if (formatted.length >= 7) {
      savedBudgetEl.className = 'text-sm sm:text-xl lg:text-2xl font-extrabold text-slate-900 leading-tight tabular-nums break-words';
    } else {
      savedBudgetEl.className = 'text-lg sm:text-2xl font-extrabold text-slate-900 leading-tight tabular-nums break-words';
    }
  }

  const heading = document.getElementById('tripsSectionHeading');
  if (heading) heading.classList.toggle('hidden', allCards.length === 0);

  syncSupportTicketTrips();
}

function syncSupportTicketTrips() {
  const sel = document.getElementById('ticketTripSelect');
  if (!sel) return;
  const currentVal = sel.value;
  const cards = Array.from(document.querySelectorAll('.trip-card-item'));
  const opts = ['<option value="general">General Inquiry / Current Plan</option>'];
  cards.forEach((c) => {
    const id = c.dataset.tripId || '';
    const d = id ? customTripDetails[id] : null;
    const fromName = d?.from?.name || c.querySelector('h4')?.innerText?.split('→')?.[0]?.trim() || 'Origin';
    const toName = d?.to?.name || c.querySelector('h4')?.innerText?.split('→')?.[1]?.trim() || 'Destination';
    const label = `${fromName} → ${toName} (${d?.days || ''}D)`;
    opts.push(`<option value="${escapeHTML(id)}">Trip: ${escapeHTML(label)}</option>`);
  });
  sel.innerHTML = opts.join('');
  if (currentVal && Array.from(sel.options).some((o) => o.value === currentVal)) {
    sel.value = currentVal;
  }
}

function initDefaultUpcomingDates() {
  const startEl = document.getElementById('homeStartDate');
  const endEl = document.getElementById('homeEndDate');
  if (!startEl || !endEl) return;
  const now = new Date();
  const todayStr = getLocalIsoDate(now);
  startEl.min = todayStr;

  const startMs = Date.parse(startEl.value || '');
  if (Number.isNaN(startMs) || startMs < now.getTime() - 86400000) {
    const start = new Date(now.getTime() + 5 * 86400000);
    const end = new Date(now.getTime() + 9 * 86400000);
    startEl.value = getLocalIsoDate(start);
    endEl.value = getLocalIsoDate(end);
  }
  endEl.min = startEl.value || todayStr;
  document.getElementById('homeDateError')?.classList.add('hidden');
}

function onHomeDateChanged(which) {
  userManuallyEditedDates = true;
  const startEl = document.getElementById('homeStartDate');
  const endEl = document.getElementById('homeEndDate');
  const errEl = document.getElementById('homeDateError');
  if (!startEl || !endEl) return;

  const todayStr = getLocalIsoDate(new Date());
  startEl.min = todayStr;
  endEl.min = startEl.value || todayStr;

  if (which === 'start' && startEl.value && endEl.value && endEl.value < startEl.value) {
    endEl.value = startEl.value;
    if (errEl) errEl.classList.add('hidden');
  } else if (startEl.value && endEl.value && endEl.value < startEl.value) {
    if (errEl) errEl.classList.remove('hidden');
    showToast('Return date cannot be earlier than departure date.');
  } else if (errEl) {
    errEl.classList.add('hidden');
  }
  updatePlannerCalculations();
}

function filterTrips(status, btn) {
  activeTripStatusFilter = status;
  document.querySelectorAll('.trip-tab').forEach((b) => {
    b.classList.remove('bg-indigo-600', 'text-white', 'font-bold', 'shadow-sm');
    b.classList.add('bg-white', 'border', 'border-slate-200', 'text-slate-600', 'font-semibold');
  });
  if (btn) {
    btn.classList.add('bg-indigo-600', 'text-white', 'font-bold', 'shadow-sm');
    btn.classList.remove('bg-white', 'border', 'border-slate-200', 'text-slate-600', 'font-semibold');
  }
  applyTripFilters();
}

function applyTripFilters() {
  const q = (document.getElementById('tripSearchInput')?.value || '').trim().toLowerCase();
  const cards = Array.from(document.querySelectorAll('.trip-card-item'));
  let visibleCount = 0;

  cards.forEach((card) => {
    const matchesStatus =
      activeTripStatusFilter === 'all' || card.dataset.status === activeTripStatusFilter;
    const hay = (card.dataset.search || card.innerText || '').toLowerCase();
    const matchesSearch = !q || hay.includes(q);
    const show = matchesStatus && matchesSearch;
    card.style.display = show ? '' : 'none';
    if (show) visibleCount++;
  });

  const emptyState = document.getElementById('tripsEmptyState');
  const emptyTitle = document.getElementById('tripsEmptyTitle');
  const emptyDesc = document.getElementById('tripsEmptyDesc');
  if (emptyState) emptyState.classList.toggle('hidden', visibleCount > 0);
  if (emptyTitle && emptyDesc) {
    if (cards.length === 0) {
      emptyTitle.innerText = 'No trips planned yet';
      emptyDesc.innerText =
        'Choose your Origin & Destination on Home or ask the floating AI Trip Assistant — your planned itineraries will appear cleanly here.';
    } else {
      emptyTitle.innerText = 'No matching trips found';
      emptyDesc.innerText = 'Try switching the filter tab or searching a different destination.';
    }
  }
}

function openManageBookingModal(tripId, title) {
  managedTripId = tripId || null;
  const titleEl = document.getElementById('manageBookingTitle');
  if (titleEl) {
    titleEl.innerHTML = `<i class="fa-solid fa-ticket text-cyan-400"></i> Trip &amp; Booking Tracker • ${escapeHTML(title || 'Trip')}`;
  }

  const booking = (managedTripId && managedTripBookings[managedTripId]) || {
    transport: 'Train Booked (Express Rail)',
    hotel: 'Central City Hotel',
    status: 'upcoming',
  };
  const trSelect = document.getElementById('bookingTransportSelect');
  const htSelect = document.getElementById('bookingHotelSelect');
  if (trSelect && booking.transport) trSelect.value = booking.transport;
  if (htSelect && booking.hotel) htSelect.value = booking.hotel;

  const cancelBtn = document.getElementById('cancelRestoreTripBtn');
  const card = managedTripId ? document.querySelector(`.trip-card-item[data-trip-id="${managedTripId}"]`) : null;
  const isCancelled = card?.dataset.status === 'cancelled';
  if (cancelBtn) cancelBtn.innerText = isCancelled ? 'Restore Trip' : 'Cancel Trip';

  const modal = document.getElementById('manageBookingModal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeManageBookingModal() {
  const modal = document.getElementById('manageBookingModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function saveBookingChanges() {
  const trVal = document.getElementById('bookingTransportSelect')?.value || 'Train Booked (Express Rail)';
  const htVal = document.getElementById('bookingHotelSelect')?.value || 'Central City Hotel';
  if (!managedTripId) return closeManageBookingModal();

  managedTripBookings[managedTripId] = {
    transport: trVal,
    hotel: htVal,
    status: 'upcoming',
  };

  const card = document.querySelector(`.trip-card-item[data-trip-id="${managedTripId}"]`);
  const d = managedTripId ? customTripDetails[managedTripId] : null;
  const nextStatus = resolveEffectiveTripStatus({
    status: 'upcoming',
    startDate: d?.startDate || '',
    endDate: d?.endDate || '',
    fullDetails: d,
    selectedTransport: trVal,
    selectedHotel: htVal,
  });
  managedTripBookings[managedTripId].status = nextStatus;
  applyTripStatusToCard(card, nextStatus);

  fetch(`/api/user/trips/${encodeURIComponent(managedTripId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: nextStatus, selectedTransport: trVal, selectedHotel: htVal }),
  }).catch(() => {});

  refreshTripCounts();
  applyTripFilters();
  closeManageBookingModal();
  showToast(`Booking updated: ${trVal} • ${htVal}`);
}

function toggleCancelManagedTrip() {
  const card = managedTripId ? document.querySelector(`.trip-card-item[data-trip-id="${managedTripId}"]`) : null;
  if (!card) return closeManageBookingModal();

  const willCancel = card.dataset.status !== 'cancelled';
  const nextStatus = willCancel ? 'cancelled' : 'upcoming';
  applyTripStatusToCard(card, nextStatus);

  if (!managedTripBookings[managedTripId]) {
    managedTripBookings[managedTripId] = {
      transport: 'Express Rail',
      hotel: 'City Center Stay',
      status: nextStatus,
    };
  } else {
    managedTripBookings[managedTripId].status = nextStatus;
  }

  fetch(`/api/user/trips/${encodeURIComponent(managedTripId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: nextStatus }),
  }).catch(() => {});

  refreshTripCounts();
  applyTripFilters();
  closeManageBookingModal();
  showToast(willCancel ? 'Trip marked as Cancelled. Moved to Cancelled tab.' : 'Trip restored to Upcoming!');
}

function replanTrip(fromKey, toKey) {
  if (CITY_CATALOG[fromKey]) activeOriginKey = fromKey;
  if (CITY_CATALOG[toKey]) activeDestKey = toKey;
  syncCityInputValues();
  highlightHeroPills();
  syncActiveRouteTo3DGlobe();
  updatePlannerCalculations();
  switchPage('home');
  const fName = getCity(activeOriginKey)?.name || 'Origin';
  const tName = getCity(activeDestKey)?.name || 'Destination';
  showToast(`Loaded ${fName} → ${tName} on Home planner!`);
}

/* ==================== SAVED PLANS ==================== */
let activeSavedFilterTag = 'all';

function refreshSavedCounts() {
  const cards = Array.from(document.querySelectorAll('.saved-card'));
  const total = cards.length;
  const sidebarBadge = document.getElementById('sidebarSavedBadge');
  const pillCount = document.getElementById('allSavedPillCount');
  if (sidebarBadge) sidebarBadge.innerText = total;
  if (pillCount) pillCount.innerText = total;
  updateCompareCount();
  filterSaved(activeSavedFilterTag);
}

function persistEphemeralSavedPlansToSession() {
  if (!isZeroDbSession()) return;
  try {
    const list = Object.entries(savedPlanCatalog).map(([planKey, p]) => ({
      planKey,
      ...p,
    }));
    sessionStorage.setItem('tripplanner_ephem_saved_plans_v1', JSON.stringify(list));
  } catch {
    // Ignore storage limits
  }
}

function loadEphemeralSavedPlansFromSession() {
  if (!isZeroDbSession()) return [];
  try {
    const raw = sessionStorage.getItem('tripplanner_ephem_saved_plans_v1');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function renderSavedPlanCard(planKey, planObj) {
  const grid = document.getElementById('savedGrid');
  if (!grid || !planObj) return;
  const withinBudget = Number(planObj.budgetValue || 0) <= Number(planObj.budgetCap || planObj.budgetValue || 0);
  const badgeLabel = planObj.match || (withinBudget ? 'Within Est.' : 'Flexible Est.');
  const tags = Array.isArray(planObj.tags) ? planObj.tags.join(' ') : String(planObj.tags || '');
  const spotsCount = (planObj.fullDetails?.places || []).length || 5;
  const cardHtml = `
    <div class="saved-card tp-card card-3d overflow-hidden flex flex-col" data-plan-key="${escapeHTML(planKey)}" data-tags="${escapeHTML(tags)}">
      <div class="relative h-52 overflow-hidden">
        <img src="${escapeHTML(planObj.img || '')}" alt="${escapeHTML(planObj.name)}" class="w-full h-full object-cover" onerror="this.src='https://placehold.co/800x450/1e293b/ffffff?text=Trip+Draft'" />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
        <div class="absolute top-3 left-3 flex items-center gap-2">
          <label class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-slate-800 text-[11px] font-bold cursor-pointer shadow">
            <input type="checkbox" class="compare-check accent-indigo-600" onchange="updateCompareCount()" data-plan="${escapeHTML(planKey)}" /> Compare
          </label>
          <span class="px-2.5 py-1 rounded-full ${withinBudget ? 'bg-emerald-500' : 'bg-indigo-500'} text-white text-[11px] font-bold shadow">${escapeHTML(badgeLabel)}</span>
        </div>
        <button type="button" aria-label="Toggle favorite" onclick="toggleBookmark(this)" class="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-rose-500 flex items-center justify-center shadow hover:scale-105 transition">
          <i class="fa-solid fa-heart"></i>
        </button>
        <div class="absolute bottom-3 left-4 right-4 text-white">
          <h3 class="text-xl font-extrabold">${escapeHTML(planObj.name)}</h3>
          <p class="text-xs text-slate-200">${Number(planObj.days || 4)} Days • ${Number(planObj.travelers || 2)} People</p>
        </div>
      </div>
      <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div class="flex items-center justify-between gap-2 min-w-0">
          <div class="min-w-0">
            <div class="text-[10px] font-bold text-slate-400 uppercase">Approx. Estimate vs Target</div>
            <div id="savedPrice_${escapeHTML(planKey)}" class="text-base sm:text-lg font-extrabold text-slate-900 break-words">${formatINR(planObj.budgetValue || 0)} <span class="text-xs font-medium ${withinBudget ? 'text-emerald-600' : 'text-amber-600'}">(Target ${formatINR(planObj.budgetCap || planObj.budgetValue || 0)})</span></div>
          </div>
          <span class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-[11px] font-bold shrink-0 whitespace-nowrap">${withinBudget ? 'Within Target' : 'Flexible Draft'}</span>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="p-2 rounded-xl bg-slate-50 border border-slate-100">
            <i class="fa-solid fa-route text-blue-600 text-xs"></i>
            <div class="text-[10px] font-bold text-slate-700 mt-1 truncate">${escapeHTML(planObj.transport || 'Train / Flight')}</div>
          </div>
          <div class="p-2 rounded-xl bg-slate-50 border border-slate-100">
            <i class="fa-solid fa-bed text-indigo-600 text-xs"></i>
            <div class="text-[10px] font-bold text-slate-700 mt-1">${Math.max(1, Number(planObj.days || 4) - 1)} Nights</div>
          </div>
          <div class="p-2 rounded-xl bg-slate-50 border border-slate-100">
            <i class="fa-solid fa-camera text-pink-600 text-xs"></i>
            <div class="text-[10px] font-bold text-slate-700 mt-1">${spotsCount} Spots</div>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="convertSavedPlanToTrip('${escapeHTML(planKey)}')" class="btn-gradient flex-1 py-2.5 rounded-xl text-white text-xs font-bold">Convert to Trip</button>
          <button type="button" onclick="customizeSavedPlan('${escapeHTML(planKey)}')" class="px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold transition">Edit</button>
          <button type="button" aria-label="Remove saved plan" onclick="removeSavedCard(this)" class="px-3 py-2.5 rounded-xl border border-slate-200 text-rose-500 hover:bg-rose-50 text-xs transition"><i class="fa-regular fa-trash-can"></i></button>
        </div>
      </div>
    </div>`;
  grid.insertAdjacentHTML('afterbegin', cardHtml);
}

function hydrateSavedPlansList(plansArray = []) {
  document.querySelectorAll('.saved-card').forEach((el) => el.remove());
  Object.keys(savedPlanCatalog).forEach((k) => delete savedPlanCatalog[k]);
  if (!Array.isArray(plansArray) || !plansArray.length) {
    refreshSavedCounts();
    return;
  }
  [...plansArray].reverse().forEach((p) => {
    const key = p.planKey || `plan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const withinBudget = Number(p.budgetValue || 0) <= Number(p.budgetCap || p.budgetValue || 0);
    savedPlanCatalog[key] = {
      name: p.name || 'Saved Draft',
      fromKey: p.fromKey || '',
      destKey: p.destKey || '',
      days: Number(p.days || 4),
      travelers: Number(p.travelers || 2),
      duration: p.duration || `${Number(p.days || 4)} Days / ${Math.max(1, Number(p.days || 4) - 1)} Nights`,
      transport: p.transport || 'Train / Flight',
      stay: p.stay || 'Curated Stay',
      places: p.places || 'Destination Highlights',
      match: withinBudget ? 'Within Est.' : 'Flexible Est.',
      matchClass: withinBudget ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700',
      budgetText: formatINR(p.budgetValue || 15000),
      budgetValue: Number(p.budgetValue || 15000),
      budgetCap: Number(p.budgetCap || p.budgetValue || 15000),
      img: p.img || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80',
      tags: Array.isArray(p.tags) ? p.tags : [],
      fullDetails: p.fullDetails || null,
    };
    renderSavedPlanCard(key, savedPlanCatalog[key]);
  });
  bindSavedCardClicks();
  refreshSavedCounts();
  initCard3DTilt();
}

function addSavedPlanCard(details, { skipDbSync = false } = {}) {
  const grid = document.getElementById('savedGrid');
  if (!grid || !details) return;
  const destCity = details.to || getCity(activeDestKey);
  const candidateFrom =
    details.from && details.from.key !== 'origin' && details.from.name && details.from.name !== 'Your City'
      ? details.from
      : getCity(activeOriginKey);
  const fromCity = candidateFrom && candidateFrom.name && candidateFrom.name !== 'Your City' ? candidateFrom : null;
  const resolvedFromKey = fromCity
    ? (fromCity.key && fromCity.key !== 'origin' ? fromCity.key : slugCity(fromCity.name))
    : '';
  const resolvedDestKey = destCity ? (destCity.key || slugCity(destCity.name)) : '';
  const planKey = `plan_${Date.now()}`;
  const title = fromCity?.name ? `${fromCity.name} → ${destCity.name}` : destCity.name;
  const days = Number(details.days || 4);
  const travelers = Number(details.travelers || 2);
  const totalCost = Math.round(Number(details.estimatedTotal || details.budgetCap || 18500));
  const budgetCap = Math.round(Number(details.budgetCap || totalCost));
  const withinBudget = totalCost <= budgetCap;
  const landmark = String(destCity.landmarkType || details.landmarkType || '').toLowerCase();
  const preset = String(destCity.terrainPreset || details.terrainPreset || '').toLowerCase();
  const tagList = [
    totalCost <= 25000 ? 'budget' : '',
    days <= 3 ? 'weekend' : '',
    ['alpine', 'hilltown', 'jungle', 'waterfall', 'desert', 'coastal'].includes(landmark) || preset === 'alpine' || preset === 'coastal' ? 'adventure' : '',
    travelers >= 4 ? 'family' : '',
  ].filter(Boolean);

  const transportLabel = details.transport?.fastest?.mode || details.transport?.recommended?.mode || 'Train / Flight';
  const stayLabel = details.hotels?.[1]?.tier || details.hotels?.[0]?.name || 'Curated Stay';
  const placesLabel = (details.places || []).slice(0, 3).map((p) => p.name).join(', ') || `${destCity.name} Highlights`;
  const imgUrl = destCity.img || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80';

  const planObj = {
    name: title,
    fromKey: resolvedFromKey,
    destKey: resolvedDestKey,
    days,
    travelers,
    duration: `${days} Days / ${Math.max(1, days - 1)} Nights`,
    transport: transportLabel,
    stay: stayLabel,
    places: placesLabel,
    match: withinBudget ? 'Within Est.' : 'Flexible Est.',
    matchClass: withinBudget ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700',
    budgetText: formatINR(totalCost),
    budgetValue: totalCost,
    budgetCap,
    img: imgUrl,
    tags: tagList,
    fullDetails: details,
  };

  savedPlanCatalog[planKey] = planObj;
  renderSavedPlanCard(planKey, planObj);
  bindSavedCardClicks();
  refreshSavedCounts();
  initCard3DTilt();

  if (!skipDbSync) {
    if (isZeroDbSession()) {
      persistEphemeralSavedPlansToSession();
    } else if (currentUserSession?.mode === 'db') {
      fetch('/api/user/saved-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planKey, ...planObj }),
      }).catch(() => {});
    }
  }
  showToast(`Saved "${title}" into Saved Plans!`);
}

function bindSavedCardClicks() {
  document.querySelectorAll('.saved-card').forEach((card) => {
    if (card.dataset.inspectorBound === '1') return;
    card.dataset.inspectorBound = '1';
    card.style.cursor = 'pointer';
    const chk = card.querySelector('.compare-check');
    const planKey = chk?.dataset.plan || card.dataset.planKey;
    if (!planKey) return;
    card.addEventListener('click', (e) => {
      if (e.target.closest('button, label, input, a')) return;
      openSavedPlanInspector(planKey);
    });
  });
}

function filterSaved(tag, btn) {
  activeSavedFilterTag = tag || 'all';
  if (btn) {
    document.querySelectorAll('.saved-pill').forEach((b) => {
      b.classList.remove('bg-indigo-600', 'text-white', 'font-bold');
      b.classList.add('bg-white', 'border', 'border-slate-200', 'text-slate-600', 'font-semibold');
    });
    btn.classList.add('bg-indigo-600', 'text-white', 'font-bold');
    btn.classList.remove('bg-white', 'border', 'border-slate-200', 'text-slate-600', 'font-semibold');
  }
  const cards = Array.from(document.querySelectorAll('.saved-card'));
  let visible = 0;
  cards.forEach((card) => {
    const tags = card.dataset.tags || '';
    const show = activeSavedFilterTag === 'all' || tags.includes(activeSavedFilterTag);
    card.style.display = show ? '' : 'none';
    if (show) visible++;
  });
  const emptyEl = document.getElementById('savedEmptyState');
  const emptyTitle = document.getElementById('savedEmptyTitle');
  const emptyDesc = document.getElementById('savedEmptyDesc');
  if (emptyEl) emptyEl.classList.toggle('hidden', visible > 0);
  if (emptyTitle && emptyDesc) {
    if (cards.length === 0) {
      emptyTitle.innerText = 'No saved plans yet';
      emptyDesc.innerText = 'Save any AI-generated route draft from Home or click "Save Draft" inside the Trip Inspector to compare budgets side by side.';
    } else {
      emptyTitle.innerText = 'No matching saved plans';
      emptyDesc.innerText = 'Try switching back to All Saved or adjust your budget filter.';
    }
  }
}

function toggleBookmark(btn) {
  const icon = btn.querySelector('i');
  if (!icon) return;
  if (icon.classList.contains('fa-solid')) {
    icon.classList.replace('fa-solid', 'fa-regular');
    btn.classList.replace('text-rose-500', 'text-slate-400');
    showToast('Removed from favorites.');
  } else {
    icon.classList.replace('fa-regular', 'fa-solid');
    btn.classList.replace('text-slate-400', 'text-rose-500');
    showToast('Added to favorites!');
  }
}

function updateCompareCount() {
  const count = document.querySelectorAll('.compare-check:checked').length;
  const countEl = document.getElementById('compareCount');
  if (countEl) countEl.innerText = count;
}

function removeSavedCard(btn) {
  const card = btn.closest('.saved-card');
  const planKey = card?.dataset.planKey;
  if (planKey) delete savedPlanCatalog[planKey];
  if (card) card.remove();
  if (isZeroDbSession()) {
    persistEphemeralSavedPlansToSession();
  } else if (planKey && currentUserSession?.mode === 'db') {
    fetch(`/api/user/saved-plans/${encodeURIComponent(planKey)}`, { method: 'DELETE' }).catch(() => {});
  }
  refreshSavedCounts();
  showToast('Saved plan removed.');
}

function openCompareModal() {
  const checkedKeys = Array.from(document.querySelectorAll('.compare-check:checked'))
    .map((el) => el.dataset.plan)
    .filter((key) => savedPlanCatalog[key]);

  if (checkedKeys.length < 2) {
    showToast('Select at least 2 saved plans to compare side by side.');
    return;
  }

  const plans = checkedKeys.map((key) => ({ key, ...savedPlanCatalog[key] }));
  const cheapest = plans.reduce((min, p) => (p.budgetValue < min.budgetValue ? p : min), plans[0]);

  const rows = [
    { label: 'Duration', getter: (p) => escapeHTML(p.duration) },
    { label: 'Transport', getter: (p) => escapeHTML(p.transport) },
    { label: 'Stay Type', getter: (p) => escapeHTML(p.stay) },
    { label: 'Must-Visit Places', getter: (p) => escapeHTML(p.places) },
    {
      label: 'Budget Target Fit',
      getter: (p) => `<span class="px-2 py-0.5 rounded-full ${p.matchClass} font-bold">${escapeHTML(p.match)}</span>`,
    },
    {
      label: 'Approx. Estimated Cost',
      getter: (p) => `<span class="text-base font-extrabold ${p.key === cheapest.key ? 'text-emerald-600' : 'text-slate-900'}">${escapeHTML(p.budgetText)}</span>`,
    },
  ];

  const headerCols = plans
    .map((p) => `<th class="py-2 px-4 text-sm font-extrabold ${p.key === cheapest.key ? 'text-indigo-700' : 'text-slate-800'}">${escapeHTML(p.name)}</th>`)
    .join('');

  const bodyRows = rows
    .map(
      (row) => `
      <tr>
        <td class="py-3 pr-4 font-bold text-slate-500">${row.label}</td>
        ${plans.map((p) => `<td class="py-3 px-4">${row.getter(p)}</td>`).join('')}
      </tr>`
    )
    .join('');

  document.getElementById('compareTableContainer').innerHTML = `
    <table class="w-full text-left border-collapse">
      <thead>
        <tr class="border-b border-slate-200">
          <th class="py-2 pr-4 text-xs font-bold text-slate-400 uppercase">Feature</th>
          ${headerCols}
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 text-xs font-medium text-slate-700">
        ${bodyRows}
      </tbody>
    </table>`;

  const bestBtn = document.getElementById('compareSelectBestBtn');
  if (bestBtn) {
    bestBtn.dataset.bestKey = cheapest.key;
    bestBtn.dataset.bestName = cheapest.name;
    bestBtn.innerText = `Select ${cheapest.name.split('&')[0].trim()} (Best Value)`;
  }

  const modal = document.getElementById('compareModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeCompareModal() {
  const modal = document.getElementById('compareModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function selectBestComparedPlan() {
  const bestBtn = document.getElementById('compareSelectBestBtn');
  const bestKey = bestBtn?.dataset.bestKey || Object.keys(savedPlanCatalog)[0];
  if (!bestKey) return;
  closeCompareModal();
  convertSavedPlanToTrip(bestKey);
}

function convertSavedPlanToTrip(planKey) {
  const plan = savedPlanCatalog[planKey];
  if (!plan) return;
  const toKey = plan.destKey || planKey;
  createTripCardInMyTrips({
    fromKey: plan.fromKey || activeOriginKey,
    toKey,
    days: plan.days || 4,
    travelers: plan.travelers || 2,
    budgetCap: plan.budgetValue,
    totalCost: plan.budgetValue,
    dateRangeText: plan.duration,
    status: 'upcoming',
    fullDetails: plan.fullDetails || null,
  });
  switchPage('trips');
  applyTripFilters();
  showToast(`Converted "${plan.name}" into an active upcoming trip!`);
}

async function resolveCityEntryForSavedPlan(rawKey, rawCityObj, fallbackName, colorHex = 0x22d3ee) {
  const cleanKey = rawKey && rawKey !== 'origin' ? String(rawKey).trim() : '';
  const objName = rawCityObj?.name && rawCityObj.name !== 'Your City' ? String(rawCityObj.name).trim() : '';
  const cleanFallback = fallbackName && fallbackName !== 'Your City' ? String(fallbackName).trim() : '';
  const targetName = objName || cleanFallback;

  if (cleanKey && CITY_CATALOG[cleanKey]) {
    ensureCityIn3D(cleanKey, colorHex);
    return cleanKey;
  }

  const nameToMatch = (targetName || cleanKey).toLowerCase();
  if (nameToMatch) {
    const targetSlug = slugCity(nameToMatch);
    const byNameKey = Object.keys(CITY_CATALOG).find(
      (k) => k === nameToMatch || slugCity(CITY_CATALOG[k].name) === targetSlug || CITY_CATALOG[k].name.toLowerCase() === nameToMatch
    );
    if (byNameKey) {
      ensureCityIn3D(byNameKey, colorHex);
      return byNameKey;
    }
  }

  if (objName && rawCityObj && !Number.isNaN(Number(rawCityObj.lat)) && !Number.isNaN(Number(rawCityObj.lon))) {
    return registerCityEntry({ ...rawCityObj, key: cleanKey || rawCityObj.key || slugCity(objName) }, colorHex);
  }

  if (targetName) {
    const resolved = await resolveCityToKey(targetName, colorHex);
    if (resolved) return resolved;
    return registerCityEntry({ key: cleanKey || slugCity(targetName), name: targetName, lat: 23.0, lon: 77.0 }, colorHex);
  }

  return null;
}

async function customizeSavedPlan(planKey) {
  const plan = savedPlanCatalog[planKey];
  if (!plan) return;
  activeEditingSavedPlanKey = planKey;

  const routeParts = String(plan.name || '').split(/\s*(?:→|->)\s*/);
  const parsedFromName = routeParts.length >= 2 ? routeParts[0].trim() : '';
  const parsedToName = routeParts.length >= 2 ? routeParts.slice(1).join(' → ').trim() : String(plan.name || '').trim();

  const resolvedToKey =
    (await resolveCityEntryForSavedPlan(plan.destKey, plan.fullDetails?.to, parsedToName, 0x22d3ee)) ||
    plan.destKey ||
    planKey;
  let resolvedFromKey = await resolveCityEntryForSavedPlan(plan.fromKey, plan.fullDetails?.from, parsedFromName, 0xfbbf24);

  if (resolvedFromKey && resolvedFromKey === resolvedToKey) {
    resolvedFromKey = null;
  }

  activeDestKey = resolvedToKey;
  activeOriginKey = resolvedFromKey || null;
  plan.destKey = activeDestKey;
  plan.fromKey = activeOriginKey || '';

  const planDays = Math.min(30, Math.max(1, Number(plan.days || plan.fullDetails?.days || 4)));
  const startEl = document.getElementById('homeStartDate');
  const endEl = document.getElementById('homeEndDate');
  if (startEl && endEl) {
    const todayStr = getLocalIsoDate(new Date());
    startEl.min = todayStr;
    const parsedStart = Date.parse(startEl.value || '');
    const startDate =
      !Number.isNaN(parsedStart) && parsedStart >= Date.now() - 86400000
        ? new Date(parsedStart)
        : new Date(Date.now() + 5 * 86400000);
    startEl.value = getLocalIsoDate(startDate);
    const endDate = new Date(startDate.getTime() + (planDays - 1) * 86400000);
    endEl.value = getLocalIsoDate(endDate);
    endEl.min = startEl.value;
    document.getElementById('homeDateError')?.classList.add('hidden');
  }

  const planTravelers = setHomeTravelersValue(plan.travelers || plan.fullDetails?.travelers || 2);

  const routeKey = `${activeOriginKey || 'origin'}->${activeDestKey}`;
  if (plan.fullDetails && Array.isArray(plan.fullDetails.itinerary) && plan.fullDetails.itinerary.length) {
    const fromCityObj = getCity(activeOriginKey);
    const toCityObj = getCity(activeDestKey);
    customTripDetails[routeKey] = {
      ...plan.fullDetails,
      days: planDays,
      travelers: planTravelers,
      from: fromCityObj
        ? { key: activeOriginKey, name: fromCityObj.name, lat: fromCityObj.lat, lon: fromCityObj.lon }
        : plan.fullDetails.from,
      to: toCityObj
        ? { key: activeDestKey, name: toCityObj.name, lat: toCityObj.lat, lon: toCityObj.lon }
        : plan.fullDetails.to,
    };
  } else {
    delete customTripDetails[routeKey];
  }

  syncCityInputValues();
  highlightHeroPills();
  syncActiveRouteTo3DGlobe();
  updatePlannerCalculations();
  switchPage('home');
  selectHomeMode('itinerary', null, { forceOpen: true });
  showToast(`Loaded "${plan.name}" — drag any day card to customize schedule!`);
}

/* ==================== SETTINGS & PERSISTENCE ==================== */
function getDefaultAgentPreferences() {
  return {
    transportModes: [...DEFAULT_AGENT_PREFERENCES.transportModes],
    priority: DEFAULT_AGENT_PREFERENCES.priority,
    hotelMinStars: DEFAULT_AGENT_PREFERENCES.hotelMinStars,
    nearCityCenter: DEFAULT_AGENT_PREFERENCES.nearCityCenter,
    stayTypes: [...DEFAULT_AGENT_PREFERENCES.stayTypes],
    pace: DEFAULT_AGENT_PREFERENCES.pace,
    interests: [...DEFAULT_AGENT_PREFERENCES.interests],
  };
}

function setChipActiveState(btn, activeBgClass, isSelected) {
  if (!btn) return;
  btn.classList.toggle(activeBgClass, Boolean(isSelected));
  btn.classList.toggle('text-white', Boolean(isSelected));
  btn.classList.toggle('bg-slate-100', !isSelected);
  btn.classList.toggle('text-slate-700', !isSelected);
}

function readAgentPreferencesFromDOM() {
  const modes = Array.from(document.querySelectorAll('#prefTransportModesWrap [data-pref-mode]'))
    .filter((b) => b.classList.contains('bg-indigo-600'))
    .map((b) => b.dataset.prefMode);
  const priorityBtn = document.querySelector('#prefPriorityWrap .priority-btn.bg-white');
  const starsEl = document.getElementById('settingHotelStars');
  const nearEl = document.getElementById('settingNearCenter');
  const stayTypes = Array.from(document.querySelectorAll('#prefStayTypesWrap [data-pref-stay]'))
    .filter((b) => b.classList.contains('bg-indigo-600'))
    .map((b) => b.dataset.prefStay);
  const paceSlider = document.getElementById('settingTourismPace');
  const paceMap = { '1': 'Relaxed', '2': 'Balanced', '3': 'Packed' };
  const interests = Array.from(document.querySelectorAll('#prefInterestsWrap [data-pref-interest]'))
    .filter((b) => b.classList.contains('bg-pink-600'))
    .map((b) => b.dataset.prefInterest);

  return {
    transportModes: modes.length ? modes : [...DEFAULT_AGENT_PREFERENCES.transportModes],
    priority: priorityBtn?.dataset.prefPriority || DEFAULT_AGENT_PREFERENCES.priority,
    hotelMinStars: starsEl?.value || DEFAULT_AGENT_PREFERENCES.hotelMinStars,
    nearCityCenter: nearEl ? Boolean(nearEl.checked) : true,
    stayTypes: stayTypes.length ? stayTypes : [...DEFAULT_AGENT_PREFERENCES.stayTypes],
    pace: paceMap[String(paceSlider?.value || '2')] || 'Balanced',
    interests: interests.length ? interests : [...DEFAULT_AGENT_PREFERENCES.interests],
  };
}

function applyAgentPreferencesToDOM(rawPrefs) {
  const prefs = rawPrefs && typeof rawPrefs === 'object' ? { ...getDefaultAgentPreferences(), ...rawPrefs } : getDefaultAgentPreferences();
  document.querySelectorAll('#prefTransportModesWrap [data-pref-mode]').forEach((btn) => {
    setChipActiveState(btn, 'bg-indigo-600', prefs.transportModes.includes(btn.dataset.prefMode));
  });
  document.querySelectorAll('#prefPriorityWrap .priority-btn').forEach((btn) => {
    const active = btn.dataset.prefPriority === prefs.priority;
    btn.classList.toggle('bg-white', active);
    btn.classList.toggle('text-indigo-700', active);
    btn.classList.toggle('shadow-sm', active);
    btn.classList.toggle('font-bold', active);
    btn.classList.toggle('text-slate-600', !active);
    btn.classList.toggle('font-semibold', !active);
  });
  const starsEl = document.getElementById('settingHotelStars');
  if (starsEl && prefs.hotelMinStars) starsEl.value = prefs.hotelMinStars;
  const nearEl = document.getElementById('settingNearCenter');
  if (nearEl) nearEl.checked = prefs.nearCityCenter !== false;
  document.querySelectorAll('#prefStayTypesWrap [data-pref-stay]').forEach((btn) => {
    setChipActiveState(btn, 'bg-indigo-600', prefs.stayTypes.includes(btn.dataset.prefStay));
  });
  const paceRevMap = { Relaxed: '1', Balanced: '2', Packed: '3' };
  const paceVal = paceRevMap[prefs.pace] || '2';
  const paceSlider = document.getElementById('settingTourismPace');
  if (paceSlider) paceSlider.value = paceVal;
  updatePaceLabel(paceVal);
  document.querySelectorAll('#prefInterestsWrap [data-pref-interest]').forEach((btn) => {
    setChipActiveState(btn, 'bg-pink-600', prefs.interests.includes(btn.dataset.prefInterest));
  });
}

function switchSettingsTab(tab) {
  document.querySelectorAll('.settings-panel').forEach((p) => p.classList.add('hidden'));
  const target = document.getElementById('settings-panel-' + tab);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.settings-tab-btn').forEach((b) => {
    const active = b.dataset.tab === tab;
    b.classList.toggle('bg-indigo-50', active);
    b.classList.toggle('text-indigo-700', active);
    b.classList.toggle('font-bold', active);
    b.classList.toggle('text-slate-600', !active);
    b.classList.toggle('font-semibold', !active);
  });
}

function toggleChip(btn, activeBgClass) {
  const isSelected = btn.classList.contains(activeBgClass);
  setChipActiveState(btn, activeBgClass, !isSelected);
}

function selectPriority(btn) {
  document.querySelectorAll('.priority-btn').forEach((b) => {
    b.classList.remove('bg-white', 'text-indigo-700', 'shadow-sm', 'font-bold');
    b.classList.add('text-slate-600', 'font-semibold');
  });
  btn.classList.add('bg-white', 'text-indigo-700', 'shadow-sm', 'font-bold');
  btn.classList.remove('text-slate-600', 'font-semibold');
}

function updatePaceLabel(val) {
  const map = { 1: 'Relaxed', 2: 'Balanced', 3: 'Packed' };
  const label = document.getElementById('paceLabel');
  if (label) label.innerText = map[val] || 'Balanced';
}

/* ==================== PRIVACY-FIRST WELCOME, MONGODB SESSION & SETTINGS ==================== */
function toggleWelcomePasswordVisibility(inputId, btnEl) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  const icon = btnEl?.querySelector('i');
  if (icon) {
    icon.className = show ? 'fa-solid fa-eye-slash text-xs' : 'fa-solid fa-eye text-xs';
  }
}

function isZeroDbSession() {
  return Boolean(currentUserSession && currentUserSession.mode === 'ephemeral');
}

function setWelcomeAuthMode(mode) {
  welcomeAuthMode = mode === 'signup' ? 'signup' : 'login';
  welcomeStorageMode = 'db';

  const isSignup = welcomeAuthMode === 'signup';
  const isLogin = !isSignup;

  const nameWrap = document.getElementById('welcomeNameFieldWrap');
  const nameInput = document.getElementById('welcomeNameInput');
  const mobWrap = document.getElementById('welcomeMobileFieldWrap');
  const mobInput = document.getElementById('welcomeMobileInput');
  const passWrap = document.getElementById('welcomePasswordFieldWrap');
  const passInput = document.getElementById('welcomePasswordInput');
  const cityWrap = document.getElementById('welcomeCityFieldWrap');
  const emailWrap = document.getElementById('welcomeEmailFieldWrap');
  const consentWrap = document.getElementById('welcomeConsentWrap');
  const consentChk = document.getElementById('welcomeConsentCheck');
  const errBox = document.getElementById('welcomeErrorBox');
  const titleEl = document.getElementById('welcomeCardTitle');
  const subEl = document.getElementById('welcomeCardSubtitle');
  const submitText = document.getElementById('welcomeSubmitText');
  const loginFooter = document.getElementById('welcomeLoginFooter');
  const signupFooter = document.getElementById('welcomeSignupFooter');

  if (errBox) errBox.classList.add('hidden');
  if (nameWrap) nameWrap.classList.toggle('hidden', isLogin);
  if (nameInput) nameInput.required = isSignup;

  if (mobWrap) {
    mobWrap.classList.remove('hidden');
    mobWrap.classList.toggle('sm:col-span-2', isLogin);
  }
  if (mobInput) mobInput.required = true;

  if (passWrap) {
    passWrap.classList.remove('hidden');
    passWrap.classList.toggle('sm:col-span-2', isLogin);
  }
  if (passInput) {
    passInput.required = true;
    passInput.minLength = isSignup ? 6 : 1;
    passInput.autocomplete = isSignup ? 'new-password' : 'current-password';
    passInput.placeholder = isSignup ? 'Create password (min 6 chars)' : 'Enter your vault password';
  }

  if (cityWrap) cityWrap.classList.toggle('hidden', isLogin);
  if (emailWrap) emailWrap.classList.toggle('hidden', isLogin);
  if (consentWrap) consentWrap.classList.toggle('hidden', isLogin);
  if (consentChk) consentChk.required = isSignup;
  document.getElementById('welcomeAiOptionalBox')?.classList.toggle('hidden', isLogin);

  if (loginFooter) loginFooter.classList.toggle('hidden', isSignup);
  if (signupFooter) signupFooter.classList.toggle('hidden', isLogin);

  if (titleEl) {
    titleEl.innerText = isSignup ? 'Sign Up Page' : 'Log In';
  }
  if (subEl) {
    subEl.innerText = isSignup
      ? 'Create your AES-256 encrypted profile & salted password vault in MongoDB.'
      : 'Sign in with your mobile & password, continue as Guest, or Sign Up.';
  }
  if (submitText) {
    submitText.innerText = isSignup ? 'Create Account & Sign Up' : 'Log In';
  }
}

function openWelcomeGateDirectly(mode = 'login') {
  setWelcomeAuthMode(mode);
  const gate = document.getElementById('welcomeGate');
  if (gate) gate.classList.remove('hidden');
  showWelcomeFormCard();
  const vid = document.getElementById('welcomeIntroVideo');
  if (vid) {
    try {
      vid.pause();
    } catch {
      // Ignore
    }
  }
}

async function enterGuestModeDirectly() {
  const guestBtn = document.getElementById('welcomeGuestBtn');
  const errBox = document.getElementById('welcomeErrorBox');
  if (errBox) errBox.classList.add('hidden');
  if (guestBtn) guestBtn.disabled = true;

  try {
    const resp = await fetch('/api/welcome', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'ephemeral', authAction: 'guest', name: 'Guest Traveler' }),
    });
    const data = await resp.json();
    if (!resp.ok || !data?.user) {
      if (errBox) {
        errBox.innerText = data?.error || 'Could not enter Guest mode.';
        errBox.classList.remove('hidden');
      }
      return;
    }
    userAiState = { apiKey: '', provider: 'auto', model: '', baseUrl: '', apiKeyMasked: '', hasKey: false };
    window.TripPlannerAI?.clearEphemeralAiConfig();
    hideWelcomeGate();
    applyUserSessionToUI(data.user, { hydrateTrips: true });
    showToast('Entered Private Guest Mode (Zero-DB session — nothing stored in MongoDB).');
  } catch {
    if (errBox) {
      errBox.innerText = 'Network error connecting to TripPlanner server.';
      errBox.classList.remove('hidden');
    }
  } finally {
    if (guestBtn) guestBtn.disabled = false;
  }
}

function applyUserSessionToUI(user, { hydrateTrips = false } = {}) {
  currentUserSession = user;
  if (!user) return;

  applyProfileToHeader(user.displayName);
  updateHeaderProfileMenuState();
  updateFloatingAiWelcomeGreeting();

  const badgeEl = document.getElementById('privacyStatusLabel');
  const vaultBadgeEl = document.getElementById('privacyVaultBadge');
  const maskedEl = document.getElementById('privacyMaskedSummary');
  const isZeroDb = user.mode === 'ephemeral';

  if (badgeEl) badgeEl.innerText = isZeroDb ? 'Private (Zero-DB)' : 'AES-256 Vault';
  if (vaultBadgeEl) {
    vaultBadgeEl.innerText = isZeroDb ? 'Zero-DB Private Mode' : 'AES-256 Encrypted (tripusers)';
    vaultBadgeEl.className = isZeroDb
      ? 'px-3 py-1 rounded-full bg-slate-200 text-slate-800 text-xs font-bold'
      : 'px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold';
  }
  if (maskedEl) {
    maskedEl.innerText = isZeroDb
      ? `${user.displayName} • Browser session only (0 bytes saved in MongoDB)`
      : `${user.displayName} • Mobile: ${user.mobileMasked || 'Encrypted'}${user.emailMasked ? ` • Email: ${user.emailMasked}` : ''}`;
  }

  const nameEl = document.getElementById('settingName');
  const emailEl = document.getElementById('settingEmail');
  const phoneEl = document.getElementById('settingPhone');
  const cityEl = document.getElementById('settingHomeCity');
  const styleEl = document.getElementById('settingTravelStyle');
  const saveTripsEl = document.getElementById('settingSaveTripsToggle');

  if (nameEl) nameEl.value = user.displayName || '';
  [emailEl, phoneEl].forEach((el) => {
    if (!el) return;
    el.disabled = isZeroDb;
    el.classList.toggle('opacity-50', isZeroDb);
    el.classList.toggle('cursor-not-allowed', isZeroDb);
    el.title = isZeroDb ? 'Email & Mobile are never stored in Zero-DB Private Guest mode' : '';
    if (isZeroDb) {
      el.value = '';
      el.placeholder = 'Disabled in Zero-DB Private mode';
    } else {
      el.placeholder = el.id === 'settingEmail' ? 'name@example.com' : '+91 00000 00000';
    }
  });
  if (!isZeroDb) {
    if (emailEl) emailEl.value = user.email || '';
    if (phoneEl) phoneEl.value = user.mobileNumber || '';
  }
  if (cityEl) cityEl.value = user.homeCity || '';
  if (styleEl && user.preferences?.travelStyle) styleEl.value = user.preferences.travelStyle;
  if (saveTripsEl) {
    saveTripsEl.checked = Boolean(user.preferences?.saveTripsToDb && !isZeroDb);
    saveTripsEl.disabled = isZeroDb;
  }
  if (!isZeroDb && user.preferences?.agentPreferences) {
    applyAgentPreferencesToDOM(user.preferences.agentPreferences);
  } else {
    loadSavedSettings();
  }

  const zeroDbBadgeEl = document.getElementById('settingZeroDbBadge');
  const pwdSubEl = document.getElementById('settingPasswordSubtitle');
  const curPwdEl = document.getElementById('settingCurrentPassword');
  const newPwdEl = document.getElementById('settingNewPassword');
  const delDbBtn = document.getElementById('settingDeleteDbBtn');
  if (zeroDbBadgeEl) zeroDbBadgeEl.classList.toggle('hidden', !isZeroDb);
  if (pwdSubEl) {
    pwdSubEl.innerText = isZeroDb
      ? 'Disabled in Private Zero-DB mode — zero credentials stored on MongoDB'
      : 'Protected with salted scrypt hashing inside MongoDB';
  }
  [curPwdEl, newPwdEl].forEach((el) => {
    if (!el) return;
    el.disabled = isZeroDb;
    el.placeholder = isZeroDb ? 'Not applicable in Private Zero-DB mode' : el.id === 'settingCurrentPassword' ? 'Required to change password' : 'Leave blank to keep current';
    el.classList.toggle('opacity-50', isZeroDb);
    el.classList.toggle('cursor-not-allowed', isZeroDb);
  });
  if (delDbBtn) {
    delDbBtn.disabled = isZeroDb;
    delDbBtn.classList.toggle('opacity-50', isZeroDb);
    delDbBtn.classList.toggle('cursor-not-allowed', isZeroDb);
    delDbBtn.title = isZeroDb ? 'Private Zero-DB session stores 0 bytes in MongoDB' : 'Permanently delete MongoDB account data';
  }

  if (user.preferences?.theme) {
    applyCosmicThemeState(user.preferences.theme === 'cosmic', false);
  }

  if (!isZeroDb && user.aiConfig) {
    userAiState = {
      apiKey: user.aiConfig.apiKey || '',
      provider: user.aiConfig.provider || 'auto',
      model: user.aiConfig.model || '',
      baseUrl: user.aiConfig.baseUrl || '',
      apiKeyMasked: user.aiConfig.apiKeyMasked || '',
      hasKey: Boolean(user.aiConfig.hasKey && user.aiConfig.apiKey),
    };
  }
  updateAiStatusUI();
  updateSubscriptionStatusUI();

  if (hydrateTrips && Array.isArray(user.savedTrips)) {
    document.querySelectorAll('.db-synced-trip').forEach((el) => el.remove());
    [...user.savedTrips].reverse().forEach((t) => {
      if (t.tripId && (t.selectedTransport || t.selectedHotel)) {
        managedTripBookings[t.tripId] = {
          transport: t.selectedTransport || 'Express Rail',
          hotel: t.selectedHotel || 'City Center Stay',
          status: t.status || 'upcoming',
        };
      }
      createTripCardInMyTrips({
        tripId: t.tripId,
        fromKey: t.fromKey,
        toKey: t.toKey,
        days: t.days,
        travelers: t.travelers,
        budgetCap: t.budgetCap,
        totalCost: t.estimatedTotal,
        dateRangeText: t.dateRangeText || `${t.days} Days Planned`,
        startDate: t.startDate || t.fullDetails?.startDate || '',
        endDate: t.endDate || t.fullDetails?.endDate || '',
        status: t.status || 'upcoming',
        fullDetails: t.fullDetails || null,
        skipDbSync: true,
      });
    });
    refreshTripCounts();
    applyTripFilters();
  }

  if (hydrateTrips) {
    if (isZeroDb) {
      hydrateSavedPlansList(loadEphemeralSavedPlansFromSession());
    } else {
      hydrateSavedPlansList(Array.isArray(user.savedPlans) ? user.savedPlans : []);
    }
  }

  if (Array.isArray(user.supportTickets) && user.supportTickets.length) {
    supportTicketsList = [...user.supportTickets];
    renderSupportTickets();
  } else if (hydrateTrips) {
    loadSavedTicketsFromLocal();
    renderSupportTickets();
  }
}

let welcomeIntroFailsafe = null;
let welcomeIntroRaf = null;
const WELCOME_VIDEO_SEGMENTS = [
  { at: 0.0, title: 'Snowy Peaks & Glacial Ice', sub: 'Soaring across alpine ridges & frosted mountain glaciers...' },
  { at: 0.25, title: 'Mountain Rivers & Waterfalls', sub: 'Canyon waterfalls & glacial rivers flowing across scenic valleys...' },
  { at: 0.5, title: 'Scenic Resort & Heritage Stays', sub: 'Handpicked lakeside resorts & boutique retreats curated by AI...' },
  { at: 0.75, title: 'Coastlines & Live Travel Routes', sub: 'Golden ocean shores & 3D multi-agent itineraries ready to launch...' },
];

function cancelWelcomeIntroLoops() {
  clearTimeout(welcomeIntroFailsafe);
  welcomeIntroFailsafe = null;
  if (welcomeIntroRaf) {
    cancelAnimationFrame(welcomeIntroRaf);
    welcomeIntroRaf = null;
  }
}

function showWelcomeFormCard() {
  cancelWelcomeIntroLoops();
  const hud = document.getElementById('welcomeIntroHud');
  const card = document.getElementById('welcomeCardShell');
  const video = document.getElementById('welcomeIntroVideo');
  const bar = document.getElementById('welcomeIntroProgress');
  if (bar) bar.style.width = '100%';
  if (hud) {
    hud.classList.add('opacity-0', 'pointer-events-none', 'hidden');
  }
  if (video) {
    video.classList.add('scale-105', 'brightness-75');
  }
  if (card) {
    card.classList.remove('opacity-0', 'scale-95', 'pointer-events-none');
    card.classList.add('opacity-100', 'scale-100');
  }
}

function startWelcomeCinematicIntro() {
  cancelWelcomeIntroLoops();
  const gate = document.getElementById('welcomeGate');
  const hud = document.getElementById('welcomeIntroHud');
  const card = document.getElementById('welcomeCardShell');
  const video = document.getElementById('welcomeIntroVideo');
  const bar = document.getElementById('welcomeIntroProgress');
  const caption = document.getElementById('welcomeIntroCaption');
  const sub = document.getElementById('welcomeIntroSub');

  if (gate) gate.classList.remove('hidden');
  if (card) {
    card.classList.add('opacity-0', 'scale-95', 'pointer-events-none');
    card.classList.remove('opacity-100', 'scale-100');
  }
  if (hud) {
    hud.classList.remove('opacity-0', 'pointer-events-none', 'hidden');
  }
  if (bar) bar.style.width = '0%';
  if (video) {
    video.classList.remove('scale-105', 'brightness-75');
    try {
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
    } catch {
      // Autoplay handled gracefully via timer
    }
  }

  const INTRO_MS = 5500;
  const startedAt = performance.now();
  let lastSegIdx = -1;

  const tick = (now) => {
    const progress = Math.min(1, Math.max(0, (now - startedAt) / INTRO_MS));
    if (bar) bar.style.width = `${(progress * 100).toFixed(1)}%`;

    let segIdx = 0;
    for (let i = WELCOME_VIDEO_SEGMENTS.length - 1; i >= 0; i -= 1) {
      if (progress >= WELCOME_VIDEO_SEGMENTS[i].at) {
        segIdx = i;
        break;
      }
    }
    if (segIdx !== lastSegIdx) {
      lastSegIdx = segIdx;
      if (caption) caption.innerText = WELCOME_VIDEO_SEGMENTS[segIdx].title;
      if (sub) sub.innerText = WELCOME_VIDEO_SEGMENTS[segIdx].sub;
    }

    if (progress < 1) {
      welcomeIntroRaf = requestAnimationFrame(tick);
    } else {
      showWelcomeFormCard();
    }
  };

  welcomeIntroRaf = requestAnimationFrame(tick);
  // Failsafe guarantees card reveals even if background tab throttles requestAnimationFrame
  welcomeIntroFailsafe = setTimeout(() => showWelcomeFormCard(), 6000);
}

function skipWelcomeIntro() {
  showWelcomeFormCard();
}

function hideWelcomeGate() {
  cancelWelcomeIntroLoops();
  const video = document.getElementById('welcomeIntroVideo');
  if (video) {
    try {
      video.pause();
    } catch {
      // Ignore
    }
  }
  document.getElementById('welcomeGate')?.classList.add('hidden');
}

function normalizeMobile10Digits(raw) {
  const text = String(raw || '').trim();
  if (!text || /[a-zA-Z]/.test(text)) return '';
  const digits = text.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  if (digits.length === 10) return digits;
  return '';
}

async function handleWelcomeSubmit(e) {
  e.preventDefault();
  const errBox = document.getElementById('welcomeErrorBox');
  const btn = document.getElementById('welcomeSubmitBtn');
  if (errBox) errBox.classList.add('hidden');

  const name = document.getElementById('welcomeNameInput')?.value.trim() || '';
  const mobile = document.getElementById('welcomeMobileInput')?.value.trim() || '';
  if (!normalizeMobile10Digits(mobile)) {
    if (errBox) {
      errBox.innerText = 'Please enter a valid 10-digit mobile number (e.g. 00000 00000 or +91 00000 00000).';
      errBox.classList.remove('hidden');
    }
    return;
  }
  const password = document.getElementById('welcomePasswordInput')?.value || '';
  const homeCity = document.getElementById('welcomeCityInput')?.value.trim() || '';
  const email = document.getElementById('welcomeEmailInput')?.value.trim() || '';
  const consentAccepted = Boolean(document.getElementById('welcomeConsentCheck')?.checked);
  const saveTripsToDb = Boolean(document.getElementById('welcomeSaveTripsCheck')?.checked);
  const welcomeAiKey = document.getElementById('welcomeAiKeyInput')?.value.trim() || '';
  const welcomeAiProvider = document.getElementById('welcomeAiProviderSelect')?.value || 'auto';
  const welcomeAiModel = document.getElementById('welcomeAiModelSelect')?.value || '';
  const welcomeAiBaseUrl = document.getElementById('welcomeAiBaseUrlInput')?.value.trim() || '';

  if (btn) btn.disabled = true;
  try {
    const reqBody = {
      authAction: welcomeAuthMode === 'login' ? 'login' : 'signup',
      mode: welcomeStorageMode,
      name,
      mobile,
      password,
      email,
      homeCity,
      consentAccepted,
      saveTripsToDb,
    };
    if (welcomeStorageMode === 'db' && welcomeAuthMode === 'signup' && welcomeAiKey) {
      reqBody.aiConfig = {
        apiKey: welcomeAiKey,
        provider: welcomeAiProvider,
        model: welcomeAiModel,
        baseUrl: welcomeAiBaseUrl,
      };
    }

    const resp = await fetch('/api/welcome', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reqBody),
    });
    const data = await resp.json();
    if (!resp.ok || !data?.user) {
      if (errBox) {
        errBox.innerText = data?.error || 'Could not complete authentication. Please check your details.';
        errBox.classList.remove('hidden');
      }
      return;
    }

    const passInput = document.getElementById('welcomePasswordInput');
    if (passInput) passInput.value = '';
    const wKeyInput = document.getElementById('welcomeAiKeyInput');
    if (wKeyInput) wKeyInput.value = '';

    if (data.mode === 'ephemeral') {
      if (welcomeAiKey) {
        userAiState = {
          apiKey: welcomeAiKey,
          provider: welcomeAiProvider,
          model: welcomeAiModel,
          baseUrl: welcomeAiBaseUrl,
          apiKeyMasked: window.TripPlannerAI?.maskKeyPreview(welcomeAiKey) || '',
          hasKey: true,
        };
        await window.TripPlannerAI?.saveEphemeralAiConfig(userAiState);
      } else {
        userAiState = { apiKey: '', provider: 'auto', model: '', baseUrl: '', apiKeyMasked: '', hasKey: false };
        window.TripPlannerAI?.clearEphemeralAiConfig();
      }
    }

    hideWelcomeGate();
    applyUserSessionToUI(data.user, { hydrateTrips: true });
    showToast(
      data.mode === 'ephemeral'
        ? `Welcome, ${data.user.displayName}! Zero-DB Private Session active.`
        : data.returningUser
          ? `Welcome back, ${data.user.displayName}! Password verified & trips unlocked.`
          : `Welcome, ${data.user.displayName}! Password vault created in MongoDB (tripusers).`
    );
  } catch {
    if (errBox) {
      errBox.innerText = 'Network error connecting to TripPlanner server.';
      errBox.classList.remove('hidden');
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function hydrateUserSession() {
  try {
    const resp = await fetch('/api/session');
    if (!resp.ok) return;
    const data = await resp.json();

    const statusChip = document.getElementById('welcomeDbStatusChip');
    if (statusChip) {
      statusChip.innerHTML = data.dbConnected
        ? '<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Secure Account Sync Ready'
        : '<span class="w-2 h-2 rounded-full bg-amber-400"></span> Offline — Guest Mode Ready';
    }

    if (data.authenticated && data.user) {
      if (data.user.mode === 'ephemeral' && window.TripPlannerAI) {
        const ephemAi = await window.TripPlannerAI.loadEphemeralAiConfig();
        if (ephemAi?.apiKey) {
          userAiState = {
            apiKey: ephemAi.apiKey,
            provider: ephemAi.provider || 'auto',
            model: ephemAi.model || '',
            baseUrl: ephemAi.baseUrl || '',
            apiKeyMasked: ephemAi.apiKeyMasked || window.TripPlannerAI.maskKeyPreview(ephemAi.apiKey),
            hasKey: true,
          };
        }
      }
      hideWelcomeGate();
      applyUserSessionToUI(data.user, { hydrateTrips: true });
    } else {
      startWelcomeCinematicIntro();
    }
  } catch {
    startWelcomeCinematicIntro();
  }
}

function exportMyPrivacyData() {
  if (isZeroDbSession()) {
    const payload = {
      exportedAt: new Date().toISOString(),
      mode: 'ephemeral-zero-db',
      user: currentUserSession,
      savedTrips: Object.values(customTripDetails),
      savedPlans: Object.values(savedPlanCatalog),
      supportTickets: supportTicketsList,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'TripPlanner-Guest-Session-Export.json';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Exported your Private Guest session trips, plans & tickets JSON!');
    return;
  }
  window.location.href = '/api/user/export';
  showToast('Exporting your decrypted profile & saved trips JSON...');
}

function clearBrowserUserCaches() {
  try {
    localStorage.removeItem('tripplanner_settings_v1');
    localStorage.removeItem('tripplanner_tickets_v1');
  } catch {
    // Ignore
  }
  try {
    sessionStorage.removeItem('tripplanner_ephem_settings_v1');
    sessionStorage.removeItem('tripplanner_ephem_tickets_v1');
    sessionStorage.removeItem('tripplanner_ephem_saved_plans_v1');
  } catch {
    // Ignore
  }
}

async function logoutTripSession() {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } catch {
    // Ignore
  }
  currentUserSession = null;
  clearBrowserUserCaches();
  userAiState = { apiKey: '', provider: 'auto', model: '', baseUrl: '', apiKeyMasked: '', hasKey: false };
  window.TripPlannerAI?.clearEphemeralAiConfig();
  document.querySelectorAll('.db-synced-trip').forEach((el) => el.remove());
  document.querySelectorAll('.saved-card').forEach((el) => el.remove());
  Object.keys(savedPlanCatalog).forEach((k) => delete savedPlanCatalog[k]);
  supportTicketsList = [];
  renderSupportTickets();
  refreshTripCounts();
  refreshSavedCounts();
  applyTripFilters();
  updateAiStatusUI();
  latestPaymentReceipt = null;
  activePaymentOrder = null;
  updateSubscriptionStatusUI();
  applyProfileToHeader('Guest Traveler');
  document.getElementById('welcomeForm')?.reset();
  toggleWelcomeAiOptional(false);
  openWelcomeGateDirectly('login');
  showToast('Signed out cleanly. Log in with your password or continue as Guest.');
}

async function deleteMyMongoAccount() {
  try {
    await fetch('/api/user/account', { method: 'DELETE' });
  } catch {
    // Ignore
  }
  currentUserSession = null;
  clearBrowserUserCaches();
  userAiState = { apiKey: '', provider: 'auto', model: '', baseUrl: '', apiKeyMasked: '', hasKey: false };
  window.TripPlannerAI?.clearEphemeralAiConfig();
  document.querySelectorAll('.db-synced-trip').forEach((el) => el.remove());
  document.querySelectorAll('.saved-card').forEach((el) => el.remove());
  Object.keys(savedPlanCatalog).forEach((k) => delete savedPlanCatalog[k]);
  supportTicketsList = [];
  renderSupportTickets();
  refreshTripCounts();
  refreshSavedCounts();
  applyTripFilters();
  updateAiStatusUI();
  latestPaymentReceipt = null;
  activePaymentOrder = null;
  updateSubscriptionStatusUI();
  applyProfileToHeader('Guest Traveler');
  document.getElementById('welcomeForm')?.reset();
  toggleWelcomeAiOptional(false);
  openWelcomeGateDirectly('login');
  showToast('Your MongoDB profile and saved trips have been permanently erased.');
}

function applyProfileToHeader(name) {
  const cleanName = (name || 'Guest Traveler').trim() || 'Guest Traveler';
  const parts = cleanName.split(/\s+/);
  const initials = ((parts[0]?.[0] || 'G') + (parts[1]?.[0] || '')).toUpperCase();
  const headerName = document.getElementById('headerProfileName');
  const headerAvatar = document.getElementById('headerProfileAvatar');
  if (headerName) headerName.innerText = cleanName;
  if (headerAvatar) headerAvatar.innerText = initials;
  updateHeaderProfileMenuState();
}

function updateHeaderProfileMenuState() {
  const isSignedIn = currentUserSession?.mode === 'db';
  const menuName = document.getElementById('headerProfileMenuName');
  const menuRole = document.getElementById('headerProfileMenuRole');
  const authBtn = document.getElementById('headerProfileAuthBtn');
  const authIcon = document.getElementById('headerProfileAuthIcon');
  const authLabel = document.getElementById('headerProfileAuthLabel');

  if (menuName) menuName.innerText = currentUserSession?.displayName || 'Guest Traveler';
  if (menuRole) menuRole.innerText = isSignedIn ? 'AES-256 Vault Account' : 'Private Guest Mode';

  if (authBtn && authIcon && authLabel) {
    if (isSignedIn) {
      authBtn.className = 'w-full px-3 py-2 rounded-xl hover:bg-rose-50 text-left text-xs font-bold text-rose-600 flex items-center gap-2.5 transition mt-0.5';
      authIcon.className = 'fa-solid fa-right-from-bracket w-4 text-center';
      authLabel.innerText = 'Log Out';
    } else {
      authBtn.className = 'w-full px-3 py-2 rounded-xl hover:bg-indigo-50 text-left text-xs font-bold text-indigo-700 flex items-center gap-2.5 transition mt-0.5';
      authIcon.className = 'fa-solid fa-right-to-bracket w-4 text-center';
      authLabel.innerText = 'Sign In';
    }
  }
}

function toggleHeaderProfileMenu(forceOpen) {
  const menu = document.getElementById('headerProfileMenu');
  const btn = document.getElementById('headerProfileBtn');
  const chev = document.getElementById('headerProfileChevron');
  if (!menu || !btn) return;
  updateHeaderProfileMenuState();
  const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : menu.classList.contains('hidden');
  menu.classList.toggle('hidden', !nextOpen);
  btn.setAttribute('aria-expanded', String(nextOpen));
  if (chev) chev.classList.toggle('rotate-180', nextOpen);
}

function handleHeaderProfileAuthAction() {
  toggleHeaderProfileMenu(false);
  if (currentUserSession?.mode === 'db') {
    logoutTripSession();
  } else {
    openWelcomeGateDirectly('login');
  }
}

async function saveAllSettings() {
  const displayName = document.getElementById('settingName')?.value.trim() || currentUserSession?.displayName || 'Traveler';
  const email = document.getElementById('settingEmail')?.value.trim() || '';
  const mobile = document.getElementById('settingPhone')?.value.trim() || '';
  if (mobile && !isZeroDbSession() && !normalizeMobile10Digits(mobile)) {
    showToast('Please enter a valid 10-digit mobile number.');
    return;
  }
  const homeCity = document.getElementById('settingHomeCity')?.value.trim() || '';
  const travelStyle = document.getElementById('settingTravelStyle')?.value || 'Balanced Explorer';
  const saveTripsToDb = Boolean(document.getElementById('settingSaveTripsToggle')?.checked);
  const agentPreferences = readAgentPreferencesFromDOM();
  const currentPassword = document.getElementById('settingCurrentPassword')?.value || '';
  const newPassword = document.getElementById('settingNewPassword')?.value || '';
  const typedAiKey = document.getElementById('settingAiKeyInput')?.value.trim() || '';
  const aiProvider = document.getElementById('settingAiProviderSelect')?.value || 'auto';
  const aiModel = document.getElementById('settingAiModelSelect')?.value || '';
  const aiBaseUrl = document.getElementById('settingAiBaseUrlInput')?.value.trim() || '';
  const effectiveAiKey = typedAiKey || userAiState.apiKey || '';
  const resolvedAiProv = effectiveAiKey && aiProvider === 'auto'
    ? window.TripPlannerAI?.resolveProviderId('auto', effectiveAiKey) || 'auto'
    : aiProvider;

  if (effectiveAiKey) {
    userAiState = {
      apiKey: effectiveAiKey,
      provider: resolvedAiProv,
      model: aiModel || userAiState.model || '',
      baseUrl: aiBaseUrl,
      apiKeyMasked: window.TripPlannerAI?.maskKeyPreview(effectiveAiKey) || userAiState.apiKeyMasked,
      hasKey: true,
    };
  } else {
    userAiState.provider = resolvedAiProv;
    userAiState.model = aiModel;
    userAiState.baseUrl = aiBaseUrl;
  }

  applyProfileToHeader(displayName);
  try {
    const payloadStr = JSON.stringify({ name: displayName, homeCity, travelStyle, agentPreferences });
    if (isZeroDbSession()) {
      sessionStorage.setItem('tripplanner_ephem_settings_v1', payloadStr);
    } else {
      localStorage.setItem('tripplanner_settings_v1', payloadStr);
    }
  } catch {
    // Ignore quota limits
  }

  if (currentUserSession?.mode === 'ephemeral' && window.TripPlannerAI) {
    await window.TripPlannerAI.saveEphemeralAiConfig(userAiState);
  }

  try {
    const reqBody = {
      displayName,
      email,
      mobile,
      homeCity,
      currentPassword,
      newPassword,
      preferences: {
        theme: document.body.classList.contains('theme-cosmic') ? 'cosmic' : 'daylight',
        saveTripsToDb,
        travelStyle,
        agentPreferences,
      },
    };
    if (currentUserSession?.mode === 'db') {
      reqBody.aiConfig = {
        provider: resolvedAiProv,
        model: userAiState.model,
        baseUrl: aiBaseUrl,
      };
      if (typedAiKey) reqBody.aiConfig.apiKey = typedAiKey;
    }

    const resp = await fetch('/api/user/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reqBody),
    });
    const data = await resp.json();
    if (resp.ok && data?.user) {
      const curPwEl = document.getElementById('settingCurrentPassword');
      const newPwEl = document.getElementById('settingNewPassword');
      const aiKeyEl = document.getElementById('settingAiKeyInput');
      if (curPwEl) curPwEl.value = '';
      if (newPwEl) newPwEl.value = '';
      if (aiKeyEl) aiKeyEl.value = '';
      applyUserSessionToUI(data.user, { hydrateTrips: false });
      showToast(
        data.mode === 'db'
          ? `Profile & encrypted AI settings saved in MongoDB for ${displayName}!`
          : `Saved preferences & encrypted browser AI key for ${displayName}.`
      );
      return;
    }
    if (!resp.ok && data?.error) {
      showToast(data.error);
      return;
    }
  } catch {
    // Fallback below
  }

  showToast(`Saved local settings for ${displayName}!`);
}

function loadSavedSettings() {
  try {
    const raw = isZeroDbSession()
      ? sessionStorage.getItem('tripplanner_ephem_settings_v1')
      : localStorage.getItem('tripplanner_settings_v1');
    if (raw) {
      const data = JSON.parse(raw);
      if (data.name && !currentUserSession) applyProfileToHeader(data.name);
      if (data.agentPreferences) applyAgentPreferencesToDOM(data.agentPreferences);
    }
  } catch {
    // Ignore storage issues
  }
  loadSavedTicketsFromLocal();
  renderSupportTickets();
}

function loadSavedTicketsFromLocal() {
  try {
    const raw = isZeroDbSession()
      ? sessionStorage.getItem('tripplanner_ephem_tickets_v1')
      : localStorage.getItem('tripplanner_tickets_v1');
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed) && !supportTicketsList.length) {
      supportTicketsList = parsed;
    }
  } catch {
    // Ignore
  }
}

function renderSupportTickets() {
  const listEl = document.getElementById('submittedTicketsList');
  if (!listEl) return;
  if (!supportTicketsList.length) {
    listEl.innerHTML = '';
    listEl.classList.add('hidden');
    return;
  }
  listEl.classList.remove('hidden');
  listEl.innerHTML = supportTicketsList
    .map(
      (t) => `
      <div class="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs flex items-start justify-between gap-2">
        <div>
          <div class="font-extrabold text-slate-900">#${escapeHTML(t.ticketId)} — ${escapeHTML(t.subject)}</div>
          <div class="text-[11px] font-semibold text-indigo-600 mt-0.5">${escapeHTML(t.category || 'Support')} • ${escapeHTML(t.tripLabel || 'General Inquiry')}</div>
          <div class="text-slate-600 mt-0.5">${escapeHTML(t.description || '')}</div>
        </div>
        <span class="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold shrink-0">${escapeHTML(t.status || 'Open')}</span>
      </div>`
    )
    .join('');
}

/* ==================== HELP & SUPPORT PAGE ==================== */
const HELP_FAQ_DATA = [
  {
    category: 'agents',
    categoryLabel: 'AI Agents',
    badgeClass: 'bg-indigo-50 text-indigo-700',
    q: 'How do the 4 AI agents collaborate to build my trip?',
    a: 'The Budget Agent sets your total INR ceiling first. Transport and Hotel Agents negotiate trains, flights, buses, or hybrid connections and stays within their budget share, while the Tourism Agent schedules optimized daily highlights.'
  },
  {
    category: 'bookings',
    categoryLabel: 'Bookings',
    badgeClass: 'bg-blue-50 text-blue-700',
    q: 'How do I book suggested trains, flights, buses, or hotels?',
    a: 'Open any trip from Home or "My Trips" to inspect Transport & Stay options and partner booking links, or use the Trip & Booking Tracker on your trip card to record your chosen travel mode and stay.'
  },
  {
    category: 'budget',
    categoryLabel: 'Budget & Refunds',
    badgeClass: 'bg-emerald-50 text-emerald-700',
    q: 'How does the INR Budget Manager split and calculate my trip cost?',
    a: 'Estimates split across 7 categories (Intercity Transport, Stay, Food, Local Cab, Sightseeing, Shopping, and Emergency Buffer). Open any trip Sidebar → Budget tab to adjust sliders live and recalculate totals.'
  },
  {
    category: 'privacy',
    categoryLabel: 'Account & Privacy',
    badgeClass: 'bg-amber-50 text-amber-700',
    q: 'What is the difference between Guest (Zero-DB) mode and Encrypted Vault mode?',
    a: 'Guest (Zero-DB) keeps plans and tickets strictly inside your current browser tab session. Signed-in mode uses salted passwords and AES-256 encrypted email & BYOK API keys stored in your personal MongoDB vault.'
  },
  {
    category: 'agents',
    categoryLabel: 'AI Agents',
    badgeClass: 'bg-indigo-50 text-indigo-700',
    q: 'What happens if I have not added my own AI API Key yet?',
    a: 'When planning a trip without a personal key, you can choose "Place Trip With AI" (opens the key box + direct "Don\'t have key? Create new one" Groq link) or "Continue Without AI" to use the built-in smart local engine.'
  },
  {
    category: 'agents',
    categoryLabel: 'AI Agents',
    badgeClass: 'bg-indigo-50 text-indigo-700',
    q: 'Which AI providers work and do AI calls stay on my browser?',
    a: 'Yes! TripPlanner 3D runs AI requests directly from your browser using Bring-Your-Own-Key across 14+ providers including Groq, Gemini, OpenAI, Anthropic, OpenRouter, Mistral, DeepSeek, Together, Fireworks, Cerebras, and more.'
  },
  {
    category: 'agents',
    categoryLabel: 'AI Agents',
    badgeClass: 'bg-indigo-50 text-indigo-700',
    q: 'How do the 3D Earth Globe and 2-Step 3D Scene View work?',
    a: 'The interactive 3D Globe highlights any origin and destination worldwide and resumes auto-spinning 10 seconds after you finish dragging. Click "3D Scene View" for Step 1 (animated transit route) and Step 2 (landmark & compact D1–D30 day beacons).'
  },
  {
    category: 'bookings',
    categoryLabel: 'Bookings',
    badgeClass: 'bg-blue-50 text-blue-700',
    q: 'Can I customize, reorder days, or expand my full trip plan?',
    a: 'Yes! Click "Edit" on any saved plan or drag-and-drop (or use the up/down arrows) inside the Sidebar / Itinerary Drawer to reorder days, click the expand icon beside Close for full-screen view, and explore all budget tiers.'
  },
  {
    category: 'bookings',
    categoryLabel: 'Bookings',
    badgeClass: 'bg-blue-50 text-blue-700',
    q: 'Can I download a colorful PDF of my itinerary and payment receipt?',
    a: 'Yes! Click "Download Itinerary PDF" or "Download PDF" on any trip to save a colorful formatted PDF itinerary, and click "Download PDF Receipt" after upgrading to Pro for an instant offline payment receipt.'
  },
  {
    category: 'agents',
    categoryLabel: 'AI Agents',
    badgeClass: 'bg-indigo-50 text-indigo-700',
    q: 'How does the draggable Floating AI Chat Orb work?',
    a: 'Drag the glowing bottom-right AI orb anywhere on screen or click it to chat in English or Hinglish (e.g., "2-day Indore to Ujjain under 8000"). It auto-fills your Home trip inputs and gives direct "See Full Plan" and "3D Scene" shortcuts.'
  },
  {
    category: 'bookings',
    categoryLabel: 'Bookings',
    badgeClass: 'bg-blue-50 text-blue-700',
    q: 'How does hybrid multi-leg travel (e.g., Train + Bus) work?',
    a: 'For destinations without direct airports or railheads—such as Indore → Nainital—the Transport Agent plans multi-leg hybrid routes (for example, Train to Delhi followed by Volvo Bus to Nainital) with stage-by-stage timing and fare estimates.'
  },
  {
    category: 'budget',
    categoryLabel: 'Budget & Refunds',
    badgeClass: 'bg-emerald-50 text-emerald-700',
    q: 'How can I compare budget tiers or lower my trip cost?',
    a: 'Open "All Budget Tiers" on the Home dashboard or Sidebar → Budget tab to compare Backpacker, Standard, Comfort, and Luxury tiers side by side without guessing an upfront limit, then tune individual spend sliders.'
  },
  {
    category: 'bookings',
    categoryLabel: 'Bookings',
    badgeClass: 'bg-blue-50 text-blue-700',
    q: 'Can I cancel, restore, or mark a planned trip as Completed?',
    a: 'In "My Trips", open the Trip & Booking Tracker (ticket icon) on any card to update your transport or stay status, cancel/restore a trip, or manually mark it Completed. Past trips with travel & stay details auto-complete too.'
  },
  {
    category: 'budget',
    categoryLabel: 'Budget & Refunds',
    badgeClass: 'bg-emerald-50 text-emerald-700',
    q: 'How do Pro Membership pricing and upgrades work?',
    a: 'Pro Membership is available at ₹99/month or ₹999/year via Go Premium → Upgrade in the left sidebar. Once active, your sidebar card updates to Pro Active and lets you download your colorful PDF receipt anytime.'
  },
  {
    category: 'bookings',
    categoryLabel: 'Bookings',
    badgeClass: 'bg-blue-50 text-blue-700',
    q: 'What if a suggested train shows RAC or Waitlist (RLWL/PQWL)?',
    a: 'RAC lets you board with a shared berth, while RLWL/PQWL only confirms on earlier cancellations. If your departure date is near, switch to the alternate bus, flight, or hybrid route shown in Transport Details.'
  },
  {
    category: 'privacy',
    categoryLabel: 'Account & Privacy',
    badgeClass: 'bg-amber-50 text-amber-700',
    q: 'Is it safe to save my personal AI API key inside Profile Settings?',
    a: 'Yes. API calls run directly from your browser, and when signed in your personal key is AES-256 encrypted before saving to MongoDB. In Guest (Zero-DB) mode it stays in memory only—avoid saving keys on shared public devices.'
  },
  {
    category: 'budget',
    categoryLabel: 'Budget & Refunds',
    badgeClass: 'bg-emerald-50 text-emerald-700',
    q: 'How long do cancellations or partner booking refunds take?',
    a: 'Refunds are processed by the official airline, IRCTC, or stay partner under their checkout policy and typically credit back to your original payment method within 5–7 business days.'
  },
  {
    category: 'agents',
    categoryLabel: 'AI Agents',
    badgeClass: 'bg-indigo-50 text-indigo-700',
    q: 'How do my Profile & Settings preferences affect AI trip planning?',
    a: 'Your saved travel pace, preferred stay tier, transport priority, and interests in Settings are stored with your session and automatically passed into your AI trip prompts.'
  },
  {
    category: 'bookings',
    categoryLabel: 'Bookings',
    badgeClass: 'bg-blue-50 text-blue-700',
    q: 'Does TripPlanner support large group sizes and long itineraries?',
    a: 'Yes! Set anywhere from 1 to 999 travelers and multi-week date ranges right on the Home planner. Stay nights, transport fares, budget caps, and compact 3D waypoint beacons automatically scale to your group and duration.'
  },
  {
    category: 'privacy',
    categoryLabel: 'Account & Privacy',
    badgeClass: 'bg-amber-50 text-amber-700',
    q: 'Why do my Guest trips clear when I close the browser tab?',
    a: 'Private (Zero-DB) mode intentionally avoids permanent databases so your travel activity disappears when the session ends. Create a password-protected account with a 10-digit mobile number anytime for persistent vault sync.'
  },
  {
    category: 'agents',
    categoryLabel: 'AI Agents',
    badgeClass: 'bg-indigo-50 text-indigo-700',
    q: 'Can the 3D Destination View render any city or unknown town?',
    a: 'Yes! Besides bespoke landmarks (like temples in Ujjain, Eiffel Tower in Paris, or Burj Khalifa in Dubai), AI terrain tags classify mountains, beaches, riverfronts, heritage forts, forests, or plains so any location renders a matching 3D scene.'
  },
  {
    category: 'privacy',
    categoryLabel: 'Account & Privacy',
    badgeClass: 'bg-amber-50 text-amber-700',
    q: 'How do support tickets work and where are they saved?',
    a: 'Submit the "Report an Issue" form below to generate a #TP-XXXX tracking reference immediately. Signed-in accounts sync tickets to your encrypted MongoDB profile; Guest sessions log them locally for your active session.'
  }
];

let activeHelpFaqCategory = 'all';

function updateFaqScrollHint() {
  const listEl = document.getElementById('faqList');
  const hintEl = document.getElementById('faqFadeHint');
  if (!listEl || !hintEl) return;
  const hasOverflow = listEl.scrollHeight > listEl.clientHeight + 6;
  const atBottom = listEl.scrollTop + listEl.clientHeight >= listEl.scrollHeight - 12;
  hintEl.style.opacity = hasOverflow && !atBottom ? '1' : '0';
}

function renderHelpFAQs() {
  const searchInput = document.getElementById('faqSearchInput');
  const clearBtn = document.getElementById('clearSearchBtn');
  const rawQuery = searchInput ? searchInput.value.trim() : '';
  const query = rawQuery.toLowerCase();

  if (clearBtn) {
    clearBtn.classList.toggle('hidden', rawQuery.length === 0);
  }

  const filtered = HELP_FAQ_DATA.filter((item) => {
    const matchesCat = activeHelpFaqCategory === 'all' || item.category === activeHelpFaqCategory;
    const matchesSearch =
      !query ||
      item.q.toLowerCase().includes(query) ||
      item.a.toLowerCase().includes(query) ||
      item.categoryLabel.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  const listEl = document.getElementById('faqList');
  const emptyEl = document.getElementById('faqEmptyState');
  const countBadge = document.getElementById('faqCountBadge');
  const subtitle = document.getElementById('faqSubtitle');
  if (!listEl) return;

  if (countBadge) {
    countBadge.innerText = `${filtered.length} ${filtered.length === 1 ? 'FAQ' : 'FAQs'}`;
  }

  if (subtitle) {
    if (activeHelpFaqCategory === 'all' && !query) {
      subtitle.innerText = `Ordered by importance • ${HELP_FAQ_DATA.length} helpful answers across all topics`;
    } else if (activeHelpFaqCategory !== 'all' && !query) {
      const catNames = {
        agents: 'AI Agents',
        bookings: 'Bookings',
        budget: 'Budget & Refunds',
        privacy: 'Account & Privacy',
      };
      subtitle.innerText = `Filtered by topic: ${catNames[activeHelpFaqCategory] || 'All'}`;
    } else {
      subtitle.innerText = `Showing results for "${rawQuery}"`;
    }
  }

  if (filtered.length === 0) {
    listEl.innerHTML = '';
    listEl.classList.add('hidden');
    if (emptyEl) emptyEl.classList.remove('hidden');
    const hintEl = document.getElementById('faqFadeHint');
    if (hintEl) hintEl.style.opacity = '0';
    return;
  }

  listEl.classList.remove('hidden');
  if (emptyEl) emptyEl.classList.add('hidden');
  listEl.innerHTML = filtered
    .map(
      (item) => `
      <div class="faq-item border border-slate-200/90 rounded-2xl bg-white overflow-hidden transition-all" data-cat="${escapeHTML(item.category)}">
        <button type="button" onclick="toggleFAQ(this)" class="w-full px-4 sm:px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 transition focus:outline-none">
          <div class="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
            ${activeHelpFaqCategory === 'all' ? `<span class="inline-flex self-start px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${item.badgeClass}">${escapeHTML(item.categoryLabel)}</span>` : ''}
            <span class="text-xs sm:text-sm font-bold text-slate-900">${escapeHTML(item.q)}</span>
          </div>
          <i class="fa-solid fa-chevron-down faq-chevron text-xs text-slate-400 shrink-0 transition-transform duration-200"></i>
        </button>
        <div class="faq-content px-4 sm:px-5">
          <div class="faq-inner">
            <p class="text-xs sm:text-[13px] text-slate-600 leading-relaxed pb-4 pt-3 border-t border-slate-100">${escapeHTML(item.a)}</p>
          </div>
        </div>
      </div>`
    )
    .join('');

  listEl.scrollTop = 0;
  requestAnimationFrame(updateFaqScrollHint);
}

function toggleFAQ(btn) {
  btn.parentElement.classList.toggle('open');
  setTimeout(updateFaqScrollHint, 320);
}

function selectHelpFaqCategory(cat) {
  activeHelpFaqCategory = cat || 'all';
  document.querySelectorAll('#categoryPills .cat-pill').forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.cat === activeHelpFaqCategory);
  });
  renderHelpFAQs();
}

function resetHelpFaqFilters() {
  const searchInput = document.getElementById('faqSearchInput');
  if (searchInput) searchInput.value = '';
  selectHelpFaqCategory('all');
}

function copySupportEmail() {
  const email = 'support@tripplanner.ai';
  if (navigator.clipboard?.writeText) {
    navigator.clipboard
      .writeText(email)
      .then(() => showToast(`Copied ${email} to clipboard!`))
      .catch(() => fallbackCopyEmail(email));
    return;
  }
  fallbackCopyEmail(email);
}

function fallbackCopyEmail(email) {
  const el = document.createElement('textarea');
  el.value = email;
  el.setAttribute('readonly', '');
  el.style.position = 'fixed';
  el.style.opacity = '0';
  document.body.appendChild(el);
  el.select();
  try {
    document.execCommand('copy');
    showToast(`Copied ${email} to clipboard!`);
  } catch {
    showToast(`Email: ${email}`);
  }
  document.body.removeChild(el);
}

function initHelpSupportPage() {
  const listEl = document.getElementById('faqList');
  if (listEl && !listEl.dataset.scrollBound) {
    listEl.addEventListener('scroll', updateFaqScrollHint);
    listEl.dataset.scrollBound = '1';
  }
  if (!window.__helpResizeBound) {
    window.addEventListener('resize', updateFaqScrollHint);
    window.__helpResizeBound = true;
  }
  renderHelpFAQs();
}

async function submitTicket(e) {
  e.preventDefault();
  const catEl = document.getElementById('ticketCategorySelect');
  const tripEl = document.getElementById('ticketTripSelect');
  const customRefEl = document.getElementById('ticketCustomRefInput');
  const subjectEl = document.getElementById('ticketSubjectInput');
  const descEl = document.getElementById('ticketDescInput');

  const category = catEl?.value || 'AI Agents & Planning';
  const tripRef = tripEl?.value || 'general';
  const customNote = (customRefEl?.value || '').trim();
  const selectedLabel = tripEl?.options?.[tripEl.selectedIndex]?.text || 'General Inquiry';
  const tripLabel =
    tripRef === 'general' && customNote
      ? customNote
      : customNote
        ? `${selectedLabel} — ${customNote}`
        : selectedLabel;
  const subject = subjectEl?.value.trim() || 'Trip Support Request';
  const description = descEl?.value.trim() || '';
  const ticketId = `TP-${Math.floor(1000 + Math.random() * 9000)}`;

  const ticket = {
    ticketId,
    category,
    tripRef,
    tripLabel,
    subject,
    description,
    status: 'Open',
    createdAt: new Date().toISOString(),
  };

  supportTicketsList.unshift(ticket);
  if (supportTicketsList.length > 30) supportTicketsList.length = 30;
  renderSupportTickets();
  try {
    if (isZeroDbSession()) {
      sessionStorage.setItem('tripplanner_ephem_tickets_v1', JSON.stringify(supportTicketsList));
    } else {
      localStorage.setItem('tripplanner_tickets_v1', JSON.stringify(supportTicketsList));
    }
  } catch {
    // Ignore storage issues
  }

  let savedToDb = false;
  try {
    const resp = await fetch('/api/user/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ticket),
    });
    const resJson = await resp.json().catch(() => null);
    if (resp.ok && resJson?.savedToDb) savedToDb = true;
  } catch {
    // Offline/session fallback already saved
  }

  const refEl = document.getElementById('generatedRefId');
  const noteEl = document.getElementById('issuePersistNote');
  const confirmEl = document.getElementById('issueConfirmation');
  if (refEl) refEl.innerText = `#${ticketId}`;
  if (noteEl) {
    noteEl.innerText = savedToDb
      ? 'Saved to your encrypted MongoDB vault. Our team will reply within ~2 hours.'
      : 'Logged for your active session. Our team will get back to you within ~2 hours.';
  }
  if (confirmEl) confirmEl.classList.remove('hidden');

  e.target.reset();
  showToast(
    savedToDb
      ? `Issue #${ticketId} saved to MongoDB! Reply within ~2 hours.`
      : `Issue #${ticketId} submitted! We will reply within ~2 hours.`
  );
}

/* ==================== PREMIUM & DUAL-MODE PAYMENT FLOW ==================== */
let selectedPaymentPlanCode = 'pro_monthly';
let selectedSandboxPayMethod = 'upi';
let activePaymentOrder = null;
let latestPaymentReceipt = null;

function isActiveProSubscription() {
  const sub = currentUserSession?.subscription;
  if (!sub || sub.plan !== 'pro' || sub.status !== 'active') return false;
  if (sub.expiresAt && Date.parse(sub.expiresAt) <= Date.now()) return false;
  return true;
}

function updateSubscriptionStatusUI() {
  const sub = currentUserSession?.subscription;
  const isPro = isActiveProSubscription();

  const sideTitle = document.getElementById('sidebarProTitle');
  const sideSub = document.getElementById('sidebarProSubtitle');
  const sideBtnText = document.getElementById('sidebarProBtnText');
  if (sideTitle && sideSub && sideBtnText) {
    if (isPro) {
      sideTitle.innerText = 'Pro 3D Voyager ✓';
      const expText = sub.expiresAt ? new Date(sub.expiresAt).toLocaleDateString('en-IN') : 'Active';
      sideSub.innerText = `${sub.gateway === 'razorpay' ? 'Razorpay' : 'Verified'} Pro • Valid till ${expText}`;
      sideBtnText.innerText = 'View Active Plan';
    } else {
      sideTitle.innerText = 'Go Premium';
      sideSub.innerText = 'Unlock advanced AI agents & 3D trip previews!';
      sideBtnText.innerText = 'Upgrade';
    }
  }

  const purchaseWrap = document.getElementById('premiumPlanPurchaseWrap');
  const guestLockBanner = document.getElementById('premiumGuestLockBanner');
  const payBtn = document.getElementById('proceedToPayBtn');
  const isGuest = isZeroDbSession();
  if (purchaseWrap) {
    purchaseWrap.classList.toggle('hidden', isPro);
  }
  if (guestLockBanner) {
    guestLockBanner.classList.toggle('hidden', isPro || !isGuest);
  }
  if (payBtn) {
    payBtn.disabled = isGuest && !isPro;
    payBtn.classList.toggle('opacity-50', isGuest && !isPro);
    payBtn.classList.toggle('cursor-not-allowed', isGuest && !isPro);
    payBtn.title = isGuest ? 'Log In or Sign Up to purchase Pro' : '';
  }

  const banner = document.getElementById('premiumActiveBanner');
  const bannerTitle = document.getElementById('premiumActiveTitle');
  const bannerMeta = document.getElementById('premiumActiveMeta');
  if (banner) {
    banner.classList.toggle('hidden', !isPro);
    if (isPro && bannerTitle && bannerMeta) {
      const expText = sub.expiresAt ? new Date(sub.expiresAt).toLocaleDateString('en-IN') : 'Active';
      bannerTitle.innerText = `${sub.planLabel || 'Pro 3D Voyager'} Active`;
      bannerMeta.innerText = `Order ${sub.lastOrderId || 'Verified'} • ${sub.lastPaymentIdMasked || 'Receipt Ready'} • Valid till ${expText}`;
    }
  }
}

async function refreshPaymentGatewayConfig() {
  try {
    const resp = await fetch('/api/payments/config');
    if (!resp.ok) return;
    const data = await resp.json();
    const badge = document.getElementById('paymentGatewayBadge');
    if (badge) {
      badge.innerText =
        data.activeGateway === 'razorpay'
          ? 'Razorpay Gateway Connected'
          : 'Free Sandbox Checkout Ready (₹0)';
    }
  } catch {
    // Keep default label
  }
}

function selectBillingCycle(planCode) {
  selectedPaymentPlanCode = planCode === 'pro_yearly' ? 'pro_yearly' : 'pro_monthly';
  const isYearly = selectedPaymentPlanCode === 'pro_yearly';
  const mBtn = document.getElementById('billMonthlyBtn');
  const yBtn = document.getElementById('billYearlyBtn');
  if (mBtn) {
    mBtn.className = !isYearly
      ? 'px-3 py-1.5 rounded-lg bg-white text-indigo-700 shadow-sm transition'
      : 'px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition';
  }
  if (yBtn) {
    yBtn.className = isYearly
      ? 'px-3 py-1.5 rounded-lg bg-white text-indigo-700 shadow-sm transition'
      : 'px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition';
  }
  const priceEl = document.getElementById('proPlanPriceText');
  const perEl = document.getElementById('proPlanPeriodText');
  const btnText = document.getElementById('proceedToPayText');
  if (priceEl) priceEl.innerText = isYearly ? '₹999' : '₹99';
  if (perEl) perEl.innerText = isYearly ? '/ year' : '/ month';
  if (btnText) btnText.innerText = isYearly ? 'Proceed to Pay ₹999' : 'Proceed to Pay ₹99';
}

function showPremiumStep(step) {
  document.getElementById('premiumPlansView')?.classList.toggle('hidden', step !== 'plans');
  document.getElementById('premiumCheckoutView')?.classList.toggle('hidden', step !== 'checkout');
  document.getElementById('premiumReceiptView')?.classList.toggle('hidden', step !== 'receipt');
}

function openPremiumModal() {
  const modal = document.getElementById('premiumModal');
  if (!modal) return;
  document.getElementById('premiumPlanError')?.classList.add('hidden');
  document.getElementById('payCheckoutError')?.classList.add('hidden');
  updateSubscriptionStatusUI();
  if (isActiveProSubscription()) {
    const titleEl = document.getElementById('premiumReceiptTitle');
    const subEl = document.getElementById('premiumReceiptSubtitle');
    if (titleEl) titleEl.innerText = 'Pro 3D Voyager Plan Active ✓';
    if (subEl) subEl.innerText = 'You already own an active Pro subscription — purchase options are locked to prevent double payment.';
    showLatestPaymentReceipt();
  } else {
    selectBillingCycle(selectedPaymentPlanCode);
    showPremiumStep('plans');
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  refreshPaymentGatewayConfig();
}

function closePremiumModal() {
  const modal = document.getElementById('premiumModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function loadRazorpayCheckoutScript() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}

async function startUpgradePayment() {
  if (isZeroDbSession()) {
    const errEl = document.getElementById('premiumPlanError');
    if (errEl) {
      errEl.innerText = 'Private Guest sessions cannot retain paid Pro upgrades. Please Sign Up or Log In first.';
      errEl.classList.remove('hidden');
    }
    showToast('Log in or sign up to upgrade to Pro.');
    return;
  }
  if (isActiveProSubscription()) {
    showLatestPaymentReceipt();
    showToast('Your Pro 3D Voyager plan is already active!');
    return;
  }
  const errEl = document.getElementById('premiumPlanError');
  const btn = document.getElementById('proceedToPayBtn');
  if (errEl) errEl.classList.add('hidden');
  if (btn) btn.disabled = true;

  try {
    const resp = await fetch('/api/payments/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planCode: selectedPaymentPlanCode }),
    });
    const data = await resp.json();
    if (!resp.ok || !data?.orderId) {
      if (errEl) {
        errEl.innerText = data?.error || 'Could not initialize payment order.';
        errEl.classList.remove('hidden');
      }
      return;
    }

    activePaymentOrder = data;

    if (data.gateway === 'razorpay') {
      const loaded = await loadRazorpayCheckoutScript();
      if (!loaded || !window.Razorpay) {
        if (errEl) {
          errEl.innerText = 'Could not load Razorpay Checkout script. Check internet access.';
          errEl.classList.remove('hidden');
        }
        return;
      }
      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amountPaise,
        currency: data.currency || 'INR',
        name: 'TripPlanner 3D',
        description: data.plan?.label || 'Pro 3D Voyager',
        order_id: data.orderId,
        prefill: {
          name: currentUserSession?.displayName || '',
          email: currentUserSession?.email || '',
          contact: currentUserSession?.mobileNumber || '',
        },
        theme: { color: '#4f46e5' },
        handler: async (rzpRes) => {
          await verifyPaymentWithServer({
            gateway: 'razorpay',
            orderId: data.orderId,
            razorpay_order_id: rzpRes.razorpay_order_id,
            razorpay_payment_id: rzpRes.razorpay_payment_id,
            razorpay_signature: rzpRes.razorpay_signature,
          });
        },
      });
      rzp.on('payment.failed', (failRes) => {
        if (errEl) {
          errEl.innerText = failRes?.error?.description || 'Razorpay payment was cancelled or failed.';
          errEl.classList.remove('hidden');
        }
      });
      rzp.open();
      return;
    }

    const orderLabel = document.getElementById('payOrderIdLabel');
    const amtLabel = document.getElementById('payAmountDisplay');
    const confirmText = document.getElementById('confirmSandboxPayText');
    if (orderLabel) orderLabel.innerText = data.orderId;
    if (amtLabel) amtLabel.innerText = formatINR(data.amountInr);
    if (confirmText) confirmText.innerText = `Verify & Pay ${formatINR(data.amountInr)}`;
    document.getElementById('payCheckoutError')?.classList.add('hidden');
    selectSandboxPayMethod('upi');
    showPremiumStep('checkout');
  } catch {
    if (errEl) {
      errEl.innerText = 'Network error connecting to payment server.';
      errEl.classList.remove('hidden');
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

function selectSandboxPayMethod(method) {
  selectedSandboxPayMethod = ['card', 'netbanking'].includes(method) ? method : 'upi';
  const tabs = [
    ['upi', 'payTabUpi', 'payMethodUpi'],
    ['card', 'payTabCard', 'payMethodCard'],
    ['netbanking', 'payTabNet', 'payMethodNet'],
  ];
  tabs.forEach(([key, tabId, panelId]) => {
    const active = selectedSandboxPayMethod === key;
    const t = document.getElementById(tabId);
    const p = document.getElementById(panelId);
    if (t) {
      t.className = active
        ? 'py-2.5 px-3 rounded-xl border-2 border-indigo-600 bg-indigo-50 text-indigo-700 text-xs font-bold flex items-center justify-center gap-1.5 transition'
        : 'py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 transition';
    }
    if (p) p.classList.toggle('hidden', !active);
  });
}

function fillDemoPaymentData(type) {
  if (type === 'upi') {
    const upiEl = document.getElementById('payUpiInput');
    if (upiEl) upiEl.value = 'success@tripplanner';
  } else if (type === 'card') {
    const numEl = document.getElementById('payCardNumber');
    const expEl = document.getElementById('payCardExpiry');
    const cvvEl = document.getElementById('payCardCvv');
    if (numEl) numEl.value = '4111 1111 1111 1111';
    if (expEl) expEl.value = '12/29';
    if (cvvEl) cvvEl.value = '123';
  }
}

async function submitSandboxPayment(e) {
  e.preventDefault();
  const errEl = document.getElementById('payCheckoutError');
  const btn = document.getElementById('confirmSandboxPayBtn');
  if (errEl) errEl.classList.add('hidden');
  if (!activePaymentOrder?.orderId) {
    if (errEl) {
      errEl.innerText = 'Session order expired. Go back and click Proceed to Pay again.';
      errEl.classList.remove('hidden');
    }
    return;
  }

  const details =
    selectedSandboxPayMethod === 'upi'
      ? { upiId: document.getElementById('payUpiInput')?.value.trim() || '' }
      : selectedSandboxPayMethod === 'card'
        ? {
            cardNumber: document.getElementById('payCardNumber')?.value.trim() || '',
            expiry: document.getElementById('payCardExpiry')?.value.trim() || '',
            cvv: document.getElementById('payCardCvv')?.value.trim() || '',
          }
        : { bank: document.getElementById('payBankSelect')?.value || 'HDFC Bank' };

  if (btn) btn.disabled = true;
  try {
    await verifyPaymentWithServer({
      gateway: 'sandbox',
      orderId: activePaymentOrder.orderId,
      orderToken: activePaymentOrder.orderToken,
      method: selectedSandboxPayMethod,
      details,
    });
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function verifyPaymentWithServer(payload) {
  const errTarget =
    payload.gateway === 'razorpay'
      ? document.getElementById('premiumPlanError')
      : document.getElementById('payCheckoutError');
  try {
    const resp = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await resp.json();
    if (!resp.ok || !data?.verified) {
      if (errTarget) {
        errTarget.innerText = data?.error || 'Payment verification failed.';
        errTarget.classList.remove('hidden');
      }
      return;
    }

    activePaymentOrder = null;
    latestPaymentReceipt = data.receipt;
    if (data.user) {
      currentUserSession = data.user;
    }
    updateSubscriptionStatusUI();
    const titleEl = document.getElementById('premiumReceiptTitle');
    const subEl = document.getElementById('premiumReceiptSubtitle');
    if (titleEl) titleEl.innerText = 'Payment Verified! Pro Unlocked';
    if (subEl) subEl.innerText = 'Your server-signed receipt has been saved cleanly to your account.';
    renderPaymentReceiptView(data.receipt);
    showToast(`Payment verified! ${data.receipt?.planLabel || 'Pro'} is now active.`);
  } catch {
    if (errTarget) {
      errTarget.innerText = 'Network error verifying payment with server.';
      errTarget.classList.remove('hidden');
    }
  }
}

function renderPaymentReceiptView(rec) {
  if (!rec) return;
  const planEl = document.getElementById('recPlanLabel');
  const amtEl = document.getElementById('recAmount');
  const ordEl = document.getElementById('recOrderId');
  const payEl = document.getElementById('recPaymentId');
  const methEl = document.getElementById('recMethod');
  const expEl = document.getElementById('recExpires');
  if (planEl) planEl.innerText = rec.planLabel || 'Pro 3D Voyager';
  if (amtEl) amtEl.innerText = `${formatINR(rec.amountInr)} INR`;
  if (ordEl) ordEl.innerText = rec.orderId || '-';
  if (payEl) payEl.innerText = rec.paymentIdMasked || rec.paymentId || '-';
  if (methEl) methEl.innerText = `${rec.gateway === 'razorpay' ? 'Razorpay' : 'Sandbox'} • ${rec.method || 'Verified'}`;
  if (expEl) expEl.innerText = rec.expiresAt ? new Date(rec.expiresAt).toLocaleDateString('en-IN') : '-';
  showPremiumStep('receipt');
}

function showLatestPaymentReceipt() {
  const hist = currentUserSession?.subscription?.paymentHistory?.[0];
  const sub = currentUserSession?.subscription;
  const rec =
    latestPaymentReceipt ||
    (sub && sub.plan === 'pro'
      ? {
          planLabel: sub.planLabel || 'Pro 3D Voyager',
          amountInr: sub.amountPaidInr || hist?.amountInr || 99,
          orderId: sub.lastOrderId || hist?.orderId || '-',
          paymentIdMasked: sub.lastPaymentIdMasked || hist?.paymentIdMasked || '-',
          gateway: sub.gateway || hist?.gateway || 'sandbox',
          method: hist?.method || 'Verified',
          expiresAt: sub.expiresAt,
        }
      : null);
  if (!rec) {
    showToast('No verified payment receipt found yet.');
    return;
  }
  renderPaymentReceiptView(rec);
}

async function downloadLatestPaymentReceipt() {
  const sub = currentUserSession?.subscription;
  const hist = sub?.paymentHistory?.[0];
  const rec = latestPaymentReceipt || {
    planLabel: sub?.planLabel || 'Pro 3D Voyager',
    amountInr: sub?.amountPaidInr || hist?.amountInr || 99,
    orderId: sub?.lastOrderId || hist?.orderId || '-',
    paymentIdMasked: sub?.lastPaymentIdMasked || hist?.paymentIdMasked || '-',
    gateway: sub?.gateway || hist?.gateway || 'sandbox',
    method: hist?.method || 'Verified',
    paidAt: sub?.activatedAt || hist?.paidAt || new Date().toISOString(),
    expiresAt: sub?.expiresAt || '',
  };

  const receiptHtml = `
    <div style="width:100%;font-family:'Plus Jakarta Sans',Inter,-apple-system,Segoe UI,sans-serif;color:#0f172a;background:#ffffff;box-sizing:border-box;">
      <div class="pdf-avoid-break" style="padding:22px 24px;border-radius:16px;background:linear-gradient(135deg,#0f172a 0%,#4f46e5 55%,#06b6d4 100%);color:#ffffff;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <div style="display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(16,185,129,0.24);border:1px solid rgba(110,231,183,0.5);color:#a7f3d0;font-size:10px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:7px;">Verified Payment Receipt</div>
            <h1 style="margin:0;font-size:21px;font-weight:800;color:#ffffff;">TripPlanner 3D Membership</h1>
            <p style="margin:4px 0 0;font-size:11px;color:#e0f2fe;">Official Server-Signed Pro Unlock Confirmation</p>
          </div>
          <div style="text-align:right;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.25);padding:10px 14px;border-radius:12px;">
            <div style="font-size:9px;color:#bae6fd;text-transform:uppercase;font-weight:700;">Amount Paid</div>
            <div style="font-size:20px;font-weight:800;color:#ffffff;margin-top:2px;">₹${escapeHTML(String(rec.amountInr || 99))} INR</div>
          </div>
        </div>
      </div>

      <div class="pdf-avoid-break" style="padding:18px 20px;border-radius:14px;border:1px solid #cbd5e1;background:#f8fafc;">
        <div style="font-size:12px;font-weight:800;color:#3730a3;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:12px;">Transaction Details</div>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;font-size:11px;">
          <div style="padding:10px 12px;border-radius:10px;background:#ffffff;border:1px solid #e2e8f0;">
            <div style="color:#64748b;font-size:10px;font-weight:700;">Account Holder</div>
            <div style="color:#0f172a;font-weight:800;margin-top:3px;">${escapeHTML(currentUserSession?.displayName || 'Traveler')}</div>
          </div>
          <div style="padding:10px 12px;border-radius:10px;background:#ffffff;border:1px solid #e2e8f0;">
            <div style="color:#64748b;font-size:10px;font-weight:700;">Membership Plan</div>
            <div style="color:#4f46e5;font-weight:800;margin-top:3px;">${escapeHTML(rec.planLabel || 'Pro 3D Voyager')}</div>
          </div>
          <div style="padding:10px 12px;border-radius:10px;background:#ffffff;border:1px solid #e2e8f0;">
            <div style="color:#64748b;font-size:10px;font-weight:700;">Order ID</div>
            <div style="color:#0f172a;font-weight:800;margin-top:3px;font-family:monospace;">${escapeHTML(String(rec.orderId || '-'))}</div>
          </div>
          <div style="padding:10px 12px;border-radius:10px;background:#ffffff;border:1px solid #e2e8f0;">
            <div style="color:#64748b;font-size:10px;font-weight:700;">Payment Reference</div>
            <div style="color:#0f172a;font-weight:800;margin-top:3px;font-family:monospace;">${escapeHTML(String(rec.paymentIdMasked || rec.paymentId || '-'))}</div>
          </div>
          <div style="padding:10px 12px;border-radius:10px;background:#ffffff;border:1px solid #e2e8f0;">
            <div style="color:#64748b;font-size:10px;font-weight:700;">Gateway / Method</div>
            <div style="color:#059669;font-weight:800;margin-top:3px;">${escapeHTML(String(rec.gateway || 'sandbox'))} (${escapeHTML(String(rec.method || 'Verified'))})</div>
          </div>
          <div style="padding:10px 12px;border-radius:10px;background:#ffffff;border:1px solid #e2e8f0;">
            <div style="color:#64748b;font-size:10px;font-weight:700;">Valid Until</div>
            <div style="color:#0f172a;font-weight:800;margin-top:3px;">${escapeHTML(rec.expiresAt ? new Date(rec.expiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Active Pro')}</div>
          </div>
        </div>
        <div style="margin-top:12px;padding:9px 12px;border-radius:9px;background:#ecfdf5;border:1px solid #a7f3d0;font-size:10px;color:#065f46;font-weight:700;">
          Paid Timestamp: ${escapeHTML(String(rec.paidAt || '-'))}
        </div>
      </div>

      <div style="margin-top:14px;text-align:center;font-size:10px;color:#64748b;">
        Thank you for upgrading to <strong>TripPlanner 3D Pro</strong>!
      </div>
    </div>`;

  const filename = `TripPlanner-Receipt-${String(rec.orderId || 'PRO').replace(/[^a-zA-Z0-9_-]/g, '')}.pdf`;
  showToast('Generating colorful PDF receipt...');
  try {
    const ok = await exportHtmlReportAsPdf(receiptHtml, filename, `Payment Receipt — ${rec.orderId || 'PRO'}`);
    if (ok) showToast(`Payment receipt downloaded (${filename})!`);
  } catch {
    showToast('Could not generate PDF receipt — please try again.');
  }
}

/* ==================== BOOTSTRAP ==================== */
document.addEventListener('DOMContentLoaded', () => {
  setWelcomeAuthMode('login');
  initDefaultUpcomingDates();
  populateCityDatalist();
  syncCityInputValues();
  highlightHeroPills();
  loadSavedSettings();
  hydrateUserSession();
  updatePlannerCalculations();
  refreshTripCounts();
  refreshSavedCounts();
  applyTripFilters();
  bindSavedCardClicks();
  initHelpSupportPage();
  initFloatingAiDrag();
  initCard3DTilt();
  syncActiveRouteTo3DGlobe();
});

window.addEventListener('tripplanner3d:ready', () => {
  syncActiveRouteTo3DGlobe();
});

document.addEventListener('click', (event) => {
  const wrap = document.getElementById('headerProfileMenuWrap');
  const menu = document.getElementById('headerProfileMenu');
  if (wrap && menu && !menu.classList.contains('hidden') && !wrap.contains(event.target)) {
    toggleHeaderProfileMenu(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    toggleHeaderProfileMenu(false);
    close3DTerrainModal();
    closeItineraryDrawer();
    closeCompareModal();
    closePlanModeChoiceModal();
    closeManageBookingModal();
    closePremiumModal();
    toggleMobileSidebar(false);
    if (floatingChatOpen) toggleFloatingAiChat(false);
  }
});
