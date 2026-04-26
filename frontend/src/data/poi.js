// Points of Interest along Indian highways — hospitals, police stations, fuel stations, toll plazas
// Synthetic but realistic data based on actual major Indian medical facilities
import { CITIES, getCityById } from './cities.js';
import { HIGHWAYS } from './highways.js';

// Curated list of well-known hospitals in major Indian cities
// Names, contact info modeled on real institutions (numbers genericized for safety)
const HOSPITAL_TEMPLATES = [
  { suffix: 'AIIMS', type: 'Government Trauma Center', specialties: ['Emergency', 'Trauma', 'Cardiology'] },
  { suffix: 'Apollo Hospital', type: 'Multi-Specialty Private', specialties: ['Emergency', 'Cardiology', 'Neurology'] },
  { suffix: 'Fortis Hospital', type: 'Multi-Specialty Private', specialties: ['Emergency', 'Trauma', 'Orthopedics'] },
  { suffix: 'Max Hospital', type: 'Multi-Specialty Private', specialties: ['Emergency', 'Cardiology'] },
  { suffix: 'Civil Hospital', type: 'Government', specialties: ['Emergency', 'General'] },
  { suffix: 'Manipal Hospital', type: 'Multi-Specialty Private', specialties: ['Emergency', 'Trauma'] },
  { suffix: 'Kokilaben Hospital', type: 'Multi-Specialty Private', specialties: ['Emergency', 'Cardiology'] },
  { suffix: 'Medanta', type: 'Super-Specialty', specialties: ['Emergency', 'Trauma', 'Cardiac'] },
];

const POLICE_TEMPLATES = [
  { suffix: 'Highway Patrol Unit', jurisdiction: 'NH-traffic' },
  { suffix: 'City Police Control Room', jurisdiction: 'urban' },
  { suffix: 'Traffic Police HQ', jurisdiction: 'traffic' },
  { suffix: 'Police Station', jurisdiction: 'general' },
];

// Seeded random for reproducibility
function seedRandom(seed) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

function jitterCoord(coord, rand, magnitude = 0.05) {
  return [coord[0] + (rand() - 0.5) * magnitude, coord[1] + (rand() - 0.5) * magnitude];
}

// Generate hospitals near each city (3-5 per city for major ones, 1-2 for smaller)
function generateHospitals() {
  const rand = seedRandom(101);
  const hospitals = [];
  let id = 0;
  CITIES.forEach(c => {
    const count = c.population > 5000000 ? 5 : c.population > 1500000 ? 3 : 2;
    const usedTemplates = new Set();
    for (let i = 0; i < count; i++) {
      let tmpl;
      let tries = 0;
      do {
        tmpl = HOSPITAL_TEMPLATES[Math.floor(rand() * HOSPITAL_TEMPLATES.length)];
        tries++;
      } while (usedTemplates.has(tmpl.suffix) && tries < 5);
      usedTemplates.add(tmpl.suffix);

      hospitals.push({
        id: `H${id++}`,
        name: `${c.name} ${tmpl.suffix}`,
        type: tmpl.type,
        city_id: c.id,
        city: c.name,
        state: c.state,
        coords: jitterCoord(c.coords, rand, 0.08),
        phone: `+91-${108 + Math.floor(rand() * 100)}-${Math.floor(2000000 + rand() * 7999999)}`,
        emergency: '108',
        address: `${Math.floor(rand() * 200) + 1}, NH-bypass road, ${c.name}, ${c.state}`,
        beds: Math.floor(80 + rand() * 420),
        ambulance: rand() > 0.2,
        trauma_center: tmpl.specialties.includes('Trauma'),
        specialties: tmpl.specialties,
        rating: (3.5 + rand() * 1.5).toFixed(1),
        open_24x7: true,
      });
    }
  });
  return hospitals;
}

// Generate police stations
function generatePoliceStations() {
  const rand = seedRandom(202);
  const stations = [];
  let id = 0;
  CITIES.forEach(c => {
    const count = c.population > 5000000 ? 4 : c.population > 1500000 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const tmpl = POLICE_TEMPLATES[Math.floor(rand() * POLICE_TEMPLATES.length)];
      stations.push({
        id: `P${id++}`,
        name: `${c.name} ${tmpl.suffix}`,
        jurisdiction: tmpl.jurisdiction,
        city_id: c.id,
        city: c.name,
        state: c.state,
        coords: jitterCoord(c.coords, rand, 0.06),
        phone: `+91-100-${Math.floor(2000000 + rand() * 7999999)}`,
        emergency: '100',
        address: `Sector ${Math.floor(rand() * 30) + 1}, ${c.name}, ${c.state}`,
        response_time_min: Math.floor(8 + rand() * 12),
        open_24x7: true,
      });
    }
  });
  return stations;
}

