import { CheckCircle2, AlertCircle, Brain, Zap, Database } from 'lucide-react';

export default function ExplainabilityPanel({ risk, route }) {
  if (!risk) return null;
  const { explanation, components, classification } = risk;

  return (
    <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Summary card */}
      <div className="md:col-span-3">
        <div
          className="rounded-lg border p-4 flex items-start gap-3"
          style={{ background: classification.bg, borderColor: classification.color + '40' }}
        >
          <div
            className="w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0"
            style={{ background: classification.color }}
          >
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span
                className="text-xs font-bold px-2 py-0.5 rounded"
                style={{ background: classification.color, color: '#FFFFFF' }}
              >
                {classification.level} RISK
              </span>
              <span className="text-xs text-ink-600 num">
                Safety: {risk.safety_score}/100 · Risk: {(risk.score * 100).toFixed(1)}%
              </span>
            </div>
            <p className="text-sm text-ink-800">{explanation.summary}</p>
          </div>
        </div>
      </div>

      {/* FOL Rules that fired */}
      <Section icon={Zap} title="FOL Rules Fired" subtitle={`${components.fol.firedRules.length} of 12 rules triggered`}>
        {components.fol.firedRules.length === 0 ? (
          <EmptyState text="No expert rules triggered for this route" icon={CheckCircle2} color="emerald" />
        ) : (
          <div className="space-y-2">
            {components.fol.firedRules.slice(0, 5).map(rule => (
              <div key={rule.id} className="border border-amber-200 bg-amber-50 rounded-md p-2.5">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-amber-900">{rule.name}</span>
                  <span className="text-[10px] num text-amber-700 font-medium">w={rule.weight.toFixed(2)}</span>
                </div>
                <code className="block text-[10px] font-mono text-amber-800 bg-white/60 p-1 rounded mb-1 leading-relaxed">{rule.statement}</code>
                <p className="text-[11px] text-ink-700">{rule.explain}</p>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Bayesian factors */}
      <Section icon={Database} title="Bayesian Factors" subtitle="Top evidence influencing probability">
        <div className="space-y-2">
          {components.bayesian.factors.slice(0, 5).map((f, i) => {
            const isUp = f.likelihoodRatio > 1;
            return (
              <div key={i} className="border border-ink-200 bg-white rounded-md p-2.5">
                <div className="flex items-center justify-between mb-1">
                  <div className="text-xs">
                    <span className="capitalize text-ink-600">{f.feature}: </span>
                    <span className="font-semibold text-ink-900 capitalize">{f.value}</span>
                  </div>
                  <span
                    className={`text-[10px] num font-semibold px-1.5 py-0.5 rounded ${
                      isUp ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {isUp ? '↑' : '↓'} LR={f.likelihoodRatio.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-ink-500 num">
                  <span>P(E|A)={f.pGivenAccident.toFixed(2)}</span>
                  <span>·</span>
                  <span>P(E|¬A)={f.pGivenNoAccident.toFixed(2)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* ML feature importance */}
      <Section icon={Brain} title="ML Model Score" subtitle="Random Forest learned weights">
        <div className="space-y-2">
          <div className="card p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-ink-600">ML risk contribution</span>
              <span className="num text-sm font-semibold text-violet-700">
                {(components.ml.score * 100).toFixed(1)}%
              </span>
            </div>
            <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-500"
                style={{ width: `${components.ml.score * 100}%` }}
              />
            </div>
          </div>

          <div className="card p-3 space-y-1.5 text-xs">
            <div className="font-semibold text-ink-900 mb-1">Fusion equation</div>
            <div className="num text-[11px] text-ink-700 leading-relaxed">
              <div>R = α·FOL + β·Bayesian + γ·ML</div>
              <div className="mt-1">
                R = {components.fol.weight.toFixed(2)}·{components.fol.score.toFixed(2)} + {components.bayesian.weight.toFixed(2)}·{components.bayesian.score.toFixed(2)} + {components.ml.weight.toFixed(2)}·{components.ml.score.toFixed(2)}
              </div>
              <div className="mt-1 font-semibold text-navy-700">R = {risk.score.toFixed(3)}</div>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}

function Section({ icon: Icon, title, subtitle, children }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4 text-navy-700" />
        <div>
          <h4 className="text-sm font-semibold text-ink-900">{title}</h4>
          <p className="text-[11px] text-ink-500">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function EmptyState({ text, icon: Icon, color = 'ink' }) {
  return (
    <div className={`text-center text-sm py-6 px-3 rounded-md bg-${color}-50 text-${color}-700 border border-${color}-200`}>
      <Icon className="w-6 h-6 mx-auto mb-1.5" />
      {text}
    </div>
  );
}
