'use client';
/**
 * BeeHub — interactive bento grid. Each module tile has a living mini-UI
 * (animated, abstract — no invented numbers), a cursor spotlight, and opens
 * into a full detail view with a shared-element morph (Framer layoutId).
 */
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { beehub } from '@/data/profile';
import { spot } from './About';
import { sfx } from '@/lib/sound';

type Mod = (typeof beehub.modules)[number];

function Mini({ name }: { name: string }) {
  const bar = 'rounded-full bg-fg/10';
  switch (name) {
    case 'Onboarding':
      return (
        <div className="flex items-center gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-1 items-center gap-2">
              <motion.span
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-fg/20 text-[10px] font-semibold"
                animate={{ backgroundColor: ['rgba(51,85,255,0)', 'rgba(51,85,255,1)', 'rgba(51,85,255,1)'], color: ['#888', '#fff', '#fff'] }}
                transition={{ duration: 4, times: [0, 0.1 + i * 0.2, 1], repeat: Infinity }}
              >
                {i + 1}
              </motion.span>
              {i < 3 && <span className="h-px flex-1 bg-fg/15" />}
            </div>
          ))}
        </div>
      );
    case 'Employee Mgmt':
      return (
        <div className="space-y-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div key={i} className="flex items-center gap-2 rounded-lg px-2 py-1.5" animate={{ backgroundColor: ['rgba(139,61,255,0)', 'rgba(139,61,255,.14)', 'rgba(139,61,255,0)'] }} transition={{ duration: 3, delay: i, repeat: Infinity }}>
              <span className="h-5 w-5 rounded-full iris-bg" />
              <span className={`${bar} h-2 w-20`} />
              <span className={`${bar} ml-auto h-2 w-8`} />
            </motion.div>
          ))}
        </div>
      );
    case 'Attendance':
      return (
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: 21 }).map((_, i) => (
            <motion.span key={i} className="aspect-square rounded-[4px] bg-fg/10" animate={{ backgroundColor: ['rgba(14,14,16,.08)', i % 5 === 3 ? '#FF4FD8' : '#3355FF', 'rgba(14,14,16,.08)'] }} transition={{ duration: 3.5, delay: (i % 7) * 0.12 + Math.floor(i / 7) * 0.4, repeat: Infinity }} />
          ))}
        </div>
      );
    case 'Leave':
      return (
        <div className="space-y-3">
          {['#3355FF', '#8B3DFF', '#C8F031'].map((c, i) => (
            <div key={c} className="h-2 rounded-full bg-fg/10">
              <motion.div className="h-full rounded-full" style={{ background: c }} animate={{ width: ['10%', `${55 + i * 15}%`, '10%'] }} transition={{ duration: 4, delay: i * 0.3, repeat: Infinity, ease: 'easeInOut' }} />
            </div>
          ))}
        </div>
      );
    case 'Payroll Integration':
      return (
        <div className="relative flex items-center justify-between">
          {['BeeHub', 'API', 'Payroll'].map((n) => (
            <span key={n} className="z-10 rounded-lg border border-fg/15 bg-card px-2 py-1 font-mono text-[10px] uppercase">
              {n}
            </span>
          ))}
          <div className="absolute inset-x-8 top-1/2 h-px bg-fg/15" />
          <motion.span className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-violet" animate={{ left: ['12%', '88%'] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} />
        </div>
      );
    default:
      return (
        <div className="flex h-16 items-end gap-1.5">
          {[40, 70, 50, 90, 60, 100, 75].map((h, i) => (
            <motion.span key={i} className="flex-1 rounded-t-md iris-bg" animate={{ height: [`${h * 0.4}%`, `${h}%`, `${h * 0.4}%`] }} transition={{ duration: 2.6, delay: i * 0.12, repeat: Infinity }} />
          ))}
        </div>
      );
  }
}

export default function BeeHub() {
  const [open, setOpen] = useState<Mod | null>(null);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);

  return (
    <section id="beehub" aria-labelledby="beehub-title" className="section">
      <div className="wrap">
        <div className="grid gap-4 md:grid-cols-4 md:grid-rows-[auto_auto_auto]">
          {/* Title tile */}
          <div className="pane relative overflow-hidden rounded-4xl p-8 md:col-span-2 md:row-span-2 sm:p-10">
            <p className="label">(03) Case study</p>
            <h2 id="beehub-title" className="title mt-6">
              Bee<span className="iris-text">hub</span>
            </h2>
            <p className="mt-6 max-w-md text-lg font-medium leading-snug">{beehub.intro}</p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {beehub.pillars.map((p) => (
                <li key={p} className="pill !text-fg">
                  {p}
                </li>
              ))}
            </ul>
            <p className="label mt-10">click a module →</p>
            <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full iris-bg opacity-30 blur-3xl" />
          </div>

          {beehub.modules.map((m, idx) => (
            <motion.button
              key={m.name}
              layoutId={`mod-${m.name}`}
              type="button"
              onPointerMove={spot}
              onClick={() => {
                sfx.pop();
                setOpen(m);
              }}
              data-cursor="Open"
              className={`pane spot group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-4xl p-6 text-left ${idx >= 4 ? 'md:col-span-2' : ''}`}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            >
              <div className="flex items-start justify-between">
                <span className="label">{m.code}</span>
                <span className="grid h-8 w-8 place-items-center rounded-full border border-fg/15 transition-transform duration-300 group-hover:rotate-45" aria-hidden>
                  ↗
                </span>
              </div>
              <div className="my-6">
                <Mini name={m.name} />
              </div>
              <motion.h3 layoutId={`mod-title-${m.name}`} className="font-kinetic text-3xl uppercase leading-none" style={{ fontVariationSettings: "'wght' 800, 'wdth' 75" }}>
                {m.name}
              </motion.h3>
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[140] grid place-items-center bg-fg/25 p-4 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)} data-no-splash>
            <motion.div
              layoutId={`mod-${open.name}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby="mod-dialog-title"
              className="pane relative w-full max-w-2xl overflow-hidden rounded-4xl !bg-card/95 p-8 sm:p-12"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="label">
                {open.code} / 0{beehub.modules.length}
              </span>
              <motion.h3 layoutId={`mod-title-${open.name}`} id="mod-dialog-title" className="mt-4 font-kinetic text-6xl uppercase leading-none sm:text-7xl" style={{ fontVariationSettings: "'wght' 850, 'wdth' 75" }}>
                {open.name}
              </motion.h3>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <p className="mt-6 text-xl font-medium leading-snug">{open.blurb}</p>
                <div className="mt-8 rounded-3xl border border-fg/10 p-6">
                  <Mini name={open.name} />
                </div>
                <p className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
                  <span className="h-2 w-2 rounded-full iris-bg" /> {open.pillar}
                </p>
              </motion.div>
              <button type="button" autoFocus onClick={() => setOpen(null)} aria-label="Close" className="absolute right-6 top-6 grid h-10 w-10 place-items-center rounded-full border border-fg/15 text-lg hover:bg-fg hover:text-bg">
                ×
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