// Generate fuel stations (along highways, density-based)
function generateFuelStations() {
  const rand = seedRandom(303);
  const stations = [];
  let id = 0;
  const brands = ['Indian Oil', 'HP Petrol Pump', 'Bharat Petroleum', 'Reliance', 'Shell'];
  HIGHWAYS.forEach(edge => {
    const from = getCityById(edge.from);
    const to = getCityById(edge.to);
    const count = Math.max(1, Math.floor(edge.distance / 80));
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const lng = from.coords[0] + (to.coords[0] - from.coords[0]) * t;
      const lat = from.coords[1] + (to.coords[1] - from.coords[1]) * t;
      const brand = brands[Math.floor(rand() * brands.length)];
      stations.push({
        id: `F${id++}`,
        name: `${brand} - ${edge.name} Km ${Math.floor(t * edge.distance)}`,
        brand,
        edge_id: edge.id,
        coords: jitterCoord([lng, lat], rand, 0.02),
        services: rand() > 0.5 ? ['Petrol', 'Diesel', 'Restroom', 'Restaurant'] : ['Petrol', 'Diesel'],
        open_24x7: rand() > 0.3,
      });
    }
  });
  return stations;
}

// Toll plazas
function generateTollPlazas() {
  const rand = seedRandom(404);
  const plazas = [];
  let id = 0;
  HIGHWAYS.filter(e => e.road_type === 'expressway' || e.road_type === 'national').forEach(edge => {
    const from = getCityById(edge.from);
    const to = getCityById(edge.to);
    // 1 toll plaza per 60-100 km on expressways/highways
    const interval = edge.road_type === 'expressway' ? 60 : 100;
    const count = Math.max(0, Math.floor(edge.distance / interval));
    for (let i = 0; i < count; i++) {
      const t = (i + 1) / (count + 1);
      const lng = from.coords[0] + (to.coords[0] - from.coords[0]) * t;
      const lat = from.coords[1] + (to.coords[1] - from.coords[1]) * t;
      plazas.push({
        id: `T${id++}`,
        name: `${edge.name} Toll Plaza`,
        highway: edge.name,
        edge_id: edge.id,
        coords: jitterCoord([lng, lat], rand, 0.01),
        rate_car: edge.road_type === 'expressway' ? Math.floor(80 + rand() * 70) : Math.floor(40 + rand() * 60),
        rate_bike: 0,
        rate_truck: edge.road_type === 'expressway' ? Math.floor(180 + rand() * 120) : Math.floor(120 + rand() * 80),
        rate_bus: edge.road_type === 'expressway' ? Math.floor(200 + rand() * 120) : Math.floor(140 + rand() * 80),
        fastag: true,
      });
    }
  });
  return plazas;
}

export const HOSPITALS = generateHospitals();
export const POLICE_STATIONS = generatePoliceStations();
export const FUEL_STATIONS = generateFuelStations();
export const TOLL_PLAZAS = generateTollPlazas();

// Helpers — find POIs near a route by computing perpendicular distance from POI
// to each route segment (city A → city B), taking the minimum.
// This filters out POIs that are far from the actual path (only city-near doesn't help —
// e.g., a hospital in a city that's just an endpoint name shouldn't show if it's 50km off-axis).

// Point-to-segment distance in km. coord/seg endpoints are [lng, lat].
function pointSegmentDistKm(p, a, b) {
  // Convert to local equirectangular projection (good enough for short segments).
  const toRad = (deg) => deg * Math.PI / 180;
  const meanLat = (a[1] + b[1]) / 2;
  const cosLat = Math.cos(toRad(meanLat));
  const ax = a[0] * cosLat, ay = a[1];
  const bx = b[0] * cosLat, by = b[1];
  const px = p[0] * cosLat, py = p[1];

  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx, cy = ay + t * dy;
  // Convert degrees back to km (1° ≈ 111 km)
  return Math.sqrt((px - cx) ** 2 + (py - cy) ** 2) * 111;
}

function distToRoutePolyline(coord, route) {
  if (!route?.path || route.path.length < 2) return Infinity;
  let minDist = Infinity;
  for (let i = 0; i < route.path.length - 1; i++) {
    const a = getCityById(route.path[i])?.coords;
    const b = getCityById(route.path[i + 1])?.coords;
    if (!a || !b) continue;
    const d = pointSegmentDistKm(coord, a, b);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

// Filter POIs strictly to those near the route polyline (default 12 km buffer).
export function getHospitalsOnRoute(route, maxDistKm = 12) {
  if (!route?.path) return [];
  return HOSPITALS.filter(h => distToRoutePolyline(h.coords, route) <= maxDistKm);
}
export function getPoliceOnRoute(route, maxDistKm = 12) {
  if (!route?.path) return [];
  return POLICE_STATIONS.filter(p => distToRoutePolyline(p.coords, route) <= maxDistKm);
}
export function getFuelStationsOnRoute(route) {
  if (!route?.edges) return [];
  const edgeIds = new Set(route.edges.map(e => e.id));
  return FUEL_STATIONS.filter(f => edgeIds.has(f.edge_id) || edgeIds.has(f.edge_id?.split('-').reverse().join('-')));
}
export function getTollPlazasOnRoute(route) {
  if (!route?.edges) return [];
  const edgeIds = new Set(route.edges.map(e => e.id));
  // Match either direction
  const altIds = new Set(route.edges.map(e => `${e.to}-${e.from}`));
  return TOLL_PLAZAS.filter(t => edgeIds.has(t.edge_id) || altIds.has(t.edge_id));
}
