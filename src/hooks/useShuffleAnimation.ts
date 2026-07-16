import { useCallback, useRef, useState } from 'react';
import { shuffleArray, shuffleTeam } from '../shuffle';
import { playSound } from '../sound';
import { sleep, usePrefersReducedMotion } from './usePrefersReducedMotion';
import type { LightPhase, TeamMember } from '../types';

export interface ShuffleAnimationState {
  isRunning: boolean;
  lightPhase: LightPhase;
  litCount: number;
  displayOrder: TeamMember[];
  lockedIndices: Set<number>;
  poleMessage: string | null;
  showConfetti: boolean;
}

const INITIAL: ShuffleAnimationState = {
  isRunning: false,
  lightPhase: 'off',
  litCount: 0,
  displayOrder: [],
  lockedIndices: new Set(),
  poleMessage: null,
  showConfetti: false,
};

export interface UseShuffleAnimationOptions {
  soundEnabled: boolean;
  allowConsecutivePole: boolean;
  previousPoleId: string | null;
  onComplete: (finalOrder: TeamMember[]) => void;
}

export function useShuffleAnimation(options: UseShuffleAnimationOptions) {
  const reducedMotion = usePrefersReducedMotion();
  const [state, setState] = useState<ShuffleAnimationState>(INITIAL);
  const abortRef = useRef(0);
  const optsRef = useRef(options);
  optsRef.current = options;

  const resetVisuals = useCallback((team: TeamMember[]) => {
    setState({
      ...INITIAL,
      displayOrder: team,
    });
  }, []);

  const run = useCallback(
    async (team: TeamMember[]) => {
      if (team.length === 0) return;

      const runId = ++abortRef.current;
      const alive = () => abortRef.current === runId;
      const reduced = reducedMotion;
      const soundOn = () => optsRef.current.soundEnabled;

      const finalOrder = shuffleTeam(
        team,
        optsRef.current.previousPoleId,
        optsRef.current.allowConsecutivePole,
      );

      setState({
        isRunning: true,
        lightPhase: 'counting',
        litCount: 0,
        displayOrder: [...team],
        lockedIndices: new Set(),
        poleMessage: null,
        showConfetti: false,
      });

      const lightDelay = reduced ? 80 : 350;
      const pauseAfterLights = reduced ? 100 : 400;
      const lightsOutHold = reduced ? 200 : 500;

      for (let i = 1; i <= 5; i++) {
        if (!alive()) return;
        setState((s) => ({ ...s, litCount: i, lightPhase: 'counting' }));
        playSound('countdownLight', soundOn());
        await sleep(lightDelay);
      }

      if (!alive()) return;
      await sleep(pauseAfterLights);

      if (!alive()) return;
      setState((s) => ({ ...s, lightPhase: 'lights-out', litCount: 0 }));
      playSound('lightsOut', soundOn());
      await sleep(lightsOutHold);

      if (!alive()) return;
      setState((s) => ({ ...s, lightPhase: 'done' }));

      // Slot-machine shuffle: starts fast, decelerates
      const tickCount = reduced ? 6 : 18;
      let delay = reduced ? 40 : 50;

      for (let t = 0; t < tickCount; t++) {
        if (!alive()) return;
        setState((s) => ({
          ...s,
          displayOrder: shuffleArray(team),
        }));
        await sleep(delay);
        delay = Math.min(delay * (reduced ? 1.25 : 1.18), reduced ? 120 : 280);
      }

      // Lock last → first; unlocked slots keep shuffling
      const n = finalOrder.length;
      const locked = new Set<number>();

      for (let pos = n - 1; pos >= 0; pos--) {
        if (!alive()) return;
        locked.add(pos);

        const remaining = finalOrder.filter((_, i) => !locked.has(i));
        const shuffledRest = shuffleArray(remaining);
        let ri = 0;
        const nextDisplay = finalOrder.map((m, i) => {
          if (locked.has(i)) return finalOrder[i];
          return shuffledRest[ri++] ?? m;
        });

        const isPole = pos === 0;
        if (isPole) {
          playSound('poleReveal', soundOn());
          setState((s) => ({
            ...s,
            displayOrder: finalOrder,
            lockedIndices: new Set(locked),
            poleMessage: `${finalOrder[0].name.toUpperCase()} TAKES POLE POSITION!`,
            showConfetti: !reduced,
          }));
        } else {
          playSound('lockPosition', soundOn());
          setState((s) => ({
            ...s,
            displayOrder: nextDisplay,
            lockedIndices: new Set(locked),
          }));
        }

        await sleep(reduced ? 80 : isPole ? 700 : 240);
      }

      if (!alive()) return;

      setState((s) => ({
        ...s,
        isRunning: false,
        displayOrder: finalOrder,
        lockedIndices: new Set(Array.from({ length: n }, (_, i) => i)),
        lightPhase: 'off',
      }));

      optsRef.current.onComplete(finalOrder);
    },
    [reducedMotion],
  );

  const cancel = useCallback(() => {
    abortRef.current += 1;
    setState(INITIAL);
  }, []);

  return { state, run, resetVisuals, cancel, reducedMotion };
}
