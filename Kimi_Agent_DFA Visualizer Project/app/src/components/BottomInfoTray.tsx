import { useDFAStore } from '@/store/dfaStore';

function TransitionTableTab() {
  const { dfa, simulation } = useDFAStore();
  const alphabet = Array.from(new Set(dfa.transitions.flatMap(t => t.symbols).filter(s => s))).sort();

  const currentStep = simulation.currentStep >= 0 && simulation.steps.length > 0
    ? simulation.steps[Math.min(simulation.currentStep, simulation.steps.length - 1)]
    : null;

  return (
    <div className="overflow-x-auto">
      {dfa.states.length === 0 ? (
        <p className="text-sm py-4 text-center" style={{ color: 'var(--color-text-tertiary)' }}>
          Build a DFA to see the transition table.
        </p>
      ) : (
        <table className="w-full text-sm" style={{ maxWidth: '600px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
              <th className="text-left px-3 py-2 text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>State</th>
              {alphabet.map(sym => (
                <th key={sym} className="text-left px-3 py-2 text-xs font-medium font-mono" style={{ color: 'var(--color-text-secondary)' }}>
                  {sym}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dfa.states.map(state => {
              const isActive = currentStep?.toState === state.id ||
                (currentStep?.fromState === state.id && simulation.currentStep === 0);
              return (
                <tr
                  key={state.id}
                  style={{
                    borderBottom: '1px solid var(--color-border)',
                    backgroundColor: isActive ? 'rgba(15, 98, 254, 0.05)' : 'transparent',
                  }}
                >
                  <td className="px-3 py-2 font-mono" style={{ color: 'var(--color-text-primary)' }}>
                    {state.isStart && <span style={{ color: 'var(--color-state-active)' }}>→ </span>}
                    {state.isAccept && <span>* </span>}
                    {state.name}
                  </td>
                  {alphabet.map(sym => {
                    const transition = dfa.transitions.find(
                      t => t.source === state.id && t.symbols.includes(sym)
                    );
                    const targetState = transition ? dfa.states.find(s => s.id === transition.target) : null;
                    const cellActive = currentStep?.fromState === state.id && currentStep?.symbol === sym;
                    return (
                      <td
                        key={sym}
                        className="px-3 py-2 font-mono"
                        style={{
                          color: targetState ? 'var(--color-text-primary)' : 'var(--color-text-tertiary)',
                          backgroundColor: cellActive ? 'rgba(15, 98, 254, 0.1)' : 'transparent',
                          border: cellActive ? '1px solid var(--color-border-focus)' : '1px solid transparent',
                        }}
                      >
                        {targetState ? targetState.name : '—'}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

function FormalDefinitionTab() {
  const { dfa } = useDFAStore();
  const startState = dfa.states.find(s => s.isStart);
  const acceptStates = dfa.states.filter(s => s.isAccept);
  const alphabet = Array.from(new Set(dfa.transitions.flatMap(t => t.symbols).filter(s => s))).sort();

  if (dfa.states.length === 0) {
    return (
      <p className="text-sm py-4 text-center" style={{ color: 'var(--color-text-tertiary)' }}>
        Build a DFA to see the formal definition.
      </p>
    );
  }

  return (
    <div className="font-mono text-sm space-y-1" style={{ color: 'var(--color-text-primary)' }}>
      <div className="mb-3 text-base" style={{ color: 'var(--color-text-primary)' }}>
        M = (Q, Σ, δ, q₀, F)
      </div>
      <div>
        <span style={{ color: 'var(--color-text-secondary)' }}>Q</span>
        <span className="mx-2">=</span>
        {'{'}{dfa.states.map(s => s.name).join(', ')}{'}'}
      </div>
      <div>
        <span style={{ color: 'var(--color-text-secondary)' }}>Σ</span>
        <span className="mx-2">=</span>
        {'{'}{alphabet.join(', ') || '∅'}{'}'}
      </div>
      <div>
        <span style={{ color: 'var(--color-text-secondary)' }}>q₀</span>
        <span className="mx-2">=</span>
        {startState ? startState.name : 'undefined'}
      </div>
      <div>
        <span style={{ color: 'var(--color-text-secondary)' }}>F</span>
        <span className="mx-2">=</span>
        {'{'}{acceptStates.map(s => s.name).join(', ') || '∅'}{'}'}
      </div>
    </div>
  );
}

function ExplanationTab() {
  const { dfa, simulation } = useDFAStore();

  // Simple explanation generation
  const acceptStates = dfa.states.filter(s => s.isAccept);
  let explanation = '';
  if (dfa.states.length === 0) {
    explanation = 'Build a DFA to see an explanation.';
  } else {
    explanation = `This DFA has ${dfa.states.length} states with alphabet {${Array.from(new Set(dfa.transitions.flatMap(t => t.symbols).filter(s => s))).sort().join(', ') || '∅'}}. It accepts strings that end in state(s) {${acceptStates.map(s => s.name).join(', ') || 'none'}}.`;
  }

  return (
    <div className="text-sm space-y-3">
      {dfa.states.length > 0 && (
        <p style={{ color: 'var(--color-text-secondary)' }}>{explanation}</p>
      )}

      {/* Simulation log */}
      {simulation.steps.length > 0 && (
        <div className="space-y-1 mt-4">
          <div className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-secondary)' }}>
            Simulation Log
          </div>
          {simulation.steps.map((step, i) => {
            const fromState = dfa.states.find(s => s.id === step.fromState);
            const toState = step.toState === '__TRAP__'
              ? { name: 'TRAP' }
              : dfa.states.find(s => s.id === step.toState);
            const isCurrent = i === simulation.currentStep;
            return (
              <div
                key={i}
                className="font-mono text-xs py-1 px-2"
                style={{
                  backgroundColor: isCurrent ? 'rgba(15, 98, 254, 0.08)' : 'transparent',
                  color: 'var(--color-text-primary)',
                }}
              >
                Step {i + 1}: {fromState?.name} --{step.symbol}--&gt; {toState?.name}
                <span className="ml-2" style={{ color: 'var(--color-text-tertiary)' }}>
                  (remaining: "{simulation.inputString.slice(i + 1)}")
                </span>
              </div>
            );
          })}

          {/* Result */}
          {simulation.status === 'complete' && (() => {
            const lastStep = simulation.steps[simulation.steps.length - 1];
            if (!lastStep) return null;
            const endState = lastStep.toState === '__TRAP__'
              ? null
              : dfa.states.find(s => s.id === lastStep.toState);
            const isAccepted = endState?.isAccept || false;
            return (
              <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
                <div
                  className="font-semibold"
                  style={{ color: isAccepted ? 'var(--color-success)' : 'var(--color-error)' }}
                >
                  {isAccepted ? '✅ Accepted' : '❌ Rejected'}
                </div>
                <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                  {isAccepted
                    ? `The machine ended in accepting state ${endState?.name}.`
                    : lastStep.toState === '__TRAP__'
                      ? 'The machine encountered a missing transition and entered the trap state.'
                      : `The machine ended in non-accepting state ${endState?.name}.`
                  }
                </p>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

export default function BottomInfoTray() {
  const { ui, setActiveInfoTab, toggleInfoTray } = useDFAStore();
  const tabs = [
    { key: 'table' as const, label: 'Transition Table' },
    { key: 'definition' as const, label: 'Formal Definition' },
    { key: 'explanation' as const, label: 'Explanation' },
  ];

  return (
    <div
      className="flex-shrink-0 flex flex-col"
      style={{
        height: ui.infoTrayExpanded ? '280px' : '40px',
        backgroundColor: 'var(--color-surface)',
        borderTop: '1px solid var(--color-border)',
        transition: 'height 0.3s ease',
      }}
    >
      {/* Tab bar */}
      <div
        className="flex items-center flex-shrink-0"
        style={{ height: '40px', borderBottom: ui.infoTrayExpanded ? '1px solid var(--color-border)' : 'none' }}
      >
        {tabs.map(tab => (
          <button
            key={tab.key}
            className="flex-1 h-full text-sm font-semibold transition-colors relative"
            style={{
              color: ui.activeInfoTab === tab.key ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
            }}
            onClick={() => {
              setActiveInfoTab(tab.key);
              if (!ui.infoTrayExpanded) toggleInfoTray();
            }}
          >
            {tab.label}
            {ui.activeInfoTab === tab.key && (
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5"
                style={{ backgroundColor: 'var(--color-accent)' }}
              />
            )}
          </button>
        ))}
        <button
          className="px-3 h-full flex items-center justify-center"
          style={{ color: 'var(--color-text-secondary)' }}
          onClick={toggleInfoTray}
          title={ui.infoTrayExpanded ? 'Collapse' : 'Expand'}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{ transform: ui.infoTrayExpanded ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.3s' }}
          >
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>
      </div>

      {/* Content */}
      {ui.infoTrayExpanded && (
        <div className="flex-1 overflow-y-auto p-4">
          {ui.activeInfoTab === 'table' && <TransitionTableTab />}
          {ui.activeInfoTab === 'definition' && <FormalDefinitionTab />}
          {ui.activeInfoTab === 'explanation' && <ExplanationTab />}
        </div>
      )}
    </div>
  );
}
