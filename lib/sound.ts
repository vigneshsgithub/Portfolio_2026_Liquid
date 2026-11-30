'use client';
/**
 * Tiny synthesized UI sounds (WebAudio — no audio files). Off by default;
 * the dock / ⌘K toggles store.sound.
 */
import { store } from './store';

let ctx: AudioContext | null = null;

function tone(freq: number, dur = 0.06, type: OscillatorType = 'sine', gain = 0.04) {
  if (!store.get().sound || typeof window === 'undefined') return;
  ctx ??= new AudioContext();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + dur + 0.02);
}

export const sfx = {
  hover: () => tone(880, 0.04, 'sine', 0.015),
  click: () => tone(520, 0.08, 'triangle', 0.05),
  pop: () => tone(300, 0.12, 'sine', 0.06),
  success: () => {
    tone(660, 0.08, 'triangle', 0.04);
    setTimeout(() => tone(990, 0.12, 'triangle', 0.04), 90);
  },
};
