import styles from './StartingLights.module.css';
import type { LightPhase } from '../types';

interface StartingLightsProps {
  litCount: number;
  phase: LightPhase;
  visible: boolean;
}

export function StartingLights({ litCount, phase, visible }: StartingLightsProps) {
  if (!visible && phase === 'off') return null;

  const showBanner = phase === 'lights-out' || phase === 'done';

  return (
    <div
      className={`${styles.wrap} ${visible ? styles.visible : ''}`}
      role="status"
      aria-live="polite"
      aria-label={
        phase === 'lights-out'
          ? 'Lights out'
          : phase === 'counting'
            ? `${litCount} of 5 starting lights on`
            : undefined
      }
    >
      <div className={styles.gantry} aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className={`${styles.light} ${
              phase === 'counting' && n <= litCount ? styles.on : ''
            }`}
          />
        ))}
      </div>
      {showBanner && (
        <p className={styles.banner}>LIGHTS OUT!</p>
      )}
    </div>
  );
}
