// Risk Fusion Engine
// Combines: FOL rules (deterministic) + Bayesian (probabilistic) + ML feature score
// Output: 0-100 safety score with classification (LOW / MODERATE / HIGH / EXTREME)
import { evaluateFOL, evaluateFOLRoute } from './fol.js';
import { inferAccidentProbability, inferRouteProbability } from './bayesian.js';

// ML-style feature scoring (simulated trained Random Forest weights)
// In production this would be loaded from a trained sklearn model
const ML_WEIGHTS = {
  accident_density: 0.030,
  fatal_pct: 0.012,
  distance_per_100km: 0.020,
  ghat_terrain: 0.150,
  hilly_terrain: 0.080,
  state_road: 0.100,
  night: 0.120,
  fog: 0.180,
  rain: 0.090,
  bike: 0.110,
  truck: 0.060,
};

function mlScore(edge, conditions) {
  let s = 0;
  s += edge.accident_density * ML_WEIGHTS.accident_density;
  s += edge.fatal_pct * ML_WEIGHTS.fatal_pct;
  s += (edge.distance / 100) * ML_WEIGHTS.distance_per_100km;
  if (edge.terrain === 'ghat') s += ML_WEIGHTS.ghat_terrain;
  if (edge.terrain === 'hilly') s += ML_WEIGHTS.hilly_terrain;
  if (edge.road_type === 'state') s += ML_WEIGHTS.state_road;
  if (conditions.time === 'night') s += ML_WEIGHTS.night;
  if (conditions.weather === 'fog') s += ML_WEIGHTS.fog;
  if (conditions.weather === 'rain') s += ML_WEIGHTS.rain;
  if (conditions.vehicle === 'bike') s += ML_WEIGHTS.bike;
  if (conditions.vehicle === 'truck') s += ML_WEIGHTS.truck;
  return Math.min(s, 1);
}

// Default fusion weights (can be overridden by user in UI)
export const DEFAULT_FUSION = {
  fol: 0.35,
  bayesian: 0.40,
  ml: 0.25,
};

// Classify risk score
export function classifyRisk(score) {
  if (score < 0.25) return { level: 'LOW', color: '#10B981', bg: '#D1FAE5' };
  if (score < 0.50) return { level: 'MODERATE', color: '#F59E0B', bg: '#FEF3C7' };
  if (score < 0.75) return { level: 'HIGH', color: '#EF4444', bg: '#FEE2E2' };
  return { level: 'EXTREME', color: '#991B1B', bg: '#FECACA' };
}

// Compute risk for a single edge
export function computeEdgeRisk(edge, conditions, fusion = DEFAULT_FUSION) {
  const fol = evaluateFOL(edge, conditions);
  const bayes = inferAccidentProbability(edge, conditions);
  const ml = mlScore(edge, conditions);

  const fused = fusion.fol * fol.score + fusion.bayesian * bayes.probability + fusion.ml * ml;
  const classification = classifyRisk(fused);

  return {
    edge,
    score: fused,
    safety_score: Math.round((1 - fused) * 100),
    classification,
    components: {
      fol: { score: fol.score, weight: fusion.fol },
      bayesian: { score: bayes.probability, weight: fusion.bayesian },
      ml: { score: ml, weight: fusion.ml },
    },
    fol,
    bayes,
    ml,
  };
}

// Compute risk for entire route
export function computeRouteRisk(route, conditions, fusion = DEFAULT_FUSION) {
  if (!route || !route.edges || route.edges.length === 0) {
    return { score: 0, safety_score: 100, classification: classifyRisk(0), perEdge: [] };
  }

  const perEdge = route.edges.map(e => computeEdgeRisk(e, conditions, fusion));

  // Route risk = weighted by distance
  const totalDist = route.edges.reduce((s, e) => s + e.distance, 0);
  const fusedScore = perEdge.reduce((s, p) => s + p.score * p.edge.distance, 0) / totalDist;

  const folOverall = evaluateFOLRoute(route.edges, conditions);
  const bayesOverall = inferRouteProbability(route.edges, conditions);
  const mlOverall = perEdge.reduce((s, p) => s + p.ml * p.edge.distance, 0) / totalDist;

  const classification = classifyRisk(fusedScore);

  // Top contributing factors (for explainability)
  const topRules = folOverall.firedRules
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3);

  const topFactors = bayesOverall.factors.slice(0, 3);

  return {
    route,
    score: fusedScore,
    safety_score: Math.round((1 - fusedScore) * 100),
    classification,
    perEdge,
    components: {
      fol: { score: folOverall.score, weight: fusion.fol, firedRules: folOverall.firedRules },
      bayesian: { score: bayesOverall.probability, weight: fusion.bayesian, factors: bayesOverall.factors },
      ml: { score: mlOverall, weight: fusion.ml },
    },
    explanation: {
      topRules,
      topFactors,
      summary: buildSummary(classification, topRules, topFactors),
    },
  };
}

function buildSummary(cls, rules, factors) {
  const parts = [];
  parts.push(`Risk classified as ${cls.level} based on hybrid analysis.`);
  if (rules.length > 0) {
    parts.push(`${rules.length} expert rule(s) fired, including: ${rules.map(r => r.name).join(', ')}.`);
  }
  if (factors.length > 0) {
    parts.push(`Top probabilistic factors: ${factors.slice(0, 2).map(f => `${f.feature}=${f.value}`).join(', ')}.`);
  }
  return parts.join(' ');
}

// Risk function for safest-route algorithm
export function makeRiskFn(conditions) {
  return (edge) => {
    const r = computeEdgeRisk(edge, conditions);
    return r.score * 100;
  };
}
