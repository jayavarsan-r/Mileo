// Real-world geographic data for cinematic globe + life map
// All coordinates: [latitude, longitude]
// Continents are simplified polygons hand-crafted for recognizability + performance

export const continents = {
  northAmerica: [
    [72, -156], [72, -141], [71, -129], [70, -117], [70, -103],
    [70, -94], [68, -84], [63, -75], [60, -63], [55, -57],
    [49, -52], [46, -53], [44, -62], [44, -67], [40, -71],
    [38, -75], [35, -76], [31, -81], [25, -80], [25, -83],
    [29, -90], [26, -97], [21, -97], [18, -94], [15, -88],
    [13, -85], [9, -82], [8, -78], [11, -86], [16, -94],
    [19, -104], [23, -110], [28, -115], [34, -120], [40, -124],
    [48, -124], [54, -132], [58, -138], [61, -146], [60, -152],
    [56, -159], [55, -163], [60, -166], [66, -163], [70, -158],
    [72, -156]
  ],

  southAmerica: [
    [13, -72], [11, -68], [10, -62], [7, -55], [4, -52],
    [1, -50], [-2, -45], [-7, -35], [-10, -36], [-15, -39],
    [-20, -40], [-23, -42], [-26, -48], [-32, -52], [-35, -57],
    [-40, -62], [-46, -67], [-52, -69], [-55, -68], [-55, -71],
    [-50, -75], [-42, -74], [-33, -72], [-23, -71], [-18, -71],
    [-12, -77], [-5, -81], [0, -80], [3, -78], [6, -77],
    [9, -77], [11, -75], [13, -72]
  ],

  europeWest: [
    [71, 27], [70, 22], [69, 17], [67, 13], [63, 8],
    [60, 5], [58, 8], [55, 11], [54, 13], [53, 14],
    [51, 4], [50, 1], [50, -5], [50, -10], [54, -10],
    [55, -6], [58, -6], [60, -2], [61, 5], [63, 11],
    [66, 13], [68, 16], [70, 22], [71, 27]
  ],

  europeSouth: [
    [44, -9], [38, -9], [36, -6], [38, 0], [42, 3],
    [43, 7], [44, 9], [40, 9], [40, 15], [37, 15],
    [38, 16], [40, 18], [42, 20], [40, 23], [37, 23],
    [37, 27], [36, 28], [40, 28], [43, 29], [45, 33],
    [44, 37], [42, 35], [40, 32], [38, 26], [36, 23],
    [36, 14], [43, 11], [44, 4], [44, -2], [44, -9]
  ],

  africa: [
    [37, -8], [36, -2], [37, 9], [33, 11], [33, 22],
    [31, 33], [27, 34], [22, 37], [15, 39], [12, 43],
    [11, 51], [4, 52], [-1, 42], [-11, 40], [-16, 40],
    [-21, 35], [-26, 33], [-31, 30], [-34, 26], [-35, 20],
    [-33, 18], [-29, 17], [-23, 14], [-17, 12], [-12, 13],
    [-6, 12], [-3, 9], [3, 9], [4, 7], [4, 3],
    [6, 1], [6, -4], [10, -8], [11, -13], [13, -16],
    [15, -17], [20, -17], [22, -16], [25, -15], [28, -10],
    [31, -8], [33, -7], [35, -5], [37, -8]
  ],

  asiaMain: [
    [70, 50], [73, 60], [76, 78], [78, 95], [78, 105],
    [76, 116], [75, 130], [73, 142], [70, 150], [69, 158],
    [67, 168], [65, 178], [60, 168], [58, 158], [55, 156],
    [53, 158], [50, 156], [46, 144], [43, 134], [40, 130],
    [37, 130], [35, 129], [33, 126], [30, 122], [25, 121],
    [23, 117], [22, 113], [20, 110], [18, 109], [12, 109],
    [10, 105], [11, 103], [8, 102], [4, 102], [3, 100],
    [6, 96], [13, 92], [21, 90], [23, 87], [22, 80],
    [16, 80], [10, 77], [8, 78], [13, 75], [19, 72],
    [23, 68], [25, 65], [25, 60], [26, 56], [24, 53],
    [16, 53], [13, 44], [22, 38], [27, 35], [31, 33],
    [37, 35], [40, 40], [38, 47], [40, 51], [44, 50],
    [45, 47], [47, 53], [50, 51], [55, 50], [58, 52],
    [62, 50], [66, 53], [70, 50]
  ],

  indonesia: [
    [2, 95], [5, 96], [4, 102], [1, 104], [-3, 106],
    [-6, 105], [-8, 114], [-9, 124], [-8, 124], [-3, 119],
    [0, 117], [3, 114], [4, 109], [2, 102], [-1, 100],
    [-3, 102], [-6, 105], [-3, 100], [0, 98], [2, 95]
  ],

  indonesia2: [
    [-1, 131], [-3, 134], [-7, 138], [-9, 142], [-4, 141],
    [0, 137], [2, 132], [-1, 131]
  ],

  borneo: [
    [7, 117], [5, 119], [1, 120], [-3, 117], [-4, 114],
    [-2, 110], [1, 109], [4, 110], [7, 117]
  ],

  sulawesi: [
    [1, 124], [-2, 121], [-5, 122], [-4, 119], [-1, 120],
    [1, 124]
  ],

  australia: [
    [-11, 132], [-12, 137], [-12, 142], [-15, 146], [-19, 147],
    [-23, 151], [-28, 153], [-33, 152], [-37, 150], [-39, 147],
    [-39, 143], [-38, 141], [-35, 138], [-34, 136], [-32, 134],
    [-32, 130], [-32, 126], [-33, 122], [-35, 117], [-33, 115],
    [-29, 114], [-25, 113], [-22, 114], [-20, 119], [-17, 122],
    [-14, 126], [-13, 130], [-11, 132]
  ],

  greenland: [
    [83, -32], [82, -22], [80, -16], [76, -19], [70, -22],
    [66, -34], [60, -43], [60, -47], [65, -51], [70, -52],
    [76, -57], [80, -60], [82, -45], [83, -32]
  ],

  japan: [
    [45, 142], [45, 145], [43, 146], [40, 142], [38, 141],
    [35, 140], [33, 137], [33, 132], [31, 131], [33, 129],
    [34, 132], [35, 135], [38, 140], [42, 141], [45, 142]
  ],

  britishIsles: [
    [59, -3], [58, -2], [56, -1], [54, 1], [52, 2],
    [51, 1], [50, -1], [50, -5], [52, -5], [54, -3],
    [57, -5], [59, -3]
  ],

  ireland: [
    [55, -8], [55, -6], [53, -6], [52, -10], [54, -10], [55, -8]
  ],

  newZealand: [
    [-34, 173], [-37, 175], [-39, 178], [-41, 175], [-43, 173],
    [-46, 167], [-44, 168], [-39, 174], [-34, 173]
  ],

  philippines: [
    [18, 121], [16, 122], [14, 123], [10, 125], [7, 125],
    [9, 124], [10, 123], [9, 118], [13, 120], [18, 121]
  ],

  iceland: [
    [66, -14], [66, -22], [64, -23], [64, -14], [66, -14]
  ],

  madagascar: [
    [-12, 49], [-15, 50], [-20, 49], [-25, 47], [-25, 44],
    [-20, 44], [-15, 46], [-12, 49]
  ],

  sriLanka: [
    [9, 80], [9, 82], [6, 82], [6, 80], [9, 80]
  ],

  cuba: [
    [23, -82], [23, -78], [21, -75], [20, -77], [22, -82], [23, -82]
  ],
};

