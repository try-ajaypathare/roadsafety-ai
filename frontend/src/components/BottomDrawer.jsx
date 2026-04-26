import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore.js';
import { Sparkles, GitBranch, BarChart2, GripHorizontal, ChevronDown } from 'lucide-react';
import BayesianViz from './BayesianViz.jsx';
import ExplainabilityPanel from './ExplainabilityPanel.jsx';
import AlgorithmComparison from './AlgorithmComparison.jsx';

const TABS = [
  { id: 'explain', label: 'Why this route?', shortLabel: 'Why?', icon: Sparkles },
  { id: 'bayesian', label: 'Bayesian Inference', shortLabel: 'Bayesian', icon: GitBranch },
  { id: 'algorithms', label: 'Algorithm Comparison', shortLabel: 'Algorithms', icon: BarChart2 },
];

// Three drawer states for clearer UX (Google Maps style)
const STATES = {
  closed: { className: 'h-12', label: 'Closed' },
  half: { className: 'h-[42%]', label: 'Half' },
  full: { className: 'h-[78%]', label: 'Full' },
};

export default function BottomDrawer() {
  const [state, setState] = useState(typeof window !== 'undefined' && window.innerWidth < 1024 ? 'closed' : 'half');
  const [tab, setTab] = useState('explain');
  const { riskAnalyses, selectedRouteIdx, routes } = useStore();
  const risk = riskAnalyses[selectedRouteIdx];
  const route = routes[selectedRouteIdx];

  // Cycle through states: closed → half → full → closed
  const cycle = () => {
    setState(s => s === 'closed' ? 'half' : s === 'half' ? 'full' : 'closed');
  };

  // Click on a tab opens drawer at half if currently closed
  const handleTab = (id) => {
    setTab(id);
    if (state === 'closed') setState('half');
  };

  if (!risk) return null;

  return (
    <div
      className={`absolute left-0 right-0 bottom-0 bg-white border-t border-ink-200 shadow-[0_-8px_24px_-8px_rgba(15,31,77,0.08)] transition-[height] duration-300 ease-out flex flex-col z-20 ${STATES[state].className}`}
    >
      {/* Drag handle (clickable to cycle states) */}
      <button
        onClick={cycle}
        className="w-full flex items-center justify-center pt-1.5 pb-1 hover:bg-ink-50 transition-colors flex-shrink-0"
        aria-label={`Drawer is ${STATES[state].label}, click to change`}
      >
        <GripHorizontal className="w-6 h-6 text-ink-300" />
      </button>

      {/* Tabs row */}
      <div className="flex items-center justify-between px-2 sm:px-4 h-9 border-b border-ink-100 bg-white flex-shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto">
          {TABS.map(({ id, label, shortLabel, icon: Icon }) => (
            <button
              key={id}
              onClick={() => handleTab(id)}
              className={`px-2 sm:px-3 py-1 rounded-md text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                tab === id && state !== 'closed'
                  ? 'bg-navy-700 text-white'
                  : 'text-ink-600 hover:bg-ink-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{shortLabel}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <span className="hidden md:inline text-[10px] text-ink-500 mr-2">
            {state === 'closed' ? 'Tap handle to expand' : state === 'half' ? 'Tap handle for full view' : 'Tap handle to collapse'}
          </span>
          {state !== 'closed' && (
            <button
              onClick={() => setState('closed')}
              className="p-1.5 text-ink-400 hover:text-ink-700 hover:bg-ink-100 rounded transition-colors"
              aria-label="Close drawer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Content area */}
      {state !== 'closed' && (
        <div className="flex-1 overflow-y-auto">
          {tab === 'explain' && <ExplainabilityPanel risk={risk} route={route} />}
          {tab === 'bayesian' && <BayesianViz risk={risk} />}
          {tab === 'algorithms' && <AlgorithmComparison />}
        </div>
      )}
    </div>
  );
}
