/**
 * thompson.ts — Postfix Regex → ε-NFA (Thompson's Construction)
 *
 * Thompson's Construction builds an NFA from a postfix regex by treating
 * each operation as a transformation on NFA fragments:
 *
 *   1. Single character 'a':  [q0] --a--> [q1]  (q0=start, q1=accept)
 *   2. Concatenation 'ab·':   Connect accept of first to start of second
 *   3. Union 'ab|':           New start with ε→both, both accepts ε→new accept
 *   4. Kleene star 'a*':      New start/accept with ε-loops
 *
 * Uses a stack-based approach: push NFA fragments, pop for operations.
 */

import type { NFA, State, Transition, StepSnapshot } from '../types/automata';

let stateCounter = 0;

/** Reset the state counter (useful for testing) */
export function resetStateCounter(): void {
  stateCounter = 0;
}

/** Generate a unique state ID */
function newState(label?: string): State {
  const id = `q${stateCounter++}`;
  return {
    id,
    label: label ?? id,
    isStart: false,
    isAccept: false,
  };
}

/**
 * Create an NFA that accepts a single character.
 *
 *   (start) --symbol--> (accept)
 */
export function createCharNFA(symbol: string): NFA {
  // TODO: Implement
  // 1. Create start state and accept state
  // 2. Add a single transition from start to accept on `symbol`
  // 3. Return a properly formed NFA object
  throw new Error('Not implemented: createCharNFA');
}

/**
 * Create the union (alternation) of two NFAs.
 *
 *              ε → [nfa1] → ε
 *   (start) <                 > (accept)
 *              ε → [nfa2] → ε
 */
export function union(nfa1: NFA, nfa2: NFA): NFA {
  // TODO: Implement
  throw new Error('Not implemented: union');
}

/**
 * Create the concatenation of two NFAs.
 *
 *   [nfa1] → ε → [nfa2]
 *   (merge accept of nfa1 with start of nfa2)
 */
export function concat(nfa1: NFA, nfa2: NFA): NFA {
  // TODO: Implement
  throw new Error('Not implemented: concat');
}

/**
 * Create the Kleene star (zero or more) of an NFA.
 *
 *          ε ←──────────┐
 *   (start) → ε → [nfa] → ε → (accept)
 *      │                          ↑
 *      └──────────ε───────────────┘
 */
export function kleeneStar(nfa: NFA): NFA {
  // TODO: Implement
  throw new Error('Not implemented: kleeneStar');
}

/**
 * Build an ε-NFA from a postfix regex string using Thompson's Construction.
 *
 * Algorithm:
 *   For each token in postfix:
 *     - If operand: push createCharNFA(token) onto stack
 *     - If '·': pop two, push concat(first, second)
 *     - If '|': pop two, push union(first, second)
 *     - If '*': pop one, push kleeneStar(it)
 *   Final stack item = the complete NFA
 *
 * @param postfix - A postfix regex string (output of parser.ts)
 * @returns The constructed ε-NFA
 */
export function thompsonConstruction(postfix: string): NFA {
  // TODO: Implement the stack-based main loop
  throw new Error('Not implemented: thompsonConstruction');
}

/**
 * Build an ε-NFA with step-by-step snapshots for animation.
 * Same algorithm as thompsonConstruction, but records each step.
 */
export function thompsonWithSteps(postfix: string): { nfa: NFA; steps: StepSnapshot[] } {
  // TODO: Implement after basic thompsonConstruction works
  throw new Error('Not implemented: thompsonWithSteps');
}