// Major world cities with real coordinates — global coverage
export const cities = [
  { name: 'New York', lat: 40.71, lon: -74.0 },
  { name: 'Los Angeles', lat: 34.05, lon: -118.24 },
  { name: 'San Francisco', lat: 37.77, lon: -122.42 },
  { name: 'Chicago', lat: 41.88, lon: -87.63 },
  { name: 'Toronto', lat: 43.65, lon: -79.38 },
  { name: 'Vancouver', lat: 49.28, lon: -123.12 },
  { name: 'Mexico City', lat: 19.43, lon: -99.13 },
  { name: 'Havana', lat: 23.13, lon: -82.38 },
  { name: 'Lima', lat: -12.05, lon: -77.04 },
  { name: 'Sao Paulo', lat: -23.55, lon: -46.63 },
  { name: 'Rio de Janeiro', lat: -22.91, lon: -43.17 },
  { name: 'Buenos Aires', lat: -34.61, lon: -58.38 },
  { name: 'Santiago', lat: -33.45, lon: -70.67 },
  { name: 'Bogota', lat: 4.71, lon: -74.07 },
  { name: 'Caracas', lat: 10.48, lon: -66.90 },
  { name: 'London', lat: 51.50, lon: -0.13 },
  { name: 'Paris', lat: 48.86, lon: 2.35 },
  { name: 'Berlin', lat: 52.52, lon: 13.40 },
  { name: 'Madrid', lat: 40.42, lon: -3.70 },
  { name: 'Rome', lat: 41.90, lon: 12.50 },
  { name: 'Athens', lat: 37.98, lon: 23.73 },
  { name: 'Istanbul', lat: 41.01, lon: 28.98 },
  { name: 'Moscow', lat: 55.75, lon: 37.62 },
  { name: 'Stockholm', lat: 59.33, lon: 18.07 },
  { name: 'Oslo', lat: 59.91, lon: 10.75 },
  { name: 'Reykjavik', lat: 64.13, lon: -21.94 },
  { name: 'Dublin', lat: 53.35, lon: -6.26 },
  { name: 'Amsterdam', lat: 52.37, lon: 4.90 },
  { name: 'Vienna', lat: 48.21, lon: 16.37 },
  { name: 'Prague', lat: 50.08, lon: 14.44 },
  { name: 'Lisbon', lat: 38.72, lon: -9.14 },
  { name: 'Cairo', lat: 30.04, lon: 31.24 },
  { name: 'Lagos', lat: 6.52, lon: 3.38 },
  { name: 'Nairobi', lat: -1.29, lon: 36.82 },
  { name: 'Johannesburg', lat: -26.20, lon: 28.04 },
  { name: 'Cape Town', lat: -33.92, lon: 18.42 },
  { name: 'Casablanca', lat: 33.57, lon: -7.59 },
  { name: 'Addis Ababa', lat: 9.03, lon: 38.74 },
  { name: 'Dubai', lat: 25.27, lon: 55.30 },
  { name: 'Riyadh', lat: 24.71, lon: 46.67 },
  { name: 'Tehran', lat: 35.69, lon: 51.39 },
  { name: 'Mumbai', lat: 19.07, lon: 72.87 },
  { name: 'Delhi', lat: 28.61, lon: 77.21 },
  { name: 'Bangalore', lat: 12.97, lon: 77.59 },
  { name: 'Chennai', lat: 13.08, lon: 80.27 },
  { name: 'Kolkata', lat: 22.57, lon: 88.36 },
  { name: 'Karachi', lat: 24.86, lon: 67.01 },
  { name: 'Dhaka', lat: 23.81, lon: 90.41 },
  { name: 'Bangkok', lat: 13.76, lon: 100.50 },
  { name: 'Singapore', lat: 1.35, lon: 103.82 },
  { name: 'Kuala Lumpur', lat: 3.14, lon: 101.69 },
  { name: 'Jakarta', lat: -6.21, lon: 106.85 },
  { name: 'Manila', lat: 14.60, lon: 120.98 },
  { name: 'Ho Chi Minh', lat: 10.82, lon: 106.63 },
  { name: 'Hong Kong', lat: 22.32, lon: 114.17 },
  { name: 'Taipei', lat: 25.03, lon: 121.57 },
  { name: 'Shanghai', lat: 31.23, lon: 121.47 },
  { name: 'Beijing', lat: 39.90, lon: 116.41 },
  { name: 'Seoul', lat: 37.57, lon: 126.98 },
  { name: 'Tokyo', lat: 35.68, lon: 139.69 },
  { name: 'Osaka', lat: 34.69, lon: 135.50 },
  { name: 'Sydney', lat: -33.87, lon: 151.21 },
  { name: 'Melbourne', lat: -37.81, lon: 144.96 },
  { name: 'Perth', lat: -31.95, lon: 115.86 },
  { name: 'Auckland', lat: -36.85, lon: 174.76 },
  { name: 'Honolulu', lat: 21.31, lon: -157.86 },
  { name: 'Anchorage', lat: 61.22, lon: -149.90 },
];

