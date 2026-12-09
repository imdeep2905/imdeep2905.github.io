// Places I've been. Add a row (and its country to `visited` if new), commit to master, and the
// site rebuilds itself. ll = [longitude, latitude].
// `visited` = ISO 3166-1 numeric code -> country name; those countries are highlighted on the globe.
export const visited = { 124: 'Canada', 840: 'United States', 356: 'India', 702: 'Singapore', 458: 'Malaysia', 784: 'United Arab Emirates' };

export const places = [
  { id: 'toronto', name: 'Toronto', country: 'Canada', ll: [-79.38, 43.65] },
  { id: 'kitchener', name: 'Kitchener', country: 'Canada', ll: [-80.49, 43.45] },
  { id: 'niagara', name: 'Niagara Falls', country: 'Canada', ll: [-79.07, 43.09] },
  { id: 'london-on', name: 'London, ON', country: 'Canada', ll: [-81.25, 42.98] },
  { id: 'montreal', name: 'Montreal', country: 'Canada', ll: [-73.57, 45.5] },
  { id: 'tadoussac', name: 'Tadoussac', country: 'Canada', ll: [-69.72, 48.14] },
  { id: 'quebec', name: 'Quebec City', country: 'Canada', ll: [-71.21, 46.81] },
  { id: 'vancouver', name: 'Vancouver', country: 'Canada', ll: [-123.12, 49.28] },
  { id: 'edmonton', name: 'Edmonton', country: 'Canada', ll: [-113.49, 53.55] },
  { id: 'calgary', name: 'Calgary', country: 'Canada', ll: [-114.07, 51.05] },
  { id: 'banff', name: 'Banff', country: 'Canada', ll: [-115.57, 51.18] },
  { id: 'nyc', name: 'New York City', country: 'United States', ll: [-74.01, 40.71] },
  { id: 'sf', name: 'San Francisco', country: 'United States', ll: [-122.42, 37.77] },
  { id: 'seattle', name: 'Seattle', country: 'United States', ll: [-122.33, 47.61] },
  { id: 'vegas', name: 'Las Vegas', country: 'United States', ll: [-115.14, 36.17] },
  { id: 'delhi', name: 'Delhi', country: 'India', ll: [77.21, 28.61] },
  { id: 'manali', name: 'Manali', country: 'India', ll: [77.19, 32.24] },
  { id: 'mumbai', name: 'Mumbai', country: 'India', ll: [72.88, 19.08] },
  { id: 'ahmedabad', name: 'Ahmedabad', country: 'India', ll: [72.57, 23.02] },
  { id: 'godhra', name: 'Godhra', country: 'India', ll: [73.61, 22.78] },
  { id: 'baroda', name: 'Baroda', country: 'India', ll: [73.18, 22.31] },
  { id: 'singapore', name: 'Singapore', country: 'Singapore', ll: [103.82, 1.35] },
  { id: 'kl', name: 'Kuala Lumpur', country: 'Malaysia', ll: [101.69, 3.14] },
  { id: 'genting', name: 'Genting Highlands', country: 'Malaysia', ll: [101.79, 3.42] },
  { id: 'dubai', name: 'Dubai', country: 'United Arab Emirates', ll: [55.27, 25.2] },
];
