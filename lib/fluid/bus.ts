/**
 * Global handle to the running fluid so any component can make a splash
 * (e.g. copying the email, finishing the AI pipeline). No-ops when off.
 */
import type { Fluid } from './Fluid';

let current: Fluid | null = null;

export const fluidBus = {
  attach(f: Fluid | null) {
    current = f;
  },
  burst(x: number, y: number, strength = 1) {
    current?.burst(x, y, strength);
  },
  /** Burst at the centre of an element. */
  burstAt(el: Element | null, strength = 1) {
    if (!el || !current) return;
    const r = el.getBoundingClientRect();
    current.burst(r.left + r.width / 2, r.top + r.height / 2, strength);
  },
};
