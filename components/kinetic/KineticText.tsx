'use client';
/**
 * KineticText — variable-font letters (Anybody: wdth 50–150, wght 100–900)
 * that swell toward the cursor and ripple in an idle wave.
 *
 * Each letter eases toward a target "energy" (0 → thin/condensed, 1 → black/wide)
 * computed from its distance to the pointer. Runs only while on screen.
 */
import { CSSProperties, useEffect, useRef } from 'react';

type Props = {
  text: string;
  className?: string;
  style?: CSSProperties;
  radius?: number;
  min?: { wght: number; wdth: number };
  max?: { wght: number; wdth: number };
  /** Letters rise in when this flips true. */
  play?: boolean;
  as?: 'span' | 'div';
};

export default function KineticText({
  text,
  className = '',
  style,
  radius = 320,
  min = { wght: 300, wdth: 62 },
  max = { wght: 900, wdth: 140 },
  play = true,
  as: Tag = 'span',
}: Props) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const letters = Array.from(el.querySelectorAll<HTMLSpanElement>('[data-k]'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const energy = letters.map(() => 0.35);
    const mouse = { x: -9999, y: -9999, active: false };
    let visible = false;
    let raf = 0;

    const apply = (i: number, e: number) => {
      const wght = min.wght + (max.wght - min.wght) * e;
      const wdth = min.wdth + (max.wdth - min.wdth) * e;
      letters[i].style.fontVariationSettings = `'wght' ${wght.toFixed(0)}, 'wdth' ${wdth.toFixed(1)}`;
    };
    if (reduced) {
      letters.forEach((_, i) => apply(i, 0.7));
      return;
    }

    const tick = (t: number) => {
      raf = 0;
      if (!visible) return;
      letters.forEach((l, i) => {
        let target: number;
        if (mouse.active) {
          const r = l.getBoundingClientRect();
          const d = Math.hypot(mouse.x - (r.left + r.width / 2), mouse.y - (r.top + r.height / 2));
          const k = Math.max(0, 1 - d / radius);
          target = 0.18 + k * k * (3 - 2 * k) * 0.82;
        } else {
          target = 0.45 + 0.4 * Math.sin(t / 700 - i * 0.55); // idle wave
        }
        energy[i] += (target - energy[i]) * 0.12;
        apply(i, energy[i]);
      });
      raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      const r = el.getBoundingClientRect();
      mouse.active = e.clientY > r.top - radius && e.clientY < r.bottom + radius;
      kick();
    };
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      kick();
    });
    io.observe(el);
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', move);
    };
  }, [min.wght, min.wdth, max.wght, max.wdth, radius]);

  return (
    <Tag ref={root as never} className={`inline-flex ${className}`} style={style} aria-label={text}>
      {[...text].map((ch, i) => (
        <span
          key={i}
          data-k
          aria-hidden
          className="inline-block transition-[transform,opacity] duration-[900ms] [transition-timing-function:cubic-bezier(.2,.9,.2,1)]"
          style={{
            transform: play ? 'translateY(0)' : 'translateY(110%)',
            opacity: play ? 1 : 0,
            transitionDelay: `${i * 55}ms`,
            fontVariationSettings: `'wght' 600, 'wdth' 100`,
          }}
        >
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </Tag>
  );
}
