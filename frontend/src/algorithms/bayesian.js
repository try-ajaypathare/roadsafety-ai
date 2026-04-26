// Bayesian Network for accident probability
// Nodes: Weather, Time, Vehicle, RoadType, Terrain → Accident
// P(Accident | Evidence) computed via naive Bayes for transparency + speed

// Conditional probability tables (CPTs) — derived from realistic priors
// P(Accident | Evidence_i) for each evidence value
const CPT = {
  // Prior probability of accident on a random segment (per trip)
  prior: 0.08,

  // P(Evidence | Accident) / P(Evidence | ¬Accident) — likelihood ratios
  weather: {
    clear: { accident: 0.40, noAccident: 0.70 },
    rain:  { accident: 0.30, noAccident: 0.20 },
    fog:   { accident: 0.25, noAccident: 0.07 },
    storm: { accident: 0.05, noAccident: 0.03 },
  },
  time: {
    day:   { accident: 0.30, noAccident: 0.55 },
    peak:  { accident: 0.25, noAccident: 0.15 },
    night: { accident: 0.35, noAccident: 0.22 },
    dawn:  { accident: 0.10, noAccident: 0.08 },
  },
  vehicle: {
    car:   { accident: 0.45, noAccident: 0.55 },
    bike:  { accident: 0.32, noAccident: 0.20 },
    truck: { accident: 0.18, noAccident: 0.20 },
    bus:   { accident: 0.05, noAccident: 0.05 },
  },
  road_type: {
    expressway: { accident: 0.25, noAccident: 0.40 },
    national:   { accident: 0.55, noAccident: 0.48 },
    state:      { accident: 0.20, noAccident: 0.12 },
  },
  terrain: {
    plains:  { accident: 0.50, noAccident: 0.68 },
    hilly:   { accident: 0.20, noAccident: 0.15 },
    ghat:    { accident: 0.15, noAccident: 0.06 },
    desert:  { accident: 0.08, noAccident: 0.07 },
    coastal: { accident: 0.07, noAccident: 0.04 },
  },
};

// Compute P(Accident | Evidence) using naive Bayes
// Returns probability + per-factor contribution for visualization
export function inferAccidentProbability(edge, conditions) {
  const evidence = {
    weather: conditions.weather || 'clear',
    time: conditions.time || 'day',
    vehicle: conditions.vehicle || 'car',
    road_type: edge.road_type,
    terrain: edge.terrain,
  };

  let pAccident = CPT.prior;
  let pNoAccident = 1 - CPT.prior;

  const factors = [];

  for (const [feature, value] of Object.entries(evidence)) {
    const cpt = CPT[feature][value];
    if (!cpt) continue;
    pAccident *= cpt.accident;
    pNoAccident *= cpt.noAccident;
    factors.push({
      feature,
      value,
      pGivenAccident: cpt.accident,
      pGivenNoAccident: cpt.noAccident,
      likelihoodRatio: cpt.accident / cpt.noAccident,
    });
  }

  // Normalize
  const posterior = pAccident / (pAccident + pNoAccident);

  // Adjust with edge-specific accident density (empirical prior from data)
  const densityAdjust = Math.min(edge.accident_density / 30, 1);
  const adjusted = posterior * 0.7 + densityAdjust * 0.3;

  // Sort factors by contribution (how much they pushed up the probability)
  factors.sort((a, b) => b.likelihoodRatio - a.likelihoodRatio);

  return {
    probability: adjusted,
    rawPosterior: posterior,
    prior: CPT.prior,
    factors,
    evidence,
  };
}

// Evaluate Bayesian for entire route
export function inferRouteProbability(edges, conditions) {
  if (!edges || edges.length === 0) return { probability: 0, perEdge: [], factors: [] };

  const perEdge = edges.map(e => ({
    edge: e,
    ...inferAccidentProbability(e, conditions),
  }));

  // Probability of at least one accident across the route
  // P(at least one) = 1 - ∏(1 - p_i)
  const routeProb = 1 - perEdge.reduce((acc, p) => acc * (1 - p.probability), 1);

  // Aggregate factor importance across route
  const factorMap = new Map();
  perEdge.forEach(p => {
    p.factors.forEach(f => {
      const key = `${f.feature}:${f.value}`;
      if (!factorMap.has(key)) factorMap.set(key, { ...f, count: 0 });
      factorMap.get(key).count += 1;
    });
  });

  return {
    probability: routeProb,
    perEdge,
    factors: Array.from(factorMap.values()).sort((a, b) => b.likelihoodRatio - a.likelihoodRatio),
  };
}

// Expose CPTs for UI visualization
export { CPT };
