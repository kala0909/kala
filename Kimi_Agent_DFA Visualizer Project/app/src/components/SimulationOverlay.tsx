import { useDFAStore } from '@/store/dfaStore';

export default function SimulationOverlay() {
  const { dfa, simulation } = useDFAStore();

  if (simulation.status === 'idle' || simulation.steps.length === 0) return null;

  const currentStep = simulation.currentStep >= 0
    ? simulation.steps[Math.min(simulation.currentStep, simulation.steps.length - 1)]
    : null;

  if (!currentStep) return null;

  const currentState = dfa.states.find(s => s.id === currentStep.toState) ||
    (currentStep.toState === '__TRAP__' ? { name: 'TRAP', id: '__TRAP__', isAccept: false } : null);

  const remaining = simulation.inputString.slice(simulation.currentStep + 1);

  const statusConfig = {
    running: { label: 'Running', bg: 'var(--color-border-focus)', text: 'var(--color-accent-inverse)' },
    paused: { label: 'Paused', bg: 'var(--color-warning)', text: '#000' },
    complete: { label: simulation.steps[simulation.steps.length - 1]?.toState && dfa.states.find(s => s.id === simulation.steps[simulation.steps.length - 1].toState)?.isAccept ? 'Accepted' : 'Rejected', bg: dfa.states.find(s => s.id === simulation.steps[simulation.steps.length - 1]?.toState)?.isAccept ? 'var(--color-success)' : 'var(--color-error)', text: 'white' },
  };

  const config = statusConfig[simulation.status];

  return (
    <div
      className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-3"
      style={{
        backgroundColor: 'var(--color-surface-elevated)',
        border: '1px solid var(--color-border)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
      }}
    >
      {/* Current state */}
      <div
        className="w-8 h-8 flex items-center justify-center font-mono text-xs font-semibold"
        style={{
          backgroundColor: 'var(--color-state-active)',
          color: 'var(--color-accent-inverse)',
          borderRadius: '50%',
        }}
      >
        {currentState?.name?.charAt(0) || '?'}
      </div>

      {/* Current symbol */}
      <div className="font-mono text-sm" style={{ color: 'var(--color-text-primary)' }}>
        [{currentStep.symbol}]
      </div>

      {/* Arrow */}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-tertiary)" strokeWidth="2">
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
      </svg>

      {/* Remaining */}
      <div className="font-mono text-sm" style={{ color: 'var(--color-text-tertiary)' }}>
        "{remaining}"
      </div>

      {/* Status badge */}
      <span
        className="text-xs font-semibold px-2 py-0.5"
        style={{ backgroundColor: config.bg, color: config.text }}
      >
        {config.label}
      </span>
    </div>
  );
}
