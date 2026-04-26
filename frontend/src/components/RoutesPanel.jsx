import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore.js';
import { getCityById } from '../data/cities.js';
import { Route, Clock, Gauge, ShieldCheck, AlertTriangle, ChevronRight, Activity, Hospital, Siren, AlertOctagon, Fuel, IndianRupee, Wallet, Phone, Star, ChevronDown, Sparkles, Lightbulb, Stethoscope } from 'lucide-react';
import { generateSafetyBrief, generateSafetyTips } from '../services/ai.js';

const ALG_BADGE = {
  BFS: { label: 'BFS', color: 'bg-slate-100 text-slate-700 border-slate-200' },
  Dijkstra: { label: 'DIJKSTRA', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  'A*': { label: 'A*', color: 'bg-violet-50 text-violet-700 border-violet-200' },
  'Safest (Risk-weighted Dijkstra)': { label: 'SAFEST', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

const TERRAIN_COLORS = {
  plains: '#10B981', hilly: '#F59E0B', ghat: '#DC2626',
  desert: '#EAB308', coastal: '#06B6D4',
};
const ROAD_TYPE_COLORS = {
  expressway: '#1E3A8A', national: '#3B82F6', state: '#94A3B8',
};

// Friendly classification labels — replaces alarming words
const FRIENDLY_LEVEL = {
  LOW: 'COMFORTABLE',
  MODERATE: 'STAY ALERT',
  HIGH: 'EXTRA CAUTION',
  EXTREME: 'HEIGHTENED CARE',
};

function eta(distance, speedLimit = 80) {
  const hours = distance / speedLimit;
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
}
function inr(n) { return `₹${n.toLocaleString('en-IN')}`; }

export default function RoutesPanel() {
  const { routes, riskAnalyses, routeStats, selectedRouteIdx, setSelectedRouteIdx, source, target } = useStore();
  const sourceCity = getCityById(source);
  const targetCity = getCityById(target);

  if (routes.length === 0) {
    return (
      <aside className="w-[88vw] sm:w-96 max-w-[400px] bg-white border-l border-ink-200 flex flex-col flex-shrink-0 p-4 h-full">
        <div className="text-center text-ink-500 mt-12">
          <Route className="w-10 h-10 mx-auto mb-2 text-ink-300" />
          <p className="text-sm">No route computed yet</p>
          <p className="text-xs mt-1">Select source and destination to begin</p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-[92vw] sm:w-[440px] max-w-[460px] bg-white border-l border-ink-200 flex flex-col flex-shrink-0 overflow-hidden h-full">
      <div className="p-4 border-b border-ink-200 flex-shrink-0">
        <div className="text-xs text-ink-500 mb-1">ROUTE OPTIONS</div>
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span className="text-emerald-700">{sourceCity?.name}</span>
          <ChevronRight className="w-4 h-4 text-ink-400" />
          <span className="text-red-700">{targetCity?.name}</span>
        </div>
        <div className="text-xs text-ink-500 mt-0.5">{routes.length} algorithms compared</div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {routes.map((r, i) => {
          const risk = riskAnalyses[i];
          const stats = routeStats[i];
          const isSelected = i === selectedRouteIdx;
          const badge = ALG_BADGE[r.algorithm] || ALG_BADGE.BFS;
          const cls = risk.classification;

          return (
            <div key={r.algorithm}>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setSelectedRouteIdx(i)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedRouteIdx(i); }}
                className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-navy-700 bg-navy-50 shadow-soft'
                    : 'border-ink-200 bg-white hover:border-ink-300'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="min-w-0 pr-2">
                    <span className={`badge border ${badge.color}`}>{badge.label}</span>
                    <p className="text-[11px] text-ink-500 mt-1 truncate">{r.description}</p>
                  </div>
                  <div className="badge font-bold flex-shrink-0" style={{ background: cls.bg, color: cls.color }}>
                    {FRIENDLY_LEVEL[cls.level] || cls.level}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-3">
                  <Stat icon={Gauge} label="Distance" value={`${r.cost} km`} />
                  <Stat icon={Clock} label="ETA" value={eta(r.cost)} />
                  <Stat icon={ShieldCheck} label="Safety" value={`${risk.safety_score}/100`} />
                </div>

                {isSelected && stats && (
                  <div className="mt-3 pt-3 border-t border-navy-200 space-y-3" onClick={(e) => e.stopPropagation()}>
                    <CostCard stats={stats} />
                    <AISafetyBrief
                      sourceCity={sourceCity?.name}
                      targetCity={targetCity?.name}
                      stats={stats}
                      classification={cls}
                    />
                    <DetailedStats stats={stats} />
                    <SegmentTimeline stats={stats} />
                    <BreakdownChart stats={stats} />
                    <TopCauses stats={stats} />
                    <EmergencyContacts stats={stats} />
                  </div>
                )}

                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px] text-ink-500 mb-1">
                    <span>Risk score breakdown</span>
                    <span className="num">{(risk.score * 100).toFixed(1)}%</span>
                  </div>
                  <RiskBar components={risk.components} />
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2 text-ink-500 num">
                    <span>{r.path.length} cities</span>
                    <span>·</span>
                    <span>{r.steps} steps</span>
                  </div>
                  {risk.components.fol.firedRules.length > 0 && (
                    <span className="flex items-center gap-1 text-amber-600">
                      <AlertTriangle className="w-3 h-3" />
                      {risk.components.fol.firedRules.length} cautions
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="bg-white border border-ink-100 rounded-md p-2">
      <div className="flex items-center gap-1 text-ink-500 text-[10px] uppercase tracking-wide font-medium">
        <Icon className="w-3 h-3" />
        {label}
      </div>
      <div className="text-sm font-semibold text-ink-900 num mt-0.5">{value}</div>
    </div>
  );
}

// Trip cost — creative card with toll, fuel, food, total
function CostCard({ stats }) {
  return (
    <div className="rounded-lg overflow-hidden border border-emerald-200">
      <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-emerald-700" />
            <span className="text-[10px] uppercase tracking-wide font-semibold text-emerald-900">Estimated trip cost</span>
          </div>
          <span className="text-lg num font-bold text-emerald-900">{inr(stats.totalTripCost)}</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          <CostTile icon={IndianRupee} label="Toll" value={inr(stats.totalToll)} sub={`${stats.tollPlazas.length} plazas`} />
          <CostTile icon={Fuel} label={stats.fuelType} value={inr(stats.fuelCost)} sub={`${stats.fuelLiters} L`} />
          <CostTile icon={Stethoscope} label="Food/Rest" value={inr(stats.restMealCost)} sub={`${stats.driverHours} hrs`} />
        </div>
      </div>
    </div>
  );
}

function CostTile({ icon: Icon, label, value, sub }) {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-md p-1.5">
      <div className="flex items-center gap-1 text-[9px] uppercase tracking-wide text-emerald-800 font-medium">
        <Icon className="w-2.5 h-2.5" />
        {label}
      </div>
      <div className="text-xs num font-semibold text-ink-900 leading-tight">{value}</div>
      <div className="text-[9px] text-ink-500 num">{sub}</div>
    </div>
  );
}

// Mistral AI safety brief - manual trigger to preserve free-tier quota
function AISafetyBrief({ sourceCity, targetCity, stats, classification }) {
  const conditions = useStore(s => s.conditions);
  const [brief, setBrief] = useState(null);
  const [tips, setTips] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Reset when route/conditions change so user can re-generate for new context
  useEffect(() => {
    setBrief(null);
    setTips(null);
    setError(null);
  }, [sourceCity, targetCity, classification.level, conditions.weather, conditions.time, conditions.vehicle]);

  const generate = async () => {
    setLoading(true); setError(null);
    try {
      const [b, t] = await Promise.all([
        generateSafetyBrief({ source: sourceCity, target: targetCity, stats, conditions, classification }),
        generateSafetyTips({ stats, conditions, classification }),
      ]);
      setBrief(b); setTips(t);
      if (!b && !t) setError('AI service unavailable — using fallback advice below');
    } catch (e) {
      setError('Could not reach AI service');
    } finally {
      setLoading(false);
    }
  };

  // Fallback tips when AI hasn't been requested
  const fallbackTips = [
    'Take a 15-minute break every 2 hours of driving',
    'Check tire pressure and fuel before starting a long trip',
    conditions.weather === 'rain' ? 'Reduce speed by 20% on wet surfaces' : 'Maintain steady speed within posted limits',
    conditions.time === 'night' ? 'Use high-beams only on empty highways and dim for oncoming traffic' : 'Stay alert and avoid prolonged phone use',
  ];

  return (
    <div className="rounded-lg border border-violet-200 bg-gradient-to-br from-violet-50/60 to-white overflow-hidden">
      <div className="px-3 py-2 border-b border-violet-100 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-violet-700" />
          <span className="text-[10px] uppercase tracking-wide font-semibold text-violet-900">AI Co-pilot</span>
        </div>
        {!brief && !loading && (
          <button
            onClick={generate}
            className="text-[10px] font-semibold text-violet-700 hover:text-violet-900 bg-violet-100 hover:bg-violet-200 px-2 py-0.5 rounded-full transition-colors flex items-center gap-1"
          >
            <Sparkles className="w-2.5 h-2.5" />
            Generate brief
          </button>
        )}
        {loading && <span className="text-[10px] text-violet-500 animate-pulse">thinking…</span>}
        {brief && (
          <button
            onClick={generate}
            disabled={loading}
            className="text-[10px] text-violet-600 hover:text-violet-900"
            title="Re-generate"
          >
            ↻
          </button>
        )}
      </div>
      <div className="p-3 text-xs text-ink-700 leading-relaxed">
        {brief ? (
          <p>{brief}</p>
        ) : (
          <div>
            <p className="text-ink-600 leading-relaxed">
              You're driving a route with {stats.hospitalsNearby} hospitals and {stats.policeStationsNearby} police units along the way. With safe driving habits, your individual trip risk is far lower than the route's overall annual averages.
            </p>
            {!loading && (
              <p className="text-[10px] text-violet-700 italic mt-1.5">
                Tap "Generate brief" for a personalized AI safety summary tailored to your conditions.
              </p>
            )}
          </div>
        )}
        {error && <p className="text-[10px] text-amber-700 mt-1.5">{error}</p>}
      </div>
      <div className="border-t border-violet-100 px-3 py-2">
        <div className="flex items-center gap-1.5 mb-1.5">
          <Lightbulb className="w-3 h-3 text-amber-600" />
          <span className="text-[10px] uppercase tracking-wide font-semibold text-amber-700">
            {tips ? 'AI safety tips' : 'Safety essentials'}
          </span>
        </div>
        <ul className="space-y-1">
          {(tips || fallbackTips).map((t, i) => (
            <li key={i} className="text-[11px] text-ink-700 flex gap-1.5">
              <span className="text-amber-500 flex-shrink-0">·</span>
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function DetailedStats({ stats }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wide font-medium text-ink-500 mb-1.5">Route insight (annual averages)</div>
      <div className="grid grid-cols-2 gap-1.5">
        <MiniStat icon={Activity} value={stats.totalAccidents.toLocaleString('en-IN')} label="Incidents/yr" color="navy" />
        <MiniStat icon={AlertOctagon} value={stats.blackspots} label="Hotspot zones" color="amber" />
        <MiniStat icon={Hospital} value={stats.hospitals.length} label="Hospitals" color="emerald" />
        <MiniStat icon={Siren} value={stats.police.length} label="Police units" color="navy" />
      </div>
      <p className="text-[10px] text-ink-500 italic mt-1.5 leading-snug">
        These numbers represent the route's full annual traffic across all vehicles — your individual drive carries far less risk with safe practices.
      </p>
    </div>
  );
}

function MiniStat({ icon: Icon, value, label, color }) {
  const colors = {
    navy: 'text-navy-700 bg-navy-50',
    red: 'text-red-700 bg-red-50',
    amber: 'text-amber-700 bg-amber-50',
    emerald: 'text-emerald-700 bg-emerald-50',
  };
  return (
    <div className="bg-white border border-ink-100 rounded-md p-1.5 flex items-center gap-2">
      <div className={`w-7 h-7 rounded-md flex items-center justify-center ${colors[color]}`}>
        <Icon className="w-3.5 h-3.5" />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold text-ink-900 num leading-tight">{value}</div>
        <div className="text-[9px] text-ink-500 uppercase tracking-wide leading-tight truncate">{label}</div>
      </div>
    </div>
  );
}

function SegmentTimeline({ stats }) {
  if (!stats.segments || stats.segments.length === 0) return null;
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wide font-medium text-ink-500 mb-1.5">
        Per-segment risk timeline
      </div>
      <div className="flex items-stretch h-3 rounded-full overflow-hidden border border-ink-100">
        {stats.segments.map((seg, i) => {
          const widthPct = (seg.distance / stats.totalDistance) * 100;
          return (
            <div
              key={i}
              className="h-full"
              style={{ width: `${widthPct}%`, background: seg.classification.color }}
              title={`${seg.from} → ${seg.to} · ${seg.distance}km · ${seg.classification.level}`}
            />
          );
        })}
      </div>
      <div className="flex justify-between mt-1 text-[10px] text-ink-500">
        <span className="truncate">{stats.segments[0]?.from}</span>
        <span className="truncate">{stats.segments[stats.segments.length - 1]?.to}</span>
      </div>
      {stats.riskiestSegment && (
        <div className="mt-2 text-[10px] flex items-center gap-1.5 text-amber-700">
          <AlertTriangle className="w-3 h-3" />
          Stay extra alert: <span className="font-semibold">{stats.riskiestSegment.from} → {stats.riskiestSegment.to}</span>
        </div>
      )}
    </div>
  );
}

function BreakdownChart({ stats }) {
  return (
    <div className="space-y-2">
      <Breakdown title="Terrain" data={stats.terrainPct} colors={TERRAIN_COLORS} />
      <Breakdown title="Road type" data={stats.roadTypePct} colors={ROAD_TYPE_COLORS} />
    </div>
  );
}

function Breakdown({ title, data, colors }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <div className="text-[10px] uppercase tracking-wide font-medium text-ink-500">{title}</div>
      </div>
      <div className="flex h-2 rounded-full overflow-hidden border border-ink-100">
        {data.map(d => (
          <div
            key={d.name}
            style={{ width: `${d.pct}%`, background: colors[d.name] || '#94A3B8' }}
            title={`${d.name}: ${d.pct}%`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-1 mt-1">
        {data.map(d => (
          <span key={d.name} className="text-[10px] flex items-center gap-1">
            <span className="w-2 h-2 rounded-sm" style={{ background: colors[d.name] || '#94A3B8' }}></span>
            <span className="capitalize text-ink-700">{d.name}</span>
            <span className="num text-ink-500">{d.pct}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function TopCauses({ stats }) {
  if (!stats.topCauses || stats.topCauses.length === 0) return null;
  const maxCount = Math.max(...stats.topCauses.map(c => c.count));
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wide font-medium text-ink-500 mb-1.5">
        Most common cautions on this route
      </div>
      <div className="space-y-1">
        {stats.topCauses.map(c => (
          <div key={c.cause} className="flex items-center gap-2 text-[11px]">
            <span className="w-20 text-ink-700 truncate">{c.cause}</span>
            <div className="flex-1 h-1.5 bg-ink-100 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500" style={{ width: `${(c.count / maxCount) * 100}%` }} />
            </div>
            <span className="num text-ink-600 w-8 text-right">{c.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Emergency contacts - hospitals + police with names, phones, addresses
function EmergencyContacts({ stats }) {
  const [tab, setTab] = useState('hospitals');
  const [open, setOpen] = useState(false);
  const items = tab === 'hospitals' ? stats.hospitals : stats.police;

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-[10px] uppercase tracking-wide font-medium text-ink-500 hover:text-ink-700 mb-1.5"
      >
        <span className="flex items-center gap-1.5">
          <Phone className="w-3 h-3" />
          Emergency contacts on route ({stats.hospitals.length + stats.police.length})
        </span>
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="space-y-2">
          <div className="flex items-center gap-1 p-0.5 bg-ink-100 rounded-md">
            <button
              onClick={() => setTab('hospitals')}
              className={`flex-1 text-[11px] py-1 rounded font-medium transition-colors ${
                tab === 'hospitals' ? 'bg-white text-emerald-700 shadow-soft' : 'text-ink-600'
              }`}
            >
              Hospitals ({stats.hospitals.length})
            </button>
            <button
              onClick={() => setTab('police')}
              className={`flex-1 text-[11px] py-1 rounded font-medium transition-colors ${
                tab === 'police' ? 'bg-white text-navy-700 shadow-soft' : 'text-ink-600'
              }`}
            >
              Police ({stats.police.length})
            </button>
          </div>

          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {items.slice(0, 12).map(item => (
              <div key={item.id} className="border border-ink-200 rounded-md p-2 bg-white hover:border-navy-200 transition-colors">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-ink-900 truncate">{item.name}</div>
                    <div className="text-[10px] text-ink-500 truncate">{item.type || item.jurisdiction} · {item.city}</div>
                  </div>
                  {item.rating && (
                    <span className="flex items-center gap-0.5 text-[10px] text-amber-600 num font-medium flex-shrink-0">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      {item.rating}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[10px]">
                  <a
                    href={`tel:${item.phone}`}
                    className="flex items-center gap-1 text-emerald-700 font-medium hover:underline num"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Phone className="w-2.5 h-2.5" />
                    {item.phone}
                  </a>
                  {item.emergency && (
                    <a
                      href={`tel:${item.emergency}`}
                      className="badge bg-red-50 text-red-700 border border-red-200 num"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item.emergency}
                    </a>
                  )}
                  {item.open_24x7 && <span className="text-[9px] text-ink-500">24×7</span>}
                </div>
                <div className="text-[10px] text-ink-500 mt-1 truncate">{item.address}</div>
              </div>
            ))}
            {items.length > 12 && (
              <div className="text-[10px] text-ink-400 text-center py-1">
                +{items.length - 12} more on this route
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function RiskBar({ components }) {
  const total = components.fol.score * components.fol.weight +
                components.bayesian.score * components.bayesian.weight +
                components.ml.score * components.ml.weight;
  if (total === 0) return <div className="h-1.5 bg-ink-100 rounded-full" />;
  const folPct = (components.fol.score * components.fol.weight) / total * 100;
  const bayesPct = (components.bayesian.score * components.bayesian.weight) / total * 100;
  const mlPct = (components.ml.score * components.ml.weight) / total * 100;
  return (
    <div className="h-1.5 bg-ink-100 rounded-full overflow-hidden flex">
      <div className="bg-amber-500" style={{ width: `${folPct}%` }} title={`FOL: ${folPct.toFixed(0)}%`}></div>
      <div className="bg-blue-500" style={{ width: `${bayesPct}%` }} title={`Bayesian: ${bayesPct.toFixed(0)}%`}></div>
      <div className="bg-violet-500" style={{ width: `${mlPct}%` }} title={`ML: ${mlPct.toFixed(0)}%`}></div>
    </div>
  );
}
