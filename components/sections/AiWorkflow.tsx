'use client';
/**
 * AI workflow — a runnable pipeline. Press "Run": a glowing token travels
 * spec → agent → review → test → ship, each node lights up while the console
 * types its log, and the fluid splashes when it ships. Auto-runs once on view.
 * Below: the AI toolkit as a draggable, inertial marquee (two rows).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { aiToolkit } from '@/data/profile';
import { gsap } from '@/lib/animations/gsap';
import { fluidBus } from '@/lib/fluid/bus';
import { sfx } from '@/lib/sound';

const steps = aiToolkit.workflow; // ['spec','agent','review','test','ship']

export default function AiWorkflow() {
  const root = useRef<HTMLElement>(null);
  const token = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const [log, setLog] = useState<{ cmd: string; out: string }[]>([]);
  const [running, setRunning] = useState(false);
  const ran = useRef(false);

  const run = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setLog([]);
    setActive(-1);
    sfx.click();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
    const nodes = Array.from(root.current!.querySelectorAll<HTMLElement>('[data-node]'));
    const tr = track.current!.getBoundingClientRect();
    for (let i = 0; i < steps.length; i++) {
      const n = nodes[i].getBoundingClientRect();
      if (!reduced) {
        await new Promise<void>((res) =>
          gsap.to(token.current, { x: n.left - tr.left + n.width / 2, y: n.top - tr.top + n.height / 2, duration: i === 0 ? 0.01 : 0.55, ease: 'power2.inOut', onComplete: res }),
        );
      }
      setActive(i);
      sfx.hover();
      const line = aiToolkit.terminal[i];
      for (let c = 1; c <= line.cmd.length; c++) {
        setLog((l) => [...l.slice(0, i), { cmd: line.cmd.slice(0, c), out: '' }]);
        await sleep(18);
      }
      await sleep(160);
      setLog((l) => [...l.slice(0, i), { cmd: line.cmd, out: line.out }]);
      await sleep(260);
    }
    sfx.success();
    fluidBus.burstAt(nodes[nodes.length - 1], 1.4);
    setRunning(false);
  }, [running]);

  // Auto-run once when visible
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !ran.current) {
          ran.current = true;
          run();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(track.current!);
    return () => io.disconnect();
  }, [run]);

  return (
    <section id="ai" ref={root} aria-labelledby="ai-title" className="section overflow-hidden">
      <div className="wrap">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label mb-4">(05) AI-native workflow</p>
            <h2 id="ai-title" className="title">
              Agents <span className="iris-text">draft.</span>
              <br />I verify.
            </h2>
          </div>
          <button type="button" onClick={run} disabled={running} className="btn-solid disabled:opacity-60" data-cursor="Run">
            {running ? 'Running…' : '▶ Run pipeline'}
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
          {/* Pipeline */}
          <div ref={track} className="pane relative flex flex-col justify-center overflow-hidden rounded-4xl p-6 sm:p-10">
            <span ref={token} aria-hidden className="pointer-events-none absolute left-0 top-0 z-10 -ml-3 -mt-3 h-6 w-6 rounded-full iris-bg shadow-[0_0_30px_8px_rgba(139,61,255,.45)]" />
            <ol className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-2" aria-label="Pipeline steps">
              <span aria-hidden className="absolute left-7 top-7 h-[calc(100%-3.5rem)] w-px bg-fg/15 sm:left-7 sm:right-7 sm:top-1/2 sm:h-px sm:w-auto" />
              {steps.map((s, i) => (
                <li key={s} className="relative flex items-center gap-4 sm:flex-col sm:gap-3">
                  <span
                    data-node
                    className={`relative grid h-14 w-14 place-items-center rounded-2xl border font-mono text-xs uppercase transition-all duration-500 ${
                      i <= active ? 'scale-110 border-transparent bg-fg text-bg shadow-[0_10px_40px_-10px_rgba(51,85,255,.8)]' : 'border-fg/15 bg-card text-muted'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className={`font-kinetic text-2xl uppercase transition-colors ${i <= active ? 'text-fg' : 'text-muted/60'}`} style={{ fontVariationSettings: "'wght' 800, 'wdth' 70" }}>
                    {s}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Console */}
          <div className="relative min-h-[300px] overflow-hidden rounded-4xl bg-[#0e0e10] p-6 font-mono text-[13px] leading-relaxed text-[#e8e8e2] sm:p-8" aria-live="polite">
            <div className="mb-5 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-pink" />
              <span className="h-2.5 w-2.5 rounded-full bg-lime" />
              <span className="h-2.5 w-2.5 rounded-full bg-blue" />
              <span className="ml-2 text-[11px] text-white/40">~/beehub — zsh</span>
            </div>
            {log.map((l, i) => (
              <div key={i} className="mb-2.5">
                <p>
                  <span className="text-lime">❯</span> <span className={!l.out && i === log.length - 1 ? 'caret' : ''}>{l.cmd}</span>
                </p>
                {l.out && <p className={l.out.startsWith('✓') ? 'text-lime' : 'text-white/55'}>{l.out}</p>}
              </div>
            ))}
            {log.length === 0 && <p className="text-white/40">Press “Run pipeline”.</p>}
          </div>
        </div>
      </div>

      <div className="mt-16 space-y-4" aria-label="AI toolkit">
        <DragMarquee items={aiToolkit.tools.slice(0, 6)} />
        <DragMarquee items={aiToolkit.tools.slice(6)} reverse />
      </div>
    </section>
  );
}

/** Auto-scrolling row you can grab and fling (inertia), wraps infinitely. */
function DragMarquee({ items, reverse = false }: { items: { name: string; note: string }[]; reverse?: boolean }) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let x = 0,
      v = 0,
      dragging = false,
      lastX = 0;
    const base = (reverse ? 1 : -1) * 40; // px/s
    const half = () => el.scrollWidth / 2;
    const tick = (_: number, dtMs: number) => {
      const dt = dtMs / 1000;
      if (!dragging) {
        v += (0 - v) * 0.05;
        x += (reduced ? 0 : base) * dt + v * dt;
      }
      const w = half();
      if (w > 0) {
        if (x <= -w) x += w;
        if (x > 0) x -= w;
      }
      el.style.transform = `translate3d(${x}px,0,0)`;
    };
    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      x += dx;
      v = dx * 60;
    };
    const up = () => (dragging = false);
    gsap.ticker.add(tick);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      gsap.ticker.remove(tick);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, [reverse]);

  const cards = (k: string) =>
    items.map((t) => (
      <li key={t.name + k} aria-hidden={k === 'b'} className="pane mr-4 flex w-[260px] shrink-0 flex-col justify-between rounded-3xl p-6 sm:w-[300px]">
        <span className="font-kinetic text-3xl uppercase leading-none" style={{ fontVariationSettings: "'wght' 800, 'wdth' 72" }}>
          {t.name}
        </span>
        <span className="label mt-6">{t.note}</span>
      </li>
    ));
  return (
    <div className="overflow-hidden" data-cursor="Drag" data-no-splash>
      <div ref={row} className="flex w-max touch-pan-y select-none">
        <ul className="flex">{cards('a')}</ul>
        <ul className="flex">{cards('b')}</ul>
      </div>
    </div>
  );
}
