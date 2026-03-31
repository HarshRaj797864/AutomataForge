// ─── Core Automata Types ────────────────────────────────────────────────────

/** A single state in an automaton */
export interface State {
  id: string;
  label: string;
  isStart: boolean;
  isAccept: boolean;
}

/** A transition between two states */
export interface Transition {
  from: string;
  to: string;
  symbol: string; // 'ε' for epsilon transitions
}

/** Non-deterministic Finite Automaton (may include ε-transitions) */
export interface NFA {
  states: Set<string>;
  alphabet: Set<string>;
  transitions: Transition[];
  startState: string;
  acceptStates: Set<string>;
  stateMap: Map<string, State>; // id → State for quick lookup
}

/** Deterministic Finite Automaton (no ε-transitions, single transition per symbol per state) */
export interface DFA {
  states: Set<string>;
  alphabet: Set<string>;
  transitions: Transition[];
  startState: string;
  acceptStates: Set<string>;
  stateMap: Map<string, State>;
}

// ─── Step Animation Types ───────────────────────────────────────────────────

/** The kind of algorithm step being recorded */
export type StepType =
  | 'thompson'
  | 'subset'
  | 'minimize'
  | 'simulate';

/** A snapshot of one moment in an algorithm's execution */
export interface StepSnapshot {
  stepIndex: number;
  type: StepType;
  description: string;
  highlightedStates: Set<string>;
  highlightedTransitions: Array<{ from: string; to: string; symbol: string }>;
  /** The partial or complete automaton at this point */
  automaton: NFA | DFA;
}

// ─── Simulation Types ───────────────────────────────────────────────────────

export type SimulationResult = 'accepted' | 'rejected' | 'running' | 'idle';

export interface SimulationState {
  inputString: string;
  currentIndex: number;
  currentStates: Set<string>;
  result: SimulationResult;
  path: Array<{ stateId: string; symbol: string }>;
}

// ─── Graph Adapter Types (for React Flow) ────────────────────────────────────

export interface AutomataNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: {
    label: string;
    isStart: boolean;
    isAccept: boolean;
    isHighlighted: boolean;
    isActive: boolean;
  };
}

export interface AutomataEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  type: string;
  animated: boolean;
  data: {
    isHighlighted: boolean;
  };
}

// ─── View Mode ──────────────────────────────────────────────────────────────

export type ViewMode = 'nfa' | 'dfa' | 'minDfa';
