import { useEffect, useRef, type RefObject } from 'react';

type Phase = 'idle' | 'closing' | 'waiting' | 'opening';
type Callbacks = { onClosed?: () => void; onOpened?: () => void };

/** Rendering is optional: every later transition phase still completes after failure. */
export function useRendererFallback(phase: Phase, unavailable: boolean, callbacks: RefObject<Callbacks>) {
  const completed = useRef<Phase | null>(null);
  useEffect(() => {
    if (phase === 'idle' || phase === 'waiting') completed.current = null;
    if (!unavailable || (phase !== 'closing' && phase !== 'opening')) return;
    const timer = window.setTimeout(() => {
      if (completed.current === phase) return;
      completed.current = phase;
      if (phase === 'closing') callbacks.current.onClosed?.();
      else callbacks.current.onOpened?.();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [phase, unavailable, callbacks]);
}
