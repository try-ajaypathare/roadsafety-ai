// Browser geolocation + nearest-city helper
import { CITIES } from '../data/cities.js';
import { haversine } from '../data/highways.js';

export function getUserLocation(options = {}) {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation not supported by this browser'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({
        coords: [pos.coords.longitude, pos.coords.latitude],
        accuracy: pos.coords.accuracy,
      }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000, ...options },
    );
  });
}

export function findNearestCity(coords) {
  let best = null;
  let bestDist = Infinity;
  for (const city of CITIES) {
    const d = haversine(coords, city.coords);
    if (d < bestDist) { bestDist = d; best = city; }
  }
  return { city: best, distance: bestDist };
}

export async function detectLocationCity() {
  const loc = await getUserLocation();
  const { city, distance } = findNearestCity(loc.coords);
  return { city, distance, coords: loc.coords, accuracy: loc.accuracy };
}
