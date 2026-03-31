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
 *   5. One-or-more 'a+':      Same as concat(a, kleeneStar(a))
 *   6. Optional 'a?':         New start with ε→nfa start and ε→new accept
 *
 * Uses a stack-based approach: push NFA fragments, pop for operations.
 */

import type { NFA, State, Transition, StepSnapshot } from '../types/automata';

let stateCounter = 0;

/** Reset the state counter (useful for testing) */
export function resetStateCounter(): void {
  stateCounter = 0;
}

/** Generate a unique state with a fresh ID */
function createState(isStart = false, isAccept = false): State {
  const id = `q${stateCounter++}`;
  return { id, label: id, isStart, isAccept };
}

/** Helper: build an NFA from two states and a set of transitions */
function buildNFA(
  start: State,
  accept: State,
  allStates: State[],
  transitions: Transition[]
): NFA {
  const stateMap = new Map<string, State>();
  const stateSet = new Set<string>();

  for (const s of allStates) {
    stateMap.set(s.id, s);
    stateSet.add(s.id);
  }

  // Collect alphabet (non-epsilon symbols)
  const alphabet = new Set<string>();
  for (const t of transitions) {
    if (t.symbol !== 'ε') {
      alphabet.add(t.symbol);
    }
  }

  return {
    states: stateSet,
    alphabet,
    transitions,
    startState: start.id,
    acceptStates: new Set([accept.id]),
    stateMap,
  };
}

/** Collect all states and transitions from an NFA into arrays */
function collectNFA(nfa: NFA): { states: State[]; transitions: Transition[] } {
  const states: State[] = [];
  nfa.states.forEach((id) => {
    const s = nfa.stateMap.get(id);
    if (s) states.push(s);
  });
  return { states, transitions: [...nfa.transitions] };
}

/**
 * Create an NFA that accepts a single character.
 *
 *   (start) --symbol--> (accept)
 */
export function createCharNFA(symbol: string): NFA {
  const start = createState(true, false);
  const accept = createState(false, true);

  const transition: Transition = { from: start.id, to: accept.id, symbol };

  return buildNFA(start, accept, [start, accept], [transition]);
}

/**
 * Create the union (alternation) of two NFAs.
 *
 *              ε → [nfa1] → ε
 *   (start) <                 > (accept)
 *              ε → [nfa2] → ε
 */
export function union(nfa1: NFA, nfa2: NFA): NFA {
  const start = createState(true, false);
  const accept = createState(false, true);

  // Gather existing states (unmarking their start/accept flags)
  const { states: states1, transitions: trans1 } = collectNFA(nfa1);
  const { states: states2, transitions: trans2 } = collectNFA(nfa2);

  // Clear old start/accept markers
  for (const s of states1) {
    s.isStart = false;
    s.isAccept = false;
  }
  for (const s of states2) {
    s.isStart = false;
    s.isAccept = false;
  }

  // New epsilon transitions
  const newTransitions: Transition[] = [
    // Start → both NFA starts
    { from: start.id, to: nfa1.startState, symbol: 'ε' },
    { from: start.id, to: nfa2.startState, symbol: 'ε' },
    // Both NFA accepts → new accept
    ...Array.from(nfa1.acceptStates).map((a) => ({ from: a, to: accept.id, symbol: 'ε' })),
    ...Array.from(nfa2.acceptStates).map((a) => ({ from: a, to: accept.id, symbol: 'ε' })),
  ];

  const allStates = [start, ...states1, ...states2, accept];
  const allTransitions = [...trans1, ...trans2, ...newTransitions];

  return buildNFA(start, accept, allStates, allTransitions);
}

/**
 * Create the concatenation of two NFAs.
 *
 *   [nfa1] → ε → [nfa2]
 *   (merge accept of nfa1 with start of nfa2 via ε-transition)
 */
