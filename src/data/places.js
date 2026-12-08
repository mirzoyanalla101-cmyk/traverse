// Every place on the Cordal Way is invented. Coordinates sit in the
// Cantabrian Mountains of northern Spain so the projection maths is real,
// but no village, hut or path here exists. See ASSETS.md.

// The 21 stage ends, west to east, then north to the sea.
export const ends = [
  { id: 'valdeorna', name: 'Valdeorna', lat: 42.982, lon: -6.742, kind: 'town', rail: true },
  { id: 'branavieja', name: 'Brañavieja', lat: 43.018, lon: -6.628, kind: 'village' },
  { id: 'cuetu-llano', name: 'Cuetu Llano', lat: 42.996, lon: -6.509, kind: 'village', bus: true },
  { id: 'santolaya', name: 'Santolaya', lat: 43.031, lon: -6.394, kind: 'village', bus: true },
  { id: 'llamas', name: 'Llamas del Puerto', lat: 43.004, lon: -6.276, kind: 'village' },
  { id: 'pandiello', name: 'Pandiello', lat: 43.037, lon: -6.161, kind: 'town', bus: true },
  { id: 'vegaredonda', name: 'Vegaredonda hut', lat: 43.011, lon: -6.043, kind: 'hut' },
  { id: 'collada-fonte', name: 'Collada Fonte', lat: 42.987, lon: -5.926, kind: 'village' },
  { id: 'rubiales', name: 'Rubiales', lat: 43.019, lon: -5.808, kind: 'village', bus: true },
  { id: 'penaxuntas', name: 'Peñaxuntas hut', lat: 42.996, lon: -5.692, kind: 'hut' },
  { id: 'cordal-hut', name: 'Cordal hut', lat: 43.008, lon: -5.574, kind: 'hut' },
  { id: 'majada-brava', name: 'Majada Brava', lat: 42.983, lon: -5.457, kind: 'hamlet' },
  { id: 'corigos', name: 'Corigos', lat: 43.012, lon: -5.339, kind: 'village' },
  { id: 'viadangos', name: 'Viadangos', lat: 43.041, lon: -5.224, kind: 'village', bus: true },
  { id: 'ribadosa', name: 'Ribadosa', lat: 43.017, lon: -5.106, kind: 'town', bus: true },
  { id: 'les-bories', name: 'Les Bories', lat: 43.048, lon: -4.989, kind: 'village', bus: true },
  { id: 'pontigo', name: 'Pontigo', lat: 43.026, lon: -4.872, kind: 'village', bus: true },
  { id: 'tresvada', name: 'Tresvada', lat: 43.061, lon: -4.756, kind: 'village' },
  { id: 'arenalba', name: 'Arenalba', lat: 43.152, lon: -4.668, kind: 'town', bus: true },
  { id: 'sellanes', name: 'Sellanes', lat: 43.262, lon: -4.581, kind: 'village', bus: true },
  { id: 'llanavar', name: 'Porto Llanavar', lat: 43.394, lon: -4.487, kind: 'town', rail: true },
];

// Villages off the route, labelled for orientation only.
export const villages = [
  { id: 'teixeira', name: 'Teixeira', lat: 43.052, lon: -6.690 },
  { id: 'orria', name: 'Orria', lat: 42.958, lon: -6.452 },
  { id: 'fresnedo', name: 'Fresnedo', lat: 43.071, lon: -6.214 },
  { id: 'cabanaquinta', name: 'Cabañaquinta', lat: 42.951, lon: -5.995 },
  { id: 'soto', name: 'Soto de la Vega', lat: 42.952, lon: -5.540 },
  { id: 'bimenes', name: 'Bimenes', lat: 43.078, lon: -5.290 },
  { id: 'carrea', name: 'Carrea', lat: 42.985, lon: -5.040 },
  { id: 'espinaredo', name: 'Espinaredo', lat: 43.095, lon: -4.900 },
  { id: 'loroñe', name: 'Loroñe', lat: 43.120, lon: -4.760 },
  { id: 'vidiaga', name: 'Vidiaga', lat: 43.300, lon: -4.620 },
];

export const peaks = [
  { id: 'xuntas', name: 'Peña Xuntas', lat: 42.978, lon: -5.655 },
  { id: 'cuernu', name: 'El Cuernu', lat: 43.026, lon: -5.520 },
  { id: 'tiatordos', name: 'Tiaordos', lat: 42.962, lon: -5.610 },
  { id: 'mampodre', name: 'Mapodre', lat: 43.030, lon: -5.390 },
  { id: 'pienzu', name: 'Pienzu', lat: 43.200, lon: -4.700 },
];
