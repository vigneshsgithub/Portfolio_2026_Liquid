'use client';
/**
 * FluidCanvas — fixed, full-viewport WebGL2 fluid behind the whole site.
 *
 *  • pointer movement stirs it; clicks splash; scrolling drags ink upward
 *  • gentle ambient drips keep it alive when idle
 *  • draws the hero portrait wherever [data-portrait-anchor] currently is,
 *    refracted by the flow — the anchor can be animated with GSAP and the
 *    portrait follows (this is how it shrinks into place on scroll)
 *  • follows the light/dark class on <html>
 *  • paused when the tab is hidden; never started with reduced motion
 */
import { useEffect, useRef } from 'react';
import { Fluid } from '@/lib/fluid/Fluid';
import { fluidBus } from '@/lib/fluid/bus';
import { store } from '@/lib/store';

export const PORTRAIT_SRC = '/vicky.png';

export default function FluidCanvas() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Fresh canvas per mount (StrictMode remounts must not reuse a lost context).
    const canvas = document.createElement('canvas');
    canvas.className = 'absolute inset-0 h-full w-full';
    host.current!.prepend(canvas);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fluid = reduced ? null : Fluid.create(canvas);
    if (!fluid) {
      canvas.remove();
      store.set({ fluid: 'off', portraitReady: true });
      return;
    }
    store.set({ fluid: 'on' });
    fluidBus.attach(fluid);

    const html = document.documentElement;
    fluid.setDark(html.classList.contains('dark'));
    const mo = new MutationObserver(() => fluid.setDark(html.classList.contains('dark')));
    mo.observe(html, { attributes: true, attributeFilter: ['class'] });

    // Portrait texture
    const img = new Image();
    img.decoding = 'async';
    img.src = PORTRAIT_SRC;
    img.decode().then(() => {
      fluid.setPortrait(img);
      store.set({ portraitReady: true, loadProgress: 1 });
    });

    // Input
    let last: { x: number; y: number } | null = null;
    const move = (e: PointerEvent) => {
      const x = e.clientX,
        y = e.clientY;
      if (last) {
        const dx = x - last.x,
          dy = y - last.y;
        if (Math.abs(dx) + Math.abs(dy) > 0.5) fluid.splat(x, y, dx, dy);
      }
      last = { x, y };
    };
    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest('a, button, input, [data-no-splash]')) return;
      fluid.burst(e.clientX, e.clientY, 0.9);
    };
    const leave = () => (last = null);
    let lastScroll = window.scrollY;
    const scroll = () => {
      const dy = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      if (Math.abs(dy) < 2) return;
      const x = Math.random() * window.innerWidth;
      const y = dy > 0 ? window.innerHeight * (0.7 + Math.random() * 0.3) : window.innerHeight * Math.random() * 0.3;
      fluid.splat(x, y, (Math.random() - 0.5) * 6, -dy * 0.6, undefined, 0.8);
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    document.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', scroll, { passive: true });

    // Ambient drips
    const drip = () => {
      const x = window.innerWidth * (0.15 + Math.random() * 0.7);
      const y = window.innerHeight * (0.2 + Math.random() * 0.6);
      const a = Math.random() * Math.PI * 2;
      fluid.splat(x, y, Math.cos(a) * 9, Math.sin(a) * 9);
    };
    const dripId = window.setInterval(() => document.visibilityState === 'visible' && drip(), 2200);

    // Loop
    const anchorRect = () => {
      const el = document.querySelector('[data-portrait-anchor]');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight || r.width < 2) return null;
      return r;
    };
    let raf = 0;
    let t0 = performance.now();
    const loop = (t: number) => {
      const dt = (t - t0) / 1000;
      t0 = t;
      fluid.setPortraitRect(anchorRect());
      fluid.frame(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const vis = () => {
      cancelAnimationFrame(raf);
      if (document.visibilityState === 'visible') {
        t0 = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener('visibilitychange', vis);
    const onResize = () => fluid.resize();
    window.addEventListener('resize', onResize);

    // Opening splash
    const opening = window.setTimeout(() => {
      for (let i = 0; i < 4; i++) setTimeout(() => drip(), i * 120);
    }, 300);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(dripId);
      clearTimeout(opening);
      mo.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      document.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', scroll);
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('resize', onResize);
      fluidBus.attach(null);
      fluid.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <div ref={host} aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <div className="grain absolute inset-0" />
    </div>
  );
}
