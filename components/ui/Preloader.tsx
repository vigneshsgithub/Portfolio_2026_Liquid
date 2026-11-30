'use client';
/**
 * Preloader — a giant counter in the kinetic variable font whose weight and
 * width grow with progress, over the live fluid. Waits for the portrait
 * texture (time floor 1.4s, hard cap 4s), then lifts away with a curved wipe.
 */
import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/animations/gsap';
import { store } from '@/lib/store';
import { getLenis } from '@/lib/animations/smoothScroll';

const MIN = 1400;
const MAX = 4000;

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = 'hidden';
    getLenis()?.stop();
    const finish = () => {
      html.style.overflow = '';
      getLenis()?.start();
      store.set({ introStarted: true });
      setDone(true);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.to(root.current, { opacity: 0, duration: 0.3, delay: 0.2, onComplete: finish });
      return;
    }
    const t0 = performance.now();
    let shown = 0;
    let raf = 0;
    const tick = () => {
      const el = performance.now() - t0;
      const st = store.get();
      const gate = st.portraitReady || st.fluid === 'off' || el > MAX ? 1 : 0.88;
      const target = Math.min(el / MIN, gate);
      shown += (target - shown) * 0.1;
      if (target === 1 && shown > 0.996) shown = 1;
      if (num.current) {
        num.current.textContent = String(Math.round(shown * 100));
        num.current.style.fontVariationSettings = `'wght' ${Math.round(200 + shown * 700)}, 'wdth' ${(60 + shown * 80).toFixed(1)}`;
      }
      if (shown >= 1) {
        gsap
          .timeline({ onComplete: finish })
          .to('[data-pre-fade]', { opacity: 0, y: -20, duration: 0.35, stagger: 0.04 })
          .to(root.current, { clipPath: 'ellipse(150% 0% at 50% 0%)', duration: 1, ease: 'expo.inOut' }, '-=0.1');
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      html.style.overflow = '';
    };
  }, []);

  if (done) return null;
  return (
    <div
      ref={root}
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[180] flex flex-col justify-between bg-bg p-5 sm:p-10"
      style={{ clipPath: 'ellipse(150% 150% at 50% 0%)' }}
    >
      <div data-pre-fade className="flex justify-between label">
        <span>Vignesh S</span>
        <span>Portfolio — 2026</span>
      </div>
      <div className="flex items-end justify-between gap-4">
        <p data-pre-fade className="label max-w-[16rem] leading-relaxed">
          Frontend developer
          <br />
          React · Next.js · AI-native
        </p>
        <span data-pre-fade className="font-kinetic leading-[0.8] text-fg" style={{ fontSize: 'clamp(7rem, 30vw, 28rem)' }}>
          <span ref={num} style={{ fontVariationSettings: `'wght' 200, 'wdth' 60` }}>
            0
          </span>
          <span className="iris-text">%</span>
        </span>
      </div>
    </div>
  );
}
