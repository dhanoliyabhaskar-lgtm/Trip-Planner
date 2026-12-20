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
};

const savedPlanCatalog = {
  darjeeling: {
    name: 'Darjeeling & Gangtok',
    destKey: 'darjeeling',
    days: 5,
    duration: '5 Days / 4 Nights',
    transport: 'Train + Private Cab',
    stay: 'Mountain Homestay & Hotel',
    places: 'Tiger Hill, Tsomgo Lake, MG Marg',
    match: '96% Match',
    matchClass: 'bg-emerald-100 text-emerald-700',
    budgetText: '₹22,500',
    budgetValue: 22500,
    img: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80',
  },
  udaipur: {
    name: 'Udaipur Royal Escape',
    destKey: 'udaipur',
    days: 4,
    duration: '4 Days / 3 Nights',
    transport: 'Round-Trip Flight',
    stay: 'Heritage Lake-view Hotel',
    places: 'City Palace, Lake Pichola, Fateh Sagar',
    match: '92% Match',
    matchClass: 'bg-indigo-100 text-indigo-700',
    budgetText: '₹28,000',
    budgetValue: 28000,
    img: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=900&q=80',
  },
  meghalaya: {
    name: 'Meghalaya Eco Tour',
    destKey: 'meghalaya',
    days: 6,
    duration: '6 Days / 5 Nights',
    transport: 'Flight + Private Cab',
    stay: 'Eco Homestay & Lodge',
    places: 'Nohkalikai Falls, Double Decker Root Bridge, Dawki',
    match: '89% Match',
    matchClass: 'bg-cyan-100 text-cyan-700',
    budgetText: '₹34,500',
    budgetValue: 34500,
    img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
  },
  varanasi: {
    name: 'Varanasi Spiritual Weekend',
    destKey: 'varanasi',
    days: 2,
    duration: '2 Days / 1 Night',
    transport: 'Vande Bharat Express',
    stay: 'Riverside Heritage Stay',
    places: 'Dashashwamedh Ghat, Kashi Vishwanath, Sarnath',
    match: '98% Match',
    matchClass: 'bg-emerald-100 text-emerald-700',
    budgetText: '₹9,800',
    budgetValue: 9800,
    img: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=900&q=80',
  },
};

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
let activeOriginKey = null;
let activeDestKey = null;
let activePinMode = 'to';
let activeHomeMode = 'plan';
let selectedTransportTier = 'balanced';
let activeTripStatusFilter = 'all';
let activeDrawerTripKey = null;
let activeInspectorTab = 'all';
let managedTripId = null;
let tipApplied = false;
let toastTimer = null;
let floatingChatOpen = false;
let floatingChatBusy = false;
const floatingChatHistory = [];

const CITY_WEATHER_CACHE = {};
const customTripDetails = {};
const managedTripBookings = {};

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

function syncActiveRouteTo3DGlobe() {
  if (!window.TripPlanner3D) return;
  if (activeOriginKey && CITY_CATALOG[activeOriginKey]) ensureCityIn3D(activeOriginKey, 0xfbbf24);
  if (activeDestKey && CITY_CATALOG[activeDestKey]) ensureCityIn3D(activeDestKey, 0x22d3ee);
  window.TripPlanner3D.setRoute(activeOriginKey, activeDestKey);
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
    }
  } catch {
    // Fallback below if offline
  }

  return registerCityEntry(
    { key: slugCity(clean), name: titleCase(clean), lat: 23.1, lon: 77.2 },
    roleColor
  );
}

function getActivePlannerInputs() {
  const startVal = document.getElementById('homeStartDate')?.value;
  const endVal = document.getElementById('homeEndDate')?.value;
  let days = getCity(activeDestKey)?.defaultDays || 3;

  if (startVal && endVal) {
    const startMs = Date.parse(startVal);
    const endMs = Date.parse(endVal);
    if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs) {
      days = Math.min(21, Math.max(1, Math.round((endMs - startMs) / 86400000) + 1));
    }
  }

  const travelersVal = parseInt(document.getElementById('homeTravelers')?.value || '2', 10);
  const travelers = Number.isNaN(travelersVal) ? 2 : Math.max(1, travelersVal);

  const budgetInputVal = parseInt(document.getElementById('homeBudgetInput')?.value || '30000', 10);
  const budgetCap = Number.isNaN(budgetInputVal) ? 30000 : Math.max(2000, budgetInputVal);

  return { days, travelers, budgetCap, startVal, endVal };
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
    distKm > 2400 || ['dubai', 'singapore', 'bali', 'maldives', 'tokyo', 'london'].includes(toKey);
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

  let transportPerPerson = perPersonTrain;
  let transportLabel = isIntl ? 'Economy Flight' : hasDirectFlight ? 'Train • Bus • Flight' : 'Train • AC Bus • Cab';
  if (selectedTransportTier === 'budget') {
    transportPerPerson = perPersonBus;
    transportLabel = hasBus ? 'AC Sleeper / Express Rail' : 'Saver Economy Flight';
  } else if (selectedTransportTier === 'express') {
    transportPerPerson = hasDirectFlight ? perPersonFlight : Math.round(perPersonTrain * 1.35);
    transportLabel = hasDirectFlight ? 'Direct Express Flight' : 'Express Chair Car / Private Cab';
  }

  const hotelNightPerRoom = Math.round(toCity.dailyStayPerPerson * stayFactor);
  const transportTotal = Math.round(transportPerPerson * travelers);
  const stayTotal = Math.round(hotelNightPerRoom * nights * rooms);
  const foodAndLocalTotal = Math.round(620 * days * travelers);
  const activityTotal = Math.round((isIntl ? 1400 : 480) * days * travelers);
  const estimatedTotal = transportTotal + stayTotal + foodAndLocalTotal + activityTotal;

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
      itinerary.push({
        d: `Day ${i}`,
        t: spot?.name || `${toCity.name} Explorer`,
        desc: `${spot?.bestTime || 'Daytime'}: ${spot?.tip || 'Full-day local sightseeing & cafés.'}`,
      });
    }
  }

  return {
    title: `${fromCity.name} → ${toCity.name} (${days} Days)`,
    from: { key: fromKey || 'origin', name: fromCity.name, lat: fromCity.lat, lon: fromCity.lon },
    to: { key: toKey || 'manali', name: toCity.name, lat: toCity.lat, lon: toCity.lon },
    days,
    nights,
    travelers,
    budgetCap,
    estimatedTotal,
    delta: budgetCap - estimatedTotal,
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
    summary: toCity.desc,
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
    tiers: {
      budget: {
        name: hasBus ? 'Value Express (Train / Bus)' : 'Saver Economy Tier',
        transportCost: perPersonBus * travelers,
        stayCost: Math.round(toCity.dailyStayPerPerson * 0.72 * nights * rooms),
        total: Math.round(perPersonBus * travelers + toCity.dailyStayPerPerson * 0.72 * nights * rooms + (520 + 400) * days * travelers),
      },
      balanced: {
        name: isIntl ? 'AI Balanced Tier' : 'AI Balanced (3AC Train + Stay)',
        transportCost: perPersonTrain * travelers,
        stayCost: Math.round(toCity.dailyStayPerPerson * nights * rooms),
        total: Math.round(perPersonTrain * travelers + toCity.dailyStayPerPerson * nights * rooms + (620 + (isIntl ? 1400 : 480)) * days * travelers),
      },
      express: {
        name: hasDirectFlight ? 'Express Luxury (Flight + Resort)' : 'Priority Fast Cab + Resort',
        transportCost: (hasDirectFlight ? perPersonFlight : Math.round(perPersonTrain * 1.4)) * travelers,
        stayCost: Math.round(toCity.dailyStayPerPerson * 1.55 * nights * rooms),
        total: Math.round((hasDirectFlight ? perPersonFlight : Math.round(perPersonTrain * 1.4)) * travelers + toCity.dailyStayPerPerson * 1.55 * nights * rooms + (900 + (isIntl ? 1850 : 750)) * days * travelers),
      },
    },
  };
}

