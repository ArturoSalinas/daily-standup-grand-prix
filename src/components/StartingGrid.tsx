import { DriverCard } from './DriverCard';
import styles from './StartingGrid.module.css';
import type { DriverStatus, TeamMember } from '../types';

interface StartingGridProps {
  order: TeamMember[];
  lockedIndices: Set<number>;
  isShuffling: boolean;
  dimmed?: boolean;
  lastLockedIndex?: number;
  getStatus?: (member: TeamMember, index: number) => DriverStatus;
}

export function StartingGrid({
  order,
  lockedIndices,
  isShuffling,
  dimmed = false,
  lastLockedIndex = -1,
  getStatus,
}: StartingGridProps) {
  return (
    <div
      className={`${styles.grid} ${dimmed ? styles.dimmed : ''}`}
      role="list"
      aria-label="Starting grid"
    >
      {order.map((member, index) => {
        const isLocked = lockedIndices.has(index);
        const status = getStatus?.(member, index) ?? 'ready';
        return (
          <div
            key={`${member.id}-${index}`}
            className={`${styles.slot} ${index % 2 === 1 ? styles.offset : ''}`}
            role="listitem"
          >
            <DriverCard
              member={member}
              position={index + 1}
              status={status}
              isPole={index === 0}
              isLocked={isLocked}
              isShuffling={isShuffling && !isLocked}
              justLocked={isShuffling && index === lastLockedIndex}
            />
          </div>
        );
      })}
    </div>
  );
}
