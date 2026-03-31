'use client';

import { useEffect, useRef } from 'react';
import { useAutomataStore } from '../store/automataStore';

export default function StepControls() {
  const {
    steps,
    currentStepIndex,
    isPlaying,
    nextStep,
    prevStep,
    setCurrentStepIndex,
    setIsPlaying,
  } = useAutomataStore();

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-play effect
  useEffect(() => {
    if (isPlaying && steps.length > 0) {
      intervalRef.current = setInterval(() => {
        const { currentStepIndex: idx, steps: s } = useAutomataStore.getState();
        if (idx < s.length - 1) {
          nextStep();
        } else {
          setIsPlaying(false);
        }
      }, 800);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlaying, steps.length, nextStep, setIsPlaying]);

  const hasSteps = steps.length > 0;
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex >= steps.length - 1;
  const currentStep = hasSteps ? steps[currentStepIndex] : null;

  return (
    <div
      className="animate-fade-in"
      style={{
        background: 'rgba(10, 11, 16, 0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        padding: '16px',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-medium)',
        boxShadow: '0 12px 48px rgba(0,0,0,0.6)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        width: '400px',
        pointerEvents: 'auto',
      }}
    >
      {/* Step description */}
      <div
        style={{
          padding: '12px',
          background: 'rgba(255, 255, 255, 0.03)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          minHeight: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {currentStep ? (
          <div style={{ width: '100%' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '6px',
              }}
            >
              <span className="badge badge-accent">{currentStep.type}</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {currentStepIndex + 1} / {steps.length}
              </span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              {currentStep.description}
            </p>
          </div>
        ) : (
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center' }}>
            Compile a regex to see step-by-step construction
          </p>
        )}
      </div>

      {/* Progress bar */}
      {hasSteps && (
        <div
          style={{
            height: '3px',
            background: 'var(--bg-tertiary)',
            borderRadius: 'var(--radius-full)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${((currentStepIndex + 1) / steps.length) * 100}%`,
              background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
              borderRadius: 'var(--radius-full)',
              transition: 'width var(--transition-base)',
            }}
          />
        </div>
      )}

      {/* Controls */}
      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
        {/* Reset */}
        <button
          id="step-reset"
          className={`btn btn-ghost btn-icon ${!hasSteps ? 'btn-disabled' : ''}`}
          onClick={() => setCurrentStepIndex(0)}
          title="Reset to first step"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
        </button>

        {/* Previous */}
        <button
          id="step-prev"
          className={`btn btn-secondary btn-icon ${!hasSteps || isFirst ? 'btn-disabled' : ''}`}
          onClick={prevStep}
          title="Previous step"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Play/Pause */}
        <button
          id="step-play"
          className={`btn btn-primary ${!hasSteps ? 'btn-disabled' : ''}`}
          onClick={() => setIsPlaying(!isPlaying)}
          style={{ minWidth: '100px' }}
        >
          {isPlaying ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
              Pause
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Play
            </>
          )}
        </button>

        {/* Next */}
        <button
          id="step-next"
          className={`btn btn-secondary btn-icon ${!hasSteps || isLast ? 'btn-disabled' : ''}`}
          onClick={nextStep}
          title="Next step"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* Jump to end */}
        <button
          id="step-end"
          className={`btn btn-ghost btn-icon ${!hasSteps ? 'btn-disabled' : ''}`}
          onClick={() => setCurrentStepIndex(steps.length - 1)}
          title="Jump to last step"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="13 17 18 12 13 7" />
            <polyline points="6 17 11 12 6 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