function getActiveRouteDetails(allowDestOnly = false) {
  if (!activeDestKey || (!activeOriginKey && !allowDestOnly)) return null;
  const inputs = getActivePlannerInputs();
  const routeKey = `${activeOriginKey || 'origin'}->${activeDestKey}`;
  const cached = customTripDetails[routeKey];
  if (cached && cached.days === inputs.days && cached.travelers === inputs.travelers) {
    return {
      ...cached,
      delta: inputs.budgetCap - cached.estimatedTotal,
      budgetCap: inputs.budgetCap,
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
  ['heroFromInput', 'homeFromInput'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = fromName;
  });
  ['heroToInput', 'homeToInput'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = toName;
  });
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
  if (role === 'from') {
    if (activeDestKey && key === activeDestKey) activeDestKey = activeOriginKey || null;
    activeOriginKey = key;
  } else {
    if (activeOriginKey && key === activeOriginKey) activeOriginKey = activeDestKey || null;
    activeDestKey = key;
  }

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
  const [fKey, tKey] = await Promise.all([
    resolveCityToKey(fromName, 0xfbbf24),
    resolveCityToKey(toName, 0x22d3ee),
  ]);
  activeOriginKey = fKey;
  activeDestKey = tKey;
  syncCityInputValues();
  highlightHeroPills();
  syncActiveRouteTo3DGlobe();
  updatePlannerCalculations();
  if (activeHomeMode !== 'plan') renderHomeModePanel(activeHomeMode);
  showToast(`3D Globe flying ${getCity(fKey)?.name || fromName} → ${getCity(tKey)?.name || toName}!`);
}

