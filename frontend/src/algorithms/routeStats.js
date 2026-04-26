// Detailed per-route statistics aggregator
// Combines edge data + hotspots + POIs + risk to produce rich route insights
import { HOTSPOTS, getHotspotsOnRoute } from '../data/hotspots.js';
import { CITIES, getCityById } from '../data/cities.js';
import {
  getHospitalsOnRoute, getPoliceOnRoute,
  getFuelStationsOnRoute, getTollPlazasOnRoute,
} from '../data/poi.js';

// Vehicle-specific calculation parameters (realistic Indian values)
const VEHICLE_PROFILE = {
  car:   { mileage: 16, fuel: 'petrol', tollKey: 'rate_car',   tollMultiplier: 1.0 },
  bike:  { mileage: 45, fuel: 'petrol', tollKey: 'rate_bike',  tollMultiplier: 1.0 },
  truck: { mileage: 6,  fuel: 'diesel', tollKey: 'rate_truck', tollMultiplier: 1.0 },
  bus:   { mileage: 5,  fuel: 'diesel', tollKey: 'rate_bus',   tollMultiplier: 1.0 },
};

const FUEL_PRICE = { petrol: 105, diesel: 92 };

export function computeRouteStats(route, riskAnalysis, conditions = {}) {
  if (!route || !route.edges) return null;

  const edges = route.edges;
  const totalDistance = edges.reduce((s, e) => s + e.distance, 0);
  const totalAccidents = edges.reduce((s, e) => s + e.annual_accidents, 0);
  const avgFatalPct = edges.reduce((s, e) => s + e.fatal_pct, 0) / edges.length;
  const totalFatalities = Math.round(totalAccidents * avgFatalPct / 100);

  const routeHotspots = getHotspotsOnRoute(route);
  const fatalHotspots = routeHotspots.filter(h => h.severity === 'Fatal').length;
  const seriousHotspots = routeHotspots.filter(h => h.severity === 'Serious').length;
  const minorHotspots = routeHotspots.filter(h => h.severity === 'Minor').length;

  // Real POIs (with full details)
  const hospitals = getHospitalsOnRoute(route);
  const police = getPoliceOnRoute(route);
  const fuelStations = getFuelStationsOnRoute(route);
  const tollPlazas = getTollPlazasOnRoute(route);

  // Toll calculation per vehicle type
  const vehicle = conditions.vehicle || 'car';
  const profile = VEHICLE_PROFILE[vehicle] || VEHICLE_PROFILE.car;
  const totalToll = tollPlazas.reduce((s, t) => s + (t[profile.tollKey] || 0), 0);

  // Fuel cost
  const fuelLiters = totalDistance / profile.mileage;
  const fuelCost = Math.round(fuelLiters * FUEL_PRICE[profile.fuel]);

  // Other estimated costs
  const driverHours = totalDistance / 80;
  const restMealCost = vehicle === 'bike' ? Math.round(driverHours * 80) : Math.round(driverHours * 120);
  const totalTripCost = totalToll + fuelCost + restMealCost;

  // Terrain breakdown (% of distance)
  const terrainCount = {};
  const roadTypeCount = {};
  edges.forEach(e => {
    terrainCount[e.terrain] = (terrainCount[e.terrain] || 0) + e.distance;
    roadTypeCount[e.road_type] = (roadTypeCount[e.road_type] || 0) + e.distance;
  });
  const terrainPct = Object.entries(terrainCount).map(([k, v]) => ({
    name: k, pct: Math.round(v / totalDistance * 100), distance: v,
  })).sort((a, b) => b.pct - a.pct);
  const roadTypePct = Object.entries(roadTypeCount).map(([k, v]) => ({
    name: k, pct: Math.round(v / totalDistance * 100), distance: v,
  })).sort((a, b) => b.pct - a.pct);

  const causeCount = {};
  routeHotspots.forEach(h => {
    causeCount[h.cause] = (causeCount[h.cause] || 0) + h.accident_count;
  });
  const topCauses = Object.entries(causeCount)
    .map(([cause, count]) => ({ cause, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  // Per-segment breakdown
  const segments = [];
  if (riskAnalysis?.perEdge) {
    riskAnalysis.perEdge.forEach(p => {
      const fromCity = getCityById(p.edge.from);
      const toCity = getCityById(p.edge.to);
      segments.push({
        from: fromCity.name,
        to: toCity.name,
        fromId: p.edge.from,
        toId: p.edge.to,
        distance: p.edge.distance,
        highway: p.edge.name,
        terrain: p.edge.terrain,
        road_type: p.edge.road_type,
        accidents: p.edge.annual_accidents,
        risk_score: p.score,
        classification: p.classification,
        fromCoords: fromCity.coords,
        toCoords: toCity.coords,
      });
    });
  }

  const riskiestSegment = segments.reduce((max, s) =>
    !max || s.risk_score > max.risk_score ? s : max, null);

  return {
    totalDistance,
    totalAccidents,
    totalFatalities,
    avgFatalPct: Math.round(avgFatalPct),
    blackspots: routeHotspots.length,
    fatalHotspots,
    seriousHotspots,
    minorHotspots,
    terrainPct,
    roadTypePct,
    topCauses,
    segments,
    riskiestSegment,
    routeHotspots,
    citiesCount: route.path.length,

    // Real POI data
    hospitals,
    police,
    fuelStations,
    tollPlazas,
    hospitalsNearby: hospitals.length,
    policeStationsNearby: police.length,

    // Cost breakdown
    totalToll,
    fuelCost,
    fuelLiters: Math.round(fuelLiters * 10) / 10,
    fuelType: profile.fuel,
    restMealCost,
    totalTripCost,
    vehicle,
    driverHours: Math.round(driverHours * 10) / 10,
  };
}
