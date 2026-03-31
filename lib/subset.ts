/**
 * subset.ts — ε-NFA → DFA (Subset Construction)
 *
 * The subset construction (a.k.a. powerset construction) converts an ε-NFA
 * to an equivalent DFA where each DFA state represents a SET of NFA states.
 *
 * Key operations:
 *   - ε-closure(T): From a set of states T, find all states reachable via ε-transitions
 *   - move(T, a): From a set of states T, find all states reachable on input symbol 'a'
 *
 * Algorithm:
 *   1. Start DFA state = ε-closure({NFA start state})
 *   2. Worklist: while there are unprocessed DFA states:
 *      - For each input symbol 'a':
 *        - Compute move(current, a), then ε-closure of that
 *        - If this is a new DFA state, add it to the worklist
 *        - Add transition current --a--> new state
 *   3. A DFA state is accepting if it contains any NFA accept state
 */

import type { NFA, DFA, StepSnapshot } from '../types/automata';

/**
 * Compute the ε-closure of a set of NFA states.
 *
 * Starting from the given states, follow ALL ε-transitions recursively
 * to find every state reachable without consuming any input.
 *
 * @param states - The initial set of state IDs
 * @param nfa - The ε-NFA
 * @returns A new Set containing all states in the ε-closure
 */
export function epsilonClosure(states: Set<string>, nfa: NFA): Set<string> {
  // TODO: Implement using BFS or DFS
  // 1. Initialize result with all states in the input set
  // 2. Use a worklist/stack
  // 3. For each state, find all ε-transitions and add targets
  // 4. Continue until no new states are discovered
  throw new Error('Not implemented: epsilonClosure');
}

/**
 * Compute the move operation: from a set of states, find all states
 * reachable on a given input symbol (NOT epsilon).
 *
 * @param states - The current set of state IDs
 * @param symbol - The input symbol to transition on
 * @param nfa - The ε-NFA
 * @returns A new Set of state IDs reachable on the given symbol
 */
export function move(states: Set<string>, symbol: string, nfa: NFA): Set<string> {
  // TODO: Implement
  // For each state in the set, find all transitions on `symbol`
  // Collect all target states
  throw new Error('Not implemented: move');
}

/**
 * Convert an ε-NFA to a DFA using the subset construction algorithm.
 *
 * @param nfa - The input ε-NFA
 * @returns The equivalent DFA
 */
export function subsetConstruction(nfa: NFA): DFA {
  // TODO: Implement the worklist algorithm
  // 1. Compute initial DFA state = ε-closure({start})
  // 2. While worklist is not empty:
  //    - For each symbol in the alphabet:
  //      - Compute move, then ε-closure
  //      - Create new DFA state if needed
  //      - Add transition
  // 3. Mark DFA states containing any NFA accept state as accepting
  throw new Error('Not implemented: subsetConstruction');
}

/**
 * Subset construction with step-by-step snapshots for animation.
 */
export function subsetWithSteps(nfa: NFA): { dfa: DFA; steps: StepSnapshot[] } {
  // TODO: Implement after basic subsetConstruction works
  throw new Error('Not implemented: subsetWithSteps');
}
