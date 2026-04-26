// OpenRouteService integration for real road geometry
// Falls back to straight-line city polylines when API unavailable
import { getCityById } from '../data/cities.js';

const ORS_KEY = import.meta.env.VITE_ORS_API_KEY;
const ORS_URL = 'https://api.openrouteservice.org/v2/directions/driving-car/geojson';

// In-memory cache so we don't burn rate limits on the same path
const cache = new Map();

function pathKey(path) { return path.join('-'); }

function straightLineGeometry(path) {
  return {
    type: 'LineString',
    coordinates: path.map(id => getCityById(id).coords),
  };
}

export async function fetchRouteGeometry(path) {
  if (!path || path.length < 2) return null;
  const key = pathKey(path);
  if (cache.has(key)) return cache.get(key);

  // Fallback if no key
  if (!ORS_KEY) {
    const geom = straightLineGeometry(path);
    cache.set(key, { geometry: geom, source: 'straight', distance: null, duration: null });
    return cache.get(key);
  }

  // ORS limits: max 50 waypoints per request. Our paths are usually <10 cities.
  const coords = path.map(id => getCityById(id).coords);

  try {
    const res = await fetch(ORS_URL, {
      method: 'POST',
      headers: {
        'Authorization': ORS_KEY,
        'Content-Type': 'application/json',
        'Accept': 'application/geo+json',
      },
      body: JSON.stringify({
        coordinates: coords,
        instructions: false,
        geometry_simplify: false,            // full road detail (no straight-line shortcuts)
        radiuses: coords.map(() => 10000),   // 10km snap radius — handles cities slightly off-road
        continue_straight: false,
      }),
    });

    if (!res.ok) {
      console.warn('[ORS] non-OK status', res.status);
      const geom = straightLineGeometry(path);
      cache.set(key, { geometry: geom, source: 'straight-fallback', distance: null, duration: null });
      return cache.get(key);
    }

    const data = await res.json();
    const feature = data.features?.[0];
    if (!feature) {
      const geom = straightLineGeometry(path);
      cache.set(key, { geometry: geom, source: 'straight-fallback', distance: null, duration: null });
      return cache.get(key);
    }

    const result = {
      geometry: feature.geometry,
      source: 'openrouteservice',
      distance: feature.properties?.summary?.distance, // meters
      duration: feature.properties?.summary?.duration, // seconds
    };
    cache.set(key, result);
    return result;
  } catch (err) {
    console.warn('[ORS] fetch failed', err);
    const geom = straightLineGeometry(path);
    cache.set(key, { geometry: geom, source: 'straight-fallback', distance: null, duration: null });
    return cache.get(key);
  }
}

export async function fetchAllRouteGeometries(paths) {
  // Parallel fetch with rate-limit awareness (ORS allows ~40/min on free tier)
  const results = await Promise.all(paths.map(p => fetchRouteGeometry(p)));
  return results;
}