// Featured exploration routes — real airline-style arcs
// Format: [city1Index, city2Index]
export const flightPaths = [
  ['London', 'New York'],
  ['New York', 'Tokyo'],
  ['London', 'Singapore'],
  ['Sydney', 'Los Angeles'],
  ['Dubai', 'Bangkok'],
  ['Mumbai', 'London'],
  ['Sao Paulo', 'Lisbon'],
  ['Hong Kong', 'San Francisco'],
  ['Paris', 'Cairo'],
  ['Moscow', 'Beijing'],
  ['Chennai', 'Singapore'],
  ['Auckland', 'Dubai'],
  ['Johannesburg', 'Mumbai'],
  ['Mexico City', 'Madrid'],
  ['Istanbul', 'Tokyo'],
  ['Seoul', 'Sydney'],
];

export function getCityByName(name) {
  return cities.find(c => c.name === name);
}

// Memory pulse cities — cities that animate as "currently active"
export const pulseCityNames = [
  'Tokyo', 'New York', 'London', 'Mumbai', 'Sydney',
  'Sao Paulo', 'Cairo', 'Singapore', 'Dubai', 'Paris',
  'Moscow', 'Bangkok', 'Chennai', 'San Francisco'
];

// Chennai district data — real neighborhoods with realistic exploration %
export const chennaiDistricts = [
  { name: 'T. Nagar', pct: 92, lat: 13.04, lon: 80.23 },
  { name: 'Adyar', pct: 85, lat: 13.00, lon: 80.25 },
  { name: 'Mylapore', pct: 81, lat: 13.03, lon: 80.27 },
  { name: 'Velachery', pct: 78, lat: 12.97, lon: 80.21 },
  { name: 'Nungambakkam', pct: 71, lat: 13.06, lon: 80.24 },
  { name: 'Besant Nagar', pct: 68, lat: 12.99, lon: 80.27 },
  { name: 'Anna Nagar', pct: 55, lat: 13.08, lon: 80.21 },
  { name: 'Tambaram', pct: 41, lat: 12.92, lon: 80.13 },
  { name: 'Porur', pct: 38, lat: 13.04, lon: 80.16 },
];
