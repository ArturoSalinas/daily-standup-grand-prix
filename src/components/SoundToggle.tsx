import styles from './SoundToggle.module.css';

interface SoundToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

export function SoundToggle({ enabled, onChange }: SoundToggleProps) {
  return (
    <button
      type="button"
      className={`${styles.toggle} ${enabled ? styles.on : ''}`}
      onClick={() => onChange(!enabled)}
      aria-pressed={enabled}
      aria-label={enabled ? 'Disable sound' : 'Enable sound'}
      title={enabled ? 'Sound on' : 'Sound off'}
    >
      <span className={styles.icon} aria-hidden="true">
        {enabled ? '♪' : '🔇'}
      </span>
      <span className={styles.label}>{enabled ? 'SOUND ON' : 'SOUND OFF'}</span>
    </button>
  );
}