function swapRouteCities() {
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
  if (activeOriginKey && destKey === activeOriginKey) activeOriginKey = activeDestKey || null;
  activeDestKey = destKey;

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
  if (fromKey === null) activeOriginKey = null;
  else if (fromKey && CITY_CATALOG[fromKey]) activeOriginKey = fromKey;

  if (toKey === null) activeDestKey = null;
  else if (toKey && CITY_CATALOG[toKey]) activeDestKey = toKey;

  syncCityInputValues();
  highlightHeroPills();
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
  const title = activeOriginKey
    ? `${trip.from.name} → ${trip.to.name} • 3D Route`
    : `${trip.to.name} • 3D Scene Preview`;
  window.TripPlanner3D?.openTerrain(activeDestKey, title, trip);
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
  const details = customTripData || customTripDetails[key] || customTripDetails[`${activeOriginKey || 'origin'}->${key}`];
  window.TripPlanner3D?.openTerrain(key, customTitle, details);
}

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
    if (emojiEl) emojiEl.innerText = weatherObj.emoji || '⛅';
    if (textEl) textEl.innerText = `${weatherObj.tempC}°C • ${weatherObj.condition} (${cityLabel})`;
    if (badgeEl) badgeEl.innerText = `${weatherObj.emoji || '⛅'} ${weatherObj.tempC}°C • ${weatherObj.condition}`;
  }

  const activeDetails = customTripDetails[activeDrawerTripKey];
  if (activeDetails && (activeDetails.to?.key === key || key === activeDestKey)) {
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
    if (emojiEl) emojiEl.innerText = '🌍';
    if (weatherTextEl) weatherTextEl.innerText = 'Select a destination to check live weather';
    if (badgeEl) badgeEl.innerText = '🌦️ Live Weather Ready';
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
      tBudget.innerText = 'Budget fit vs your cap will be calculated automatically.';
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
  if (pickBudget) pickBudget.innerText = hasOrigin ? `${formatINR(est.estimatedTotal)} (Est.)` : 'Set Origin for fare';
  if (pickDesc) pickDesc.innerText = est.summary || toCity.desc;

  if (tTransport) {
    if (!hasOrigin) {
      tTransport.innerText = 'Enter a From city above to compare Train, Flight & Bus times.';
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
      tBudget.innerText = 'Enter an Origin city to calculate full route budget fit.';
    } else if (est.delta >= 0) {
      tBudget.className = 'text-xs text-emerald-600 font-semibold';
      tBudget.innerText = `${formatINR(est.estimatedTotal)} (${formatINR(est.delta)} under budget)`;
    } else {
      tBudget.className = 'text-xs text-amber-500 font-semibold';
      tBudget.innerText = `${formatINR(est.estimatedTotal)} (${formatINR(Math.abs(est.delta))} over budget)`;
    }
  }

  if (itTitle) itTitle.innerText = hasOrigin ? `${routeTitle} Itinerary` : `${toCity.name} Sightseeing Preview`;

  if (itList) {
    const colors = ['border-indigo-400', 'border-cyan-400', 'border-emerald-400', 'border-amber-400', 'border-pink-400'];
    const dotBgs = ['bg-indigo-600', 'bg-cyan-500', 'bg-emerald-500', 'bg-amber-500', 'bg-pink-500'];
    const labelColors = ['text-indigo-600', 'text-cyan-600', 'text-emerald-600', 'text-amber-600', 'text-pink-600'];

    itList.innerHTML = (est.itinerary || [])
      .slice(0, 5)
      .map((item, idx) => {
        const isLast = idx === Math.min(est.itinerary.length, 5) - 1;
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

function selectHomeMode(mode, btn) {
  activeHomeMode = mode || 'plan';
  document.querySelectorAll('.home-mode-btn').forEach((b) => {
    const active = b.dataset.mode === activeHomeMode;
    b.classList.toggle('bg-indigo-600', active);
    b.classList.toggle('text-white', active);
    b.classList.toggle('shadow-sm', active);
    b.classList.toggle('bg-slate-100', !active);
    b.classList.toggle('text-slate-600', !active);
  });
  if (!btn) {
    document.getElementById('homeModePanel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  renderHomeModePanel(activeHomeMode);
}

function setTransportTier(tier) {
  if (!activeOriginKey || !activeDestKey) {
    showToast('Select both Origin (From) and Destination (To) cities first!');
    return;
  }
  selectedTransportTier = tier;
  delete customTripDetails[`${activeOriginKey}->${activeDestKey}`];
  updatePlannerCalculations();
  renderHomeModePanel(activeHomeMode);
  showToast(`Applied ${tier.toUpperCase()} tier to ${getCity(activeOriginKey)?.name || ''} → ${getCity(activeDestKey)?.name || ''}!`);
}

function autoOptimizeBudget() {
  if (!activeOriginKey || !activeDestKey) {
    showToast('Select both Origin and Destination cities first!');
    return;
  }
  selectedTransportTier = 'budget';
  delete customTripDetails[`${activeOriginKey}->${activeDestKey}`];
  const est = getActiveRouteDetails();
  if (est && est.estimatedTotal > est.budgetCap) {
    const budgetEl = document.getElementById('homeBudgetInput');
    if (budgetEl) budgetEl.value = Math.ceil(est.estimatedTotal / 1000) * 1000;
  }
  updatePlannerCalculations();
  renderHomeModePanel('budget');
  showToast('Budget Agent optimized transport & stay for best savings!');
}

function renderHomeModePanel(mode) {
  const panel = document.getElementById('homeModePanel');
  if (!panel) return;
  if (mode === 'plan') {
    panel.classList.add('hidden');
    panel.innerHTML = '';
    return;
  }

  const est = getActiveRouteDetails();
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

  const routeTitle = `${est.from.name} → ${est.to.name}`;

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
    panel.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h4 class="text-sm font-extrabold text-slate-900">Full Route Blueprint • ${escapeHTML(routeTitle)} (${est.days} Days)</h4>
          <p class="text-xs text-slate-500">${est.places?.slice(0, 3).map((p) => p.name).join(' • ')}</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="openActiveHeroDrawer('all')" class="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold">Open Right Sidebar</button>
          <button type="button" onclick="openActiveHeroTerrain()" class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">Explore 3D</button>
          <button type="button" onclick="selectHomeMode('plan')" class="text-xs font-bold text-slate-500 hover:text-indigo-500">✕</button>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${(est.itinerary || [])
          .map(
            (d) => `
            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
              <div class="text-[11px] font-extrabold text-cyan-600 uppercase">${escapeHTML(d.d)}</div>
              <div class="text-xs font-bold text-slate-900 mt-0.5">${escapeHTML(d.t)}</div>
              <p class="text-[11px] text-slate-600 mt-1 leading-relaxed">${escapeHTML(d.desc)}</p>
            </div>`
          )
          .join('')}
      </div>`;
  } else if (mode === 'budget') {
    const pct = Math.min(120, Math.round((est.estimatedTotal / Math.max(1, est.budgetCap)) * 100));
    const over = est.delta < 0;
    panel.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h4 class="text-sm font-extrabold text-slate-900">Budget Agent Live Allocation • ${escapeHTML(routeTitle)}</h4>
          <p class="text-xs ${over ? 'text-amber-500 font-bold' : 'text-emerald-600 font-semibold'}">
            ${over ? `${formatINR(Math.abs(est.delta))} above target (${formatINR(est.budgetCap)})` : `${formatINR(est.delta)} safe buffer remaining under ${formatINR(est.budgetCap)}`}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="autoOptimizeBudget()" class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">Auto-Optimize Budget</button>
          <button type="button" onclick="selectHomeMode('plan')" class="text-xs font-bold text-slate-500 hover:text-indigo-500">✕</button>
        </div>
      </div>
      <div class="w-full h-3 rounded-full bg-slate-200 overflow-hidden mb-4">
        <div class="h-full ${over ? 'bg-amber-500' : 'bg-emerald-500'} transition-all duration-300" style="width:${Math.min(100, pct)}%"></div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div class="p-3 rounded-xl bg-blue-50/70 border border-blue-100">
          <div class="text-slate-500 font-semibold">Transport (${est.travelers}x)</div>
          <div class="text-sm font-extrabold text-slate-900 mt-0.5">${formatINR(est.transportTotal || Math.round(est.estimatedTotal * 0.25))}</div>
        </div>
        <div class="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100">
          <div class="text-slate-500 font-semibold">Stays (${Math.max(1, est.days - 1)} Nights)</div>
          <div class="text-sm font-extrabold text-slate-900 mt-0.5">${formatINR(est.stayTotal || Math.round(est.estimatedTotal * 0.42))}</div>
        </div>
        <div class="p-3 rounded-xl bg-pink-50/70 border border-pink-100">
          <div class="text-slate-500 font-semibold">Food & Local Cab</div>
          <div class="text-sm font-extrabold text-slate-900 mt-0.5">${formatINR(est.foodAndLocalTotal || Math.round(est.estimatedTotal * 0.2))}</div>
        </div>
        <div class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
          <div class="text-slate-500 font-semibold">Activities & Passes</div>
          <div class="text-sm font-extrabold text-slate-900 mt-0.5">${formatINR(est.activityTotal || Math.round(est.estimatedTotal * 0.13))}</div>
        </div>
      </div>`;
  }
}

/* ==================== RIGHT TRIP DETAILS INSPECTOR SIDEBAR ==================== */
function renderInspectorBody(data) {
  const bodyEl = document.getElementById('drawerBody');
  if (!bodyEl || !data) return;

  const showAll = activeInspectorTab === 'all';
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
        <div class="text-[10px] font-bold text-slate-400 uppercase">AI Est. Cost</div>
        <div class="text-xs font-extrabold text-emerald-600 mt-0.5">${formatINR(data.estimatedTotal)}</div>
      </div>
    </div>`);

  if (showWeather) {
    const destKey = data.to?.key || activeDestKey;
    const w = data.weather || CITY_WEATHER_CACHE[destKey];
    if (w) {
      parts.push(`
        <div class="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/80 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <span class="text-2xl leading-none">${escapeHTML(w.emoji || '⛅')}</span>
              <div>
                <div class="text-xs font-extrabold text-slate-900">${escapeHTML(w.city || data.to?.name || 'Destination')} Live Weather</div>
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
    const modes = [
      { key: 'train', label: 'Train', icon: 'fa-solid fa-train', accent: 'text-cyan-500', data: tr.train },
      { key: 'flight', label: 'Aeroplane / Flight', icon: 'fa-solid fa-plane', accent: 'text-indigo-500', data: tr.flight },
      { key: 'bus', label: 'Bus', icon: 'fa-solid fa-bus', accent: 'text-emerald-500', data: tr.bus },
    ];
    parts.push(`
      <div>
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-indigo-500 mb-2.5 flex items-center gap-1.5">
          <i class="fa-solid fa-route"></i> Transport Time & Ticket Prices (Train • Flight • Bus)
        </h4>
        <div class="space-y-2.5">
          ${modes
            .map((m) => {
              const info = m.data || {};
              const avail = info.available !== false;
              return `
              <div class="p-3.5 rounded-2xl border ${avail ? 'border-slate-200 bg-slate-50/80' : 'border-slate-200/60 bg-slate-100/60 opacity-85'}">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 font-extrabold text-xs text-slate-900">
                    <i class="${m.icon} ${m.accent}"></i>
                    <span>${m.label}</span>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    avail ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-500'
                  }">${avail ? 'Available' : 'Alternate'}</span>
                </div>
                <div class="mt-2 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <div class="text-[10px] text-slate-400 font-semibold uppercase">Estimated Time</div>
                    <div class="font-bold text-slate-900">${escapeHTML(info.duration || 'Check timetable')}</div>
                  </div>
                  <div>
                    <div class="text-[10px] text-slate-400 font-semibold uppercase">Estimated Fare</div>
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
                  <div class="text-[10px] text-slate-400">per night</div>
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
    const days = data.itinerary || [];
    parts.push(`
      <div>
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-indigo-500 mb-2.5 flex items-center gap-1.5">
          <i class="fa-solid fa-calendar-days"></i> Day-by-Day Plan
        </h4>
        <div class="space-y-3">
          ${days
            .map(
              (item, idx) => `
              <div class="flex gap-3">
                <div class="flex flex-col items-center">
                  <div class="w-7 h-7 rounded-full bg-indigo-600 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">${idx + 1}</div>
                  ${idx < days.length - 1 ? '<div class="w-0.5 flex-1 bg-indigo-200 my-1"></div>' : ''}
                </div>
                <div class="pb-2">
                  <div class="text-[11px] font-bold text-cyan-600 uppercase">${escapeHTML(item.d)}</div>
                  <div class="text-xs font-extrabold text-slate-900">${escapeHTML(item.t)}</div>
                  <p class="text-[11px] text-slate-600 mt-0.5 leading-relaxed">${escapeHTML(item.desc)}</p>
                </div>
              </div>`
            )
            .join('')}
        </div>
      </div>`);
  }

  bodyEl.innerHTML = parts.join('');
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
      closeItineraryDrawer();
      open3DTerrainModal(resolvedCityKey, `${data.from?.name || ''} → ${data.to?.name || ''} • 3D Route`, data);
    };
  }

  document.getElementById('itineraryDrawerBackdrop')?.classList.remove('hidden');
  document.getElementById('itineraryDrawer')?.classList.remove('translate-x-full');
  nudgeFloatingPanelClearOfRightDrawer();
}

function closeItineraryDrawer() {
  document.getElementById('itineraryDrawerBackdrop')?.classList.add('hidden');
  document.getElementById('itineraryDrawer')?.classList.add('translate-x-full');
}

function saveInspectedPlanToMyTrips() {
  const data = customTripDetails[activeDrawerTripKey] || getActiveRouteDetails(true);
  if (!data) return;
  createTripCardInMyTrips({
    fromKey: data.from?.key || activeOriginKey || 'origin',
    toKey: data.to?.key || activeDestKey || 'manali',
    days: data.days,
    travelers: data.travelers,
    budgetCap: data.budgetCap,
    totalCost: data.estimatedTotal,
    dateRangeText: `${data.days} Days AI Plan`,
    status: 'upcoming',
    fullDetails: data,
  });
  closeItineraryDrawer();
  switchPage('trips');
  applyTripFilters();
  showToast(`Saved ${data.from?.name} → ${data.to?.name} into My Trips!`);
}

function openSavedPlanInspector(planKey) {
  const plan = savedPlanCatalog[planKey];
  if (!plan) return;
  const destKey = plan.destKey || planKey;
  const details = buildRichTripDetails(activeOriginKey, destKey, plan.days || 4, 2, plan.budgetValue);
  details.estimatedTotal = plan.budgetValue;
  const key = `saved:${planKey}`;
  customTripDetails[key] = details;
  openItineraryDrawer(key, destKey, 'all');
}

/* ==================== FLOATING DRAGGABLE AI ORB & LIVE GROQ CHAT ==================== */
function toggleFloatingAiChat(forceState) {
  const orb = document.getElementById('floatingAiOrbBtn');
  const panel = document.getElementById('floatingAiChatPanel');
  const root = document.getElementById('floatingAiRoot');
  if (!orb || !panel || !root) return;

  floatingChatOpen = typeof forceState === 'boolean' ? forceState : !floatingChatOpen;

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
    nudgeFloatingPanelClearOfRightDrawer();
    setTimeout(() => document.getElementById('floatingAiInput')?.focus(), 50);
  } else {
    panel.classList.add('hidden');
    panel.classList.remove('flex');
    orb.classList.remove('hidden');
  }
}

function appendFloatingAiMessage(htmlContent, sender) {
  const box = document.getElementById('floatingAiMessages');
  if (!box) return null;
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
    box.innerHTML = `
      <div class="flex items-start gap-2">
        <div class="w-7 h-7 rounded-full bg-indigo-500/30 border border-indigo-400/40 text-cyan-300 flex items-center justify-center shrink-0 text-[11px]">
          <i class="fa-solid fa-robot"></i>
        </div>
        <div class="rounded-2xl rounded-tl-sm bg-slate-800/90 border border-white/10 px-3 py-2.5 text-slate-100 leading-relaxed">
          Fresh chat ready! Ask me to plan any route — e.g. <em>"Plan a 2-day trip from Indore to Ujjain under 8000"</em>.
        </div>
      </div>`;
  }
}

