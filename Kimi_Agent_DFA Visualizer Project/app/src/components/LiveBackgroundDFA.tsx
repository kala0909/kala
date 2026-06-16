import { useState, useEffect, useCallback } from 'react';

const STATES = [
  { id: 'q0', x: 120, y: 80, isStart: true, isAccept: false },
  { id: 'q1', x: 280, y: 80, isStart: false, isAccept: false },
  { id: 'q2', x: 440, y: 80, isStart: false, isAccept: true },
];

const TRANSITIONS = [
  { source: 'q0', target: 'q1', symbol: 'a', labelX: 180, labelY: 55 },
  { source: 'q1', target: 'q2', symbol: 'b', labelX: 340, labelY: 55 },
  { source: 'q2', target: 'q0', symbol: 'a', labelX: 340, labelY: 115 },
  { source: 'q2', target: 'q0', symbol: 'b', labelX: 220, labelY: 125 },
  { source: 'q0', target: 'q0', symbol: 'b', loop: true },
  { source: 'q1', target: 'q1', symbol: 'a', loop: true },
];

const INPUT = 'abab';
const STEP_DELAY = 1000;
const PAUSE_BETWEEN = 1500;

export default function LiveBackgroundDFA() {
  const [activeState, setActiveState] = useState('q0');
  const [activeTransition, setActiveTransition] = useState<number>(-1);
  const [inputIndex, setInputIndex] = useState(0);

  const runStep = useCallback((step: number) => {
    if (step >= INPUT.length) {
      setTimeout(() => {
        setActiveState('q0');
        setActiveTransition(-1);
        setInputIndex(0);
      }, PAUSE_BETWEEN);
      return;
    }

    const symbol = INPUT[step];
    let transIdx = -1;
    if (activeState === 'q0' && symbol === 'a') {
      transIdx = 0;
      setTimeout(() => setActiveState('q1'), STEP_DELAY * 0.6);
    } else if (activeState === 'q0' && symbol === 'b') {
      transIdx = 4;
    } else if (activeState === 'q1' && symbol === 'b') {
      transIdx = 1;
      setTimeout(() => setActiveState('q2'), STEP_DELAY * 0.6);
    } else if (activeState === 'q1' && symbol === 'a') {
      transIdx = 5;
    } else if (activeState === 'q2' && (symbol === 'a' || symbol === 'b')) {
      transIdx = symbol === 'a' ? 2 : 3;
      setTimeout(() => setActiveState('q0'), STEP_DELAY * 0.6);
    }

    setActiveTransition(transIdx);
    setInputIndex(step + 1);

    setTimeout(() => {
      setActiveTransition(-1);
      runStep(step + 1);
    }, STEP_DELAY);
  }, [activeState]);

  useEffect(() => {
    const timer = setTimeout(() => runStep(0), 500);
    return () => clearTimeout(timer);
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (inputIndex === 0 && activeState === 'q0') {
      const timer = setTimeout(() => runStep(0), PAUSE_BETWEEN);
      return () => clearTimeout(timer);
    }
  }, [inputIndex, activeState]);

  return (
    <svg
      width="560"
      height="180"
      viewBox="0 0 560 180"
      className="absolute inset-0 w-full h-full"
      style={{ opacity: 0.15 }}
    >
      <defs>
        <marker id="arrow-bg" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="var(--color-transition-line)" />
        </marker>
        <marker id="arrow-active-bg" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="var(--color-state-active)" />
        </marker>
      </defs>

      {/* Grid */}
      <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="0.8" fill="var(--color-canvas-grid)" opacity="0.5" />
      </pattern>
      <rect width="100%" height="100%" fill="url(#grid)" />

      {/* Input string display */}
      <text x="280" y="20" textAnchor="middle" fontSize="14" fontFamily="var(--font-mono)" fill="var(--color-text-secondary)">
        {INPUT.split('').map((ch, i) => (
          <tspan key={i} fill={i === inputIndex ? 'var(--color-state-active)' : 'var(--color-text-tertiary)'} fontWeight={i === inputIndex ? 600 : 400}>
            {ch}
          </tspan>
        ))}
      </text>

      {/* Transitions */}
      {TRANSITIONS.map((t, i) => {
        const isActive = activeTransition === i;
        const src = STATES.find(s => s.id === t.source)!;
        if (t.loop) {
          return (
            <g key={i}>
              <path
                d={`M ${src.x} ${src.y - 20} Q ${src.x} ${src.y - 60} ${src.x + 30} ${src.y - 35}`}
                fill="none"
                stroke={isActive ? 'var(--color-state-active)' : 'var(--color-transition-line)'}
                strokeWidth={isActive ? 2.5 : 1.5}
                markerEnd={isActive ? 'url(#arrow-active-bg)' : 'url(#arrow-bg)'}
              />
              <text x={src.x + 15} y={src.y - 55} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="var(--color-text-secondary)">{t.symbol}</text>
            </g>
          );
        }
        const tgt = STATES.find(s => s.id === t.target)!;
        const dx = tgt.x - src.x;
        const dy = tgt.y - src.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        const nx = -dy / len;
        const ny = dx / len;
        const offset = i === 2 ? -12 : i === 3 ? 12 : 0;
        const sx = src.x + nx * offset;
        const sy = src.y + ny * offset;
        const tx = tgt.x + nx * offset;
        const ty = tgt.y + ny * offset;
        return (
          <g key={i}>
            <line
              x1={sx} y1={sy} x2={tx} y2={ty}
              stroke={isActive ? 'var(--color-state-active)' : 'var(--color-transition-line)'}
              strokeWidth={isActive ? 2.5 : 1.5}
              markerEnd={isActive ? 'url(#arrow-active-bg)' : 'url(#arrow-bg)'}
            />
            {t.labelX && (
              <text x={t.labelX} y={t.labelY} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="var(--color-text-secondary)">{t.symbol}</text>
            )}
          </g>
        );
      })}

      {/* States */}
      {STATES.map(s => {
        const isActive = activeState === s.id;
        return (
          <g key={s.id}>
            {/* Start arrow */}
            {s.isStart && (
              <g>
                <line x1={s.x - 50} y1={s.y} x2={s.x - 22} y2={s.y} stroke="var(--color-text-primary)" strokeWidth="1.5" markerEnd="url(#arrow-bg)" />
                <text x={s.x - 55} y={s.y - 8} fontSize="11" fill="var(--color-text-secondary)">start</text>
              </g>
            )}
            {/* Accept ring */}
            {s.isAccept && (
              <circle cx={s.x} cy={s.y} r="22" fill="none" stroke="var(--color-text-primary)" strokeWidth="1.5" />
            )}
            {/* State circle */}
            <circle
              cx={s.x} cy={s.y} r="18"
              fill={isActive ? 'var(--color-state-active)' : 'var(--color-state-normal)'}
              stroke={isActive ? 'var(--color-state-active)' : 'var(--color-text-primary)'}
              strokeWidth="1.5"
            />
            {/* Active pulse */}
            {isActive && (
              <circle cx={s.x} cy={s.y} r="18" fill="none" stroke="var(--color-state-active)" strokeWidth="2" opacity="0.3" className="animate-pulse-ring" />
            )}
            {/* Label */}
            <text
              x={s.x} y={s.y + 4}
              textAnchor="middle"
              fontSize="11"
              fontFamily="var(--font-mono)"
              fontWeight="500"
              fill={isActive ? 'var(--color-accent-inverse)' : 'var(--color-text-primary)'}
            >
              {s.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