export function concat(nfa1: NFA, nfa2: NFA): NFA {
  const { states: states1, transitions: trans1 } = collectNFA(nfa1);
  const { states: states2, transitions: trans2 } = collectNFA(nfa2);

  // Clear flags
  for (const s of states1) {
    s.isAccept = false;
  }
  for (const s of states2) {
    s.isStart = false;
  }

  // Keep nfa1's start as the overall start
  const startState = states1.find((s) => s.id === nfa1.startState)!;
  startState.isStart = true;

  // Keep nfa2's accept as the overall accept
  const acceptId = Array.from(nfa2.acceptStates)[0];
  const acceptState = states2.find((s) => s.id === acceptId)!;
  acceptState.isAccept = true;

  // Connect nfa1 accept → nfa2 start with ε
  const bridgeTransitions: Transition[] = Array.from(nfa1.acceptStates).map((a) => ({
    from: a,
    to: nfa2.startState,
    symbol: 'ε',
  }));

  const allStates = [...states1, ...states2];
  const allTransitions = [...trans1, ...trans2, ...bridgeTransitions];

  return buildNFA(startState, acceptState, allStates, allTransitions);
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
  const start = createState(true, false);
  const accept = createState(false, true);

  const { states, transitions } = collectNFA(nfa);

  // Clear old flags
  for (const s of states) {
    s.isStart = false;
    s.isAccept = false;
  }

  const newTransitions: Transition[] = [
    // New start → old start (enter the loop)
    { from: start.id, to: nfa.startState, symbol: 'ε' },
    // New start → new accept (skip entirely — zero occurrences)
    { from: start.id, to: accept.id, symbol: 'ε' },
    // Old accept → old start (loop back)
    ...Array.from(nfa.acceptStates).map((a) => ({ from: a, to: nfa.startState, symbol: 'ε' })),
    // Old accept → new accept (exit the loop)
    ...Array.from(nfa.acceptStates).map((a) => ({ from: a, to: accept.id, symbol: 'ε' })),
  ];

  const allStates = [start, ...states, accept];
  const allTransitions = [...transitions, ...newTransitions];

  return buildNFA(start, accept, allStates, allTransitions);
}

/**
 * Create the one-or-more (a+) of an NFA.
 * Equivalent to: nfa · nfa*
 * But we implement it more efficiently with just a loop-back edge.
 *
 *   (start) → ε → [nfa] → ε → (accept)
 *                    ↑            │
 *                    └─────ε──────┘
 */
export function oneOrMore(nfa: NFA): NFA {
  const start = createState(true, false);
  const accept = createState(false, true);

  const { states, transitions } = collectNFA(nfa);

  for (const s of states) {
    s.isStart = false;
    s.isAccept = false;
  }

  const newTransitions: Transition[] = [
    // New start → old start
    { from: start.id, to: nfa.startState, symbol: 'ε' },
    // Old accept → new accept
    ...Array.from(nfa.acceptStates).map((a) => ({ from: a, to: accept.id, symbol: 'ε' })),
    // Old accept → old start (loop back for "more")
    ...Array.from(nfa.acceptStates).map((a) => ({ from: a, to: nfa.startState, symbol: 'ε' })),
  ];

  const allStates = [start, ...states, accept];
  const allTransitions = [...transitions, ...newTransitions];

  return buildNFA(start, accept, allStates, allTransitions);
}

/**
 * Create the optional (a?) of an NFA.
 * Matches zero or one occurrence.
 *
 *   (start) → ε → [nfa] → ε → (accept)
 *      │                          ↑
 *      └──────────ε───────────────┘
 */
