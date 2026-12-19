// Tiny, local, generated sound effects. No network, no bundled audio files.
// Web Audio only; safe to import in non-browser (Node) environments.

let audioContext: AudioContext | null = null;
let unlocked = false;
const lastPlayed: Record<string, number> = {};

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = (window as any).AudioContext || (window as any).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) {
    try {
      audioContext = new Ctor();
    } catch {
      audioContext = null;
    }
  }
  return audioContext;
}

export function unlockAudio(): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => undefined);
  }
  unlocked = true;
  return true;
}

export function isAudioUnlocked(): boolean {
  return unlocked;
}

function soundEnabled(): boolean {
  try {
    // Lazy require to avoid hard dependency in tests.
    const store = (globalThis as any).__drobeStore;
    if (store && typeof store.getState === 'function') {
      const state = store.getState();
      if (state && typeof state.soundEnabled === 'boolean') return state.soundEnabled;
    }
  } catch {
    // ignore
  }
  // Also try dynamic import cache if available.
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('../store/useAppStore');
    const s = mod?.useAppStore;
    if (s && typeof s.getState === 'function') {
      const state = s.getState();
      if (state && typeof state.soundEnabled === 'boolean') return state.soundEnabled;
    }
  } catch {
    // ignore in non-module contexts
  }
  return true;
}

export function setSoundEnabledOverride(_value: boolean): void {
  // kept for API compatibility; store is source of truth
}

function throttle(key: string, minGapMs: number): boolean {
  const now = Date.now();
  const last = lastPlayed[key] ?? 0;
  if (now - last < minGapMs) return false;
  lastPlayed[key] = now;
  return true;
}

function tone(opts: { freq: number; duration: number; gain: number; type?: OscillatorType; slide?: number }): void {
  const ctx = getAudioContext();
  if (!ctx || !unlocked) return;
  if (!soundEnabled()) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(opts.freq, ctx.currentTime);
    if (opts.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freq + opts.slide), ctx.currentTime + opts.duration);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, opts.gain), ctx.currentTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + opts.duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + opts.duration + 0.02);
  } catch {
    // ignore
  }
}

export function playClick(): void {
  if (!throttle('click', 60)) return;
  tone({ freq: 620, duration: 0.07, gain: 0.045, type: 'triangle', slide: -120 });
}

export function playTab(): void {
  if (!throttle('tab', 80)) return;
  tone({ freq: 520, duration: 0.06, gain: 0.04, type: 'sine', slide: 80 });
}

export function playCard(): void {
  if (!throttle('card', 60)) return;
  tone({ freq: 480, duration: 0.05, gain: 0.035, type: 'sine' });
}

export function playTick(): void {
  if (!throttle('tick', 40)) return;
  tone({ freq: 760, duration: 0.03, gain: 0.025, type: 'square' });
}

export function playSelect(): void {
  if (!throttle('select', 80)) return;
  tone({ freq: 560, duration: 0.05, gain: 0.04, type: 'sine', slide: 120 });
}

export function playAdd(): void {
  if (!throttle('add', 100)) return;
  tone({ freq: 440, duration: 0.08, gain: 0.04, type: 'triangle', slide: 220 });
}

export function playDrobeyReply(): void {
  if (!throttle('drobey-reply', 200)) return;
  tone({ freq: 660, duration: 0.06, gain: 0.035, type: 'sine', slide: 180 });
  setTimeout(() => tone({ freq: 880, duration: 0.08, gain: 0.03, type: 'sine', slide: -120 }), 70);
}

export function playDrobeyReact(): void {
  if (!throttle('drobey-react', 120)) return;
  tone({ freq: 740, duration: 0.05, gain: 0.03, type: 'triangle', slide: -90 });
}

export function playOpen(): void {
  if (!throttle('open', 120)) return;
  tone({ freq: 520, duration: 0.05, gain: 0.03, type: 'sine', slide: 140 });
}

export function resetSoundState(): void {
  unlocked = false;
  audioContext = null;
  for (const k in lastPlayed) delete lastPlayed[k];
}