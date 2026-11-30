'use client';
/**
 * Beyond code — three playable toys:
 *   ♞ Chess: move the knight (legal L-moves glow); counts moves.
 *   🏸 Badminton: serve the shuttle over the net along an arc; counts rallies.
 *   🏋 Fitness: press & hold to lift; completing the ring scores a rep.
 * All keyboard accessible (buttons), all honour reduced motion.
 */
import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/animations/gsap';
import { sfx } from '@/lib/sound';
import { fluidBus } from '@/lib/fluid/bus';
import { beyond } from '@/data/profile';
import { spot } from './About';

const N = 5;

function KnightBoard() {
  const [pos, setPos] = useState({ r: 4, c: 1 });
  const [moves, setMoves] = useState(0);
  const legal = (r: number, c: number) => {
    const dr = Math.abs(r - pos.r),
      dc = Math.abs(c - pos.c);
    return (dr === 1 && dc === 2) || (dr === 2 && dc === 1);
  };
  return (
    <div>
      <div className="grid aspect-square w-full grid-cols-5 overflow-hidden rounded-2xl border border-fg/10" role="grid" aria-label="Mini chess board — move the knight">
        {Array.from({ length: N * N }, (_, i) => {
          const r = Math.floor(i / N),
            c = i % N;
          const here = r === pos.r && c === pos.c;
          const ok = legal(r, c);
          return (
            <button
              key={i}
              type="button"
              role="gridcell"
              disabled={!ok}
              aria-label={here ? 'Knight' : ok ? `Move knight to ${String.fromCharCode(97 + c)}${N - r}` : `${String.fromCharCode(97 + c)}${N - r}`}
              onClick={() => {
                setPos({ r, c });
                setMoves((m) => m + 1);
                sfx.pop();
              }}
              className={`relative grid place-items-center text-3xl transition-colors ${(r + c) % 2 ? 'bg-fg/[0.07]' : 'bg-card/60'} ${ok ? 'cursor-pointer' : ''}`}
            >
              {ok && <span className="h-3 w-3 animate-pulse rounded-full iris-bg" aria-hidden />}
              {here && (
                <span className="absolute inset-0 grid place-items-center" aria-hidden>
                  <span className="font-kinetic text-4xl">♞</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p className="label mt-3">moves · {moves}</p>
    </div>
  );
}

function Badminton() {
  const court = useRef<HTMLDivElement>(null);
  const shuttle = useRef<HTMLSpanElement>(null);
  const [side, setSide] = useState<0 | 1>(0);
  const [rallies, setRallies] = useState(0);
  const flying = useRef(false);
  const serve = () => {
    if (flying.current) return;
    flying.current = true;
    sfx.click();
    const w = court.current!.clientWidth,
      h = court.current!.clientHeight;
    const from = side === 0 ? 0.14 : 0.86,
      to = side === 0 ? 0.86 : 0.14;
    const o = { t: 0 };
    gsap.to(o, {
      t: 1,
      duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.01 : 0.9,
      ease: 'power1.inOut',
      onUpdate: () => {
        const x = (from + (to - from) * o.t) * w;
        const y = h * 0.72 - Math.sin(Math.PI * o.t) * h * 0.55;
        gsap.set(shuttle.current, { x, y, rotate: (to > from ? 1 : -1) * (o.t * 300 - 150) });
      },
      onComplete: () => {
        flying.current = false;
        setSide((s) => (s ? 0 : 1));
        setRallies((r) => r + 1);
        sfx.hover();
      },
    });
  };
  useEffect(() => {
    const w = court.current!.clientWidth,
      h = court.current!.clientHeight;
    gsap.set(shuttle.current, { x: 0.14 * w, y: h * 0.72 });
  }, []);
  return (
    <div>
      <button type="button" ref={court as never} onClick={serve} data-cursor="Serve" className="relative block aspect-square w-full overflow-hidden rounded-2xl border border-fg/10 bg-gradient-to-b from-lime/25 to-transparent" aria-label="Serve the shuttle">
        <span className="absolute bottom-0 left-1/2 h-[45%] w-[3px] -translate-x-1/2 bg-fg/70" aria-hidden />
        <span className="absolute bottom-[45%] left-1/2 h-px w-[30%] -translate-x-1/2 border-t border-dashed border-fg/40" aria-hidden />
        <span className="absolute inset-x-0 bottom-0 h-px bg-fg/30" aria-hidden />
        <span ref={shuttle} className="absolute left-0 top-0 -ml-4 -mt-4 text-3xl" aria-hidden>
          🏸
        </span>
        <span className="label absolute left-3 top-3">tap to serve</span>
      </button>
      <p className="label mt-3">rallies · {rallies}</p>
    </div>
  );
}

function Lift() {
  const [reps, setReps] = useState(0);
  const [p, setP] = useState(0);
  const raf = useRef(0);
  const start = useRef(0);
  const btn = useRef<HTMLButtonElement>(null);
  const hold = () => {
    cancelAnimationFrame(raf.current);
    start.current = performance.now();
    const tick = () => {
      const k = Math.min(1, (performance.now() - start.current) / 900);
      setP(k);
      if (k >= 1) {
        setReps((r) => r + 1);
        sfx.success();
        fluidBus.burstAt(btn.current, 0.8);
        start.current = performance.now();
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const release = () => {
    cancelAnimationFrame(raf.current);
    setP(0);
  };
  const C = 2 * Math.PI * 44;
  return (
    <div>
      <button
        ref={btn}
        type="button"
        onPointerDown={hold}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && hold()}
        onKeyUp={release}
        data-cursor="Hold"
        aria-label="Hold to lift — completes a rep"
        className="relative grid aspect-square w-full touch-none select-none place-items-center rounded-2xl border border-fg/10 bg-gradient-to-b from-pink/20 to-transparent"
      >
        <svg viewBox="0 0 100 100" className="absolute h-3/4 w-3/4 -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="6" />
          <circle cx="50" cy="50" r="44" fill="none" stroke="url(#lg)" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} />
          <defs>
            <linearGradient id="lg">
              <stop offset="0" stopColor="#3355FF" />
              <stop offset=".5" stopColor="#FF4FD8" />
              <stop offset="1" stopColor="#C8F031" />
            </linearGradient>
          </defs>
        </svg>
        <span className="text-5xl transition-transform duration-100" style={{ transform: `translateY(${-p * 26}px)` }} aria-hidden>
          🏋️
        </span>
        <span className="label absolute bottom-3">press & hold</span>
      </button>
      <p className="label mt-3" aria-live="polite">
        reps · {reps}
      </p>
    </div>
  );
}

export default function BeyondCode() {
  const toys = { chess: <KnightBoard />, badminton: <Badminton />, fitness: <Lift /> };
  return (
    <section id="beyond" aria-labelledby="beyond-title" className="section">
      <div className="wrap">
        <div className="mb-12 flex items-end justify-between gap-6">
          <h2 id="beyond-title" className="title">
            Off <span className="iris-text">screen</span>
          </h2>
          <p className="label hidden sm:block">(08) Beyond code</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {beyond.map((b) => (
            <li key={b.key} className="pane spot relative rounded-4xl p-6" onPointerMove={spot} data-no-splash>
              <div className="mb-5">
                <h3 className="font-kinetic text-3xl uppercase" style={{ fontVariationSettings: "'wght' 850, 'wdth' 75" }}>
                  {b.title}
                </h3>
                <p className="label mt-1">{b.blurb}</p>
              </div>
              {toys[b.key]}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
