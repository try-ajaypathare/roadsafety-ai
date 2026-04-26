import { create } from 'zustand';
import { runAllAlgorithms } from '../algorithms/graph.js';
import { computeRouteRisk, makeRiskFn, DEFAULT_FUSION } from '../algorithms/risk.js';
import { computeRouteStats } from '../algorithms/routeStats.js';
import { fetchAllRouteGeometries } from '../services/routing.js';

export const useStore = create((set, get) => ({
  source: 'DEL',
  target: 'MUM',
  conditions: { weather: 'clear', time: 'day', vehicle: 'car' },
  fusion: DEFAULT_FUSION,

  view: 'map',
  selectedRouteIdx: 0,
  showHotspots: true,
  showHospitals: false,
  showPolice: false,
  showAllExplored: false,
  mobileSidebar: false,
  mobileRoutes: false,
  userLocation: null,

  routes: [],
  riskAnalyses: [],
  routeStats: [],
  geometries: [],
  loadingGeometry: false,

  setSource: (s) => { set({ source: s }); get().computeRoutes(); },
  setTarget: (t) => { set({ target: t }); get().computeRoutes(); },
  setView: (v) => set({ view: v }),
  setSelectedRouteIdx: (i) => set({ selectedRouteIdx: i }),
  toggleHotspots: () => set(s => ({ showHotspots: !s.showHotspots })),
  toggleHospitals: () => set(s => ({ showHospitals: !s.showHospitals })),
  togglePolice: () => set(s => ({ showPolice: !s.showPolice })),
  setUserLocation: (loc) => set({ userLocation: loc }),
  toggleExplored: () => set(s => ({ showAllExplored: !s.showAllExplored })),
  toggleMobileSidebar: () => set(s => ({ mobileSidebar: !s.mobileSidebar })),
  toggleMobileRoutes: () => set(s => ({ mobileRoutes: !s.mobileRoutes })),
  setCondition: (k, v) => set(s => ({ conditions: { ...s.conditions, [k]: v } })),
  setFusion: (f) => set({ fusion: f }),

  computeRoutes: async () => {
    const { source, target, conditions, fusion } = get();
    if (!source || !target || source === target) {
      set({ routes: [], riskAnalyses: [], routeStats: [], geometries: [] });
      return;
    }
    const riskFn = makeRiskFn(conditions);
    const routes = runAllAlgorithms(source, target, riskFn);
    const riskAnalyses = routes.map(r => computeRouteRisk(r, conditions, fusion));
    const routeStats = routes.map((r, i) => computeRouteStats(r, riskAnalyses[i], conditions));
    set({ routes, riskAnalyses, routeStats, selectedRouteIdx: 0, loadingGeometry: true });

    try {
      const geometries = await fetchAllRouteGeometries(routes.map(r => r.path));
      set({ geometries, loadingGeometry: false });
    } catch (err) {
      console.warn('Geometry fetch failed:', err);
      set({ loadingGeometry: false });
    }
  },
}));
