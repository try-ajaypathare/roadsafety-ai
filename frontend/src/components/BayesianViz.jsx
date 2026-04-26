import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { CPT } from '../algorithms/bayesian.js';
import { useStore } from '../store/useStore.js';

export default function BayesianViz({ risk }) {
  const conditions = useStore(s => s.conditions);
  if (!risk) return null;

  const bayesScore = risk.components.bayesian.score;
  const factorData = risk.components.bayesian.factors.slice(0, 6).map(f => ({
    name: `${f.feature}=${f.value}`,
    LR: +f.likelihoodRatio.toFixed(2),
    contribution: f.likelihoodRatio > 1 ? +(f.likelihoodRatio - 1).toFixed(2) : -(1 - f.likelihoodRatio).toFixed(2),
  }));

  return (
    <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Formula card */}
      <div className="lg:col-span-5 card p-4">
        <div className="text-xs font-semibold text-ink-900 mb-2">Bayes' Theorem</div>
        <div className="bg-navy-50 border border-navy-200 rounded p-3 num text-xs text-navy-900 leading-relaxed">
          <div className="text-center text-base font-semibold mb-1">
            P(A│E) = P(E│A)·P(A) / P(E)
          </div>
          <div className="text-[10px] text-ink-600 text-center">
            A = Accident, E = Evidence (weather, time, vehicle, road, terrain)
          </div>
        </div>

        <div className="mt-3 text-xs space-y-1.5">
          <Row k="Prior P(A)" v={CPT.prior.toFixed(3)} />
          <Row k="Posterior P(A│E)" v={risk.components.bayesian.score.toFixed(4)} highlight />
          <Row k="Bayesian risk weight" v={(risk.components.bayesian.weight * 100).toFixed(0) + '%'} />
        </div>

        <div className="mt-4 pt-3 border-t border-ink-100">
          <div className="text-[11px] text-ink-500 uppercase tracking-wide font-medium mb-1.5">Current Evidence</div>
          <div className="flex flex-wrap gap-1.5">
            <Chip label="Weather" value={conditions.weather} />
            <Chip label="Time" value={conditions.time} />
            <Chip label="Vehicle" value={conditions.vehicle} />
          </div>
        </div>
      </div>

      {/* Factor importance chart */}
      <div className="lg:col-span-7 card p-4">
        <div className="text-xs font-semibold text-ink-900 mb-2">
          Likelihood Ratios per Factor
        </div>
        <p className="text-[11px] text-ink-500 mb-2">
          LR &gt; 1 increases accident probability · LR &lt; 1 decreases it
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={factorData} layout="vertical" margin={{ left: 80, right: 30, top: 5, bottom: 5 }}>
            <XAxis type="number" stroke="#71717A" fontSize={11} />
            <YAxis type="category" dataKey="name" stroke="#71717A" fontSize={11} width={120} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #E4E4E7' }}
              formatter={(v) => v.toFixed(2)}
            />
            <Bar dataKey="LR" radius={[0, 4, 4, 0]}>
              {factorData.map((d, i) => (
                <Cell key={i} fill={d.LR > 1 ? '#DC2626' : '#10B981'} />
              ))}
              <LabelList dataKey="LR" position="right" fontSize={11} fill="#3F3F46" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Component breakdown */}
      <div className="lg:col-span-12 card p-4">
        <div className="text-xs font-semibold text-ink-900 mb-3">Hybrid Risk Fusion: per-component contribution</div>
        <ComponentBars components={risk.components} score={risk.score} />
      </div>
    </div>
  );
}

function Row({ k, v, highlight }) {
  return (
    <div className={`flex justify-between items-center py-1 px-2 rounded ${highlight ? 'bg-amber-50' : ''}`}>
      <span className="text-ink-600">{k}</span>
      <span className={`num font-semibold ${highlight ? 'text-amber-700' : 'text-ink-900'}`}>{v}</span>
    </div>
  );
}

function Chip({ label, value }) {
  return (
    <span className="text-[11px] bg-white border border-ink-200 rounded px-2 py-0.5">
      <span className="text-ink-500">{label}: </span>
      <span className="font-semibold text-ink-900 capitalize">{value}</span>
    </span>
  );
}

function ComponentBars({ components, score }) {
  const data = [
    { name: 'FOL Rules', score: components.fol.score, weight: components.fol.weight, color: '#F59E0B', contribution: components.fol.score * components.fol.weight },
    { name: 'Bayesian Network', score: components.bayesian.score, weight: components.bayesian.weight, color: '#3B82F6', contribution: components.bayesian.score * components.bayesian.weight },
    { name: 'ML (Random Forest)', score: components.ml.score, weight: components.ml.weight, color: '#8B5CF6', contribution: components.ml.score * components.ml.weight },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {data.map(d => (
        <div key={d.name} className="border border-ink-200 rounded-md p-3">
          <div className="text-xs font-medium text-ink-700 mb-1">{d.name}</div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-xl num font-semibold" style={{ color: d.color }}>{(d.score * 100).toFixed(1)}%</span>
            <span className="text-[11px] text-ink-500 num">× w={d.weight.toFixed(2)}</span>
          </div>
          <div className="h-1.5 bg-ink-100 rounded-full overflow-hidden">
            <div className="h-full" style={{ width: `${d.score * 100}%`, background: d.color }} />
          </div>
          <div className="mt-2 text-[11px] text-ink-500 num">
            Contributes <span className="font-semibold text-ink-700">{(d.contribution * 100).toFixed(1)}%</span>
          </div>
        </div>
      ))}
      <div className="sm:col-span-3 mt-1 p-3 bg-navy-50 border border-navy-200 rounded-md text-center">
        <span className="text-xs text-navy-700">Final fused risk score: </span>
        <span className="text-xl num font-bold text-navy-900">{(score * 100).toFixed(2)}%</span>
      </div>
    </div>
  );
}
