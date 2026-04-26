import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, PieChart, Pie, CartesianGrid, Legend } from 'recharts';
import { TrendingUp, AlertTriangle, MapPin, Activity } from 'lucide-react';
import { getStateStats, getCauseStats, getYearTrend, getSeverityStats, HOTSPOTS } from '../data/hotspots.js';
import { HIGHWAYS } from '../data/highways.js';

const SEVERITY_COLORS = { Fatal: '#991B1B', Serious: '#DC2626', Minor: '#F59E0B' };
const CAUSE_COLORS = ['#1E3A8A', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4'];

export default function Dashboard() {
  const stateStats = getStateStats().slice(0, 10);
  const causeStats = getCauseStats();
  const yearTrend = getYearTrend();
  const severityStats = getSeverityStats();

  const totalAccidents = HOTSPOTS.reduce((s, h) => s + h.accident_count, 0);
  const totalFatalities = HOTSPOTS.reduce((s, h) => s + h.fatalities, 0);
  const totalBlackspots = HOTSPOTS.length;
  const totalHighways = HIGHWAYS.length;

  return (
    <div className="flex-1 overflow-y-auto bg-ink-50">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-ink-900">India Accident Statistics</h2>
          <p className="text-sm text-ink-500 mt-1">Aggregated from MoRTH-pattern accident data across {totalHighways} highway segments</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KPI icon={Activity} label="Annual Accidents" value={totalAccidents.toLocaleString('en-IN')} color="navy" />
          <KPI icon={AlertTriangle} label="Fatalities" value={totalFatalities.toLocaleString('en-IN')} color="red" />
          <KPI icon={MapPin} label="Blackspots Mapped" value={totalBlackspots.toLocaleString('en-IN')} color="amber" />
          <KPI icon={TrendingUp} label="Highway Segments" value={totalHighways.toLocaleString('en-IN')} color="emerald" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-ink-900 mb-1">Top 10 States by Accident Count</h3>
            <p className="text-[11px] text-ink-500 mb-3">Annual accidents on tracked highway segments</p>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stateStats} layout="vertical" margin={{ left: 80, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" horizontal={false} />
                <XAxis type="number" stroke="#71717A" fontSize={11} />
                <YAxis type="category" dataKey="state" stroke="#71717A" fontSize={11} width={100} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #E4E4E7' }} />
                <Bar dataKey="accidents" fill="#1E3A8A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-ink-900 mb-1">Yearly Accident Trend</h3>
            <p className="text-[11px] text-ink-500 mb-3">Total recorded accidents per year</p>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={yearTrend} margin={{ left: 0, right: 20, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" />
                <XAxis dataKey="year" stroke="#71717A" fontSize={11} />
                <YAxis stroke="#71717A" fontSize={11} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #E4E4E7' }} />
                <Line type="monotone" dataKey="count" stroke="#1E3A8A" strokeWidth={2.5} dot={{ fill: '#1E3A8A', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-ink-900 mb-1">Top Causes of Accidents</h3>
            <p className="text-[11px] text-ink-500 mb-3">Primary cause classification</p>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={causeStats} margin={{ bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" />
                <XAxis dataKey="cause" stroke="#71717A" fontSize={10} angle={-25} textAnchor="end" height={60} />
                <YAxis stroke="#71717A" fontSize={11} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #E4E4E7' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {causeStats.map((_, i) => <Cell key={i} fill={CAUSE_COLORS[i % CAUSE_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-ink-900 mb-1">Severity Distribution</h3>
            <p className="text-[11px] text-ink-500 mb-3">Outcome classification of accidents</p>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={severityStats} dataKey="count" nameKey="severity" cx="50%" cy="50%" outerRadius={100} innerRadius={60} label={({ severity, count }) => `${severity}: ${count}`} labelLine={false}>
                  {severityStats.map((s, i) => <Cell key={i} fill={SEVERITY_COLORS[s.severity]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #E4E4E7' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-ink-900 mb-3">State-wise Detailed Statistics</h3>
          <table className="w-full text-xs">
            <thead className="border-b border-ink-200 text-ink-500 uppercase tracking-wide text-[10px]">
              <tr>
                <th className="text-left py-2 font-medium">State</th>
                <th className="text-right py-2 font-medium">Accidents/yr</th>
                <th className="text-right py-2 font-medium">Fatalities</th>
                <th className="text-right py-2 font-medium">Blackspots</th>
                <th className="text-right py-2 font-medium">Fatality Rate</th>
              </tr>
            </thead>
            <tbody>
              {getStateStats().slice(0, 12).map((s, i) => (
                <tr key={i} className="border-b border-ink-100 hover:bg-ink-50">
                  <td className="py-2 font-medium text-ink-900">{s.state}</td>
                  <td className="py-2 text-right num">{s.accidents.toLocaleString('en-IN')}</td>
                  <td className="py-2 text-right num text-red-700">{s.fatalities.toLocaleString('en-IN')}</td>
                  <td className="py-2 text-right num">{s.blackspots}</td>
                  <td className="py-2 text-right num">{((s.fatalities / s.accidents) * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KPI({ icon: Icon, label, value, color }) {
  const colors = {
    navy: 'bg-navy-50 text-navy-700 border-navy-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="stat-label">{label}</span>
        <div className={`w-8 h-8 rounded-md flex items-center justify-center border ${colors[color]}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="stat-value">{value}</div>
    </div>
  );
}
