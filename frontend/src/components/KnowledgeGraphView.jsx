import { useMemo } from 'react';
import ReactFlow, { Background, Controls, MarkerType } from 'reactflow';
import 'reactflow/dist/style.css';
import { FOL_RULES } from '../algorithms/fol.js';
import { useStore } from '../store/useStore.js';

// Build a knowledge graph from FOL rules
// Nodes: variables (weather, time, terrain, vehicle, etc.) + each rule + central "Risk" node
function buildGraph(firedRuleIds) {
  const variables = new Set();
  FOL_RULES.forEach(r => {
    const matches = r.statement.match(/\b(weather|time|terrain|visibility|accident_density|surface|vehicle|road_type|speed_limit|fatal_pct|distance|density)\b/g);
    matches?.forEach(m => variables.add(m));
  });

  const varList = Array.from(variables);
  const nodes = [];
  const edges = [];

  // Risk node (center-right)
  nodes.push({
    id: 'RISK',
    position: { x: 950, y: 350 },
    data: { label: 'Accident Risk' },
    style: {
      background: '#1E3A8A', color: 'white', border: 'none',
      width: 130, height: 60, borderRadius: 12, fontWeight: 600,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13,
    },
  });

  // Variable nodes (left column)
  varList.forEach((v, i) => {
    nodes.push({
      id: `V_${v}`,
      position: { x: 30, y: 60 + i * 60 },
      data: { label: v },
      style: {
        background: 'white', border: '1.5px solid #1E3A8A', color: '#1E3A8A',
        borderRadius: 8, padding: '6px 12px', fontWeight: 500, fontSize: 11,
      },
    });
  });

  // Rule nodes (middle column)
  FOL_RULES.forEach((r, i) => {
    const fired = firedRuleIds.has(r.id);
    nodes.push({
      id: r.id,
      position: { x: 460, y: 30 + i * 55 },
      data: { label: `${r.id}: ${r.name}` },
      style: {
        background: fired ? '#FEF3C7' : 'white',
        border: fired ? '2px solid #F59E0B' : '1.5px solid #D4D4D8',
        color: fired ? '#92400E' : '#52525B',
        borderRadius: 8, padding: '4px 10px', fontWeight: fired ? 600 : 500, fontSize: 11,
        boxShadow: fired ? '0 2px 8px rgba(245, 158, 11, 0.3)' : 'none',
      },
    });

    // edge from each variable used in this rule
    const matches = r.statement.match(/\b(weather|time|terrain|visibility|accident_density|surface|vehicle|road_type|speed_limit|fatal_pct|distance|density)\b/g);
    const seen = new Set();
    matches?.forEach(v => {
      if (seen.has(v)) return; seen.add(v);
      edges.push({
        id: `${r.id}-${v}`,
        source: `V_${v}`,
        target: r.id,
        animated: fired,
        style: { stroke: fired ? '#F59E0B' : '#D4D4D8', strokeWidth: fired ? 2 : 1 },
      });
    });

    // edge from rule to risk
    edges.push({
      id: `${r.id}-RISK`,
      source: r.id,
      target: 'RISK',
      animated: fired,
      markerEnd: { type: MarkerType.ArrowClosed, color: fired ? '#F59E0B' : '#D4D4D8' },
      style: { stroke: fired ? '#F59E0B' : '#E4E4E7', strokeWidth: fired ? 2 : 1, strokeDasharray: fired ? '0' : '4 4' },
      label: fired ? `w=${r.weight.toFixed(2)}` : undefined,
      labelStyle: { fontSize: 10, fontFamily: 'JetBrains Mono', fill: '#92400E', fontWeight: 600 },
      labelBgStyle: { fill: '#FEF3C7' },
    });
  });

  return { nodes, edges };
}

export default function KnowledgeGraphView() {
  const { riskAnalyses, selectedRouteIdx } = useStore();
  const risk = riskAnalyses[selectedRouteIdx];
  const firedRuleIds = useMemo(() => {
    if (!risk) return new Set();
    return new Set(risk.components.fol.firedRules.map(r => r.id));
  }, [risk]);

  const { nodes, edges } = useMemo(() => buildGraph(firedRuleIds), [firedRuleIds]);

  return (
    <div className="flex-1 flex bg-ink-50 overflow-hidden">
      <aside className="w-72 bg-white border-r border-ink-200 p-4 overflow-y-auto flex-shrink-0">
        <h2 className="text-sm font-semibold text-ink-900 mb-1">FOL Knowledge Graph</h2>
        <p className="text-[11px] text-ink-500 mb-4">
          12 first-order logic rules connecting evidence variables to accident risk. Highlighted rules fired for the currently selected route.
        </p>

        <div className="space-y-2">
          <div className="text-[10px] uppercase tracking-wide font-medium text-ink-500">Active Rules</div>
          {firedRuleIds.size === 0 && (
            <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded p-2">
              No rules fired — current route is logically safe under given conditions.
            </div>
          )}
          {Array.from(firedRuleIds).map(id => {
            const r = FOL_RULES.find(x => x.id === id);
            return (
              <div key={id} className="border border-amber-200 bg-amber-50 rounded p-2">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-semibold text-amber-900">{r.id}: {r.name}</span>
                  <span className="text-[10px] num text-amber-700">w={r.weight}</span>
                </div>
                <code className="text-[9px] block text-amber-800 leading-tight">{r.statement}</code>
              </div>
            );
          })}
        </div>

        <div className="mt-5 pt-4 border-t border-ink-100">
          <div className="text-[10px] uppercase tracking-wide font-medium text-ink-500 mb-2">All Rules</div>
          <div className="space-y-1.5">
            {FOL_RULES.map(r => (
              <div key={r.id} className={`text-[11px] p-1.5 rounded ${firedRuleIds.has(r.id) ? 'bg-amber-50 text-amber-800 font-semibold' : 'text-ink-600'}`}>
                <span className="num font-mono">{r.id}</span> · {r.name}
              </div>
            ))}
          </div>
        </div>
      </aside>

      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          fitViewOptions={{ padding: 0.1 }}
          minZoom={0.3}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#E4E4E7" gap={20} />
          <Controls showInteractive={false} />
        </ReactFlow>
        <div className="absolute top-4 left-4 bg-white border border-ink-200 rounded-md p-2.5 text-[11px] shadow-soft">
          <div className="font-semibold text-ink-900 mb-1">Legend</div>
          <div className="flex items-center gap-2 mb-1"><span className="w-3 h-3 rounded border-2 border-amber-500 bg-amber-100"></span><span className="text-ink-700">Rule fired</span></div>
          <div className="flex items-center gap-2 mb-1"><span className="w-3 h-3 rounded border border-ink-300 bg-white"></span><span className="text-ink-700">Rule inactive</span></div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-navy-700"></span><span className="text-ink-700">Risk node</span></div>
        </div>
      </div>
    </div>
  );
}
