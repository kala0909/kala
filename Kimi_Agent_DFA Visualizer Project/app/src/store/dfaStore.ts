import { create } from 'zustand';
import type { DFA, DFAState, DFATransition, Simulation, SimulationStep, ValidationIssue, SimulationSpeed } from '@/types/dfa';

let stateCounter = 0;
let transitionCounter = 0;

function generateStateId() {
  return `state-${++stateCounter}-${Date.now()}`;
}

function generateTransitionId() {
  return `trans-${++transitionCounter}-${Date.now()}`;
}

interface UIState {
  selectedStateIds: string[];
  selectedTransitionIds: string[];
  editingStateId: string | null;
  editingTransitionId: string | null;
  panelCollapsed: boolean;
  infoTrayExpanded: boolean;
  activeInfoTab: 'table' | 'definition' | 'explanation';
  contextMenu: { x: number; y: number; stateId: string } | null;
}

interface DFAStore {
  dfa: DFA;
  simulation: Simulation;
  ui: UIState;
  history: DFA[];
  historyIndex: number;

  // DFA CRUD
  addState: (x?: number, y?: number) => string;
  deleteState: (id: string) => void;
  updateStateName: (id: string, name: string) => void;
  moveState: (id: string, x: number, y: number) => void;
  setStartState: (id: string) => void;
  toggleAcceptState: (id: string) => void;
  addTransition: (source: string, target: string, symbols?: string[]) => string;
  deleteTransition: (id: string) => void;
  updateTransitionSymbols: (id: string, symbols: string[]) => void;
  loadDFA: (dfa: DFA) => void;

  // Simulation
  setInputString: (input: string) => void;
  startSimulation: () => void;
  pauseSimulation: () => void;
  resumeSimulation: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  resetSimulation: () => void;
  setSpeed: (speed: SimulationSpeed) => void;
  advanceStep: () => void;

  // UI
  selectState: (id: string | null) => void;
  selectTransition: (id: string | null) => void;
  setEditingState: (id: string | null) => void;
  setEditingTransition: (id: string | null) => void;
  setContextMenu: (menu: { x: number; y: number; stateId: string } | null) => void;
  setActiveInfoTab: (tab: 'table' | 'definition' | 'explanation') => void;
  toggleInfoTray: () => void;
  togglePanel: () => void;

  // History
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;

  // Computed
  getAlphabet: () => string[];
  getValidationIssues: () => ValidationIssue[];
}

function computeSimulationSteps(dfa: DFA, input: string): SimulationStep[] {
  const steps: SimulationStep[] = [];
  const startState = dfa.states.find(s => s.isStart);
  if (!startState || input.length === 0) return steps;

  let current = startState.id;
  for (let i = 0; i < input.length; i++) {
    const symbol = input[i];
    const transition = dfa.transitions.find(
      t => t.source === current && t.symbols.includes(symbol)
    );
    if (!transition) {
      steps.push({ fromState: current, symbol, toState: '__TRAP__', index: i });
      break;
    }
    steps.push({ fromState: current, symbol, toState: transition.target, index: i });
    current = transition.target;
  }
  return steps;
}

function validateDFA(dfa: DFA): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const startStates = dfa.states.filter(s => s.isStart);

  if (startStates.length === 0) {
    issues.push({ type: 'error', message: 'No start state defined' });
  } else if (startStates.length > 1) {
    issues.push({
      type: 'error',
      message: `Multiple start states: ${startStates.map(s => s.name).join(', ')}`,
    });
  }

  // Check for non-deterministic transitions
  const transitionMap = new Map<string, Map<string, string[]>>();
  for (const t of dfa.transitions) {
    if (!transitionMap.has(t.source)) {
      transitionMap.set(t.source, new Map());
    }
    const symbolMap = transitionMap.get(t.source)!;
    for (const sym of t.symbols) {
      if (!symbolMap.has(sym)) {
        symbolMap.set(sym, []);
      }
      symbolMap.get(sym)!.push(t.id);
    }
  }

  for (const [sourceId, symbolMap] of transitionMap) {
    const state = dfa.states.find(s => s.id === sourceId);
    for (const [symbol, transIds] of symbolMap) {
      if (transIds.length > 1) {
        issues.push({
          type: 'error',
          message: `Non-deterministic: ${state?.name || sourceId} has multiple transitions on '${symbol}'`,
          elementId: sourceId,
        });
      }
    }
  }

  // Check for missing transitions
  const alphabet = Array.from(new Set(dfa.transitions.flatMap(t => t.symbols)));
  for (const state of dfa.states) {
    const stateSymbols = new Set(
      dfa.transitions
        .filter(t => t.source === state.id)
        .flatMap(t => t.symbols)
    );
    const missing = alphabet.filter(s => !stateSymbols.has(s));
    if (missing.length > 0) {
      issues.push({
        type: 'warning',
        message: `Missing transitions for ${state.name} on: ${missing.join(', ')}`,
        elementId: state.id,
      });
    }
  }

  return issues;
}