function applyAiTripToWorkspace(tripObj, openSidebar = false) {
  if (!tripObj || !tripObj.from || !tripObj.to) return null;

  const fromKey = registerCityEntry({ ...tripObj.from, days: tripObj.days, terrainPreset: tripObj.terrainPreset }, 0xfbbf24);
  const toKey = registerCityEntry({ ...tripObj.to, days: tripObj.days, tag: tripObj.tag, terrainPreset: tripObj.terrainPreset, landmarkType: tripObj.landmarkType, landmarkLabel: tripObj.landmarkLabel }, 0x22d3ee);

  activeOriginKey = fromKey;
  activeDestKey = toKey;

  const inputs = getActivePlannerInputs();
  const days = tripObj.days || inputs.days;
  const travelers = tripObj.travelers || inputs.travelers;
  const budgetCap = tripObj.budgetCap || inputs.budgetCap;

  const startEl = document.getElementById('homeStartDate');
  const endEl = document.getElementById('homeEndDate');
  if (startEl && endEl) {
    const startMs = Date.parse(startEl.value || '2025-04-18');
    if (!Number.isNaN(startMs)) {
      const endDate = new Date(startMs + (days - 1) * 86400000);
      endEl.value = endDate.toISOString().slice(0, 10);
    }
  }

  const travEl = document.getElementById('homeTravelers');
  if (travEl && [1, 2, 3, 4, 6].includes(travelers)) travEl.value = String(travelers);
  const budgetEl = document.getElementById('homeBudgetInput');
  if (budgetEl && tripObj.budgetCap) budgetEl.value = String(budgetCap);

  const routeKey = `${fromKey}->${toKey}`;
  const richFallback = buildRichTripDetails(fromKey, toKey, days, travelers, budgetCap);
  const merged = {
    ...richFallback,
    title: `${tripObj.from.name} → ${tripObj.to.name} (${days} Days)`,
    from: { key: fromKey, name: tripObj.from.name, lat: tripObj.from.lat, lon: tripObj.from.lon },
    to: { key: toKey, name: tripObj.to.name, lat: tripObj.to.lat, lon: tripObj.to.lon },
    days,
    travelers,
    budgetCap,
    estimatedTotal: tripObj.estimatedTotal || richFallback.estimatedTotal,
    delta: budgetCap - (tripObj.estimatedTotal || richFallback.estimatedTotal),
    distanceKm: tripObj.distanceKm || richFallback.distanceKm,
    summary: tripObj.summary || richFallback.summary,
    terrainPreset: tripObj.terrainPreset || richFallback.terrainPreset,
    landmarkType: tripObj.landmarkType || richFallback.landmarkType,
    landmarkLabel: tripObj.landmarkLabel || richFallback.landmarkLabel,
    transport: tripObj.transport || richFallback.transport,
    hotels: Array.isArray(tripObj.hotels) && tripObj.hotels.length ? tripObj.hotels : richFallback.hotels,
    places: Array.isArray(tripObj.places) && tripObj.places.length ? tripObj.places : richFallback.places,
    itinerary: Array.isArray(tripObj.itinerary) && tripObj.itinerary.length ? tripObj.itinerary : richFallback.itinerary,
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
  if (!floatingChatOpen) toggleFloatingAiChat(true);
  const prompt = String(promptText || '').trim();
  if (!prompt || floatingChatBusy) return;

  floatingChatBusy = true;
  const sendBtn = document.getElementById('floatingAiSendBtn');
  if (sendBtn) sendBtn.disabled = true;

  appendFloatingAiMessage(escapeHTML(prompt), 'user');
  floatingChatHistory.push({ role: 'user', content: prompt });

  const loaderNode = appendFloatingAiMessage(
    '<span class="inline-flex items-center gap-2 text-cyan-300"><i class="fa-solid fa-spinner fa-spin"></i> Multi-Agent AI planning route, fares &amp; hotels...</span>',
    'ai'
  );

  try {
    const inputs = getActivePlannerInputs();
    const resp = await fetch('/api/ai-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        from: getCity(activeOriginKey)?.name || '',
        to: getCity(activeDestKey)?.name || '',
        days: inputs.days,
        travelers: inputs.travelers,
        budget: inputs.budgetCap,
        history: floatingChatHistory.slice(-6),
      }),
    });

    const data = resp.ok ? await resp.json() : null;
    if (loaderNode) loaderNode.remove();

    if (!data || !data.reply) {
      appendFloatingAiMessage('AI server took too long to respond — please try again or check the route planner.', 'ai');
    } else {
      floatingChatHistory.push({ role: 'assistant', content: data.reply });

      if (data.isTripPlan && data.trip) {
        const routeKey = applyAiTripToWorkspace(data.trip, true);
        const engineTag =
          data.source === 'groq-ai'
            ? `Groq • ${data.model || 'Llama 3.3'}`
            : data.aiStatus === 'expired_api_key'
              ? 'Smart Engine (Groq Key Expired)'
              : 'Smart Route Engine';
        const tr = data.trip.transport || {};
        appendFloatingAiMessage(
          `<div>${escapeHTML(data.reply)}</div>
           <div class="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-400/35 text-[11px] space-y-1.5">
             <div class="flex items-center justify-between gap-2">
               <span class="font-extrabold text-cyan-300">${escapeHTML(data.trip.from.name)} → ${escapeHTML(data.trip.to.name)}</span>
               <span class="px-1.5 py-0.5 rounded bg-indigo-500/30 text-indigo-200 text-[9px] font-bold">${escapeHTML(engineTag)}</span>
             </div>
             <div class="text-slate-300">
               🚆 ${escapeHTML(tr.train?.duration || '-')} (${escapeHTML(tr.train?.priceRange || '-')}) •
               🚌 ${escapeHTML(tr.bus?.duration || '-')}
             </div>
             <div class="flex flex-wrap gap-1.5 pt-1">
               <button type="button" onclick="openItineraryDrawer('${escapeHTML(routeKey)}', '${escapeHTML(data.trip.to.key || '')}', 'all')" class="px-2.5 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold text-[10px]">Inspect Full Sidebar</button>
               <button type="button" onclick="open3DTerrainModal('${escapeHTML(data.trip.to.key || '')}', '${escapeHTML(data.trip.from.name + ' → ' + data.trip.to.name + ' • 3D Route')}')" class="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold text-[10px]">3D Terrain</button>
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
    appendFloatingAiMessage('Connection issue while reaching `/api/ai-plan`. Local route controls still work!', 'ai');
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

function createTripCardInMyTrips({ tripId, fromKey, toKey, days, travelers, budgetCap, totalCost, dateRangeText, status = 'upcoming', fullDetails, skipDbSync = false }) {
  const fromCity = getCity(fromKey) || { name: fullDetails?.from?.name || 'Your City', lat: 23.26, lon: 77.41 };
  const toCity = getCity(toKey) || {
    name: fullDetails?.to?.name || 'Destination',
    tag: 'AI Trip',
    img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
  };
  const routeKey = tripId || `custom-${Date.now().toString(36)}`;
  const routeTitle = `${fromCity.name} → ${toCity.name}`;
  const richDetails = fullDetails || buildRichTripDetails(fromKey, toKey, days, travelers, budgetCap);
  customTripDetails[routeKey] = richDetails;

  const grid = document.getElementById('tripsGrid');
  if (grid && !grid.querySelector(`.trip-card-item[data-trip-id="${routeKey}"]`)) {
    const badgeColor = status === 'ongoing' ? 'bg-amber-500' : status === 'cancelled' ? 'bg-rose-500' : 'bg-blue-600';
    const badgeText = status === 'ongoing' ? 'Ongoing' : status === 'cancelled' ? 'Cancelled' : 'Upcoming';
    const cardHtml = `
      <div class="trip-card-item db-synced-trip tp-card tp-card-interactive card-3d overflow-hidden flex flex-col group" data-trip-id="${routeKey}" data-status="${status}" data-search="${escapeHTML((fromCity.name + ' ' + toCity.name + ' ' + toCity.tag + ' ' + dateRangeText).toLowerCase())}">
        <div class="relative h-44 overflow-hidden">
          <img src="${escapeHTML(toCity.img)}" alt="${escapeHTML(toCity.name)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onerror="this.src='https://placehold.co/600x400/0f172a/ffffff?text=${encodeURIComponent(toCity.name)}'" />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent"></div>
          <span class="trip-status-pill absolute top-3 left-3 px-2.5 py-1 rounded-full ${badgeColor} text-white text-[10px] font-bold">${badgeText}</span>
          <button type="button" onclick="open3DTerrainModal('${toKey}', '${escapeHTML(routeTitle + ' • 3D Route')}')" class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/70 backdrop-blur border border-white/20 text-cyan-300 text-[10px] font-bold hover:bg-indigo-600 hover:text-white transition">
            <i class="fa-solid fa-cube mr-1"></i>3D Map
          </button>
          <div class="absolute bottom-3 left-3 right-3 text-white">
            <h4 class="text-lg font-extrabold">${escapeHTML(routeTitle)}</h4>
            <div class="text-[11px] text-slate-200">${escapeHTML(dateRangeText)} • ${days} Days • ${travelers} ${travelers === 1 ? 'Person' : 'People'}</div>
          </div>
        </div>
        <div class="p-4 flex-1 flex flex-col justify-between gap-3">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-[10px] text-slate-400 font-semibold uppercase">AI Estimated Cost</div>
              <div class="text-base font-extrabold text-slate-900">${formatINR(totalCost)} <span class="text-[11px] text-emerald-600 font-semibold">/ ${formatINR(budgetCap)}</span></div>
            </div>
            <span class="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">${skipDbSync ? 'Vault Synced' : '4/4 Agents Ready'}</span>
          </div>
          <div class="flex gap-1.5">
            <button type="button" onclick="openItineraryDrawer('${routeKey}', '${toKey}', 'all')" class="flex-1 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition">Full Details</button>
            <button type="button" onclick="openManageBookingModal('${routeKey}', '${escapeHTML(routeTitle)}')" class="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold" title="Manage Booking"><i class="fa-solid fa-ticket"></i></button>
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
      budgetCap,
      estimatedTotal: totalCost,
      dateRangeText,
      status,
      summary: richDetails?.summary || '',
      fullDetails: richDetails,
    });
  }
  return routeKey;
}

