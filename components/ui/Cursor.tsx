'use client';
/**
 * Cursor — a difference-blended disc that tracks the pointer with a spring,
 * grows over interactive elements and shows a contextual label from
 * data-cursor="Drag" / "Open" / "Play"… Fine pointers only, motion allowed.
 */
import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/animations/gsap';
import { sfx } from '@/lib/sound';

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const d = dot.current!;
    document.documentElement.classList.add('has-custom-cursor');
    gsap.set(d, { xPercent: -50, yPercent: -50, scale: 0 });
    const x = gsap.quickTo(d, 'x', { duration: 0.35, ease: 'power3.out' });
    const y = gsap.quickTo(d, 'y', { duration: 0.35, ease: 'power3.out' });
    let mode = '';
    const move = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      const t = (e.target as Element)?.closest?.('[data-cursor], a, button, input, [role="button"]') as HTMLElement | null;
      const lbl = t?.dataset.cursor ?? '';
      const next = t ? (lbl ? `label:${lbl}` : 'hover') : 'idle';
      if (next !== mode) {
        if (next !== 'idle' && mode === 'idle') sfx.hover();
        mode = next;
        setLabel(lbl);
        gsap.to(d, { scale: next === 'idle' ? 1 : lbl ? 5.2 : 2.4, duration: 0.45, ease: 'expo.out' });
      }
    };
    const down = () => gsap.to(d, { scale: '*=0.8', duration: 0.15 });
    const up = () => gsap.to(d, { scale: mode === 'idle' ? 1 : mode === 'hover' ? 2.4 : 5.2, duration: 0.3 });
    const leave = () => gsap.to(d, { scale: 0, duration: 0.2 });
    mode = 'idle';
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('pointerleave', leave);
    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div
      ref={dot}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[200] hidden h-4 w-4 items-center justify-center rounded-full bg-white mix-blend-difference [@media(pointer:fine)]:flex motion-reduce:!hidden"
    >
      <span className="whitespace-nowrap font-mono text-[2.4px] font-medium uppercase tracking-wider text-black">{label}</span>
    </div>
  );
}
