'use client';
/**
 * Tiny global store shared by the DOM UI and the fluid engine.
 *  - loadProgress / portraitReady : preloader gating
 *  - introStarted                 : preloader done → hero intro plays
 *  - fluid                        : 'on' when the WebGL2 fluid runs, 'off' → static fallbacks
 *  - sound                        : UI sounds toggle (off by default)
 *  - palette                      : ⌘K command palette open
 */
import { useSyncExternalStore } from 'react';

type State = {
  loadProgress: number;
  portraitReady: boolean;
  introStarted: boolean;
  fluid: 'pending' | 'on' | 'off';
  sound: boolean;
  palette: boolean;
};

let state: State = { loadProgress: 0, portraitReady: false, introStarted: false, fluid: 'pending', sound: false, palette: false };
const listeners = new Set<() => void>();

export const store = {
  get: () => state,
  set(partial: Partial<State>) {
    state = { ...state, ...partial };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => selector(state), () => selector(state));
}
