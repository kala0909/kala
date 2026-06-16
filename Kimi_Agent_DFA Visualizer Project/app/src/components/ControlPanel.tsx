import { useState, useRef, useEffect } from 'react';
import { useDFAStore } from '@/store/dfaStore';

function SegmentedControl({
  options, value, onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex" style={{ border: '1px solid var(--color-border)' }}>
      {options.map((opt, i) => (
        <button
          key={opt}
          className="flex-1 py-1.5 px-2 text-xs font-semibold transition-all"
          style={{
            backgroundColor: value === opt ? 'var(--color-accent)' : 'transparent',
            color: value === opt ? 'var(--color-accent-inverse)' : 'var(--color-text-secondary)',
            borderRight: i < options.length - 1 ? '1px solid var(--color-border)' : 'none',
          }}
          onClick={() => onChange(opt)}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function ValidationSection() {
  const { getValidationIssues, dfa } = useDFAStore();
  const issues = getValidationIssues();

  if (dfa.states.length === 0) {
    return (
      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-warning)' }}>
        <span>⚠️</span>
        <span>No states defined</span>
      </div>
    );
  }

  if (issues.length === 0) {
    return (
      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-success)' }}>
        <span>✅</span>
        <span>DFA is valid — ready to simulate</span>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {issues.map((issue, i) => (
        <div
          key={i}
          className="flex items-start gap-2 text-xs"
          style={{ color: issue.type === 'error' ? 'var(--color-error)' : 'var(--color-warning)' }}
        >
          <span className="mt-0.5 flex-shrink-0">{issue.type === 'error' ? '❌' : '⚠️'}</span>
          <span>{issue.message}</span>
        </div>
      ))}
    </div>
  );
}

function StateListItem({ state }: { state: import('@/types/dfa').DFAState }) {
  const {
    ui, selectState, setStartState, toggleAcceptState, deleteState,
    simulation,
  } = useDFAStore();
  const isSelected = ui.selectedStateIds.includes(state.id);
  const isSimulating = simulation.status !== 'idle';

  return (
    <div
      className="flex items-center gap-2 px-3 py-2 transition-colors cursor-pointer group"
      style={{
        backgroundColor: isSelected ? 'rgba(0,0,0,0.05)' : 'transparent',
      }}
      onClick={() => selectState(state.id)}
    >
      {/* State indicator */}
      <div className="relative flex-shrink-0">
        {state.isStart && (
          <span className="absolute -left-3 top-1/2 -translate-y-1/2 text-[10px]" style={{ color: 'var(--color-text-secondary)' }}>→</span>
        )}
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center"
          style={{
            backgroundColor: state.isStart ? 'var(--color-state-start)' : 'var(--color-state-normal)',
            border: `2px solid ${state.isAccept ? 'var(--color-state-accept)' : 'var(--color-text-primary)'}`,
          }}
        />
      </div>

      {/* State name */}
      <span className="font-mono text-sm flex-1 truncate" style={{ color: 'var(--color-text-primary)' }}>
        {state.name}
      </span>

      {/* Badges */}
      <div className="flex items-center gap-1">
        {state.isStart && (
          <span className="text-[10px] font-medium px-1.5 py-0.5" style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-inverse)' }}>
            START
          </span>
        )}
        {state.isAccept && (
          <span className="text-[10px] font-medium px-1.5 py-0.5" style={{ backgroundColor: 'var(--color-success)', color: 'white' }}>
            ACCEPT
          </span>
        )}
      </div>

      {/* Actions */}
      {!isSimulating && (
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            className="p-1 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--color-text-secondary)' }}
            onClick={e => { e.stopPropagation(); setStartState(state.id); }}
            title="Set as start state"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </button>
          <button
            className="p-1 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--color-text-secondary)' }}
            onClick={e => { e.stopPropagation(); toggleAcceptState(state.id); }}
            title="Toggle accept state"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="6" />
            </svg>
          </button>
          <button
            className="p-1 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--color-error)' }}
            onClick={e => { e.stopPropagation(); deleteState(state.id); }}
            title="Delete state"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

export default function ControlPanel() {
  const {
    dfa, simulation, ui,
    addState, setInputString, startSimulation, pauseSimulation,
    resumeSimulation, resetSimulation, setSpeed,
    togglePanel, getValidationIssues,
  } = useDFAStore();

  const [showShortcuts, setShowShortcuts] = useState(false);
  const validationIssues = getValidationIssues();
  const hasErrors = validationIssues.some(i => i.type === 'error');
  const isSimulating = simulation.status !== 'idle';

  const progress = simulation.steps.length > 0
    ? ((simulation.currentStep + 1) / simulation.steps.length) * 100
    : 0;

  // Auto-advance simulation
  const simRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (simulation.status === 'running') {
      const delay = simulation.speed === 'slow' ? 800 : simulation.speed === 'fast' ? 150 : 400;
      simRef.current = setInterval(() => {
        const store = useDFAStore.getState();
        if (store.simulation.status === 'running') {
          if (store.simulation.currentStep < store.simulation.steps.length - 1) {
            store.advanceStep();
          } else {
            store.pauseSimulation();
            // Mark complete after a brief delay
            setTimeout(() => {
              useDFAStore.setState(s => ({
                simulation: { ...s.simulation, status: 'complete' },
              }));
            }, 500);
          }
        }
      }, delay);
    }
    return () => {
      if (simRef.current) clearInterval(simRef.current);
    };
  }, [simulation.status, simulation.speed]);

  const handleRunPause = () => {
    if (simulation.status === 'idle') {
      if (!hasErrors && simulation.inputString) startSimulation();
    } else if (simulation.status === 'running') {
      pauseSimulation();
    } else if (simulation.status === 'paused') {
      resumeSimulation();
    } else if (simulation.status === 'complete') {
      resetSimulation();
    }
  };

  // Keyboard shortcuts modal
  const shortcuts = [
    { key: 'A', action: 'Add new state' },
    { key: 'Delete', action: 'Delete selected' },
    { key: 'Esc', action: 'Deselect all' },
    { key: 'Ctrl + Z', action: 'Undo' },
    { key: 'Space', action: 'Run / Pause' },
    { key: '→', action: 'Step forward' },
    { key: '←', action: 'Step backward' },
    { key: 'R', action: 'Reset simulation' },
  ];

  if (ui.panelCollapsed) {
    return (
      <div
        className="flex flex-col items-center py-4 gap-4 flex-shrink-0"
        style={{
          width: '48px',
          backgroundColor: 'var(--color-surface)',
          borderRight: '1px solid var(--color-border)',
        }}
      >
        <button
          className="p-2 hover:opacity-70 transition-opacity"
          style={{ color: 'var(--color-text-secondary)' }}
          onClick={togglePanel}
          title="Expand panel"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
        <button
          className="p-2 hover:opacity-70 transition-opacity"
          style={{ color: 'var(--color-text-secondary)' }}
          onClick={() => {
            togglePanel();
            const id = addState();
            setTimeout(() => useDFAStore.getState().setEditingState(id), 50);
          }}
          title="Add state"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <>
      <div
        className="flex flex-col flex-shrink-0 overflow-hidden"
        style={{
          width: '320px',
          backgroundColor: 'var(--color-surface)',
          borderRight: '1px solid var(--color-border)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 flex-shrink-0"
          style={{ height: '48px', borderBottom: '1px solid var(--color-border)' }}
        >
          <span className="text-xs font-semibold tracking-wider" style={{ color: 'var(--color-text-primary)' }}>
            DFA CONTROLS
          </span>
          <button
            className="p-1 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--color-text-secondary)' }}
            onClick={togglePanel}
            title="Collapse panel"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
          {/* States Section */}
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-secondary)' }}>
              STATES
            </div>
            <button
              className={`btn-primary w-full text-sm mb-3 ${dfa.states.length === 0 ? 'animate-attention-pulse' : ''}`}
              onClick={() => {
                const id = addState();
                setTimeout(() => useDFAStore.getState().setEditingState(id), 50);
              }}
            >
              <span className="flex items-center justify-center gap-1">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add State
              </span>
            </button>

            {dfa.states.length === 0 ? (
              <p className="text-xs text-center py-4" style={{ color: 'var(--color-text-tertiary)' }}>
                No states yet. Click 'Add State' to begin.
              </p>
            ) : (
              <div style={{ border: '1px solid var(--color-border)' }}>
                {dfa.states.map(s => (
                  <div key={s.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <StateListItem state={s} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Input Section */}
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-secondary)' }}>
              INPUT STRING
            </div>
            <input
              type="text"
              className="input-field"
              placeholder="Enter string, e.g., abba"
              value={simulation.inputString}
              onChange={e => setInputString(e.target.value)}
              disabled={isSimulating}
            />
            <p className="text-[11px] mt-1.5" style={{ color: 'var(--color-text-tertiary)' }}>
              Alphabet: {'{'}{Array.from(new Set(dfa.transitions.flatMap(t => t.symbols).filter(s => s))).sort().join(', ') || '∅'}{'}'}
            </p>
          </div>

          {/* Simulation Controls */}
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-secondary)' }}>
              SIMULATION
            </div>
            <div className="flex gap-2 mb-3">
              <button
                className="btn-primary flex-1 text-sm flex items-center justify-center gap-1"
                onClick={handleRunPause}
                disabled={hasErrors && simulation.status === 'idle'}
              >
                {simulation.status === 'idle' && (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21" />
                    </svg>
                    Run
                  </>
                )}
                {simulation.status === 'running' && (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="4" width="4" height="16" />
                      <rect x="14" y="4" width="4" height="16" />
                    </svg>
                    Pause
                  </>
                )}
                {simulation.status === 'paused' && (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21" />
                    </svg>
                    Resume
                  </>
                )}
                {simulation.status === 'complete' && (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="1 4 1 10 7 10" />
                      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                    </svg>
                    Reset
                  </>
                )}
              </button>
              <button
                className="btn-secondary text-sm flex items-center gap-1"
                onClick={() => {
                  if (simulation.status === 'idle') startSimulation();
                  useDFAStore.getState().pauseSimulation();
                  useDFAStore.getState().stepForward();
                }}
                disabled={!simulation.inputString || (hasErrors && simulation.status === 'idle')}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21" />
                  <line x1="21" y1="3" x2="21" y2="21" stroke="currentColor" strokeWidth="2" />
                </svg>
                Step
              </button>
            </div>

            {/* Speed control */}
            <SegmentedControl
              options={['Slow', 'Normal', 'Fast']}
              value={simulation.speed.charAt(0).toUpperCase() + simulation.speed.slice(1)}
              onChange={v => setSpeed(v.toLowerCase() as 'slow' | 'normal' | 'fast')}
            />

            {/* Progress bar */}
            {isSimulating && (
              <div className="mt-3 h-0.5" style={{ backgroundColor: 'var(--color-border)' }}>
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, progress)}%`,
                    backgroundColor: 'var(--color-accent)',
                  }}
                />
              </div>
            )}
          </div>

          {/* Validation */}
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-secondary)' }}>
              VALIDATION
            </div>
            <ValidationSection />
          </div>

          {/* Export */}
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-secondary)' }}>
              EXPORT
            </div>
            <div className="flex gap-2 mb-2">
              <button
                className="btn-secondary flex-1 text-xs py-2"
                onClick={() => {
                  const data = JSON.stringify(dfa, null, 2);
                  const blob = new Blob([data], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'dfa.json';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                JSON
              </button>
              <button
                className="btn-secondary flex-1 text-xs py-2"
                onClick={() => {
                  // SVG export
                  const svg = document.querySelector('svg');
                  if (!svg) return;
                  const serializer = new XMLSerializer();
                  const source = serializer.serializeToString(svg);
                  const blob = new Blob([source], { type: 'image/svg+xml' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'dfa.svg';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                SVG
              </button>
            </div>
            <button
              className="btn-ghost w-full text-xs py-2"
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.json';
                input.onchange = (e) => {
                  const file = (e.target as HTMLInputElement).files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = (ev) => {
                    try {
                      const dfa = JSON.parse(ev.target?.result as string);
                      useDFAStore.getState().loadDFA(dfa);
                    } catch { /* ignore */ }
                  };
                  reader.readAsText(file);
                };
                input.click();
              }}
            >
              Import from JSON...
            </button>
          </div>
        </div>

        {/* Footer */}
        <div
          className="flex-shrink-0 px-4 flex items-center"
          style={{ height: '48px', borderTop: '1px solid var(--color-border)' }}
        >
          <button
            className="btn-ghost text-xs flex items-center gap-1 py-1 px-2"
            onClick={() => setShowShortcuts(true)}
          >
            <span className="text-sm">?</span>
            <span className="hidden lg:inline">Keyboard Shortcuts</span>
          </button>
        </div>
      </div>

      {/* Keyboard Shortcuts Modal */}
      {showShortcuts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
          <div
            className="w-full max-w-md mx-4"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
              <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>Keyboard Shortcuts</h3>
              <button
                className="p-1 hover:opacity-70 transition-opacity"
                style={{ color: 'var(--color-text-secondary)' }}
                onClick={() => setShowShortcuts(false)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="px-5 py-4">
              <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                {shortcuts.map(s => (
                  <div key={s.key} className="flex items-center justify-between py-1.5">
                    <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{s.action}</span>
                    <kbd
                      className="font-mono text-xs px-1.5 py-0.5"
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        border: '1px solid var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      {s.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
            <div className="px-5 py-3 flex justify-end" style={{ borderTop: '1px solid var(--color-border)' }}>
              <button className="btn-secondary text-xs" onClick={() => setShowShortcuts(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
