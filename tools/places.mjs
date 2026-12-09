// Edit this file to add places, then run `npm run build` in tools/.
// `visited` = ISO 3166-1 numeric country codes to highlight.
export const visited = { 124: 'Canada', 840: 'United States', 356: 'India', 702: 'Singapore', 458: 'Malaysia', 784: 'United Arab Emirates' };

// region: key of a view below. zoom: width (in map units, world = 960) when a place is selected.
// side: which side of the dot the label sits on.
export const places = [
  { id: 'toronto', name: 'Toronto', country: 'Canada', ll: [-79.38, 43.65], zoom: 70, side: 'r' },
  { id: 'kitchener', name: 'Kitchener', country: 'Canada', ll: [-80.49, 43.45], zoom: 20, side: 'b' },
  { id: 'niagara', name: 'Niagara Falls', country: 'Canada', ll: [-79.07, 43.09], zoom: 20, side: 'r' },
  { id: 'london', name: 'London, ON', country: 'Canada', ll: [-81.25, 42.98], zoom: 20, side: 'l' },
  { id: 'montreal', name: 'Montreal', country: 'Canada', ll: [-73.57, 45.5], zoom: 40, side: 'r' },
  { id: 'tadoussac', name: 'Tadoussac', country: 'Canada', ll: [-69.72, 48.14], zoom: 40, side: 'r' },
  { id: 'quebec', name: 'Quebec City', country: 'Canada', ll: [-71.21, 46.81], zoom: 40, side: 't' },
  { id: 'vancouver', name: 'Vancouver', country: 'Canada', ll: [-123.12, 49.28], zoom: 40, side: 'l' },
  { id: 'edmonton', name: 'Edmonton', country: 'Canada', ll: [-113.49, 53.55], zoom: 40, side: 'r' },
  { id: 'calgary', name: 'Calgary', country: 'Canada', ll: [-114.07, 51.05], zoom: 40, side: 'r' },
  { id: 'banff', name: 'Banff', country: 'Canada', ll: [-115.57, 51.18], zoom: 40, side: 'l' },
  { id: 'nyc', name: 'New York City', country: 'United States', ll: [-74.01, 40.71], zoom: 70, side: 'r' },
  { id: 'sf', name: 'San Francisco', country: 'United States', ll: [-122.42, 37.77], zoom: 70, side: 'l' },
  { id: 'seattle', name: 'Seattle', country: 'United States', ll: [-122.33, 47.61], zoom: 70, side: 'r' },
  { id: 'vegas', name: 'Las Vegas', country: 'United States', ll: [-115.14, 36.17], zoom: 70, side: 'l' },
  { id: 'delhi', name: 'Delhi', country: 'India', ll: [77.21, 28.61], zoom: 40, side: 'r' },
  { id: 'manali', name: 'Manali', country: 'India', ll: [77.19, 32.24], zoom: 30, side: 'r' },
  { id: 'mumbai', name: 'Mumbai', country: 'India', ll: [72.88, 19.08], zoom: 40, side: 'l' },
  { id: 'ahmedabad', name: 'Ahmedabad', country: 'India', ll: [72.57, 23.02], zoom: 9, side: 't' },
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
  { key: 'na', label: 'North America', fit: ['toronto', 'montreal', 'quebec', 'vancouver', 'edmonton', 'calgary', 'nyc', 'sf', 'seattle', 'vegas'], pad: 0.15, minW: 180 },
  { key: 'wc', label: 'Western Canada', fit: ['vancouver', 'edmonton', 'calgary', 'banff'], pad: 0.4, minW: 60 },
  { key: 'ec', label: 'Eastern Canada', fit: ['london', 'niagara', 'toronto', 'montreal', 'quebec', 'tadoussac'], pad: 0.4, minW: 60 },
  { key: 'in', label: 'India', fit: ['delhi', 'manali', 'mumbai', 'ahmedabad', 'godhra', 'baroda'], pad: 0.5, minW: 90 },
  { key: 'gj', label: 'Gujarat', fit: ['ahmedabad', 'godhra', 'baroda'], pad: 0.8, minW: 16 },
  { key: 'sea', label: 'Southeast Asia', fit: ['singapore', 'kl', 'genting'], pad: 0.6, minW: 60 },
  { key: 'me', label: 'Middle East', fit: ['dubai'], pad: 0, minW: 90 },
];
