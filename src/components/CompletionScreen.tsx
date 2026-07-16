import styles from './CompletionScreen.module.css';

interface CompletionScreenProps {
  onNewRace: () => void;
}

export function CompletionScreen({ onNewRace }: CompletionScreenProps) {
  return (
    <section className={styles.screen} aria-live="polite" aria-label="Standup complete">
      <div className={styles.flag} aria-hidden="true">
        <div className={styles.flagPattern} />
      </div>
      <h1 className={styles.title}>CHECKERED FLAG</h1>
      <p className={styles.subtitle}>STANDUP COMPLETE</p>
      <button type="button" className={styles.btn} onClick={onNewRace}>
        NEW RACE
      </button>
    </section>
  );
}
