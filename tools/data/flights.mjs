// Every flight taken, in order.
// To add a flight: add a row at the end of `flights` — f('FROM', 'TO', 'Airline') or
// f('FROM', 'TO', 'Airline', 'Business') — using codes from `airports`. For a new airport, add a
// line to `airports` (any short unique code works; ll = [longitude, latitude]).
export const airports = {
  AMD: { city: 'Ahmedabad', country: 'India', ll: [72.57, 23.02] },
  DEL: { city: 'Delhi', country: 'India', ll: [77.21, 28.61] },
  BOM: { city: 'Mumbai', country: 'India', ll: [72.88, 19.08] },
  BDQ: { city: 'Vadodara', country: 'India', ll: [73.18, 22.31] },
  CCU: { city: 'Kolkata', country: 'India', ll: [88.36, 22.57] },
  LON: { city: 'London', country: 'United Kingdom', ll: [-0.12, 51.5] },
  PAR: { city: 'Paris', country: 'France', ll: [2.35, 48.86] },
  DXB: { city: 'Dubai', country: 'United Arab Emirates', ll: [55.27, 25.2] },
  SIN: { city: 'Singapore', country: 'Singapore', ll: [103.82, 1.35] },
  KUL: { city: 'Kuala Lumpur', country: 'Malaysia', ll: [101.69, 3.14] },
  YYZ: { city: 'Toronto', country: 'Canada', ll: [-79.38, 43.65] },
  YUL: { city: 'Montreal', country: 'Canada', ll: [-73.57, 45.5] },
  YYC: { city: 'Calgary', country: 'Canada', ll: [-114.07, 51.05] },
  YEG: { city: 'Edmonton', country: 'Canada', ll: [-113.49, 53.55] },
  YVR: { city: 'Vancouver', country: 'Canada', ll: [-123.12, 49.28] },
  NYC: { city: 'New York City', country: 'United States', ll: [-74.01, 40.71] },
  LAS: { city: 'Las Vegas', country: 'United States', ll: [-115.14, 36.17] },
  SEA: { city: 'Seattle', country: 'United States', ll: [-122.33, 47.61] },
  SFO: { city: 'San Francisco', country: 'United States', ll: [-122.42, 37.77] },
};

const f = (from, to, airline, cabin) => ({ from, to, airline, cabin });
export const flights = [
  f('AMD', 'DEL', 'IndiGo'), f('DEL', 'AMD', 'IndiGo'), f('AMD', 'BOM', 'Vistara'),
  f('BOM', 'LON', 'British Airways'), f('LON', 'YUL', 'British Airways'),
  f('YUL', 'DXB', 'Emirates'), f('DXB', 'AMD', 'Emirates'), f('AMD', 'DXB', 'Emirates'), f('DXB', 'YUL', 'Emirates'),
  f('YYZ', 'DEL', 'Air India'), f('DEL', 'AMD', 'Air India'), f('AMD', 'DEL', 'Air India'), f('DEL', 'YYZ', 'Air India'),
  f('YYZ', 'NYC', 'American Airlines'), f('NYC', 'YYZ', 'American Airlines'),
  f('YYZ', 'YYC', 'Air Canada'), f('YYC', 'YYZ', 'Air Canada'),
  f('YYZ', 'YEG', 'Flair'), f('YEG', 'YYZ', 'Flair'),
  f('YYZ', 'PAR', 'Air France'), f('PAR', 'BOM', 'Air France'),
  f('BOM', 'AMD', 'Air India', 'Business'),
  f('AMD', 'CCU', 'IndiGo'), f('CCU', 'SIN', 'IndiGo'),
  f('KUL', 'AMD', 'AirAsia'),
  f('BDQ', 'BOM', 'Air India'), f('BOM', 'BDQ', 'Air India'),
  f('AMD', 'DEL', 'IndiGo'),
  f('DEL', 'PAR', 'Air France'), f('PAR', 'YYZ', 'Air France'),
  f('YYZ', 'LAS', 'Porter'), f('LAS', 'YYZ', 'Porter'),
  f('YYZ', 'SEA', 'Air Canada'), f('YVR', 'YYZ', 'Air Canada'),
  f('YYZ', 'SFO', 'United'), f('SFO', 'YYZ', 'Air Canada', 'Business'),
  f('YYZ', 'SFO', 'Air Canada'), f('SFO', 'YYZ', 'Air Canada'),
];
