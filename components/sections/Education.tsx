'use client';
/**
 * Education — a swipeable deck of credentials. Drag (or press →) to fling the
 * top card; it flies off and tucks in at the back of the deck.
 */
import { useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'framer-motion';
import { credentials } from '@/data/profile';
import { sfx } from '@/lib/sound';

const TONES = ['from-blue to-violet', 'from-violet to-pink', 'from-pink to-lime', 'from-lime to-blue'];

export default function Education() {
  const [order, setOrder] = useState(credentials.map((_, i) => i));
  const [dir, setDir] = useState(1);

  const next = (d = 1) => {
    sfx.pop();
    setDir(d);
    setOrder((o) => (d > 0 ? [...o.slice(1), o[0]] : [o[o.length - 1], ...o.slice(0, -1)]));
  };
  const onEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 110 || Math.abs(info.velocity.x) > 500) next(info.offset.x > 0 ? 1 : -1);
  };

  return (
    <section id="education" aria-labelledby="edu-title" className="section overflow-hidden">
      <div className="wrap grid items-center gap-14 lg:grid-cols-2">
        <div>
          <p className="label mb-4">(07) Education & certifications</p>
          <h2 id="edu-title" className="title">
            Cred<span className="iris-text">entials</span>
          </h2>
          <p className="mt-6 max-w-sm text-lg text-muted">Swipe the deck — or use the buttons.</p>
          <div className="mt-8 flex gap-2">
            <button type="button" className="btn-line pane !px-5" onClick={() => next(-1)} aria-label="Previous credential">
              ←
            </button>
            <button type="button" className="btn-solid !px-5" onClick={() => next(1)} aria-label="Next credential">
              →
            </button>
            <span className="label self-center pl-3" aria-live="polite">
              {order[0] + 1} / {credentials.length}
            </span>
          </div>
        </div>

        <div className="relative mx-auto h-[420px] w-full max-w-[400px]" data-no-splash>
          <AnimatePresence initial={false} custom={dir}>
            {order
              .slice(0, 3)
              .reverse()
              .map((idx, layer, arr) => {
                const depth = arr.length - 1 - layer; // 0 = top card
                const c = credentials[idx];
                const top = depth === 0;
                return (
                  <motion.article
                    key={idx}
                    custom={dir}
                    className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-4xl bg-gradient-to-br p-8 text-white shadow-2xl ${TONES[idx % TONES.length]} ${top ? 'cursor-grab active:cursor-grabbing' : ''}`}
                    style={{ zIndex: 10 - depth }}
                    initial={{ scale: 0.85, y: 60, opacity: 0 }}
                    animate={{ scale: 1 - depth * 0.06, y: depth * -22, rotate: depth * (idx % 2 ? 3 : -3), opacity: 1 }}
                    variants={{ out: (d: number) => ({ x: d * 520, rotate: d * 25, opacity: 0, transition: { duration: 0.45 } }) }}
                    exit="out"
                    transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                    drag={top ? 'x' : false}
                    dragSnapToOrigin
                    onDragEnd={top ? onEnd : undefined}
                    whileDrag={{ scale: 1.03, rotate: 0 }}
                    data-cursor={top ? 'Swipe' : undefined}
                    aria-hidden={!top}
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/80">{c.kind === 'degree' ? 'Degree' : 'Certification'}</span>
                      <span className="grid h-12 w-12 place-items-center rounded-full border border-white/40 font-mono text-xs">0{idx + 1}</span>
                    </div>
                    <div>
                      <h3 className="font-kinetic text-4xl uppercase leading-[0.95]" style={{ fontVariationSettings: "'wght' 850, 'wdth' 75" }}>
                        {c.title}
                      </h3>
                      <p className="mt-4 text-white/85">{c.issuer}</p>
                      {c.detail && <p className="text-white/70">{c.detail}</p>}
                      {c.year && <p className="mt-6 font-mono text-sm">{c.year}</p>}
                    </div>
                  </motion.article>
                );
              })}
          </AnimatePresence>
        </div>
      </div>
      {/* Full list for assistive tech */}
      <ul className="sr-only">
        {credentials.map((c) => (
          <li key={c.title}>
            {c.title}, {c.issuer}
            {c.year ? `, ${c.year}` : ''}
          </li>
        ))}
      </ul>
    </section>
  );
}
