export interface DFAState {
  id: string;
  name: string;
  x: number;
  y: number;
  isStart: boolean;
  isAccept: boolean;
}

export interface DFATransition {
  id: string;
  source: string;
  target: string;
  symbols: string[];
}

export interface DFA {
  states: DFAState[];
  transitions: DFATransition[];
}

export interface SimulationStep {
  fromState: string;
  symbol: string;
  toState: string;
  index: number;
}

export type SimulationStatus = 'idle' | 'running' | 'paused' | 'complete';
export type SimulationSpeed = 'slow' | 'normal' | 'fast';

export interface Simulation {
  inputString: string;
  currentStep: number;
  status: SimulationStatus;
  speed: SimulationSpeed;
  steps: SimulationStep[];
}

export interface ValidationIssue {
  type: 'error' | 'warning';
  message: string;
  elementId?: string;
}

export interface ExampleDFA {
  id: string;
  title: string;
  description: string;
  alphabet: string[];
  dfa: DFA;
  acceptedExamples: string[];
  rejectedExamples: string[];
}
