/**
 * automataStore.ts — Global state management with Zustand
 *
 * Central store for the entire application state:
 *   - The current regex input
 *   - Computed automata (NFA, DFA, Minimal DFA)
 *   - Active view mode (which automaton is displayed)
 *   - Step-through animation state
 *   - String simulation state
 */

import { create } from 'zustand';
import type {
  NFA,
  DFA,
  ViewMode,
  StepSnapshot,
  SimulationState,
  AutomataNode,
  AutomataEdge,
} from '../types/automata';
import { regexToPostfix } from '../lib/parser';
import { thompsonWithSteps } from '../lib/thompson';
import { subsetWithSteps } from '../lib/subset';
import { minimizeWithSteps } from '../lib/minimize';
import { automatonToGraph } from '../lib/graphAdapter';

export interface AutomataStore {
  // ─── Input ─────────────────────────────────────────────
  regex: string;
  setRegex: (regex: string) => void;

  // ─── Error ─────────────────────────────────────────────
  error: string | null;
  setError: (error: string | null) => void;

  // ─── Computed Automata ─────────────────────────────────
  nfa: NFA | null;
  dfa: DFA | null;
  minDfa: DFA | null;
  setNFA: (nfa: NFA | null) => void;
  setDFA: (dfa: DFA | null) => void;
  setMinDFA: (minDfa: DFA | null) => void;

  // ─── View Mode ─────────────────────────────────────────
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;

  activeTab: 'visual' | 'table';
  setActiveTab: (tab: 'visual' | 'table') => void;

  // ─── Graph Data (React Flow ready) ─────────────────────
  nodes: AutomataNode[];
  edges: AutomataEdge[];
  setGraph: (nodes: AutomataNode[], edges: AutomataEdge[]) => void;

  // ─── Step Animation ────────────────────────────────────
  steps: StepSnapshot[];
  currentStepIndex: number;
  isPlaying: boolean;
  setSteps: (steps: StepSnapshot[]) => void;
  setCurrentStepIndex: (index: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setIsPlaying: (playing: boolean) => void;

  // ─── Simulation ────────────────────────────────────────
  simulation: SimulationState;
  setSimulation: (sim: Partial<SimulationState>) => void;
  resetSimulation: () => void;

  // ─── Compile Pipeline ──────────────────────────────────
  compile: () => void;

  // ─── Update Graph (when view mode changes) ─────────────
  updateGraph: () => void;
}

const defaultSimulation: SimulationState = {
  inputString: '',
  currentIndex: -1,
  currentStates: new Set(),
  result: 'idle',
  path: [],
};

export const useAutomataStore = create<AutomataStore>((set, get) => ({
  // ─── Input ─────────────────────────────────────────────
  regex: '',
  setRegex: (regex) => set({ regex }),

  // ─── Error ─────────────────────────────────────────────
  error: null,
  setError: (error) => set({ error }),

  // ─── Computed Automata ─────────────────────────────────
  nfa: null,
  dfa: null,
  minDfa: null,
  setNFA: (nfa) => set({ nfa }),
  setDFA: (dfa) => set({ dfa }),
  setMinDFA: (minDfa) => set({ minDfa }),

  // ─── View Mode ─────────────────────────────────────────
  viewMode: 'nfa',
  setViewMode: (viewMode) => {
    set({ viewMode });
    // Re-render graph for the new view mode
    const store = get();
    const automaton =
      viewMode === 'nfa' ? store.nfa :
      viewMode === 'dfa' ? store.dfa :
      store.minDfa;
    if (automaton) {
      const { nodes, edges } = automatonToGraph(automaton);
      set({ nodes, edges });
    }
  },

  activeTab: 'visual',
  setActiveTab: (activeTab) => set({ activeTab }),

  // ─── Graph Data ────────────────────────────────────────
  nodes: [],
  edges: [],
  setGraph: (nodes, edges) => set({ nodes, edges }),

  // ─── Step Animation ────────────────────────────────────
  steps: [],
  currentStepIndex: 0,
  isPlaying: false,
  setSteps: (steps) => set({ steps, currentStepIndex: 0 }),
  setCurrentStepIndex: (currentStepIndex) => set({ currentStepIndex }),
  nextStep: () => {
    const { currentStepIndex, steps } = get();
    if (currentStepIndex < steps.length - 1) {
      set({ currentStepIndex: currentStepIndex + 1 });
    }
  },
  prevStep: () => {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1 });
    }
  },
  setIsPlaying: (isPlaying) => set({ isPlaying }),

  // ─── Simulation ────────────────────────────────────────
  simulation: { ...defaultSimulation },
  setSimulation: (sim) =>
    set((state) => ({
      simulation: { ...state.simulation, ...sim },
    })),
  resetSimulation: () => set({ simulation: { ...defaultSimulation } }),

  // ─── Compile Pipeline ──────────────────────────────────
  compile: () => {
    const { regex } = get();
    if (!regex.trim()) {
      set({ error: 'Please enter a regular expression', nfa: null, dfa: null, minDfa: null, nodes: [], edges: [] });
      return;
    }

    try {
      // 0. Reset Simulation
      get().resetSimulation();

      // 1. Parse regex to postfix
      const postfix = regexToPostfix(regex);

      // 2. Build ε-NFA via Thompson's Construction
      const { nfa, steps: thompsonSteps } = thompsonWithSteps(postfix);

      // 3. Convert ε-NFA → DFA via Subset Construction
      const { dfa, steps: subsetSteps } = subsetWithSteps(nfa);

      // 4. Minimize DFA
      const { minDfa, steps: minSteps } = minimizeWithSteps(dfa);

      // 5. Combine all steps for the step-through viewer
      const allSteps = [...thompsonSteps, ...subsetSteps, ...minSteps];

      // 6. Convert the active automaton to graph format
      const { viewMode } = get();
      const activeAutomaton =
        viewMode === 'nfa' ? nfa :
        viewMode === 'dfa' ? dfa :
        minDfa;
      const { nodes, edges } = automatonToGraph(activeAutomaton);

      set({
        nfa,
        dfa,
        minDfa,
        nodes,
        edges,
        steps: allSteps,
        currentStepIndex: 0,
        isPlaying: false,
        error: null,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Unknown error',
        nfa: null,
        dfa: null,
        minDfa: null,
        nodes: [],
        edges: [],
        steps: [],
      });
    }
  },

  // ─── Update Graph ──────────────────────────────────────
  updateGraph: () => {
    const { viewMode, nfa, dfa, minDfa } = get();
    const automaton =
      viewMode === 'nfa' ? nfa :
      viewMode === 'dfa' ? dfa :
      minDfa;
    if (automaton) {
      const { nodes, edges } = automatonToGraph(automaton);
      set({ nodes, edges });
    }
  },
}));
