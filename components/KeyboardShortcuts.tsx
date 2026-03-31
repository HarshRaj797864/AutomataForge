'use client';

import { useEffect } from 'react';
import { useAutomataStore } from '../store/automataStore';

/**
 * Keyboard shortcut handler for the app.
 *
 * Shortcuts:
 *   Enter       — Compile regex (when input is focused)
 *   Space       — Toggle play/pause (when not in input)
 *   ArrowRight  — Next step
 *   ArrowLeft   — Previous step
 *   1           — Switch to NFA view
 *   2           — Switch to DFA view
 *   3           — Switch to Min DFA view
 */
export default function KeyboardShortcuts() {
  const {
    compile,
    nextStep,
    prevStep,
    isPlaying,
    setIsPlaying,
    setViewMode,
    steps,
  } = useAutomataStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

      // Don't handle shortcuts when typing in inputs (except Enter to compile)
      if (isInput) return;

      switch (e.key) {
        case ' ':
          e.preventDefault();
          if (steps.length > 0) {
            setIsPlaying(!isPlaying);
          }
          break;
        case 'ArrowRight':
          e.preventDefault();
          nextStep();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          prevStep();
          break;
        case '1':
          setViewMode('nfa');
          break;
        case '2':
          setViewMode('dfa');
          break;
        case '3':
          setViewMode('minDfa');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [compile, nextStep, prevStep, isPlaying, setIsPlaying, setViewMode, steps]);

  return null; // This component is invisible — just handles events
}
