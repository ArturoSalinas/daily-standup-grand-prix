import styles from './DriverCard.module.css';
import type { DriverStatus, TeamMember } from '../types';

interface DriverCardProps {
  member: TeamMember;
  position: number;
  status: DriverStatus;
  isPole: boolean;
  isLocked?: boolean;
  isShuffling?: boolean;
  justLocked?: boolean;
}

function HelmetIcon() {
  return (
    <span className={styles.helmet} aria-hidden="true">
      <span className={styles.helmetShell} />
      <span className={styles.helmetVisor} />
    </span>
  );
}

export function DriverCard({
  member,
  position,
  status,
  isPole,
  isLocked = false,
  isShuffling = false,
  justLocked = false,
}: DriverCardProps) {
  const statusLabel =
    status === 'done'
      ? 'DONE'
      : status === 'presenting'
        ? 'NOW'
        : status === 'skipped'
          ? 'SKIPPED'
          : 'READY';

  return (
    <article
      className={[
        styles.card,
        isPole ? styles.pole : '',
        isShuffling && !isLocked ? styles.shuffling : '',
        isLocked ? styles.locked : '',
        justLocked ? styles.snap : '',
        status === 'done' ? styles.done : '',
        status === 'presenting' ? styles.presenting : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={`P${position} ${member.name}${isPole ? ', pole position' : ''}, ${statusLabel}`}
    >
      <div className={styles.lane} aria-hidden="true" />
      <div className={styles.posBlock}>
        <span className={styles.pos}>P{position}</span>
        {isPole && <span className={styles.poleBadge}>POLE POSITION</span>}
      </div>
      <HelmetIcon />
      <div className={styles.info}>
        <h3 className={styles.name}>{member.name}</h3>
        <span
          className={`${styles.status} ${status === 'done' ? styles.statusDone : ''}`}
        >
          {status === 'done' && <span className={styles.check} aria-hidden="true">✓</span>}
          {statusLabel}
        </span>
      </div>
    </article>
  );
}
