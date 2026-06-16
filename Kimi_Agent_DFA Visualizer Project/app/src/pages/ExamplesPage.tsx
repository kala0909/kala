import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { exampleDFAs } from '@/data/examples';
import { useDFAStore } from '@/store/dfaStore';
import type { ExampleDFA } from '@/types/dfa';

function ExampleSVGPreview({ example, className }: { example: ExampleDFA; className?: string }) {
  const states = example.dfa.states;
  const transitions = example.dfa.transitions;
  const viewBoxW = Math.max(...states.map(s => s.x)) + 100;
  const viewBoxH = Math.max(...states.map(s => s.y)) + 100;

  const renderTransition = (t: typeof transitions[0]) => {
    const src = states.find(s => s.id === t.source);
    const tgt = states.find(s => s.id === t.target);
    if (!src || !tgt) return null;

    const same = t.source === t.target;
    const r = 20;

    if (same) {
      return (
        <g key={t.id}>
          <path
            d={`M ${src.x} ${src.y - r} Q ${src.x - 50} ${src.y - 50} ${src.x} ${src.y - r - 2}`}
            fill="none"
            stroke="var(--color-transition-line)"
            strokeWidth="1.5"
            markerEnd="url(#ex-arrow)"
          />
          <text x={src.x - 25} y={src.y - 40} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--color-text-secondary)">
            {t.symbols.join(',')}
          </text>
        </g>
      );
    }

    const dx = tgt.x - src.x;
    const dy = tgt.y - src.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len === 0) return null;
    const ux = dx / len;
    const uy = dy / len;
    const sx = src.x + ux * r;
    const sy = src.y + uy * r;
    const ex = tgt.x - ux * r;
    const ey = tgt.y - uy * r;

    return (
      <g key={t.id}>
        <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="var(--color-transition-line)" strokeWidth="1.5" markerEnd="url(#ex-arrow)" />
        <text x={(sx + ex) / 2} y={(sy + ey) / 2 - 8} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--color-text-secondary)">
          {t.symbols.join(',')}
        </text>
      </g>
    );
  };

  return (
    <svg className={className} viewBox={`0 0 ${viewBoxW} ${viewBoxH}`} width="100%" height="100%">
      <defs>
        <marker id="ex-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="var(--color-transition-line)" />
        </marker>
      </defs>
      {transitions.map(renderTransition)}
      {states.map(s => (
        <g key={s.id}>
          {s.isAccept && <circle cx={s.x} cy={s.y} r="23" fill="none" stroke="var(--color-text-primary)" strokeWidth="1.5" />}
          {s.isStart && <line x1={s.x - 40} y1={s.y} x2={s.x - 22} y2={s.y} stroke="var(--color-text-primary)" strokeWidth="1.5" markerEnd="url(#ex-arrow)" />}
          <circle
            cx={s.x} cy={s.y} r="20"
            fill={s.isStart ? 'var(--color-state-start)' : 'var(--color-state-normal)'}
            stroke="var(--color-text-primary)"
            strokeWidth="2"
          />
          <text x={s.x} y={s.y + 4} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill={s.isStart ? 'var(--color-accent-inverse)' : 'var(--color-text-primary)'}>
            {s.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

function ExampleDetailModal({ example, onClose }: { example: ExampleDFA; onClose: () => void }) {
  const navigate = useNavigate();
  const { loadDFA, setInputString } = useDFAStore();

  const alphabet = Array.from(new Set(example.dfa.transitions.flatMap(t => t.symbols))).sort();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div
        className="w-full max-w-2xl mx-4 max-h-[85vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
          border: '1px solid var(--color-border)',
        }}
      >
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>{example.title}</h2>
          <button
            className="p-1 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--color-text-secondary)' }}
            onClick={onClose}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-4 space-y-5">
          {/* SVG Preview */}
          <div className="flex justify-center" style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)' }}>
            <ExampleSVGPreview example={example} className="w-full max-w-lg" />
          </div>

          {/* Description */}
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{example.description}</p>

          {/* Formal Definition */}
          <div>
            <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Formal Definition</h3>
            <div className="font-mono text-sm space-y-1 p-3" style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
              <div>M = (Q, Σ, δ, q₀, F)</div>
              <div className="mt-2">Q = {'{'}{example.dfa.states.map(s => s.name).join(', ')}{'}'}</div>
              <div>Σ = {'{'}{alphabet.join(', ')}{'}'}</div>
              <div>q₀ = {example.dfa.states.find(s => s.isStart)?.name || 'undefined'}</div>
              <div>F = {'{'}{example.dfa.states.filter(s => s.isAccept).map(s => s.name).join(', ') || '∅'}{'}'}</div>
            </div>
          </div>

          {/* Transition Table */}
          <div>
            <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Transition Table</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" style={{ border: '1px solid var(--color-border)' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                    <th className="text-left px-3 py-2 text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>State</th>
                    {alphabet.map(sym => (
                      <th key={sym} className="text-left px-3 py-2 text-xs font-medium font-mono" style={{ color: 'var(--color-text-secondary)' }}>{sym}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {example.dfa.states.map(state => (
                    <tr key={state.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td className="px-3 py-2 font-mono" style={{ color: 'var(--color-text-primary)' }}>
                        {state.isStart && <span style={{ color: 'var(--color-state-active)' }}>→ </span>}
                        {state.isAccept && <span>* </span>}
                        {state.name}
                      </td>
                      {alphabet.map(sym => {
                        const t = example.dfa.transitions.find(tr => tr.source === state.id && tr.symbols.includes(sym));
                        const target = t ? example.dfa.states.find(s => s.id === t.target) : null;
                        return (
                          <td key={sym} className="px-3 py-2 font-mono" style={{ color: target ? 'var(--color-text-primary)' : 'var(--color-text-tertiary)' }}>
                            {target ? target.name : '—'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Example Strings */}
          <div>
            <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Example Strings</h3>
            <div className="space-y-2">
              <div className="text-sm" style={{ color: 'var(--color-success)' }}>
                ✅ Accepted: {example.acceptedExamples.map(s => `'${s}'`).join(', ')}
              </div>
              <div className="text-sm" style={{ color: 'var(--color-error)' }}>
                ❌ Rejected: {example.rejectedExamples.map(s => `'${s}'`).join(', ')}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 px-6 py-4" style={{ borderTop: '1px solid var(--color-border)' }}>
          <button
            className="btn-primary flex-1"
            onClick={() => {
              loadDFA(JSON.parse(JSON.stringify(example.dfa)));
              setInputString(example.acceptedExamples[0] || '');
              navigate('/simulator');
            }}
          >
            Load in Simulator
          </button>
          <button className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ExamplesPage() {
  const [selectedExample, setSelectedExample] = useState<ExampleDFA | null>(null);
  const [visibleCards, setVisibleCards] = useState<Set<number>>(new Set());
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const navigate = useNavigate();
  const { loadDFA, setInputString } = useDFAStore();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-index'));
            setVisibleCards(prev => new Set([...prev, idx]));
          }
        });
      },
      { threshold: 0.1 }
    );

    cardRefs.current.forEach(ref => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="px-4 md:px-8 py-8 md:py-12" style={{ borderBottom: '1px solid var(--color-border)' }}>
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            Example DFAs
          </h1>
          <p className="mt-3 text-sm max-w-xl" style={{ color: 'var(--color-text-secondary)' }}>
            Explore pre-built DFA examples. Click any card to load it into the simulator and experiment with different input strings.
          </p>
        </div>
      </div>

      {/* Grid */}
      <div className="px-4 md:px-8 py-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exampleDFAs.map((example, i) => (
            <div
              key={example.id}
              ref={el => { cardRefs.current[i] = el; }}
              data-index={i}
              className="card-surface overflow-hidden transition-all duration-200 hover:-translate-y-0.5 group"
              style={{
                opacity: visibleCards.has(i) ? 1 : 0,
                transform: visibleCards.has(i) ? 'translateY(0)' : 'translateY(20px)',
                transition: `opacity 0.5s ease ${i * 0.06}s, transform 0.5s ease ${i * 0.06}s`,
                padding: 0,
              }}
            >
              {/* SVG Preview */}
              <div className="h-44 flex items-center justify-center" style={{ backgroundColor: 'var(--color-background)', borderBottom: '1px solid var(--color-border)' }}>
                <ExampleSVGPreview example={example} className="h-full p-4" />
              </div>

              {/* Content */}
              <div className="p-5">
                <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>
                  {example.title}
                </h3>
                <p className="text-xs leading-relaxed mb-3 line-clamp-3" style={{ color: 'var(--color-text-secondary)' }}>
                  {example.description}
                </p>
                <span
                  className="inline-block text-[11px] font-medium px-2 py-0.5 mb-3"
                  style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-text-secondary)' }}
                >
                  Σ = {'{'}{example.alphabet.join(', ')}{'}'}
                </span>

                {/* Actions */}
                <div className="flex gap-2 mt-2">
                  <button
                    className="btn-primary flex-1 text-xs py-2"
                    onClick={() => {
                      loadDFA(JSON.parse(JSON.stringify(example.dfa)));
                      setInputString(example.acceptedExamples[0] || '');
                      navigate('/simulator');
                    }}
                  >
                    Load in Simulator
                  </button>
                  <button
                    className="btn-ghost px-3 py-2"
                    onClick={() => setSelectedExample(example)}
                    title="View details"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedExample && (
        <ExampleDetailModal example={selectedExample} onClose={() => setSelectedExample(null)} />
      )}
    </div>
  );
}