async function handlePlanMyTrip() {
  if (!activeOriginKey || !activeDestKey) {
    showToast('Please enter both Origin (From) and Destination (To) cities first!');
    const targetInput = !activeOriginKey ? document.getElementById('heroFromInput') : document.getElementById('heroToInput');
    targetInput?.focus();
    return;
  }
  const inputs = getActivePlannerInputs();
  const est = getActiveRouteDetails();
  if (!est) return;
  const dateRangeText =
    inputs.startVal && inputs.endVal
      ? `${formatDateShort(inputs.startVal)} – ${formatDateShort(inputs.endVal)}`
      : `${est.days} Days Planned`;

  const cardKey = createTripCardInMyTrips({
    fromKey: activeOriginKey,
    toKey: activeDestKey,
    days: est.days,
    travelers: est.travelers,
    budgetCap: est.budgetCap,
    totalCost: est.estimatedTotal,
    dateRangeText,
    status: 'upcoming',
    fullDetails: est,
  });

  switchPage('trips');
  applyTripFilters();
  showToast(`AI Agents building ${est.from.name} → ${est.to.name} plan...`);

  try {
    const resp = await fetch('/api/ai-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: '',
        from: est.from.name,
        to: est.to.name,
        days: est.days,
        travelers: est.travelers,
        budget: est.budgetCap,
      }),
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data?.trip) {
        const mergedTrip = { ...est, ...data.trip };
        customTripDetails[cardKey] = mergedTrip;
        customTripDetails[`${activeOriginKey}->${activeDestKey}`] = mergedTrip;
        if (data.trip.weather) updateWeatherUI(data.trip.weather, activeDestKey);
        persistTripToMongo(cardKey, {
          fromKey: activeOriginKey,
          fromName: mergedTrip.from?.name || est.from.name,
          toKey: activeDestKey,
          toName: mergedTrip.to?.name || est.to.name,
          days: mergedTrip.days || est.days,
          travelers: mergedTrip.travelers || est.travelers,
          budgetCap: mergedTrip.budgetCap || est.budgetCap,
          estimatedTotal: mergedTrip.estimatedTotal || est.estimatedTotal,
          dateRangeText,
          status: 'upcoming',
          summary: mergedTrip.summary || '',
          fullDetails: mergedTrip,
        });
        showToast(
          `${data.source === 'groq-ai' ? 'Groq AI' : 'Smart Engine'} synced ${est.from.name} → ${est.to.name} (${formatINR(data.trip.estimatedTotal)})!`
        );
      }
    }
  } catch {
    // Kept deterministic card cleanly if offline
  }
}

