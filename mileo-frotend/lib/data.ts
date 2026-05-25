export const riderData = {
  name: "jaya varsan",
  initial: "J",
  since: "May 2026",
  isLive: true,
  currentTrip: "Saudi Arabia",
  streakDays: 4,
  countriesVisited: 1,
  kmCovered: 11,
  trips: 2,
  streak: 4,
};

export const statsData = {
  territoryPct: 0.6,
  district: "Mayiladuthurai",
  newPlaces: 3,
  lastRideDaysAgo: 2,
  totalKm: 11,
  totalTime: "1d 16h",
  trips: 2,
  countries: 1,
  furthestPlace: "Saudi Arabia",
  furthestKm: 2400,
  totalSeconds: 99818, // 1d 16h 43m 38s
};

export const tripsData = [
  {
    id: 1,
    name: "Saudi Arabia",
    date: "May 2026",
    status: "live" as const,
    days: "2/3",
    km: 11,
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=220&fit=crop",
  },
  {
    id: 2,
    name: "A new adventure",
    date: "July 2026",
    status: "planned" as const,
    days: 0,
    km: 0,
    image:
      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=220&fit=crop",
  },
  {
    id: 3,
    name: "Chennai ride",
    date: "April 2026",
    status: "completed" as const,
    days: 1,
    km: 8,
    image:
      "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400&h=220&fit=crop",
  },
];

export const routeCoordinates = [
  [79.62, 11.095],
  [79.63, 11.102],
  [79.642, 11.108],
  [79.651, 11.103],
  [79.658, 11.097],
];

export const mapCenter: [number, number] = [79.6365, 11.1036];

export const badges = [
  {
    id: "first-ride",
    name: "first ride",
    icon: "🏁",
    unlocked: true,
  },
  {
    id: "traveller",
    name: "traveller",
    icon: "✈️",
    unlocked: true,
  },
  {
    id: "100km",
    name: "100 km",
    icon: "🚴",
    unlocked: false,
    progress: "ride 89 km more",
  },
  {
    id: "district-explorer",
    name: "district explorer",
    icon: "🗺️",
    unlocked: false,
    progress: "cover 5% of district",
  },
  {
    id: "7day-streak",
    name: "7 day streak",
    icon: "🔥",
    unlocked: false,
    progress: "ride 3 more days in a row",
  },
];

// Explore Screen Data
export const rideWorthyPlaces = [
  {
    id: 1,
    name: "Kollidam River Valley",
    distance: "8 km away",
    difficulty: "Moderate",
    season: "Best in Jan-Mar",
    color: "from-amber-100 to-orange-50",
  },
  {
    id: 2,
    name: "Mayiladuthurai Temple Trail",
    distance: "2 km away",
    difficulty: "Easy",
    season: "Year-round",
    color: "from-purple-100 to-pink-50",
  },
  {
    id: 3,
    name: "Coastal Backroads",
    distance: "15 km away",
    difficulty: "Hard",
    season: "Nov-Feb",
    color: "from-cyan-100 to-blue-50",
  },
  {
    id: 4,
    name: "Village Loop",
    distance: "5 km away",
    difficulty: "Easy",
    season: "Year-round",
    color: "from-green-100 to-emerald-50",
  },
  {
    id: 5,
    name: "Mountain Ascent",
    distance: "22 km away",
    difficulty: "Hard",
    season: "Jun-Sep",
    color: "from-slate-100 to-gray-50",
  },
  {
    id: 6,
    name: "Desert Ridge",
    distance: "28 km away",
    difficulty: "Very Hard",
    season: "Oct-Mar",
    color: "from-yellow-100 to-lime-50",
  },
];

export const unchartedAreas = [
  {
    id: 1,
    district: "Tiruvannamalai",
    distance: "45 km",
    km: 250,
  },
  {
    id: 2,
    district: "Kanchipuram",
    distance: "65 km",
    km: 180,
  },
  {
    id: 3,
    district: "Villupuram",
    distance: "40 km",
    km: 220,
  },
  {
    id: 4,
    district: "Ariyalur",
    distance: "55 km",
    km: 160,
  },
];

export const popularPlaces = [
  {
    id: 1,
    name: "Vedaranyam Salt Marsh",
    rides: "1.2K",
    color: "from-blue-100 to-cyan-50",
  },
  {
    id: 2,
    name: "Chidambaram Temple Circle",
    rides: "890",
    color: "from-orange-100 to-red-50",
  },
  {
    id: 3,
    name: "Karaikal Beach Loop",
    rides: "756",
    color: "from-green-100 to-teal-50",
  },
];

// Map Screen Data
export const mapMarkers = [
  {
    id: 1,
    lat: 11.1034,
    lng: 79.6365,
    type: "fuel",
    name: "Fuel Stop",
  },
  {
    id: 2,
    lat: 11.095,
    lng: 79.62,
    type: "viewpoint",
    name: "Scenic Viewpoint",
  },
  {
    id: 3,
    lat: 11.108,
    lng: 79.642,
    type: "stay",
    name: "Overnight Stay",
  },
];
