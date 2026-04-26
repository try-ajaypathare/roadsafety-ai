import { useStore } from '../store/useStore.js';
import { Gauge, Clock, ShieldCheck } from 'lucide-react';

const ALG_LABEL = {
  BFS: 'BFS',
  Dijkstra: 'DIJKSTRA',
  'A*': 'A*',
  'Safest (Risk-weighted Dijkstra)': 'SAFEST',
};

function eta(distance, speedLimit = 80) {
  const hours = distance / speedLimit;
  return `${Math.floor(hours)}h ${Math.round((hours - Math.floor(hours)) * 60)}m`;
}

export default function MobileRouteStrip() {
  const { routes, riskAnalyses, selectedRouteIdx, setSelectedRouteIdx } = useStore();
  if (routes.length === 0) return null;

  return (
    <div className="lg:hidden absolute top-2 left-2 right-2 z-10 pointer-events-none">
      <div className="flex gap-2 overflow-x-auto pb-1 pointer-events-auto snap-x snap-mandatory" style={{ scrollbarWidth: 'none' }}>
        {routes.map((r, i) => {
          const risk = riskAnalyses[i];
          const isSelected = i === selectedRouteIdx;
          const cls = risk.classification;
          return (
            <button
              key={r.algorithm}
              onClick={() => setSelectedRouteIdx(i)}
              className={`flex-shrink-0 snap-start text-left rounded-lg p-2.5 min-w-[160px] transition-all border ${
                isSelected
                  ? 'bg-white border-navy-700 shadow-panel'
                  : 'bg-white/90 backdrop-blur-sm border-ink-200 shadow-soft'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold tracking-wide text-navy-700">{ALG_LABEL[r.algorithm]}</span>
                <span
                  className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                  style={{ background: cls.bg, color: cls.color }}
                >
                  {cls.level}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] num text-ink-700">
                <span className="flex items-center gap-0.5"><Gauge className="w-3 h-3 text-ink-400" />{r.cost}km</span>
                <span className="flex items-center gap-0.5"><Clock className="w-3 h-3 text-ink-400" />{eta(r.cost)}</span>
                <span className="flex items-center gap-0.5"><ShieldCheck className="w-3 h-3 text-emerald-600" />{risk.safety_score}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
