'use client';
/**
 * Projects — big editorial rows. Hovering a row summons a preview card that
 * follows the cursor and leans with its velocity; the title letters roll.
 * On touch screens the cover is shown inline instead.
 */
import { useEffect, useRef, useState } from 'react';
import { projects } from '@/data/profile';
import { gsap } from '@/lib/animations/gsap';
import { sfx } from '@/lib/sound';

export default function Projects() {
  const preview = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = preview.current!;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
    const r = gsap.quickTo(el, 'rotate', { duration: 0.8, ease: 'power3.out' });
    let lx = 0;
    const move = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      r(Math.max(-14, Math.min(14, (e.clientX - lx) * 0.6)));
      lx = e.clientX;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  return (
    <section id="projects" aria-labelledby="proj-title" className="section">
      <div className="wrap">
        <div className="mb-12 flex items-end justify-between gap-6">
          <h2 id="proj-title" className="title">
            Sel<span className="iris-text">ected</span>
          </h2>
          <p className="label hidden sm:block">(06) Projects</p>
        </div>

        <ul className="border-t border-fg/15" onPointerLeave={() => setHover(null)}>
          {projects.map((p, i) => {
            const Row = p.href ? 'a' : 'div';
            return (
              <li key={p.slug} className="border-b border-fg/15">
                <Row
                  {...(p.href ? { href: p.href, target: '_blank', rel: 'noopener noreferrer' } : {})}
                  onPointerEnter={() => (setHover(i), sfx.hover())}
                  data-cursor={p.href ? 'Open' : 'View'}
                  className="group grid gap-6 py-10 sm:py-14 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-10"
                >
                  <span className="label">0{i + 1}</span>
                  <div>
                    <h3 className="relative overflow-hidden font-kinetic text-5xl uppercase leading-[0.95] sm:text-7xl lg:text-8xl" style={{ fontVariationSettings: "'wght' 850, 'wdth' 72" }}>
                      <span className="block transition-transform duration-500 [transition-timing-function:cubic-bezier(.7,0,.2,1)] group-hover:-translate-y-full">{p.name}</span>
                      <span aria-hidden className="iris-text absolute inset-x-0 top-full block transition-transform duration-500 [transition-timing-function:cubic-bezier(.7,0,.2,1)] group-hover:-translate-y-full">
                        {p.name}
                      </span>
                    </h3>
                    <p className="mt-4 max-w-xl text-muted">{p.description}</p>
                    {/* Inline cover on touch screens */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.cover} alt="" loading="lazy" className="mt-6 aspect-[16/10] w-full rounded-3xl object-cover [@media(pointer:fine)]:hidden" />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    {p.stack.map((s) => (
                      <span key={s} className="pill">
                        {s}
                      </span>
                    ))}
                    {p.href && (
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-fg text-bg transition-transform duration-300 group-hover:rotate-45" aria-hidden>
                        ↗
                      </span>
                    )}
                    {p.href && <span className="sr-only">Live demo, opens in a new tab</span>}
                  </div>
                </Row>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Cursor-following preview (fine pointers) */}
      <div ref={preview} aria-hidden className="pointer-events-none fixed left-0 top-0 z-40 hidden [@media(pointer:fine)]:block">
        <div
          className="-translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl shadow-2xl transition-[transform,opacity] duration-500 [transition-timing-function:cubic-bezier(.2,.9,.2,1)]"
          style={{ width: 380, transform: `translate(-50%,-50%) scale(${hover === null ? 0.6 : 1})`, opacity: hover === null ? 0 : 1 }}
        >
          {projects.map((p, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.slug} src={p.cover} alt="" className={`aspect-[16/10] w-full object-cover ${hover === i ? 'block' : 'hidden'}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
