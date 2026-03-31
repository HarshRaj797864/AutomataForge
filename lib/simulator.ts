/**
 * simulator.ts — String simulation against DFA
 *
 * Runs a string through a DFA character by character,
 * tracking the current state at each step for animation.
 */

import type { DFA, SimulationState } from '../types/automata';

/**
 * Simulate a string against a DFA.
 *
 * @param input - The string to test
 * @param dfa - The DFA to run against
 * @returns A SimulationState with the result and the full path
 */
export function simulateString(input: string, dfa: DFA): SimulationState {
  let currentState = dfa.startState;
  const path: Array<{ stateId: string; symbol: string }> = [
    { stateId: currentState, symbol: '' }, // Starting position
  ];

  for (let i = 0; i < input.length; i++) {
    const symbol = input[i];
    let nextState: string | null = null;

    // Find transition from currentState on this symbol
    for (const t of dfa.transitions) {
      if (t.from === currentState && t.symbol === symbol) {
        nextState = t.to;
        break;
      }
    }

    if (nextState === null) {
      // No transition — string is rejected (stuck in dead state)
      return {
        inputString: input,
        currentIndex: i,
        currentStates: new Set([currentState]),
        result: 'rejected',
        path,
      };
    }

    currentState = nextState;
    path.push({ stateId: currentState, symbol });
  }

  // Check if we ended in an accept state
  const accepted = dfa.acceptStates.has(currentState);

  return {
    inputString: input,
    currentIndex: input.length,
    currentStates: new Set([currentState]),
    result: accepted ? 'accepted' : 'rejected',
    path,
  };
}

/**
 * Get the state at a specific step index during simulation.
 * Used for step-by-step animation.
 */
export function getSimulationStep(
  simulation: SimulationState,
  stepIndex: number
): { stateId: string; consumed: string } {
  if (stepIndex < 0 || stepIndex >= simulation.path.length) {
    return { stateId: simulation.path[0]?.stateId ?? '', consumed: '' };
  }

  const step = simulation.path[stepIndex];
  const consumed = simulation.inputString.slice(0, stepIndex);

  return { stateId: step.stateId, consumed };
}
