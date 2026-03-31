/**
 * minimize.ts — DFA → Minimal DFA (Table-Filling / Myhill-Nerode)
 *
 * The table-filling algorithm identifies pairs of equivalent (indistinguishable)
 * states and merges them to produce the minimal DFA.
 *
 * Algorithm:
 *   1. Create a table of all state pairs (p, q)
 *   2. Mark all (accept, non-accept) pairs as distinguishable
 *   3. Repeat until no new pairs are marked:
 *      - For each unmarked pair (p, q):
 *        - For each input symbol 'a':
 *          - If (δ(p,a), δ(q,a)) is marked → mark (p,q)
 *   4. Merge all unmarked pairs into single states
 */

import type { DFA, StepSnapshot } from '../types/automata';

/**
 * Minimize a DFA using the table-filling (Myhill-Nerode) algorithm.
 *
 * @param dfa - The input DFA (may have redundant states)
 * @returns The minimal equivalent DFA
 */
export function minimizeDFA(dfa: DFA): DFA {
  // TODO: Implement
  // 1. Remove unreachable states first
  // 2. Build the distinguishability table
  // 3. Initially mark (accept, non-accept) pairs
  // 4. Iterate: check transitions for each pair
  // 5. Merge unmarked (equivalent) pairs
  // 6. Build the new minimal DFA
  throw new Error('Not implemented: minimizeDFA');
}

/**
 * Minimize with step-by-step snapshots for animation.
 */
export function minimizeWithSteps(dfa: DFA): { minDfa: DFA; steps: StepSnapshot[] } {
  // TODO: Implement after basic minimizeDFA works
  throw new Error('Not implemented: minimizeWithSteps');
}
