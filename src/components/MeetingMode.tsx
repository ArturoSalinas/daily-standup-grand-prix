import styles from './MeetingMode.module.css';
import type { TeamMember } from '../types';

interface MeetingModeProps {
  order: TeamMember[];
  currentIndex: number;
  completedIds: Set<string>;
  skippedIds: Set<string>;
  onNext: () => void;
  onPrevious: () => void;
  onSkip: () => void;
  onExit: () => void;
}

export function MeetingMode({
  order,
  currentIndex,
  completedIds,
  skippedIds,
  onNext,
  onPrevious,
  onSkip,
  onExit,
}: MeetingModeProps) {
  const current = order[currentIndex];
  const doneCount = completedIds.size + skippedIds.size;
  const total = order.length;
  const remaining = order.filter(
    (m) => !completedIds.has(m.id) && !skippedIds.has(m.id),
  );
  const isLastRemaining =
    remaining.length === 1 && current !== undefined && remaining[0].id === current.id;

  if (!current) return null;

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar} aria-label="Full starting order">
        <h2 className={styles.sideTitle}>GRID ORDER</h2>
        <ol className={styles.list}>
          {order.map((m, i) => {
            const done = completedIds.has(m.id);
            const skipped = skippedIds.has(m.id);
            const active = i === currentIndex && !done && !skipped;
            return (
              <li
                key={m.id}
                className={[
                  styles.item,
                  active ? styles.active : '',
                  done ? styles.itemDone : '',
                  skipped ? styles.itemSkipped : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span className={styles.itemPos}>P{i + 1}</span>
                <span className={styles.itemName}>{m.name}</span>
                {(done || skipped) && (
                  <span className={styles.itemMark} aria-hidden="true">
                    {done ? '✓' : '—'}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <p className={styles.progress}>
          {doneCount} of {total} completed
        </p>
      </aside>

      <section className={styles.stage} aria-live="polite">
        <p className={styles.nowLabel}>NOW PRESENTING</p>
        <p className={styles.position}>P{currentIndex + 1}</p>
        <h1 className={styles.driverName}>{current.name}</h1>

        <div className={styles.controls}>
          <button type="button" className={styles.secondary} onClick={onPrevious}>
            PREVIOUS
          </button>
          <button type="button" className={styles.primary} onClick={onNext}>
            {isLastRemaining ? 'FINISH' : 'NEXT DRIVER'}
          </button>
          <button type="button" className={styles.secondary} onClick={onSkip}>
            SKIP
          </button>
        </div>

        <button type="button" className={styles.exit} onClick={onExit}>
          EXIT MEETING MODE
        </button>
      </section>
    </div>
  );
}
