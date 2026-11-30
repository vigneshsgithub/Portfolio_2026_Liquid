'use client';
/**
 * Tech stack playground — every skill is a physical pill (matter-js rigid
 * bodies). They rain in when the section appears; grab and throw them,
 * "Shake" the box, flip "Zero-G", or "Reset". Pills are real DOM (crisp text),
 * positioned from the physics bodies each frame.
 *
 * Dragging uses pointer events on the pills only (touch-action: none there),
 * so the page still scrolls normally on phones when you touch empty space.
 */
import { useEffect, useRef, useState } from 'react';
import type MatterNS from 'matter-js';
import { techStack } from '@/data/profile';
import { sfx } from '@/lib/sound';

const GROUP_STYLE: Record<string, string> = {
  core: 'bg-fg text-bg',
  styling: 'bg-blue text-white',
  backend: 'bg-violet text-white',
  tooling: 'bg-card text-fg border border-fg/15',
  practice: 'bg-lime text-[#0e0e10]',
};

export default function TechStack() {
  const box = useRef<HTMLDivElement>(null);
  const api = useRef<{ shake: () => void; zeroG: (on: boolean) => void; reset: () => void } | null>(null);
  const [zeroG, setZeroG] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = box.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return; // static wrap layout is rendered instead
    let cleanup: (() => void) | null = null;
    let loading = false;
    let disposed = false;

    // matter-js is loaded only when the playground first comes into view.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || cleanup || loading) return;
        loading = true;
        import('matter-js').then((m) => {
          if (disposed) return;
          setStarted(true);
          cleanup = start((m.default ?? m) as typeof MatterNS);
        });
      },
      { threshold: 0.25 },
    );
    io.observe(el);

    function start(Matter: typeof MatterNS) {
      const { Engine, Bodies, Body, Composite, Constraint, Vector } = Matter;
      const engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.0012 } });
      const pills = Array.from(el.querySelectorAll<HTMLElement>('[data-pill]'));
      let W = el.clientWidth,
        H = el.clientHeight;
      const wallOpts = { isStatic: true, restitution: 0.4 };
      const T = 200;
      let walls = [
        Bodies.rectangle(W / 2, H + T / 2, W * 3, T, wallOpts),
        Bodies.rectangle(-T / 2, H / 2, T, H * 4, wallOpts),
        Bodies.rectangle(W + T / 2, H / 2, T, H * 4, wallOpts),
        Bodies.rectangle(W / 2, -H * 1.5 - T / 2, W * 3, T, wallOpts),
      ];
      Composite.add(engine.world, walls);

      const bodies = pills.map((p, i) => {
        const w = p.offsetWidth,
          h = p.offsetHeight;
        const b = Bodies.rectangle(40 + Math.random() * (W - 80), -60 - i * 38, w, h, {
          chamfer: { radius: h / 2 },
          restitution: 0.55,
          friction: 0.08,
          frictionAir: 0.012,
          density: 0.002,
          angle: (Math.random() - 0.5) * 0.6,
        });
        Composite.add(engine.world, b);
        return { b, p, w, h };
      });

      // Pointer drag via a spring constraint
      let drag: { c: MatterNS.Constraint; id: number } | null = null;
      const local = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };
      const down = (e: PointerEvent) => {
        const pill = (e.target as Element).closest('[data-pill]') as HTMLElement | null;
        if (!pill) return;
        const item = bodies.find((x) => x.p === pill);
        if (!item) return;
        e.preventDefault();
        pill.setPointerCapture(e.pointerId);
        const pt = local(e);
        const off = Vector.rotate(Vector.sub(pt, item.b.position), -item.b.angle);
        const c = Constraint.create({ pointA: pt, bodyB: item.b, pointB: off, stiffness: 0.08, damping: 0.08, length: 0 });
        Composite.add(engine.world, c);
        drag = { c, id: e.pointerId };
        sfx.pop();
      };
      const move = (e: PointerEvent) => {
        if (drag && e.pointerId === drag.id) drag.c.pointA = local(e);
      };
      const up = (e: PointerEvent) => {
        if (drag && e.pointerId === drag.id) {
          Composite.remove(engine.world, drag.c);
          drag = null;
        }
      };
      el.addEventListener('pointerdown', down);
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);

      api.current = {
        shake: () => {
          bodies.forEach(({ b }) => Body.setVelocity(b, { x: (Math.random() - 0.5) * 30, y: -10 - Math.random() * 22 }));
          bodies.forEach(({ b }) => Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.4));
        },
        zeroG: (on) => {
          engine.gravity.y = on ? 0 : 1;
          if (on) bodies.forEach(({ b }) => Body.setVelocity(b, { x: (Math.random() - 0.5) * 6, y: -4 - Math.random() * 6 }));
        },
        reset: () => {
          engine.gravity.y = 1;
          bodies.forEach(({ b }, i) => {
            Body.setPosition(b, { x: 40 + Math.random() * (W - 80), y: -60 - i * 38 });
            Body.setVelocity(b, { x: 0, y: 0 });
            Body.setAngle(b, (Math.random() - 0.5) * 0.6);
          });
        },
      };

      // Keep walls matched to the box size
      const ro = new ResizeObserver(() => {
        W = el.clientWidth;
        H = el.clientHeight;
        Composite.remove(engine.world, walls);
        walls = [
          Bodies.rectangle(W / 2, H + T / 2, W * 3, T, wallOpts),
          Bodies.rectangle(-T / 2, H / 2, T, H * 4, wallOpts),
          Bodies.rectangle(W + T / 2, H / 2, T, H * 4, wallOpts),
          Bodies.rectangle(W / 2, -H * 1.5 - T / 2, W * 3, T, wallOpts),
        ];
        Composite.add(engine.world, walls);
      });
      ro.observe(el);

      // Zero-G drift: tiny random nudges so floating pills keep moving
      let visible = true;
      const vio = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      vio.observe(el);
      let raf = 0;
      let last = performance.now();
      const loop = (t: number) => {
        const dt = Math.min(1000 / 30, t - last);
        last = t;
        if (visible && document.visibilityState === 'visible') {
          if (engine.gravity.y === 0) bodies.forEach(({ b }) => Math.random() < 0.02 && Body.applyForce(b, b.position, { x: (Math.random() - 0.5) * 0.002, y: (Math.random() - 0.5) * 0.002 }));
          Engine.update(engine, dt);
          for (const { b, p, w, h } of bodies) {
            p.style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
          }
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        vio.disconnect();
        el.removeEventListener('pointerdown', down);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        Engine.clear(engine);
        api.current = null;
      };
    }

    return () => {
      disposed = true;
      io.disconnect();
      cleanup?.();
    };
  }, []);

  return (
    <section id="stack" aria-labelledby="stack-title" className="section">
      <div className="wrap">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label mb-4">(04) Tech stack</p>
            <h2 id="stack-title" className="title">
              Play<span className="iris-text">ground</span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-line pane !py-2.5" onClick={() => (sfx.click(), api.current?.shake())}>
              Shake
            </button>
            <button
              type="button"
              aria-pressed={zeroG}
              className={`btn !py-2.5 ${zeroG ? 'bg-fg text-bg' : 'btn-line pane'}`}
              onClick={() => {
                sfx.click();
                setZeroG((z) => (api.current?.zeroG(!z), !z));
              }}
            >
              Zero-G
            </button>
            <button type="button" className="btn-line pane !py-2.5" onClick={() => (sfx.click(), setZeroG(false), api.current?.reset())}>
              Reset
            </button>
          </div>
        </div>

        <div
          ref={box}
          className="pane relative h-[72svh] min-h-[460px] overflow-hidden rounded-4xl"
          data-cursor={started ? 'Grab' : undefined}
          data-no-splash
          role="group"
          aria-label="Tech stack physics playground — drag the pills"
        >
          <p className="label pointer-events-none absolute left-6 top-5">drag · throw · stack</p>
          <ul className={started ? '' : 'flex flex-wrap content-end gap-2 p-6 pt-16 h-full'}>
            {techStack.map((t) => (
              <li
                key={t.name}
                data-pill
                title={t.note}
                className={`${started ? 'absolute left-0 top-0 will-change-transform' : ''} touch-none select-none whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold sm:text-base ${GROUP_STYLE[t.group]}`}
              >
                {t.name}
              </li>
            ))}
          </ul>
        </div>
        <ul className="mt-5 flex flex-wrap gap-4" aria-label="Legend">
          {Object.entries({ core: 'Core', styling: 'Styling', backend: 'APIs & data', tooling: 'Tooling', practice: 'Practices' }).map(([k, v]) => (
            <li key={k} className="label flex items-center gap-2">
              <span className={`h-3 w-3 rounded-full ${GROUP_STYLE[k]}`} aria-hidden /> {v}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
