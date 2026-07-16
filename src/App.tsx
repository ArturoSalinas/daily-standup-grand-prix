import { useCallback, useEffect, useState } from 'react';
import { CompletionScreen } from './components/CompletionScreen';
import { Confetti } from './components/Confetti';
import { KeyboardHelp } from './components/KeyboardHelp';
import { MeetingMode } from './components/MeetingMode';
import { SoundToggle } from './components/SoundToggle';
import { StartingGrid } from './components/StartingGrid';
import { StartingLights } from './components/StartingLights';
import { TeamEditor } from './components/TeamEditor';
import { Toast } from './components/Toast';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useShuffleAnimation } from './hooks/useShuffleAnimation';
import { formatOrderChat, formatOrderPlain } from './shuffle';
import { playSound } from './sound';
import {
  loadPreviousPoleId,
  loadSettings,
  loadTeam,
  savePreviousPoleId,
  saveSettings,
  saveTeam,
} from './storage';
import type { AppPhase, AppSettings, TeamMember, ToastMessage } from './types';
import './App.css';

export default function App() {
  const [team, setTeam] = useState<TeamMember[]>(() => loadTeam());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [order, setOrder] = useState<TeamMember[]>(() => loadTeam());
  const [phase, setPhase] = useState<AppPhase>('idle');
  const [previousPoleId, setPreviousPoleId] = useState<string | null>(() =>
    loadPreviousPoleId(),
  );
  const [editorOpen, setEditorOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => new Set());
  const [skippedIds, setSkippedIds] = useState<Set<string>>(() => new Set());
  const [isFullscreen, setIsFullscreen] = useState(false);

  const onShuffleComplete = useCallback((finalOrder: TeamMember[]) => {
    setOrder(finalOrder);
    setPhase('ready');
    savePreviousPoleId(finalOrder[0].id);
    setPreviousPoleId(finalOrder[0].id);
  }, []);

  const { state: anim, run, resetVisuals } = useShuffleAnimation({
    soundEnabled: settings.soundEnabled,
    allowConsecutivePole: settings.allowConsecutivePole,
    previousPoleId,
    onComplete: onShuffleComplete,
  });

  useEffect(() => {
    if (phase === 'idle' && !anim.isRunning) {
      resetVisuals(order);
    }
  }, [phase, order, anim.isRunning, resetVisuals]);

  const showToast = useCallback((text: string) => {
    setToast({ id: String(Date.now()), text });
  }, []);

  const handleShuffle = useCallback(() => {
    if (anim.isRunning || phase === 'meeting' || phase === 'complete') return;
    if (team.length === 0) return;
    setPhase('shuffling');
    void run(team);
  }, [anim.isRunning, phase, team, run]);

  const handleReset = useCallback(() => {
    if (anim.isRunning) return;
    setOrder([...team]);
    setPhase('idle');
    resetVisuals(team);
    setCompletedIds(new Set());
    setSkippedIds(new Set());
    setCurrentIndex(0);
  }, [anim.isRunning, team, resetVisuals]);

  const startMeeting = useCallback(() => {
    if (phase !== 'ready' || order.length === 0) return;
    setCompletedIds(new Set());
    setSkippedIds(new Set());
    setCurrentIndex(0);
    setPhase('meeting');
  }, [phase, order.length]);

  const finishMeeting = useCallback(() => {
    playSound('meetingComplete', settings.soundEnabled);
    setPhase('complete');
  }, [settings.soundEnabled]);

  const markAndAdvance = useCallback(
    (mode: 'done' | 'skip') => {
      if (phase !== 'meeting') return;
      const current = order[currentIndex];
      if (!current) return;

      const nextCompleted = new Set(completedIds);
      const nextSkipped = new Set(skippedIds);

      if (mode === 'done') {
        nextCompleted.add(current.id);
        nextSkipped.delete(current.id);
      } else {
        nextSkipped.add(current.id);
        nextCompleted.delete(current.id);
      }

      setCompletedIds(nextCompleted);
      setSkippedIds(nextSkipped);
      playSound('nextPresenter', settings.soundEnabled);

      const finished = nextCompleted.size + nextSkipped.size;
      if (finished >= order.length) {
        finishMeeting();
        return;
      }

      // Find next unfinished driver after current
      let next = currentIndex + 1;
      while (next < order.length) {
        const id = order[next].id;
        if (!nextCompleted.has(id) && !nextSkipped.has(id)) break;
        next += 1;
      }
      if (next >= order.length) {
        // wrap to first unfinished
        next = order.findIndex(
          (m) => !nextCompleted.has(m.id) && !nextSkipped.has(m.id),
        );
      }
      if (next < 0) {
        finishMeeting();
        return;
      }
      setCurrentIndex(next);
    },
    [
      phase,
      order,
      currentIndex,
      completedIds,
      skippedIds,
      settings.soundEnabled,
      finishMeeting,
    ],
  );

  const handleNext = useCallback(() => {
    if (phase === 'ready') {
      startMeeting();
      return;
    }
    if (phase === 'meeting') {
      markAndAdvance('done');
    }
  }, [phase, startMeeting, markAndAdvance]);

  const handlePrevious = useCallback(() => {
    if (phase !== 'meeting' || currentIndex <= 0) return;
    const prev = currentIndex - 1;
    const target = order[prev];
    setCompletedIds((s) => {
      const n = new Set(s);
      n.delete(target.id);
      return n;
    });
    setSkippedIds((s) => {
      const n = new Set(s);
      n.delete(target.id);
      return n;
    });
    setCurrentIndex(prev);
  }, [phase, currentIndex, order]);

  const handleSkip = useCallback(() => {
    if (phase !== 'meeting') return;
    markAndAdvance('skip');
  }, [phase, markAndAdvance]);

  const handleExitMeeting = useCallback(() => {
    if (phase === 'meeting' || phase === 'complete') {
      setPhase('ready');
    }
  }, [phase]);

  const handleNewRace = useCallback(() => {
    handleReset();
  }, [handleReset]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      showToast('Fullscreen not available');
    }
  }, [showToast]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const copyText = useCallback(
    async (text: string, message: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(message);
      } catch {
        showToast('Could not copy — try selecting manually');
      }
    },
    [showToast],
  );

  const handleSaveTeam = useCallback(
    (nextTeam: TeamMember[], nextSettings: AppSettings) => {
      setTeam(nextTeam);
      saveTeam(nextTeam);
      setSettings(nextSettings);
      saveSettings(nextSettings);
      if (phase === 'idle' || phase === 'ready') {
        setOrder(nextTeam);
        resetVisuals(nextTeam);
        setPhase('idle');
      }
      showToast('Team saved');
    },
    [phase, resetVisuals, showToast],
  );

  const handleSoundChange = useCallback(
    (enabled: boolean) => {
      setSettings((s) => {
        const next = { ...s, soundEnabled: enabled };
        saveSettings(next);
        return next;
      });
    },
    [],
  );

  useKeyboardShortcuts({
    enabled: !editorOpen,
    onShuffle: () => {
      if (phase === 'idle' || phase === 'ready') handleShuffle();
    },
    onNext: handleNext,
    onPrevious: handlePrevious,
    onSkip: handleSkip,
    onFullscreen: () => {
      void toggleFullscreen();
    },
    onEscape: () => {
      if (editorOpen) {
        setEditorOpen(false);
        return;
      }
      handleExitMeeting();
    },
  });

  const displayOrder =
    anim.isRunning || anim.displayOrder.length > 0 ? anim.displayOrder : order;

  const lightsVisible =
    anim.isRunning &&
    (anim.lightPhase === 'counting' ||
      anim.lightPhase === 'lights-out' ||
      anim.lightPhase === 'done');

  const mainButtonLabel =
    phase === 'ready' && !anim.isRunning
      ? 'START THE STANDUP'
      : 'SHUFFLE GRID';

  const mainButtonAction =
    phase === 'ready' && !anim.isRunning ? startMeeting : handleShuffle;

  const mainDisabled =
    anim.isRunning ||
    team.length === 0 ||
    phase === 'meeting' ||
    phase === 'complete';

  const lastLocked =
    anim.lockedIndices.size > 0
      ? Math.min(...anim.lockedIndices)
      : -1;

  return (
    <div className="app">
      <div className="app-bg" aria-hidden="true">
        <div className="asphalt" />
        <div className="start-line" />
        <div className="dashboard-glow" />
      </div>

      <header className="top-bar">
        <div className="top-actions left">
          <SoundToggle enabled={settings.soundEnabled} onChange={handleSoundChange} />
          <KeyboardHelp />
        </div>
        <div className="top-actions right">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setEditorOpen(true)}
            disabled={anim.isRunning}
          >
            EDIT TEAM
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => void toggleFullscreen()}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            aria-pressed={isFullscreen}
          >
            {isFullscreen ? 'EXIT FULLSCREEN' : 'FULLSCREEN'}
          </button>
        </div>
      </header>

      <main className="main">
        {phase !== 'meeting' && phase !== 'complete' && (
          <>
            <div className="title-block">
              <h1 className="title">DAILY STANDUP GRAND PRIX</h1>
              <p className="subtitle">Today&apos;s Starting Grid</p>
            </div>

            <StartingLights
              litCount={anim.litCount}
              phase={anim.lightPhase}
              visible={lightsVisible || anim.lightPhase === 'lights-out'}
            />

            {anim.poleMessage && (
              <p className="pole-message" role="status" aria-live="polite">
                {anim.poleMessage}
              </p>
            )}

            <StartingGrid
              order={displayOrder}
              lockedIndices={anim.lockedIndices}
              isShuffling={anim.isRunning}
              dimmed={anim.isRunning && anim.lightPhase === 'counting'}
              lastLockedIndex={lastLocked}
            />

            <div className="controls">
              <button
                type="button"
                className="btn-primary"
                onClick={mainButtonAction}
                disabled={mainDisabled}
                aria-busy={anim.isRunning}
              >
                {anim.isRunning ? 'SHUFFLING…' : mainButtonLabel}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleReset}
                disabled={anim.isRunning}
              >
                RESET
              </button>
            </div>

            <div className="utility-row">
              <button
                type="button"
                className="btn-text"
                onClick={() =>
                  void copyText(formatOrderPlain(order), 'Order copied to clipboard')
                }
                disabled={order.length === 0}
              >
                Copy Order
              </button>
              <button
                type="button"
                className="btn-text"
                onClick={() =>
                  void copyText(
                    formatOrderChat(order),
                    'Chat-friendly order copied',
                  )
                }
                disabled={order.length === 0}
              >
                Share Order in Webex Chat
              </button>
            </div>
          </>
        )}

        {phase === 'meeting' && (
          <MeetingMode
            order={order}
            currentIndex={currentIndex}
            completedIds={completedIds}
            skippedIds={skippedIds}
            onNext={() => markAndAdvance('done')}
            onPrevious={handlePrevious}
            onSkip={handleSkip}
            onExit={handleExitMeeting}
          />
        )}

        {phase === 'complete' && <CompletionScreen onNewRace={handleNewRace} />}
      </main>

      <Confetti active={anim.showConfetti} />

      <TeamEditor
        open={editorOpen}
        team={team}
        settings={settings}
        onClose={() => setEditorOpen(false)}
        onSave={handleSaveTeam}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