function downloadTripFile(key, title) {
  const data =
    customTripDetails[key] ||
    buildRichTripDetails(activeOriginKey, key && CITY_CATALOG[key] ? key : activeDestKey || 'manali', getActivePlannerInputs().days, 2, 30000);

  const heading = title || `${data.from?.name || 'Origin'} → ${data.to?.name || 'Destination'}`;
  const bookingInfo = managedTripBookings[key];
  const tr = data.transport || {};
  const lines = [
    `================================================`,
    `  TripPlanner 3D — Multi-Agent AI Trip Report`,
    `  Route: ${heading}`,
    `================================================`,
    '',
    `--- Transport Options ---`,
    `Train  : ${tr.train?.duration || '-'} | ${tr.train?.priceRange || '-'} (${tr.train?.bestOption || ''})`,
    `Flight : ${tr.flight?.duration || '-'} | ${tr.flight?.priceRange || '-'} (${tr.flight?.bestOption || ''})`,
    `Bus    : ${tr.bus?.duration || '-'} | ${tr.bus?.priceRange || '-'} (${tr.bus?.bestOption || ''})`,
    '',
    `--- Available Hotels ---`,
    ...(data.hotels || []).map((h) => `* ${h.name} [${h.tier}] - ${formatINR(h.pricePerNight)}/night (${h.area})`),
    '',
    `--- Must-Visit Places ---`,
    ...(data.places || []).map((p, idx) => `${idx + 1}. ${p.name} (${p.bestTime}) - ${p.tip}`),
    '',
  ];

  if (bookingInfo) {
    lines.push(`Selected Transport : ${bookingInfo.transport}`);
    lines.push(`Selected Stay      : ${bookingInfo.hotel}`);
    lines.push(`Status             : ${bookingInfo.status.toUpperCase()}`);
    lines.push('');
  }

  lines.push('--- Day-by-Day Schedule ---');
  (data.itinerary || []).forEach((d) => {
    lines.push(`${d.d}: ${d.t}`);
    lines.push(`   ${d.desc}`);
    lines.push('');
  });

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  a.href = url;
  a.download = `${slug || 'trip-itinerary'}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Downloaded ${a.download}!`);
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
    const id = c.dataset.tripId;
    const d = id ? customTripDetails[id] : null;
    if (d && d.budgetCap && d.estimatedTotal) {
      savedBudget += Math.max(0, Number(d.budgetCap) - Number(d.estimatedTotal));
    }
  });

  const badge = document.getElementById('sidebarTripsBadge');
  if (badge) badge.innerText = activeCount;
  const statCount = document.getElementById('upcomingTripsCount');
  if (statCount) statCount.innerText = upcomingCount;
  const completedEl = document.getElementById('completedTripsCount');
  if (completedEl) completedEl.innerText = completedCount;
  const savedBudgetEl = document.getElementById('savedBudgetTotal');
  if (savedBudgetEl) savedBudgetEl.innerText = formatINR(savedBudget);

  const heading = document.getElementById('tripsSectionHeading');
  if (heading) heading.classList.toggle('hidden', allCards.length === 0);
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
    titleEl.innerHTML = `<i class="fa-solid fa-ticket text-cyan-400"></i> Manage Bookings • ${escapeHTML(title || 'Trip')}`;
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
  const badge = card?.querySelector('.trip-status-pill');
  if (card) card.dataset.status = 'upcoming';
  if (badge) {
    badge.className = 'trip-status-pill absolute top-3 left-3 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[10px] font-bold';
    badge.innerText = 'Upcoming';
  }

  fetch(`/api/user/trips/${encodeURIComponent(managedTripId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'upcoming', selectedTransport: trVal, selectedHotel: htVal }),
  }).catch(() => {});

  refreshTripCounts();
  applyTripFilters();
  closeManageBookingModal();
  showToast(`Booking updated: ${trVal} • ${htVal}`);
}

function toggleCancelManagedTrip() {
  const card = managedTripId ? document.querySelector(`.trip-card-item[data-trip-id="${managedTripId}"]`) : null;
  const badge = card?.querySelector('.trip-status-pill');
  if (!card) return closeManageBookingModal();

  const willCancel = card.dataset.status !== 'cancelled';
  card.dataset.status = willCancel ? 'cancelled' : 'upcoming';

  if (!managedTripBookings[managedTripId]) {
    managedTripBookings[managedTripId] = {
      transport: 'Express Rail',
      hotel: 'City Center Stay',
      status: card.dataset.status,
    };
  } else {
    managedTripBookings[managedTripId].status = card.dataset.status;
  }

  if (badge) {
    if (willCancel) {
      badge.className = 'trip-status-pill absolute top-3 left-3 px-2.5 py-1 rounded-full bg-rose-500 text-white text-[10px] font-bold';
      badge.innerText = 'Cancelled';
    } else {
      badge.className = 'trip-status-pill absolute top-3 left-3 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[10px] font-bold';
      badge.innerText = 'Upcoming';
    }
  }

  fetch(`/api/user/trips/${encodeURIComponent(managedTripId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: card.dataset.status }),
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
function bindSavedCardClicks() {
  document.querySelectorAll('.saved-card').forEach((card) => {
    if (card.dataset.inspectorBound === '1') return;
    card.dataset.inspectorBound = '1';
    card.style.cursor = 'pointer';
    const chk = card.querySelector('.compare-check');
    const planKey = chk?.dataset.plan;
    if (!planKey) return;
    card.addEventListener('click', (e) => {
      if (e.target.closest('button, label, input, a')) return;
      openSavedPlanInspector(planKey);
    });
  });
}

function filterSaved(tag, btn) {
  document.querySelectorAll('.saved-pill').forEach((b) => {
    b.classList.remove('bg-indigo-600', 'text-white', 'font-bold');
    b.classList.add('bg-white', 'border', 'border-slate-200', 'text-slate-600', 'font-semibold');
  });
  if (btn) {
    btn.classList.add('bg-indigo-600', 'text-white', 'font-bold');
    btn.classList.remove('bg-white', 'border', 'border-slate-200', 'text-slate-600', 'font-semibold');
  }
  document.querySelectorAll('.saved-card').forEach((card) => {
    const tags = card.dataset.tags || '';
    card.style.display = tag === 'all' || tags.includes(tag) ? '' : 'none';
  });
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
  if (card) card.remove();
  const remaining = document.querySelectorAll('.saved-card').length;
  const sidebarBadge = document.getElementById('sidebarSavedBadge');
  const pillCount = document.getElementById('allSavedPillCount');
  if (sidebarBadge) sidebarBadge.innerText = remaining;
  if (pillCount) pillCount.innerText = remaining;
  updateCompareCount();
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
      label: 'AI Budget Match',
      getter: (p) => `<span class="px-2 py-0.5 rounded-full ${p.matchClass} font-bold">${escapeHTML(p.match)}</span>`,
    },
    {
      label: 'Total Estimated Budget',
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
  const bestKey = bestBtn?.dataset.bestKey || 'darjeeling';
  closeCompareModal();
  convertSavedPlanToTrip(bestKey);
}

function convertSavedPlanToTrip(planKey) {
  const plan = savedPlanCatalog[planKey];
  if (!plan) return;
  const toKey = plan.destKey || planKey;
  createTripCardInMyTrips({
    fromKey: activeOriginKey,
    toKey,
    days: plan.days || 4,
    travelers: 2,
    budgetCap: plan.budgetValue,
    totalCost: plan.budgetValue,
    dateRangeText: plan.duration,
    status: 'upcoming',
  });
  switchPage('trips');
  applyTripFilters();
  showToast(`Converted "${plan.name}" into an active upcoming trip!`);
}

function customizeSavedPlan(planKey) {
  const plan = savedPlanCatalog[planKey];
  if (!plan) return;
  const toKey = plan.destKey || planKey;
  if (toKey === activeOriginKey) activeOriginKey = null;
  activeDestKey = toKey;
  const budgetEl = document.getElementById('homeBudgetInput');
  if (budgetEl) budgetEl.value = plan.budgetValue;

  syncCityInputValues();
  highlightHeroPills();
  syncActiveRouteTo3DGlobe();
  updatePlannerCalculations();
  switchPage('home');
  selectHomeMode('itinerary');
  showToast(`Customizing "${plan.name}" with Multi-Agent AI!`);
}

function applySavedTip() {
  if (tipApplied) {
    showToast('Off-peak Wed departure discount is already applied to Udaipur!');
    return;
  }
  tipApplied = true;
  savedPlanCatalog.udaipur.budgetValue = 24800;
  savedPlanCatalog.udaipur.budgetText = '₹24,800';

  const priceEl = document.getElementById('udaipurPriceText');
  if (priceEl) {
    priceEl.innerHTML = '₹24,800 <span class="text-xs font-semibold text-emerald-600">(Saved ₹3,200 • Under ₹25k!)</span>';
  }
  const tipBtn = document.getElementById('applyTipBtn');
  if (tipBtn) {
    tipBtn.innerHTML = 'Tip Applied ✓';
    tipBtn.className = 'px-4 py-2.5 rounded-xl bg-emerald-400 text-slate-950 text-xs font-bold shrink-0';
  }
  showToast('Budget Agent Tip applied! Udaipur Royal Escape dropped to ₹24,800.');
}

/* ==================== SETTINGS & PERSISTENCE ==================== */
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
  btn.classList.toggle(activeBgClass, !isSelected);
  btn.classList.toggle('text-white', !isSelected);
  btn.classList.toggle('bg-slate-100', isSelected);
  btn.classList.toggle('text-slate-700', isSelected);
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

function toggle2FAStatus(checkbox) {
  showToast(
    checkbox.checked
      ? 'Two-Factor Authentication (2FA) enabled.'
      : 'Two-Factor Authentication (2FA) disabled.'
  );
}

/* ==================== PRIVACY-FIRST WELCOME, MONGODB SESSION & SETTINGS ==================== */
function setWelcomeStorageMode(mode) {
  welcomeStorageMode = mode === 'ephemeral' ? 'ephemeral' : 'db';
  const dbBtn = document.getElementById('welcomeModeDbBtn');
  const privBtn = document.getElementById('welcomeModePrivateBtn');
  const mobInput = document.getElementById('welcomeMobileInput');
  const mobStar = document.getElementById('welcomeMobileReqStar');
  const consentWrap = document.getElementById('welcomeConsentWrap');
  const consentChk = document.getElementById('welcomeConsentCheck');
  const privNote = document.getElementById('welcomePrivateNote');
  const errBox = document.getElementById('welcomeErrorBox');

  if (errBox) errBox.classList.add('hidden');
  const isDb = welcomeStorageMode === 'db';

  if (dbBtn) {
    dbBtn.className = isDb
      ? 'p-3 rounded-2xl border-2 border-indigo-600 bg-indigo-50/70 text-left transition'
      : 'p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left transition';
  }
  if (privBtn) {
    privBtn.className = !isDb
      ? 'p-3 rounded-2xl border-2 border-emerald-600 bg-emerald-50/70 text-left transition'
      : 'p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left transition';
  }
  if (mobInput) {
    mobInput.required = isDb;
    mobInput.placeholder = isDb ? '+91 98765 43210' : 'Not stored in Private Mode (optional)';
  }
  if (mobStar) mobStar.classList.toggle('hidden', !isDb);
  if (consentWrap) consentWrap.classList.toggle('hidden', !isDb);
  if (consentChk) consentChk.required = isDb;
  if (privNote) privNote.classList.toggle('hidden', isDb);
}

function applyUserSessionToUI(user, { hydrateTrips = false } = {}) {
  currentUserSession = user;
  if (!user) return;

  applyProfileToHeader(user.displayName);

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
  const tfaEl = document.getElementById('setting2faToggle');

  if (nameEl) nameEl.value = user.displayName || '';
  if (emailEl) emailEl.value = user.email || '';
  if (phoneEl) phoneEl.value = user.mobileNumber || '';
  if (cityEl) cityEl.value = user.homeCity || '';
  if (styleEl && user.preferences?.travelStyle) styleEl.value = user.preferences.travelStyle;
  if (saveTripsEl) {
    saveTripsEl.checked = Boolean(user.preferences?.saveTripsToDb && !isZeroDb);
    saveTripsEl.disabled = isZeroDb;
  }
  if (tfaEl && typeof user.preferences?.twoFactorEnabled === 'boolean') {
    tfaEl.checked = user.preferences.twoFactorEnabled;
  }

  if (user.preferences?.theme) {
    applyCosmicThemeState(user.preferences.theme === 'cosmic', false);
  }

  if (hydrateTrips && Array.isArray(user.savedTrips)) {
    document.querySelectorAll('.db-synced-trip').forEach((el) => el.remove());
    [...user.savedTrips].reverse().forEach((t) => {
      createTripCardInMyTrips({
        tripId: t.tripId,
        fromKey: t.fromKey,
        toKey: t.toKey,
        days: t.days,
        travelers: t.travelers,
        budgetCap: t.budgetCap,
        totalCost: t.estimatedTotal,
        dateRangeText: t.dateRangeText || `${t.days} Days Planned`,
        status: t.status || 'upcoming',
        fullDetails: t.fullDetails || null,
        skipDbSync: true,
      });
    });
    refreshTripCounts();
    applyTripFilters();
  }
}

let welcomeIntroPending = false;
let welcomeIntroFailsafe = null;

function showWelcomeFormCard() {
  clearTimeout(welcomeIntroFailsafe);
  welcomeIntroFailsafe = null;
  const hud = document.getElementById('welcomeIntroHud');
  const card = document.getElementById('welcomeCardShell');
  if (hud) {
    hud.classList.add('opacity-0', 'pointer-events-none', 'hidden');
  }
  if (card) {
    card.classList.remove('opacity-0', 'scale-95', 'pointer-events-none');
    card.classList.add('opacity-100', 'scale-100');
  }
}

function startWelcomeCinematicIntro() {
  clearTimeout(welcomeIntroFailsafe);
  const gate = document.getElementById('welcomeGate');
  const hud = document.getElementById('welcomeIntroHud');
  const card = document.getElementById('welcomeCardShell');
  if (gate) gate.classList.remove('hidden');
  if (card) {
    card.classList.add('opacity-0', 'scale-95', 'pointer-events-none');
    card.classList.remove('opacity-100', 'scale-100');
  }
  if (hud) {
    hud.classList.remove('opacity-0', 'pointer-events-none', 'hidden');
  }

  if (window.TripPlanner3D?.welcomeIntro) {
    welcomeIntroPending = false;
    window.TripPlanner3D.welcomeIntro.start(() => showWelcomeFormCard());
  } else {
    welcomeIntroPending = true;
  }

  // Safety failsafe ensures onboarding card always reveals cleanly even if tab throttles WebGL
  welcomeIntroFailsafe = setTimeout(() => showWelcomeFormCard(), 6200);
}

function skipWelcomeIntro() {
  window.TripPlanner3D?.welcomeIntro?.skip();
  showWelcomeFormCard();
}

function hideWelcomeGate() {
  welcomeIntroPending = false;
  clearTimeout(welcomeIntroFailsafe);
  welcomeIntroFailsafe = null;
  window.TripPlanner3D?.welcomeIntro?.stop();
  document.getElementById('welcomeGate')?.classList.add('hidden');
}

async function handleWelcomeSubmit(e) {
  e.preventDefault();
  const errBox = document.getElementById('welcomeErrorBox');
  const btn = document.getElementById('welcomeSubmitBtn');
  if (errBox) errBox.classList.add('hidden');

  const name = document.getElementById('welcomeNameInput')?.value.trim() || '';
  const mobile = document.getElementById('welcomeMobileInput')?.value.trim() || '';
  const homeCity = document.getElementById('welcomeCityInput')?.value.trim() || '';
  const email = document.getElementById('welcomeEmailInput')?.value.trim() || '';
  const consentAccepted = Boolean(document.getElementById('welcomeConsentCheck')?.checked);
  const saveTripsToDb = Boolean(document.getElementById('welcomeSaveTripsCheck')?.checked);

  if (btn) btn.disabled = true;
  try {
    const resp = await fetch('/api/welcome', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        mobile,
        email,
        homeCity,
        mode: welcomeStorageMode,
        consentAccepted,
        saveTripsToDb,
      }),
    });
    const data = await resp.json();
    if (!resp.ok || !data?.user) {
      if (errBox) {
        errBox.innerText = data?.error || 'Could not complete onboarding. Please check your details.';
        errBox.classList.remove('hidden');
      }
      return;
    }

    hideWelcomeGate();
    applyUserSessionToUI(data.user, { hydrateTrips: true });
    showToast(
      data.mode === 'ephemeral'
        ? `Welcome, ${data.user.displayName}! Zero-DB Private Session active.`
        : data.returningUser
          ? `Welcome back, ${data.user.displayName}! Your encrypted trips are synced.`
          : `Welcome, ${data.user.displayName}! Profile encrypted & stored safely in MongoDB (tripusers).`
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
        ? '<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Local MongoDB &amp; AES-256 Encryption Ready'
        : '<span class="w-2 h-2 rounded-full bg-amber-400"></span> MongoDB offline — Private Session Mode Ready';
    }

    if (data.authenticated && data.user) {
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
  window.location.href = '/api/user/export';
  showToast('Exporting your decrypted profile & saved trips JSON...');
}

