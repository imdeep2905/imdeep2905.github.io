// Edit this file to add places, then run `npm run build` in tools/.
// `visited` = ISO 3166-1 numeric country codes to highlight.
export const visited = { 124: 'Canada', 840: 'United States', 356: 'India', 702: 'Singapore', 458: 'Malaysia', 784: 'United Arab Emirates' };

// region: key of a view below. zoom: width (in map units, world = 960) when a place is selected.
// side: which side of the dot the label sits on.
export const places = [
  { id: 'toronto', name: 'Toronto', country: 'Canada', ll: [-79.38, 43.65], zoom: 70, side: 'r' },
  { id: 'nyc', name: 'New York City', country: 'United States', ll: [-74.01, 40.71], zoom: 70, side: 'r' },
  { id: 'sf', name: 'San Francisco', country: 'United States', ll: [-122.42, 37.77], zoom: 70, side: 'l' },
  { id: 'seattle', name: 'Seattle', country: 'United States', ll: [-122.33, 47.61], zoom: 70, side: 'l' },
  { id: 'delhi', name: 'Delhi', country: 'India', ll: [77.21, 28.61], zoom: 40, side: 'r' },
  { id: 'mumbai', name: 'Mumbai', country: 'India', ll: [72.88, 19.08], zoom: 40, side: 'l' },
  { id: 'godhra', name: 'Godhra', country: 'India', ll: [73.61, 22.78], zoom: 9, side: 'r' },
  { id: 'baroda', name: 'Baroda', country: 'India', ll: [73.18, 22.31], zoom: 9, side: 'l' },
  { id: 'singapore', name: 'Singapore', country: 'Singapore', ll: [103.82, 1.35], zoom: 30, side: 'r' },
  { id: 'kl', name: 'Kuala Lumpur', country: 'Malaysia', ll: [101.69, 3.14], zoom: 14, side: 'l' },
  { id: 'genting', name: 'Genting Highlands', country: 'Malaysia', ll: [101.79, 3.42], zoom: 14, side: 'r' },
  { id: 'dubai', name: 'Dubai', country: 'United Arab Emirates', ll: [55.27, 25.2], zoom: 30, side: 'r' },
];

// Camera presets. `fit` = place ids to frame, pad = breathing room, minW = max zoom-in.
export const views = [
  { key: 'world', label: 'World' },
  { key: 'na', label: 'North America', fit: ['toronto', 'nyc', 'sf', 'seattle'], pad: 0.5, minW: 180 },
  { key: 'in', label: 'India', fit: ['delhi', 'mumbai', 'godhra', 'baroda'], pad: 0.5, minW: 90 },
  { key: 'gj', label: 'Gujarat', fit: ['godhra', 'baroda'], pad: 1.2, minW: 16 },
  { key: 'sea', label: 'Southeast Asia', fit: ['singapore', 'kl', 'genting'], pad: 0.6, minW: 60 },
  { key: 'me', label: 'Middle East', fit: ['dubai'], pad: 0, minW: 90 },
];
