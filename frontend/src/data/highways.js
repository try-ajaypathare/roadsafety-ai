// Highway edges between Indian cities
// Each edge represents a real or composite NH route segment
// Properties influence risk calculations: distance, road_type, terrain, accident_density
import { CITIES } from './cities.js';

// Haversine distance helper (km)
export function haversine(c1, c2) {
  const [lng1, lat1] = c1;
  const [lng2, lat2] = c2;
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

// Highway edges — modelled on real Indian NH network
// road_type: expressway | national | state
// terrain: plains | hilly | ghat | desert | coastal
// accident_density: per 100km annual (synthetic but realistic — based on MoRTH patterns)
const RAW_EDGES = [
  // NH-44 (North-South corridor: Srinagar → Kanyakumari spine)
  ['DEL', 'CHD', 'NH-44', 'expressway', 'plains', 12],
  ['CHD', 'AMR', 'NH-3', 'national', 'plains', 18],
  ['CHD', 'LUD', 'NH-5', 'national', 'plains', 15],
  ['LUD', 'AMR', 'NH-3', 'national', 'plains', 14],
  ['DEL', 'AGR', 'Yamuna Expressway', 'expressway', 'plains', 8],
  ['AGR', 'GWA', 'NH-44', 'national', 'plains', 22],
  ['GWA', 'JBP', 'NH-44', 'national', 'plains', 28],
  ['JBP', 'NAG', 'NH-44', 'national', 'plains', 30],
  ['NAG', 'HYD', 'NH-44', 'national', 'plains', 26],
  ['HYD', 'BLR', 'NH-44', 'national', 'plains', 24],
  ['BLR', 'MYS', 'NH-275', 'national', 'plains', 18],
  ['BLR', 'COI', 'NH-948', 'national', 'hilly', 32],
  ['COI', 'MAD', 'NH-83', 'national', 'plains', 20],
  ['MAD', 'CHE', 'NH-38', 'national', 'plains', 22],

  // NH-48 (Delhi-Mumbai via Jaipur)
  ['DEL', 'JAI', 'NH-48', 'expressway', 'plains', 10],
  ['JAI', 'AHM', 'NH-48', 'national', 'plains', 24],
  ['AHM', 'VAD', 'NH-48', 'expressway', 'plains', 12],
  ['VAD', 'SUR', 'NH-48', 'national', 'plains', 18],
  ['SUR', 'MUM', 'NH-48', 'national', 'plains', 28],
  ['MUM', 'PUN', 'Mumbai-Pune Expressway', 'expressway', 'ghat', 22],
  ['PUN', 'BLR', 'NH-48', 'national', 'plains', 30],
  ['JAI', 'KOT', 'NH-52', 'national', 'plains', 16],
  ['KOT', 'IND', 'NH-52', 'national', 'plains', 20],
  ['IND', 'BHO', 'NH-52', 'national', 'plains', 14],
  ['BHO', 'NAG', 'NH-44', 'national', 'plains', 22],
  ['JAI', 'JOD', 'NH-62', 'national', 'desert', 14],

  // NH-19 (Delhi-Kolkata Grand Trunk)
  ['DEL', 'AGR', 'NH-19', 'national', 'plains', 16],
  ['AGR', 'KNP', 'NH-19', 'national', 'plains', 24],
  ['KNP', 'LKO', 'NH-27', 'national', 'plains', 18],
  ['KNP', 'ALL', 'NH-19', 'national', 'plains', 20],
  ['ALL', 'VAR', 'NH-19', 'national', 'plains', 22],
  ['VAR', 'PAT', 'NH-19', 'national', 'plains', 26],
  ['PAT', 'KOL', 'NH-19', 'national', 'plains', 30],
  ['LKO', 'VAR', 'NH-31', 'national', 'plains', 20],
  ['LKO', 'AGR', 'Agra-Lucknow Expressway', 'expressway', 'plains', 9],
  ['LKO', 'KNP', 'NH-27', 'national', 'plains', 16],

  // NH-27 (East-West: Porbandar to Silchar)
  ['AHM', 'IND', 'NH-47', 'national', 'plains', 22],
  ['NAG', 'RAI', 'NH-53', 'national', 'plains', 24],
  ['RAI', 'JBP', 'NH-30', 'national', 'plains', 26],
  ['RAI', 'BHU', 'NH-53', 'national', 'plains', 30],

  // NH-16 (Chennai-Kolkata coastal)
  ['CHE', 'VIJ', 'NH-16', 'national', 'coastal', 24],
  ['VIJ', 'HYD', 'NH-65', 'national', 'plains', 22],
  ['VIJ', 'BHU', 'NH-16', 'national', 'coastal', 28],
  ['BHU', 'KOL', 'NH-16', 'national', 'coastal', 26],
  ['CHE', 'TIR', 'NH-716', 'national', 'plains', 20],
  ['TIR', 'BLR', 'NH-69', 'national', 'plains', 22],

  // East India connections
  ['KOL', 'JAM', 'NH-2', 'national', 'plains', 24],
  ['JAM', 'RAN', 'NH-33', 'national', 'hilly', 28],
  ['RAN', 'PAT', 'NH-33', 'national', 'hilly', 32],
  ['KOL', 'GUW', 'NH-27', 'national', 'plains', 30],
  ['PAT', 'GUW', 'NH-27', 'national', 'plains', 30],

  // North India hill connections
  ['DEL', 'DEH', 'NH-334', 'national', 'hilly', 22],
  ['DEL', 'MEE', 'NH-334', 'national', 'plains', 14],
  ['MEE', 'LKO', 'NH-334', 'national', 'plains', 18],

  // Maharashtra cluster
  ['MUM', 'NSK', 'NH-160', 'national', 'ghat', 26],
  ['NSK', 'PUN', 'NH-50', 'national', 'hilly', 22],
  ['NSK', 'NAG', 'NH-44', 'national', 'plains', 24],
  ['PUN', 'HYD', 'NH-65', 'national', 'plains', 26],

  // Gujarat-Rajasthan
  ['AHM', 'JOD', 'NH-62', 'national', 'desert', 18],
  ['VAD', 'IND', 'NH-47', 'national', 'plains', 22],
];

// Build edges with computed distances and risk metadata
export const HIGHWAYS = RAW_EDGES.map(([fromId, toId, name, type, terrain, density]) => {
  const from = CITIES.find(c => c.id === fromId);
  const to = CITIES.find(c => c.id === toId);
  if (!from || !to) return null;
  const distance = haversine(from.coords, to.coords);
  // synthetic accident count: density * distance/100 * yearly factor
  const annualAccidents = Math.round(density * distance / 100 * (1 + Math.sin(distance) * 0.2));
  return {
    id: `${fromId}-${toId}`,
    from: fromId,
    to: toId,
    name,
    distance,
    road_type: type,
    terrain,
    accident_density: density,
    annual_accidents: annualAccidents,
    fatal_pct: Math.round(20 + (terrain === 'ghat' ? 18 : terrain === 'hilly' ? 12 : 5)),
    speed_limit: type === 'expressway' ? 120 : type === 'national' ? 100 : 80,
    surface_quality: type === 'expressway' ? 'excellent' : type === 'national' ? 'good' : 'fair',
  };
}).filter(Boolean);

// Build adjacency list for graph algorithms
export function buildAdjacency() {
  const adj = {};
  CITIES.forEach(c => { adj[c.id] = []; });
  HIGHWAYS.forEach(e => {
    adj[e.from].push({ to: e.to, edge: e });
    adj[e.to].push({ to: e.from, edge: e }); // undirected
  });
  return adj;
}

export const ADJACENCY = buildAdjacency();
