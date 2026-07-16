/** Programmatic Web Audio beeps — no external audio files. */

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  return audioCtx;
}

function beep(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  when = 0,
): void {
  const ctx = getCtx();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    void ctx.resume();
  }

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + when);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + when);
  osc.stop(ctx.currentTime + when + duration + 0.02);
}

export const sounds = {
  countdownLight() {
    beep(440, 0.12, 'square', 0.06);
  },
  lightsOut() {
    beep(220, 0.25, 'sawtooth', 0.07);
  },
  lockPosition() {
    beep(660, 0.08, 'triangle', 0.05);
  },
  poleReveal() {
    beep(523, 0.12, 'sine', 0.07, 0);
    beep(659, 0.12, 'sine', 0.07, 0.1);
    beep(784, 0.2, 'sine', 0.08, 0.2);
  },
  nextPresenter() {
    beep(500, 0.1, 'triangle', 0.05);
  },
  meetingComplete() {
    beep(392, 0.1, 'sine', 0.06, 0);
    beep(523, 0.1, 'sine', 0.06, 0.12);
    beep(659, 0.25, 'sine', 0.07, 0.24);
  },
};

export type SoundName = keyof typeof sounds;

export function playSound(name: SoundName, enabled: boolean): void {
  if (!enabled) return;
  try {
    sounds[name]();
  } catch {
    // Audio optional — never break UX
  }
}
