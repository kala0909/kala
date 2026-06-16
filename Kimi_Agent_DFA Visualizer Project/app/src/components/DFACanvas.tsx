import { useRef, useState, useCallback, useEffect } from 'react';
import { useDFAStore } from '@/store/dfaStore';
import type { DFAState, DFATransition } from '@/types/dfa';

const STATE_RADIUS = 30;
const ACTIVE_RADIUS = 33;

interface CanvasState {
  zoom: number;
  panX: number;
  panY: number;
  isPanning: boolean;
  panStartX: number;
  panStartY: number;
  connectingFrom: string | null;
  connectMouseX: number;
  connectMouseY: number;
}

function getEdgePoints(
  x1: number, y1: number, x2: number, y2: number,
  r1: number = STATE_RADIUS, r2: number = STATE_RADIUS,
  offset: number = 0
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len === 0) return { sx: x1, sy: y1, ex: x2, ey: y2 };
  const ux = dx / len;
  const uy = dy / len;
  const perpX = -uy;
  const perpY = ux;
  const ox = perpX * offset;
  const oy = perpY * offset;
  return {
    sx: x1 + ux * r1 + ox,
    sy: y1 + uy * r1 + oy,
    ex: x2 - ux * r2 + ox,
    ey: y2 - uy * r2 + oy,
  };
}

