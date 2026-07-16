import { useCallback, useEffect, useRef } from 'react';

export interface KeyboardHandlers {
  onShuffle?: () => void;
  onNext?: () => void;
  onPrevious?: () => void;
  onSkip?: () => void;
  onFullscreen?: () => void;
  onEscape?: () => void;
  enabled?: boolean;
}

function isEditingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function useKeyboardShortcuts(handlers: KeyboardHandlers): void {
  const ref = useRef(handlers);
  ref.current = handlers;

  const onKeyDown = useCallback((e: KeyboardEvent) => {
    const h = ref.current;
    if (h.enabled === false) return;
    if (isEditingTarget(e.target)) return;

    switch (e.key) {
      case ' ':
        e.preventDefault();
        h.onShuffle?.();
        break;
      case 'Enter':
      case 'ArrowRight':
        e.preventDefault();
        h.onNext?.();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        h.onPrevious?.();
        break;
      case 's':
      case 'S':
        e.preventDefault();
        h.onSkip?.();
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        h.onFullscreen?.();
        break;
      case 'Escape':
        e.preventDefault();
        h.onEscape?.();
        break;
      default:
        break;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onKeyDown]);
}