async function logoutTripSession() {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } catch {
    // Ignore
  }
  currentUserSession = null;
  document.querySelectorAll('.db-synced-trip').forEach((el) => el.remove());
  refreshTripCounts();
  applyTripFilters();
  applyProfileToHeader('Guest Traveler');
  document.getElementById('welcomeForm')?.reset();
  setWelcomeStorageMode('db');
  startWelcomeCinematicIntro();
  showToast('Signed out cleanly. Choose a profile or enter Zero-DB Private Mode.');
}

async function deleteMyMongoAccount() {
  try {
    await fetch('/api/user/account', { method: 'DELETE' });
  } catch {
    // Ignore
  }
  try {
    localStorage.removeItem('tripplanner_settings_v1');
  } catch {
    // Ignore
  }
  currentUserSession = null;
  document.querySelectorAll('.db-synced-trip').forEach((el) => el.remove());
  refreshTripCounts();
  applyTripFilters();
  applyProfileToHeader('Guest Traveler');
  document.getElementById('welcomeForm')?.reset();
  setWelcomeStorageMode('db');
  startWelcomeCinematicIntro();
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
}

async function saveAllSettings() {
  const displayName = document.getElementById('settingName')?.value.trim() || currentUserSession?.displayName || 'Traveler';
  const email = document.getElementById('settingEmail')?.value.trim() || '';
  const mobile = document.getElementById('settingPhone')?.value.trim() || '';
  const homeCity = document.getElementById('settingHomeCity')?.value.trim() || '';
  const travelStyle = document.getElementById('settingTravelStyle')?.value || 'Balanced Explorer';
  const saveTripsToDb = Boolean(document.getElementById('settingSaveTripsToggle')?.checked);
  const twoFactorEnabled = Boolean(document.getElementById('setting2faToggle')?.checked);

  applyProfileToHeader(displayName);
  try {
    localStorage.setItem('tripplanner_settings_v1', JSON.stringify({ name: displayName, homeCity, tfa: twoFactorEnabled }));
  } catch {
    // Ignore quota limits
  }

  try {
    const resp = await fetch('/api/user/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName,
        email,
        mobile,
        homeCity,
        preferences: {
          theme: document.body.classList.contains('theme-cosmic') ? 'cosmic' : 'daylight',
          saveTripsToDb,
          twoFactorEnabled,
          travelStyle,
        },
      }),
    });
    const data = await resp.json();
    if (resp.ok && data?.user) {
      applyUserSessionToUI(data.user, { hydrateTrips: false });
      showToast(
        data.mode === 'db'
          ? `Settings saved & encrypted in MongoDB for ${displayName}!`
          : `Saved preferences for ${displayName} (Zero-DB session).`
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
    const raw = localStorage.getItem('tripplanner_settings_v1');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.name && !currentUserSession) {
      applyProfileToHeader(data.name);
    }
  } catch {
    // Ignore storage issues
  }
}