export default function DFACanvas() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [canvas, setCanvas] = useState<CanvasState>({
    zoom: 1, panX: 0, panY: 0, isPanning: false,
    panStartX: 0, panStartY: 0,
    connectingFrom: null, connectMouseX: 0, connectMouseY: 0,
  });

  const {
    dfa, simulation, ui,
    selectState, selectTransition, setContextMenu, setEditingState,
    addState, deleteState, moveState, addTransition, deleteTransition,
    setStartState, toggleAcceptState, updateStateName, updateTransitionSymbols,
    setEditingTransition, startSimulation, resetSimulation,
  } = useDFAStore();

  const isSimulating = simulation.status === 'running' || simulation.status === 'paused' || simulation.status === 'complete';

  // Zoom with scroll
  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setCanvas(prev => ({
        ...prev,
        zoom: Math.max(0.2, Math.min(2, prev.zoom + delta)),
      }));
    }
  }, []);

  // Pan
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target === svgRef.current || (e.target as Element).tagName === 'rect') {
      setCanvas(prev => ({
        ...prev,
        isPanning: true,
        panStartX: e.clientX - prev.panX,
        panStartY: e.clientY - prev.panY,
      }));
      selectState(null);
      selectTransition(null);
      setContextMenu(null);
    }
  }, [selectState, selectTransition, setContextMenu]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setCanvas(prev => {
      if (prev.isPanning) {
        return { ...prev, panX: e.clientX - prev.panStartX, panY: e.clientY - prev.panStartY };
      }
      if (prev.connectingFrom) {
        const rect = svgRef.current?.getBoundingClientRect();
        if (rect) {
          return {
            ...prev,
            connectMouseX: (e.clientX - rect.left - prev.panX) / prev.zoom,
            connectMouseY: (e.clientY - rect.top - prev.panY) / prev.zoom,
          };
        }
      }
      return prev;
    });
  }, []);

  const handleMouseUp = useCallback(() => {
    setCanvas(prev => ({ ...prev, isPanning: false }));
  }, []);

  // State interactions
  const handleStateMouseDown = useCallback((e: React.MouseEvent, stateId: string) => {
    e.stopPropagation();
    if (isSimulating) return;

    const state = dfa.states.find(s => s.id === stateId);
    if (!state) return;

    // Check if dragging from handle (edge of state) to create connection
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect) {
      const mx = (e.clientX - rect.left - canvas.panX) / canvas.zoom;
      const my = (e.clientY - rect.top - canvas.panY) / canvas.zoom;
      const dist = Math.sqrt((mx - state.x) ** 2 + (my - state.y) ** 2);
      if (dist > STATE_RADIUS * 0.8) {
        // Start connection
        setCanvas(prev => ({
          ...prev,
          connectingFrom: stateId,
          connectMouseX: mx,
          connectMouseY: my,
        }));
        return;
      }
    }

    // Drag state
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = state.x;
    const origY = state.y;

    const onMove = (ev: MouseEvent) => {
      const dx = (ev.clientX - startX) / canvas.zoom;
      const dy = (ev.clientY - startY) / canvas.zoom;
      moveState(stateId, origX + dx, origY + dy);
    };

    const onUp = (ev: MouseEvent) => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);

      // Check if dropped on another state -> create transition
      const cvs = canvas;
      if (cvs.connectingFrom) {
        const rect2 = svgRef.current?.getBoundingClientRect();
        if (rect2) {
          const mx = (ev.clientX - rect2.left - cvs.panX) / cvs.zoom;
          const my = (ev.clientY - rect2.top - cvs.panY) / cvs.zoom;
          const targetState = dfa.states.find(s => {
            if (s.id === cvs.connectingFrom) return false;
            return Math.sqrt((mx - s.x) ** 2 + (my - s.y) ** 2) < STATE_RADIUS;
          });
          if (targetState) {
            addTransition(cvs.connectingFrom, targetState.id, ['']);
          }
        }
        setCanvas(prev => ({ ...prev, connectingFrom: null }));
      }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    selectState(stateId);
    setContextMenu(null);
  }, [dfa.states, canvas, isSimulating, moveState, addTransition, selectState, setContextMenu]);

  const handleStateDoubleClick = useCallback((stateId: string) => {
    if (isSimulating) return;
    setEditingState(stateId);
  }, [isSimulating, setEditingState]);

  const handleStateRightClick = useCallback((e: React.MouseEvent, stateId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSimulating) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect) {
      setContextMenu({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        stateId,
      });
    }
  }, [isSimulating, setContextMenu]);

  const handleTransitionDoubleClick = useCallback((transId: string) => {
    if (isSimulating) return;
    setEditingTransition(transId);
  }, [isSimulating, setEditingTransition]);

  const handleTransitionClick = useCallback((transId: string) => {
    selectTransition(transId);
    selectState(null);
    setContextMenu(null);
  }, [selectTransition, selectState, setContextMenu]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        ui.selectedStateIds.forEach(id => deleteState(id));
        ui.selectedTransitionIds.forEach(id => deleteTransition(id));
      }
      if (e.key === 'Escape') {
        selectState(null);
        selectTransition(null);
        setContextMenu(null);
        setEditingState(null);
        setEditingTransition(null);
      }
      if (e.key === 'a' || e.key === 'A') {
        if (!e.ctrlKey && !e.metaKey) {
          const rect = svgRef.current?.getBoundingClientRect();
          if (rect) {
            const cx = (rect.width / 2 - canvas.panX) / canvas.zoom;
            const cy = (rect.height / 2 - canvas.panY) / canvas.zoom;
            const id = addState(cx, cy);
            setTimeout(() => setEditingState(id), 50);
          }
        }
      }
      if (e.key === ' ' && simulation.inputString) {
        e.preventDefault();
        if (simulation.status === 'idle' || simulation.status === 'paused') {
          startSimulation();
        }
      }
      if (e.key === 'r' || e.key === 'R') {
        resetSimulation();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [ui.selectedStateIds, ui.selectedTransitionIds, canvas, simulation, deleteState, deleteTransition, selectState, selectTransition, setContextMenu, setEditingState, setEditingTransition, addState, startSimulation, resetSimulation]);

  // Get active state/transition from simulation
  const currentStep = simulation.currentStep >= 0 && simulation.steps.length > 0
    ? simulation.steps[Math.min(simulation.currentStep, simulation.steps.length - 1)]
    : null;

  const activeStateId = currentStep?.toState ||
    (simulation.steps.length > 0 && simulation.currentStep === -1
      ? dfa.states.find(s => s.isStart)?.id
      : null);

  const activeTransitionId = simulation.currentStep > 0 && simulation.currentStep < simulation.steps.length
    ? (() => {
        const step = simulation.steps[simulation.currentStep];
        return dfa.transitions.find(t =>
          t.source === step.fromState &&
          t.target === step.toState &&
          t.symbols.includes(step.symbol)
        )?.id || null;
      })()
    : null;

  const renderState = (state: DFAState) => {
    const isSelected = ui.selectedStateIds.includes(state.id);
    const isActive = activeStateId === state.id;
    const isStart = state.isStart;
    const isAccept = state.isAccept;
    const isEditing = ui.editingStateId === state.id;

    return (
      <g
        key={state.id}
        onMouseDown={e => handleStateMouseDown(e, state.id)}
        onDoubleClick={() => handleStateDoubleClick(state.id)}
        onContextMenu={e => handleStateRightClick(e, state.id)}
        className={isSimulating ? '' : 'cursor-pointer'}
        style={{ opacity: isSimulating && !isActive ? 0.4 : 1 }}
      >
        {/* Start arrow */}
        {isStart && (
          <g>
            <line
              x1={state.x - 55} y1={state.y}
              x2={state.x - STATE_RADIUS - 3} y2={state.y}
              stroke="var(--color-text-primary)"
              strokeWidth="1.5"
              markerEnd="url(#arrow-start)"
            />
          </g>
        )}

        {/* Accept ring */}
        {isAccept && (
          <circle
            cx={state.x} cy={state.y}
            r={STATE_RADIUS + 4}
            fill="none"
            stroke="var(--color-state-accept)"
            strokeWidth="2"
          />
        )}

        {/* Selection ring */}
        {isSelected && (
          <circle
            cx={state.x} cy={state.y}
            r={STATE_RADIUS + 8}
            fill="none"
            stroke="var(--color-border-focus)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        )}

        {/* Active pulse */}
        {isActive && (
          <circle
            cx={state.x} cy={state.y}
            r={ACTIVE_RADIUS}
            fill="none"
            stroke="var(--color-state-active)"
            strokeWidth="2"
            opacity="0.3"
            className="animate-pulse-ring"
          />
        )}

        {/* State circle */}
        <circle
          cx={state.x} cy={state.y}
          r={STATE_RADIUS}
          fill={isActive ? 'var(--color-state-active)' : isStart ? 'var(--color-state-start)' : 'var(--color-state-normal)'}
          stroke={isActive ? 'var(--color-state-active)' : 'var(--color-text-primary)'}
          strokeWidth="2"
        />

        {/* State label */}
        {isEditing ? (
          <foreignObject x={state.x - 35} y={state.y - 12} width={70} height={24}>
            <input
              autoFocus
              defaultValue={state.name}
              className="input-field text-center text-xs h-6"
              onBlur={e => {
                updateStateName(state.id, e.target.value);
                setEditingState(null);
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  updateStateName(state.id, e.currentTarget.value);
                  setEditingState(null);
                }
                if (e.key === 'Escape') setEditingState(null);
              }}
              onClick={e => e.stopPropagation()}
            />
          </foreignObject>
        ) : (
          <text
            x={state.x} y={state.y + 5}
            textAnchor="middle"
            fontSize="14"
            fontFamily="var(--font-mono)"
            fontWeight="500"
            fill={isActive ? 'var(--color-accent-inverse)' : 'var(--color-text-primary)'}
            className="pointer-events-none select-none"
          >
            {state.name}
          </text>
        )}
      </g>
    );
  };

  const renderTransition = (transition: DFATransition) => {
    const source = dfa.states.find(s => s.id === transition.source);
    const target = dfa.states.find(s => s.id === transition.target);
    if (!source || !target) return null;

    const isSelected = ui.selectedTransitionIds.includes(transition.id);
    const isActive = activeTransitionId === transition.id;
    const isEditing = ui.editingTransitionId === transition.id;

    const sameSourceTarget = transition.source === transition.target;
    const parallelCount = dfa.transitions.filter(t =>
      t.source === transition.source && t.target === transition.target
    ).length;
    const parallelIndex = dfa.transitions.filter(t =>
      t.source === transition.source && t.target === transition.target && t.id < transition.id
    ).length;
    const offset = sameSourceTarget ? 0 : (parallelIndex - (parallelCount - 1) / 2) * 20;

    let pathD: string;
    let labelX: number;
    let labelY: number;

    if (sameSourceTarget) {
      // Self-loop
      pathD = `M ${source.x} ${source.y - STATE_RADIUS} Q ${source.x - 60} ${source.y - 70} ${source.x} ${source.y - STATE_RADIUS - 2}`;
      labelX = source.x - 30;
      labelY = source.y - 55;
    } else {
      const { sx, sy, ex, ey } = getEdgePoints(source.x, source.y, target.x, target.y, STATE_RADIUS, STATE_RADIUS, offset);
      if (Math.abs(offset) > 1) {
        const mx = (sx + ex) / 2;
        const my = (sy + ey) / 2;
        const nx = -(ey - sy);
        const ny = ex - sx;
        const nlen = Math.sqrt(nx * nx + ny * ny);
        const cx = mx + (nx / nlen) * Math.abs(offset) * 0.5;
        const cy = my + (ny / nlen) * Math.abs(offset) * 0.5;
        pathD = `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`;
        labelX = cx;
        labelY = cy - 8;
      } else {
        pathD = `M ${sx} ${sy} L ${ex} ${ey}`;
        labelX = (sx + ex) / 2;
        labelY = (sy + ey) / 2 - 10;
      }
    }

    return (
      <g
        key={transition.id}
        onClick={() => handleTransitionClick(transition.id)}
        onDoubleClick={() => handleTransitionDoubleClick(transition.id)}
        className={isSimulating ? '' : 'cursor-pointer'}
      >
        <path
          d={pathD}
          fill="none"
          stroke={isActive ? 'var(--color-transition-active)' : isSelected ? 'var(--color-border-focus)' : 'var(--color-transition-line)'}
          strokeWidth={isActive ? 2.5 : isSelected ? 2 : 1.5}
          markerEnd={isActive ? 'url(#arrow-active)' : 'url(#arrow)'}
          style={{ opacity: isSimulating && !isActive ? 0.3 : 1 }}
        />

        {/* Label */}
        {isEditing ? (
          <foreignObject x={labelX - 30} y={labelY - 10} width={60} height={20}>
            <input
              autoFocus
              defaultValue={transition.symbols.join(',')}
              className="input-field text-center text-xs h-5 px-1"
              onBlur={e => {
                updateTransitionSymbols(transition.id, e.target.value.split(','));
                setEditingTransition(null);
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  updateTransitionSymbols(transition.id, e.currentTarget.value.split(','));
                  setEditingTransition(null);
                }
                if (e.key === 'Escape') setEditingTransition(null);
              }}
              onClick={ev => ev.stopPropagation()}
            />
          </foreignObject>
        ) : (
          <g>
            <rect
              x={labelX - 20} y={labelY - 8}
              width={40} height={16}
              fill="var(--color-background)"
              rx="0"
            />
            <text
              x={labelX} y={labelY + 4}
              textAnchor="middle"
              fontSize="12"
              fontFamily="var(--font-mono)"
              fill={isActive ? 'var(--color-transition-active)' : 'var(--color-text-secondary)'}
              className="pointer-events-none select-none"
            >
              {transition.symbols.filter(s => s).join(',')}
            </text>
          </g>
        )}

        {/* Delete button on hover/select */}
        {isSelected && !isSimulating && (
          <g
            onClick={e => {
              e.stopPropagation();
              deleteTransition(transition.id);
            }}
            className="cursor-pointer"
          >
            <circle cx={labelX} cy={labelY + 16} r={8} fill="var(--color-error)" />
            <text
              x={labelX} y={labelY + 20}
              textAnchor="middle"
              fontSize="10"
              fill="white"
              className="pointer-events-none"
            >
              ×
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{ backgroundColor: 'var(--color-background)' }}
    >
      <svg
        ref={svgRef}
        className="w-full h-full"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onContextMenu={e => {
          e.preventDefault();
          setContextMenu(null);
        }}
      >
        <defs>
          <pattern id="canvas-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.6" fill="var(--color-canvas-grid)" opacity="0.4" />
          </pattern>
          <marker id="arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--color-transition-line)" />
          </marker>
          <marker id="arrow-active" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--color-transition-active)" />
          </marker>
          <marker id="arrow-start" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--color-text-primary)" />
          </marker>
        </defs>

        <g transform={`translate(${canvas.panX}, ${canvas.panY}) scale(${canvas.zoom})`}>
          {/* Grid background */}
          <rect x="-5000" y="-5000" width="10000" height="10000" fill="url(#canvas-grid)" />

          {/* Transitions */}
          {dfa.transitions.map(renderTransition)}

          {/* Connecting line */}
          {canvas.connectingFrom && (() => {
            const fromState = dfa.states.find(s => s.id === canvas.connectingFrom);
            if (!fromState) return null;
            return (
              <line
                x1={fromState.x} y1={fromState.y}
                x2={canvas.connectMouseX} y2={canvas.connectMouseY}
                stroke="var(--color-border-focus)"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
            );
          })()}

          {/* States */}
          {dfa.states.map(renderState)}

          {/* Empty state */}
          {dfa.states.length === 0 && (
            <g className="animate-fade-empty">
              <circle cx="200" cy="200" r="25" fill="none" stroke="var(--color-border)" strokeWidth="2" />
              <line x1="150" y1="200" x2="175" y2="200" stroke="var(--color-border)" strokeWidth="2" markerEnd="url(#arrow)" />
              <line x1="225" y1="200" x2="250" y2="170" stroke="var(--color-border)" strokeWidth="1.5" markerEnd="url(#arrow)" />
              <line x1="225" y1="200" x2="250" y2="230" stroke="var(--color-border)" strokeWidth="1.5" markerEnd="url(#arrow)" />
              <text x="200" y="250" textAnchor="middle" fontSize="12" fill="var(--color-text-tertiary)" fontFamily="var(--font-sans)">
                Click 'Add State' to begin
              </text>
            </g>
          )}
        </g>
      </svg>

      {/* Context menu */}
      {ui.contextMenu && (() => {
        const menuState = dfa.states.find(s => s.id === ui.contextMenu!.stateId);
        if (!menuState) return null;
        return (
          <div
            className="absolute z-40 py-1"
            style={{
              left: ui.contextMenu.x,
              top: ui.contextMenu.y,
              backgroundColor: 'var(--color-surface-elevated)',
              border: '1px solid var(--color-border)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              minWidth: '160px',
            }}
          >
            <button
              className="block w-full text-left px-4 py-2 text-sm hover:opacity-80 transition-opacity"
              style={{ color: 'var(--color-text-primary)' }}
              onClick={() => { setStartState(menuState.id); setContextMenu(null); }}
            >
              Set as Start State
            </button>
            <button
              className="block w-full text-left px-4 py-2 text-sm hover:opacity-80 transition-opacity"
              style={{ color: 'var(--color-text-primary)' }}
              onClick={() => { toggleAcceptState(menuState.id); setContextMenu(null); }}
            >
              {menuState.isAccept ? 'Remove Accept' : 'Set as Accept'}
            </button>
            <div className="my-1" style={{ borderTop: '1px solid var(--color-border)' }} />
            <button
              className="block w-full text-left px-4 py-2 text-sm hover:opacity-80 transition-opacity"
              style={{ color: 'var(--color-error)' }}
              onClick={() => { deleteState(menuState.id); setContextMenu(null); }}
            >
              Delete State
            </button>
          </div>
        );
      })()}

      {/* Zoom controls */}
      <div
        className="absolute bottom-4 left-4 flex flex-col gap-1"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
          border: '1px solid var(--color-border)',
        }}
      >
        <button
          className="w-8 h-8 flex items-center justify-center text-sm hover:opacity-70 transition-opacity"
          style={{ color: 'var(--color-text-secondary)' }}
          onClick={() => setCanvas(prev => ({ ...prev, zoom: Math.min(2, prev.zoom + 0.1) }))}
          title="Zoom in"
        >
          +
        </button>
        <button
          className="w-8 h-8 flex items-center justify-center text-sm hover:opacity-70 transition-opacity"
          style={{ color: 'var(--color-text-secondary)' }}
          onClick={() => setCanvas(prev => ({ ...prev, zoom: Math.max(0.2, prev.zoom - 0.1) }))}
          title="Zoom out"
        >
          −
        </button>
        <button
          className="w-8 h-8 flex items-center justify-center text-xs hover:opacity-70 transition-opacity"
          style={{ color: 'var(--color-text-secondary)' }}
          onClick={() => setCanvas(prev => ({ ...prev, zoom: 1, panX: 0, panY: 0 }))}
          title="Fit view"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="0" />
          </svg>
        </button>
      </div>

      {/* Simulation active indicator */}
      {isSimulating && (
        <div
          className="absolute top-0 left-0 right-0 h-0.5 animate-pulse-ring"
          style={{ backgroundColor: 'var(--color-state-active)' }}
        />
      )}
    </div>
  );
}
