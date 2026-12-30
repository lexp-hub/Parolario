/**
 * Micro-effetti sonori morbidi via WebAudio (nessun file esterno).
 */
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  } catch {
    return null;
  }
}

function playTone(freq: number, duration = 0.08, volume = 0.05, type: OscillatorType = 'sine', delay = 0) {
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSoftTap(enabled: boolean) {
  if (!enabled) return;
  playTone(520, 0.055, 0.03, 'triangle');
}

export function playSoftError(enabled: boolean) {
  if (!enabled) return;
  playTone(210, 0.14, 0.04, 'sine');
}

export function playSoftSuccess(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.14, 0.045, 'sine', 0);
  playTone(659.25, 0.16, 0.045, 'sine', 0.08);
  playTone(783.99, 0.24, 0.05, 'sine', 0.16);
}

export function playSoftSwap(enabled: boolean) {
  if (!enabled) return;
  playTone(440, 0.07, 0.035, 'triangle', 0);
  playTone(587.33, 0.07, 0.035, 'triangle', 0.05);
}
