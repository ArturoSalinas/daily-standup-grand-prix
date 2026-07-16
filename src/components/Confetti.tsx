import { useEffect, useMemo } from 'react';
import styles from './Confetti.module.css';

interface ConfettiProps {
  active: boolean;
  onDone?: () => void;
}

export function Confetti({ active, onDone }: ConfettiProps) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 7) % 100}%`,
        delay: `${(i % 8) * 0.05}s`,
        duration: `${1.2 + (i % 5) * 0.15}s`,
        color: ['#f0d060', '#e10600', '#fff', '#4a9eff', '#8aeb9a'][i % 5],
        rotate: `${(i * 47) % 360}deg`,
      })),
    [],
  );

  useEffect(() => {
    if (!active || !onDone) return;
    const t = window.setTimeout(onDone, 2200);
    return () => window.clearTimeout(t);
  }, [active, onDone]);

  if (!active) return null;

  return (
    <div className={styles.wrap} aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className={styles.piece}
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
            background: p.color,
            ['--rot' as string]: p.rotate,
          }}
        />
      ))}
    </div>
  );
}
