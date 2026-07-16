import { useEffect, useId, useState } from 'react';
import styles from './KeyboardHelp.module.css';

const SHORTCUTS = [
  { keys: 'Space', action: 'Shuffle the grid' },
  { keys: 'Enter / →', action: 'Next presenter' },
  { keys: '←', action: 'Previous presenter' },
  { keys: 'S', action: 'Skip presenter' },
  { keys: 'F', action: 'Toggle fullscreen' },
  { keys: 'Esc', action: 'Exit meeting / close modal' },
];

export function KeyboardHelp() {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen(true)}
        aria-label="Show keyboard shortcuts"
        title="Keyboard shortcuts"
      >
        ⌨
      </button>

      {open && (
        <div className={styles.overlay} role="presentation" onClick={() => setOpen(false)}>
          <div
            className={styles.panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.header}>
              <h2 id={titleId}>Keyboard Shortcuts</h2>
              <button
                type="button"
                className={styles.close}
                onClick={() => setOpen(false)}
                aria-label="Close keyboard help"
              >
                ×
              </button>
            </header>
            <dl className={styles.list}>
              {SHORTCUTS.map((s) => (
                <div key={s.keys} className={styles.row}>
                  <dt>
                    <kbd className={styles.kbd}>{s.keys}</kbd>
                  </dt>
                  <dd>{s.action}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </>
  );
}
