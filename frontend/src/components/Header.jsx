import { Map as MapIcon, BarChart3, Network, Shield, Menu, Route as RouteIcon } from 'lucide-react';
import { useStore } from '../store/useStore.js';

const NAV = [
  { id: 'map', label: 'Route Planner', icon: MapIcon },
  { id: 'dashboard', label: 'Statistics', icon: BarChart3 },
  { id: 'knowledge', label: 'Knowledge Graph', icon: Network },
];

export default function Header() {
  const view = useStore(s => s.view);
  const setView = useStore(s => s.setView);
  const toggleMobileSidebar = useStore(s => s.toggleMobileSidebar);
  const toggleMobileRoutes = useStore(s => s.toggleMobileRoutes);

  return (
    <header className="bg-white border-b border-ink-200 px-3 sm:px-5 h-14 flex items-center justify-between flex-shrink-0 gap-2">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {view === 'map' && (
          <button
            onClick={toggleMobileSidebar}
            className="lg:hidden btn-ghost p-1.5"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="w-8 h-8 rounded-md bg-navy-700 flex items-center justify-center flex-shrink-0">
          <Shield className="w-4 h-4 text-white" strokeWidth={2.5} />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-semibold text-ink-900 leading-none truncate">RoadSafety AI</h1>
          <p className="text-[10px] sm:text-[11px] text-ink-500 mt-0.5 hidden sm:block">Hybrid FOL + Bayesian Risk Engine</p>
        </div>
      </div>

      <nav className="flex items-center gap-1 flex-shrink-0">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setView(id)}
            title={label}
            className={`px-2 sm:px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-colors ${
              view === id
                ? 'bg-navy-700 text-white'
                : 'text-ink-600 hover:bg-ink-100'
            }`}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span className="hidden md:inline">{label}</span>
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-2 text-xs flex-shrink-0">
        <span className="hidden xl:inline-flex chip bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          1,344 blackspots loaded
        </span>
        {view === 'map' && (
          <button
            onClick={toggleMobileRoutes}
            className="lg:hidden btn-ghost p-1.5"
            aria-label="Toggle routes panel"
          >
            <RouteIcon className="w-5 h-5" />
          </button>
        )}
      </div>
    </header>
  );
}
