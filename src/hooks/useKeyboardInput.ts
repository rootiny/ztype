import { useEffect, useCallback, useRef } from 'react';

interface UseKeyboardInputOptions {
  onKeyPress: (key: string) => void;
  enabled?: boolean;
}

export function useKeyboardInput({ onKeyPress, enabled = true }: UseKeyboardInputOptions) {
  const callbackRef = useRef(onKeyPress);
  callbackRef.current = onKeyPress;

  const handler = useCallback((e: KeyboardEvent) => {
    if (!enabled) return;

    const key = e.key.toUpperCase();
    if (key.length === 1 && key >= 'A' && key <= 'Z') {
      e.preventDefault();
      callbackRef.current(key);
    }
  }, [enabled]);

  useEffect(() => {
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handler]);
}