export const useDFAStore = create<DFAStore>((set, get) => ({
  dfa: { states: [], transitions: [] },
  simulation: {
    inputString: '',
    currentStep: -1,
    status: 'idle',
    speed: 'normal',
    steps: [],
  },
  ui: {
    selectedStateIds: [],
    selectedTransitionIds: [],
    editingStateId: null,
    editingTransitionId: null,
    panelCollapsed: false,
    infoTrayExpanded: true,
    activeInfoTab: 'table',
    contextMenu: null,
  },
  history: [{ states: [], transitions: [] }],
  historyIndex: 0,

  addState: (x, y) => {
    const state = get();
    const existingNames = state.dfa.states.map(s => s.name);
    let name = `q${state.dfa.states.length}`;
    let counter = state.dfa.states.length;
    while (existingNames.includes(name)) {
      name = `q${++counter}`;
    }
    const newState: DFAState = {
      id: generateStateId(),
      name,
      x: x ?? 200 + Math.random() * 200,
      y: y ?? 200 + Math.random() * 200,
      isStart: state.dfa.states.length === 0,
      isAccept: false,
    };
    const newDfa = {
      states: [...state.dfa.states, newState],
      transitions: state.dfa.transitions,
    };
    set({ dfa: newDfa });
    get().pushHistory();
    return newState.id;
  },

  deleteState: (id) => {
    const state = get();
    const newDfa = {
      states: state.dfa.states.filter(s => s.id !== id),
      transitions: state.dfa.transitions.filter(t => t.source !== id && t.target !== id),
    };
    set({ dfa: newDfa, ui: { ...state.ui, selectedStateIds: [] } });
    get().pushHistory();
  },

  updateStateName: (id, name) => {
    const state = get();
    const newStates = state.dfa.states.map(s =>
      s.id === id ? { ...s, name: name.trim() || s.name } : s
    );
    set({ dfa: { ...state.dfa, states: newStates } });
    get().pushHistory();
  },

  moveState: (id, x, y) => {
    const state = get();
    const newStates = state.dfa.states.map(s =>
      s.id === id ? { ...s, x, y } : s
    );
    set({ dfa: { ...state.dfa, states: newStates } });
  },

  setStartState: (id) => {
    const state = get();
    const newStates = state.dfa.states.map(s => ({
      ...s,
      isStart: s.id === id,
    }));
    set({ dfa: { ...state.dfa, states: newStates } });
    get().pushHistory();
  },

  toggleAcceptState: (id) => {
    const state = get();
    const newStates = state.dfa.states.map(s =>
      s.id === id ? { ...s, isAccept: !s.isAccept } : s
    );
    set({ dfa: { ...state.dfa, states: newStates } });
    get().pushHistory();
  },

  addTransition: (source, target, symbols = ['']) => {
    const state = get();
    const newTransition: DFATransition = {
      id: generateTransitionId(),
      source,
      target,
      symbols,
    };
    const newDfa = {
      states: state.dfa.states,
      transitions: [...state.dfa.transitions, newTransition],
    };
    set({ dfa: newDfa });
    get().pushHistory();
    return newTransition.id;
  },

  deleteTransition: (id) => {
    const state = get();
    const newDfa = {
      states: state.dfa.states,
      transitions: state.dfa.transitions.filter(t => t.id !== id),
    };
    set({ dfa: newDfa, ui: { ...state.ui, selectedTransitionIds: [] } });
    get().pushHistory();
  },

  updateTransitionSymbols: (id, symbols) => {
    const state = get();
    const newTransitions = state.dfa.transitions.map(t =>
      t.id === id ? { ...t, symbols: symbols.filter(s => s.length === 1) } : t
    );
    set({ dfa: { ...state.dfa, transitions: newTransitions } });
    get().pushHistory();
  },

  loadDFA: (dfa) => {
    set({ dfa, simulation: { ...get().simulation, status: 'idle', currentStep: -1, steps: [] } });
    get().pushHistory();
  },

  // Simulation
  setInputString: (input) => {
    set({ simulation: { ...get().simulation, inputString: input } });
  },

  startSimulation: () => {
    const state = get();
    const steps = computeSimulationSteps(state.dfa, state.simulation.inputString);
    set({
      simulation: {
        ...state.simulation,
        steps,
        currentStep: 0,
        status: 'running',
      },
      ui: { ...state.ui, activeInfoTab: 'explanation' },
    });
  },

  pauseSimulation: () => {
    set({ simulation: { ...get().simulation, status: 'paused' } });
  },

  resumeSimulation: () => {
    set({ simulation: { ...get().simulation, status: 'running' } });
  },

  stepForward: () => {
    const state = get();
    if (state.simulation.currentStep < state.simulation.steps.length - 1) {
      set({
        simulation: {
          ...state.simulation,
          currentStep: state.simulation.currentStep + 1,
          status: state.simulation.status === 'idle' ? 'paused' : state.simulation.status,
        },
      });
    } else {
      set({ simulation: { ...state.simulation, status: 'complete' } });
    }
  },

  stepBackward: () => {
    const state = get();
    if (state.simulation.currentStep > 0) {
      set({
        simulation: {
          ...state.simulation,
          currentStep: state.simulation.currentStep - 1,
          status: 'paused',
        },
      });
    }
  },

  resetSimulation: () => {
    set({
      simulation: {
        ...get().simulation,
        currentStep: -1,
        status: 'idle',
        steps: [],
      },
    });
  },

  setSpeed: (speed) => {
    set({ simulation: { ...get().simulation, speed } });
  },

  advanceStep: () => {
    const state = get();
    if (state.simulation.status !== 'running') return;
    if (state.simulation.currentStep < state.simulation.steps.length - 1) {
      set({
        simulation: {
          ...state.simulation,
          currentStep: state.simulation.currentStep + 1,
        },
      });
    } else {
      set({ simulation: { ...state.simulation, status: 'complete' } });
    }
  },

  // UI
  selectState: (id) => {
    set({ ui: { ...get().ui, selectedStateIds: id ? [id] : [] } });
  },

  selectTransition: (id) => {
    set({ ui: { ...get().ui, selectedTransitionIds: id ? [id] : [] } });
  },

  setEditingState: (id) => {
    set({ ui: { ...get().ui, editingStateId: id } });
  },

  setEditingTransition: (id) => {
    set({ ui: { ...get().ui, editingTransitionId: id } });
  },

  setContextMenu: (menu) => {
    set({ ui: { ...get().ui, contextMenu: menu } });
  },

  setActiveInfoTab: (tab) => {
    set({ ui: { ...get().ui, activeInfoTab: tab } });
  },

  toggleInfoTray: () => {
    const state = get();
    set({ ui: { ...state.ui, infoTrayExpanded: !state.ui.infoTrayExpanded } });
  },

  togglePanel: () => {
    const state = get();
    set({ ui: { ...state.ui, panelCollapsed: !state.ui.panelCollapsed } });
  },

  // History
  pushHistory: () => {
    const state = get();
    const newHistory = state.history.slice(0, state.historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(state.dfa)));
    if (newHistory.length > 50) newHistory.shift();
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  undo: () => {
    const state = get();
    if (state.historyIndex > 0) {
      const newIndex = state.historyIndex - 1;
      set({ dfa: JSON.parse(JSON.stringify(state.history[newIndex])), historyIndex: newIndex });
    }
  },

  redo: () => {
    const state = get();
    if (state.historyIndex < state.history.length - 1) {
      const newIndex = state.historyIndex + 1;
      set({ dfa: JSON.parse(JSON.stringify(state.history[newIndex])), historyIndex: newIndex });
    }
  },

  getAlphabet: () => {
    const dfa = get().dfa;
    return Array.from(new Set(dfa.transitions.flatMap(t => t.symbols).filter(s => s))).sort();
  },

  getValidationIssues: () => {
    return validateDFA(get().dfa);
  },
}));
