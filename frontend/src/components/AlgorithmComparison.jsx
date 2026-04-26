import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useStore } from '../store/useStore.js';

const COLORS = {
  BFS: '#94A3B8',
  Dijkstra: '#3B82F6',
  'A*': '#8B5CF6',
  'Safest (Risk-weighted Dijkstra)': '#10B981',
};

export default function AlgorithmComparison() {
  const { routes, riskAnalyses } = useStore();
  if (routes.length === 0) return null;

  const data = routes.map((r, i) => ({
    name: r.algorithm.includes('Safest') ? 'Safest' : r.algorithm,
    fullName: r.algorithm,
    distance: r.cost,
    explored: r.explored.length,
    steps: r.steps,
    safety: riskAnalyses[i].safety_score,
    cities: r.path.length,
  }));

  return (
    <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-12">
        <h3 className="text-sm font-semibold text-ink-900 mb-1">Graph Algorithm Comparison</h3>
        <p className="text-[11px] text-ink-500 mb-4">
          BFS · Dijkstra · A* · Safest (Risk-weighted) — same problem, four algorithms
        </p>
      </div>

      <ChartCard title="Distance (km)" subtitle="Lower = shorter route">
        <BarChart data={data}>
          <XAxis dataKey="name" stroke="#71717A" fontSize={11} />
          <YAxis stroke="#71717A" fontSize={11} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #E4E4E7' }} />
          <Bar dataKey="distance" radius={[4, 4, 0, 0]}>
            {data.map((d, i) => <Cell key={i} fill={COLORS[d.fullName]} />)}
          </Bar>
        </BarChart>
      </ChartCard>

      <ChartCard title="Nodes Explored" subtitle="Lower = more efficient search">
        <BarChart data={data}>
          <XAxis dataKey="name" stroke="#71717A" fontSize={11} />
          <YAxis stroke="#71717A" fontSize={11} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #E4E4E7' }} />
          <Bar dataKey="explored" radius={[4, 4, 0, 0]}>
            {data.map((d, i) => <Cell key={i} fill={COLORS[d.fullName]} />)}
          </Bar>
        </BarChart>
      </ChartCard>

      <ChartCard title="Safety Score (0-100)" subtitle="Higher = safer route">
        <BarChart data={data}>
          <XAxis dataKey="name" stroke="#71717A" fontSize={11} />
          <YAxis stroke="#71717A" fontSize={11} domain={[0, 100]} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #E4E4E7' }} />
          <Bar dataKey="safety" radius={[4, 4, 0, 0]}>
            {data.map((d, i) => <Cell key={i} fill={COLORS[d.fullName]} />)}
          </Bar>
        </BarChart>
      </ChartCard>

      <div className="lg:col-span-12 card overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-ink-50 text-ink-600 uppercase tracking-wide text-[10px]">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Algorithm</th>
              <th className="text-left px-3 py-2 font-medium">Strategy</th>
              <th className="text-right px-3 py-2 font-medium">Distance</th>
              <th className="text-right px-3 py-2 font-medium">Cities</th>
              <th className="text-right px-3 py-2 font-medium">Explored</th>
              <th className="text-right px-3 py-2 font-medium">Steps</th>
              <th className="text-right px-3 py-2 font-medium">Safety</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={i} className="border-t border-ink-100 hover:bg-ink-50">
                <td className="px-3 py-2">
                  <span className="badge" style={{ background: COLORS[d.fullName] + '22', color: COLORS[d.fullName] }}>
                    {d.fullName.includes('Safest') ? 'SAFEST' : d.fullName.toUpperCase()}
                  </span>
                </td>
                <td className="px-3 py-2 text-ink-600">{routes[i].description}</td>
                <td className="px-3 py-2 text-right num font-medium">{d.distance} km</td>
                <td className="px-3 py-2 text-right num">{d.cities}</td>
                <td className="px-3 py-2 text-right num">{d.explored}</td>
                <td className="px-3 py-2 text-right num">{d.steps}</td>
                <td className="px-3 py-2 text-right num font-semibold text-emerald-700">{d.safety}/100</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lg:col-span-12 card p-4">
        <h4 className="text-xs font-semibold text-ink-900 mb-2">Algorithm Complexity</h4>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <ComplexityCard name="BFS" time="O(V+E)" space="O(V)" optimal="No (unweighted)" color={COLORS.BFS} />
          <ComplexityCard name="Dijkstra" time="O((V+E)log V)" space="O(V)" optimal="Yes (non-negative)" color={COLORS.Dijkstra} />
          <ComplexityCard name="A*" time="O(E)" space="O(V)" optimal="Yes (admissible h)" color={COLORS['A*']} />
          <ComplexityCard name="Safest" time="O((V+E)log V)" space="O(V)" optimal="Yes (risk-weighted)" color={COLORS['Safest (Risk-weighted Dijkstra)']} />
        </div>
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="lg:col-span-4 card p-4">
      <div className="text-xs font-semibold text-ink-900">{title}</div>
      <div className="text-[10px] text-ink-500 mb-2">{subtitle}</div>
      <ResponsiveContainer width="100%" height={140}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

function ComplexityCard({ name, time, space, optimal, color }) {
  return (
    <div className="border border-ink-200 rounded-md p-2.5">
      <div className="font-semibold mb-1.5" style={{ color }}>{name}</div>
      <div className="space-y-0.5 text-[11px]">
        <div className="flex justify-between"><span className="text-ink-500">Time</span><span className="num">{time}</span></div>
        <div className="flex justify-between"><span className="text-ink-500">Space</span><span className="num">{space}</span></div>
        <div className="flex justify-between"><span className="text-ink-500">Optimal</span><span>{optimal}</span></div>
      </div>
    </div>
  );
}