/* ==================== HELP & SUPPORT PAGE ==================== */
function filterFAQCategory(category) {
  const cat = category || 'all';
  const resetBtn = document.getElementById('faqResetFilterBtn');
  if (resetBtn) resetBtn.classList.toggle('hidden', cat === 'all');

  let firstMatch = null;
  document.querySelectorAll('#faqList .faq-item').forEach((item) => {
    const cats = (item.dataset.cat || '').split(/\s+/);
    const show = cat === 'all' || cats.includes(cat);
    item.style.display = show ? '' : 'none';
    if (show && !firstMatch) firstMatch = item;
  });

  if (firstMatch && cat !== 'all') {
    firstMatch.classList.add('open');
    firstMatch.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function toggleFAQ(btn) {
  btn.parentElement.classList.toggle('open');
}

function searchFAQ() {
  const q = (document.getElementById('helpSearchInput')?.value || '').trim().toLowerCase();
  const resetBtn = document.getElementById('faqResetFilterBtn');
  if (resetBtn) resetBtn.classList.toggle('hidden', !q);
  document.querySelectorAll('#faqList .faq-item').forEach((item) => {
    item.style.display = item.innerText.toLowerCase().includes(q) ? '' : 'none';
  });
}

function appendChat(text, sender) {
  const box = document.getElementById('chatMessages');
  if (!box) return;
  const safeText = escapeHTML(text);
  if (sender === 'user') {
    box.insertAdjacentHTML(
      'beforeend',
      `<div class="flex justify-end">
        <div class="bg-indigo-600 text-white rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-xs shadow-sm max-w-[85%]">${safeText}</div>
      </div>`
    );
  } else {
    box.insertAdjacentHTML(
      'beforeend',
      `<div class="flex items-start gap-2.5">
        <div class="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 text-xs"><i class="fa-solid fa-robot"></i></div>
        <div class="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-xs text-slate-700 shadow-sm max-w-[85%]">${safeText}</div>
      </div>`
    );
  }
  box.scrollTop = box.scrollHeight;
}

async function sendQuickPrompt(prompt) {
  appendChat(prompt, 'user');
  try {
    const resp = await fetch('/api/ai-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        from: getCity(activeOriginKey)?.name || '',
        to: getCity(activeDestKey)?.name || '',
        days: getActivePlannerInputs().days,
        travelers: getActivePlannerInputs().travelers,
        budget: getActivePlannerInputs().budgetCap,
      }),
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data?.reply) {
        appendChat(data.reply, 'ai');
        return;
      }
    }
  } catch {
    // Fallback reply below
  }
  appendChat(
    'Open the floating AI Orb or Right-Side Trip Inspector to explore custom routes, Transport timings, Hotels, and Sightseeing!',
    'ai'
  );
}

function handleChatSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('chatInput');
  const val = input.value.trim();
  if (!val) return;
  input.value = '';
  sendQuickPrompt(val);
}

function submitTicket(e) {
  e.preventDefault();
  const subjectEl = document.getElementById('ticketSubjectInput');
  const descEl = document.getElementById('ticketDescInput');
  const listEl = document.getElementById('submittedTicketsList');

  const subject = subjectEl?.value.trim() || 'Trip Support Request';
  const desc = descEl?.value.trim() || '';
  const ticketId = `TP-${Math.floor(4000 + Math.random() * 5999)}`;

  if (listEl) {
    listEl.classList.remove('hidden');
    listEl.insertAdjacentHTML(
      'afterbegin',
      `<div class="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs flex items-start justify-between gap-2">
        <div>
          <div class="font-extrabold text-slate-900">#${ticketId} — ${escapeHTML(subject)}</div>
          <div class="text-slate-600 mt-0.5">${escapeHTML(desc)}</div>
        </div>
        <span class="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold shrink-0">Open</span>
      </div>`
    );
  }
  e.target.reset();
  showToast(`Support ticket #${ticketId} logged! We will reply within 2 hours.`);
}

/* ==================== PREMIUM MODAL ==================== */
function openPremiumModal() {
  const modal = document.getElementById('premiumModal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closePremiumModal() {
  const modal = document.getElementById('premiumModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function activateProPreview() {
  closePremiumModal();
  const upgradeBtn = document.querySelector('button[onclick="openPremiumModal()"]');
  if (upgradeBtn) upgradeBtn.innerHTML = '<i class="fa-solid fa-crown text-[10px] text-amber-300"></i> Pro Trial Active';
  showToast('7-Day TripPlanner Pro AI trial activated!');
}

/* ==================== BOOTSTRAP ==================== */
document.addEventListener('DOMContentLoaded', () => {
  populateCityDatalist();
  syncCityInputValues();
  highlightHeroPills();
  loadSavedSettings();
  hydrateUserSession();
  updatePlannerCalculations();
  refreshTripCounts();
  applyTripFilters();
  bindSavedCardClicks();
  initFloatingAiDrag();
  initCard3DTilt();
  syncActiveRouteTo3DGlobe();
});

window.addEventListener('tripplanner3d:ready', () => {
  syncActiveRouteTo3DGlobe();
  if (welcomeIntroPending) {
    startWelcomeCinematicIntro();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    close3DTerrainModal();
    closeItineraryDrawer();
    closeCompareModal();
    closeManageBookingModal();
    closePremiumModal();
    toggleMobileSidebar(false);
    if (floatingChatOpen) toggleFloatingAiChat(false);
  }
});