export function optional(nfa: NFA): NFA {
  const start = createState(true, false);
  const accept = createState(false, true);

  const { states, transitions } = collectNFA(nfa);

  for (const s of states) {
    s.isStart = false;
    s.isAccept = false;
  }

  const newTransitions: Transition[] = [
    // New start → old start
    { from: start.id, to: nfa.startState, symbol: 'ε' },
    // New start → new accept (skip — zero occurrences)
    { from: start.id, to: accept.id, symbol: 'ε' },
    // Old accept → new accept
    ...Array.from(nfa.acceptStates).map((a) => ({ from: a, to: accept.id, symbol: 'ε' })),
  ];

  const allStates = [start, ...states, accept];
  const allTransitions = [...transitions, ...newTransitions];

  return buildNFA(start, accept, allStates, allTransitions);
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
 *     - If '+': pop one, push oneOrMore(it)
 *     - If '?': pop one, push optional(it)
 *   Final stack item = the complete NFA
 */
export function thompsonConstruction(postfix: string): NFA {
  resetStateCounter();
  const stack: NFA[] = [];

  for (const token of postfix) {
    switch (token) {
      case '·': {
        const nfa2 = stack.pop()!;
        const nfa1 = stack.pop()!;
        stack.push(concat(nfa1, nfa2));
        break;
      }
      case '|': {
        const nfa2 = stack.pop()!;
        const nfa1 = stack.pop()!;
        stack.push(union(nfa1, nfa2));
        break;
      }
      case '*': {
        const nfa = stack.pop()!;
        stack.push(kleeneStar(nfa));
        break;
      }
      case '+': {
        const nfa = stack.pop()!;
        stack.push(oneOrMore(nfa));
        break;
      }
      case '?': {
        const nfa = stack.pop()!;
        stack.push(optional(nfa));
        break;
      }
      default: {
        // Operand — single character
        stack.push(createCharNFA(token));
        break;
      }
    }
  }

  if (stack.length !== 1) {
    throw new Error(`Invalid postfix expression — stack has ${stack.length} items, expected 1`);
  }

  return stack[0];
}

/**
 * Build an ε-NFA with step-by-step snapshots for animation.
 * Same algorithm as thompsonConstruction, but records each step.
 */
export function thompsonWithSteps(postfix: string): { nfa: NFA; steps: StepSnapshot[] } {
  resetStateCounter();
  const stack: NFA[] = [];
  const steps: StepSnapshot[] = [];
  let stepIndex = 0;

  for (const token of postfix) {
    let description = '';
    let resultNFA: NFA;

    switch (token) {
      case '·': {
        const nfa2 = stack.pop()!;
        const nfa1 = stack.pop()!;
        resultNFA = concat(nfa1, nfa2);
        description = `Concatenate: connect NFA fragments with ε-transition`;
        stack.push(resultNFA);
        break;
      }
      case '|': {
        const nfa2 = stack.pop()!;
        const nfa1 = stack.pop()!;
        resultNFA = union(nfa1, nfa2);
        description = `Union: create parallel paths with ε-transitions`;
        stack.push(resultNFA);
        break;
      }
      case '*': {
        const nfa = stack.pop()!;
        resultNFA = kleeneStar(nfa);
        description = `Kleene Star: add loop-back ε-transition (zero or more)`;
        stack.push(resultNFA);
        break;
      }
      case '+': {
        const nfa = stack.pop()!;
        resultNFA = oneOrMore(nfa);
        description = `One-or-More: add loop-back ε-transition (at least one)`;
        stack.push(resultNFA);
        break;
      }
      case '?': {
        const nfa = stack.pop()!;
        resultNFA = optional(nfa);
        description = `Optional: add skip ε-transition (zero or one)`;
        stack.push(resultNFA);
        break;
      }
      default: {
        resultNFA = createCharNFA(token);
        description = `Create NFA for character '${token}'`;
        stack.push(resultNFA);
        break;
      }
    }

    steps.push({
      stepIndex: stepIndex++,
      type: 'thompson',
      description,
      highlightedStates: new Set(resultNFA.states),
      highlightedTransitions: resultNFA.transitions.map((t) => ({
        from: t.from,
        to: t.to,
        symbol: t.symbol,
      })),
      automaton: resultNFA,
    });
  }

  const finalNFA = stack[0];
  return { nfa: finalNFA, steps };
}
