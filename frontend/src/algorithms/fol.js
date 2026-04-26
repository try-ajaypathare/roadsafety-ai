// First-Order Logic Rule Engine
// 12 expert rules that fire deterministically based on edge + conditions
// Each rule returns { fired, weight, explanation } when evaluated

export const FOL_RULES = [
  {
    id: 'R1',
    name: 'Foggy Low Visibility',
    statement: 'unsafe(R) ← weather(R, fog) ∧ visibility(R, low)',
    weight: 0.85,
    fires: (e, c) => c.weather === 'fog',
    explain: 'Fog drastically reduces visibility, increasing collision risk',
  },
  {
    id: 'R2',
    name: 'Night on Ghat Road',
    statement: 'unsafe(R) ← time(R, night) ∧ terrain(R, ghat)',
    weight: 0.90,
    fires: (e, c) => c.time === 'night' && e.terrain === 'ghat',
    explain: 'Mountain roads at night combine low visibility with sharp turns',
  },
  {
    id: 'R3',
    name: 'High Accident Density',
    statement: 'unsafe(R) ← accident_density(R, X) ∧ X > 22',
    weight: 0.75,
    fires: (e) => e.accident_density > 22,
    explain: 'Historical accident frequency exceeds national average',
  },
  {
    id: 'R4',
    name: 'Rain on Slippery Surface',
    statement: 'unsafe(R) ← weather(R, rain) ∧ surface(R, fair)',
    weight: 0.70,
    fires: (e, c) => c.weather === 'rain' && e.surface_quality !== 'excellent',
    explain: 'Wet road with sub-optimal surface reduces tire grip',
  },
  {
    id: 'R5',
    name: 'Heavy Vehicle on Narrow Road',
    statement: 'unsafe(R) ← vehicle(V, truck) ∧ road_type(R, state)',
    weight: 0.65,
    fires: (e, c) => c.vehicle === 'truck' && e.road_type === 'state',
    explain: 'Trucks struggle on narrower state highways',
  },
  {
    id: 'R6',
    name: 'High-Speed Risk Zone',
    statement: 'unsafe(R) ← speed_limit(R, X) ∧ X ≥ 100 ∧ density(R, high)',
    weight: 0.80,
    fires: (e) => e.speed_limit >= 100 && e.accident_density > 18,
    explain: 'High speed limits combined with high accident density',
  },
  {
    id: 'R7',
    name: 'Peak Hour Rush',
    statement: 'unsafe(R) ← time(R, peak_hour) ∧ density(R, X) ∧ X > 15',
    weight: 0.55,
    fires: (e, c) => c.time === 'peak' && e.accident_density > 15,
    explain: 'Rush-hour traffic congestion increases collision probability',
  },
  {
    id: 'R8',
    name: 'Fog at Night',
    statement: 'unsafe(R) ← weather(R, fog) ∧ time(R, night)',
    weight: 0.95,
    fires: (e, c) => c.weather === 'fog' && c.time === 'night',
    explain: 'Combined fog + darkness creates maximum visibility hazard',
  },
  {
    id: 'R9',
    name: 'Hilly Terrain Hazard',
    statement: 'unsafe(R) ← terrain(R, hilly) ∧ fatal_pct(R, X) ∧ X > 25',
    weight: 0.70,
    fires: (e) => e.terrain === 'hilly' && e.fatal_pct > 25,
    explain: 'Hilly roads with historically high fatality rates',
  },
  {
    id: 'R10',
    name: 'Two-Wheeler in Rain',
    statement: 'unsafe(R) ← vehicle(V, bike) ∧ weather(R, rain)',
    weight: 0.85,
    fires: (e, c) => c.vehicle === 'bike' && c.weather === 'rain',
    explain: 'Two-wheelers have reduced stability on wet surfaces',
  },
  {
    id: 'R11',
    name: 'Long Distance Fatigue',
    statement: 'unsafe(R) ← distance(R, X) ∧ X > 400',
    weight: 0.50,
    fires: (e) => e.distance > 400,
    explain: 'Long segments increase driver fatigue probability',
  },
  {
    id: 'R12',
    name: 'Desert Highway at Noon',
    statement: 'unsafe(R) ← terrain(R, desert) ∧ time(R, noon)',
    weight: 0.60,
    fires: (e, c) => e.terrain === 'desert' && c.time === 'day',
    explain: 'Heat haze and glare reduce desert highway visibility',
  },
];

// Evaluate all rules for an edge under given conditions
// Returns: { score (0-1), firedRules, totalWeight }
export function evaluateFOL(edge, conditions) {
  const firedRules = [];
  let totalWeight = 0;
  let totalPossible = 0;

  for (const rule of FOL_RULES) {
    totalPossible += rule.weight;
    if (rule.fires(edge, conditions)) {
      firedRules.push(rule);
      totalWeight += rule.weight;
    }
  }

  const score = totalPossible > 0 ? totalWeight / totalPossible : 0;
  return { score, firedRules, totalWeight, totalPossible };
}

// Evaluate FOL across an entire route (path of edges)
export function evaluateFOLRoute(edges, conditions) {
  if (!edges || edges.length === 0) return { score: 0, firedRules: [], perEdge: [] };
  const perEdge = edges.map(e => ({ edge: e, ...evaluateFOL(e, conditions) }));
  const allFired = new Map();
  perEdge.forEach(p => p.firedRules.forEach(r => allFired.set(r.id, r)));
  const avgScore = perEdge.reduce((s, p) => s + p.score, 0) / perEdge.length;
  return {
    score: avgScore,
    firedRules: Array.from(allFired.values()),
    perEdge,
  };
}
