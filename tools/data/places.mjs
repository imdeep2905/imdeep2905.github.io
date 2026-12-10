// Places I've been — one row per place: [name, country, latitude, longitude].
//
// To add a place: copy a row, change it, push to master. That's it.
// - Coordinates: right-click the spot in Google Maps and click the "lat, lng" numbers to copy them.
// - Country: plain English name ("United Kingdom", "Japan", ...). New countries light up on the
//   globe automatically; the build tells you if it doesn't recognise a name.
// - Order doesn't matter much: places are grouped by country, in the order countries first appear.

export default [
  // Canada
  ['Toronto', 'Canada', 43.65, -79.38],
  ['Hamilton', 'Canada', 43.256, -79.869],
  ['Kitchener', 'Canada', 43.45, -80.49],
  ['London, ON', 'Canada', 42.98, -81.25],
  ['Niagara Falls', 'Canada', 43.09, -79.07],
  ['Kingston', 'Canada', 44.231, -76.486],
  ['Montreal', 'Canada', 45.5, -73.57],
  ['Mont-Tremblant', 'Canada', 46.21, -74.585],
  ['Quebec City', 'Canada', 46.81, -71.21],
  ['Tadoussac', 'Canada', 48.14, -69.72],
  ['Vancouver', 'Canada', 49.28, -123.12],
  ['Banff', 'Canada', 51.18, -115.57],
  ['Jasper', 'Canada', 52.873, -118.082],
  ['Calgary', 'Canada', 51.05, -114.07],
  ['Edmonton', 'Canada', 53.55, -113.49],

  // United States
  ['New York City', 'United States', 40.71, -74.01],
  ['San Francisco', 'United States', 37.77, -122.42],
  ['Seattle', 'United States', 47.61, -122.33],
  ['Las Vegas', 'United States', 36.17, -115.14],

  // India
  ['Delhi', 'India', 28.61, 77.21],
  ['Manali', 'India', 32.24, 77.19],
  ['Jaipur', 'India', 26.912, 75.787],
  ['Jaisalmer', 'India', 26.915, 70.908],
  ['Mumbai', 'India', 19.08, 72.88],
  ['Ahmedabad', 'India', 23.02, 72.57],
  ['Godhra', 'India', 22.78, 73.61],
  ['Baroda', 'India', 22.31, 73.18],

  // Southeast Asia
  ['Singapore', 'Singapore', 1.35, 103.82],
  ['Kuala Lumpur', 'Malaysia', 3.14, 101.69],
  ['Genting Highlands', 'Malaysia', 3.42, 101.79],

  // Middle East
  ['Dubai', 'United Arab Emirates', 25.2, 55.27],
];
