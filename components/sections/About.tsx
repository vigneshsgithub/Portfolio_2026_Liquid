'use client';
/**
 * About — a large paragraph whose words light up one by one as you scroll
 * (scrubbed), key phrases in iridescent ink; stats roll in like odometers.
 */
import { useEffect, useRef } from 'react';
import { about, profile } from '@/data/profile';
import { gsap } from '@/lib/animations/gsap';
import Odometer from '@/components/kinetic/Odometer';

const TEXT =
  'Frontend developer at Remitbee, a fintech company in Chennai. I’m the core developer and delivery lead of [BeeHub] — an in-house HRMS we built from scratch that fully replaced a third-party provider. I own its frontend architecture and component library, run our sprints, and work [AI-native] — agents draft, I verify through review and testing.';

export default function About() {
  const para = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const words = para.current!.querySelectorAll('[data-w]');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(words, { opacity: 1 });
      return;
    }
    const t = gsap.fromTo(
      words,
      { opacity: 0.12 },
      { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: para.current, start: 'top 80%', end: 'bottom 45%', scrub: true } },
    );
    return () => {
      t.scrollTrigger?.kill();
      t.kill();
    };
  }, []);

  // Split into words; [phrase] marks highlighted words.
  const parts = TEXT.split(/(\[[^\]]+\])/).flatMap((chunk) =>
    chunk.startsWith('[') ? [{ t: chunk.slice(1, -1), hi: true }] : chunk.split(/\s+/).filter(Boolean).map((t) => ({ t, hi: false })),
  );

  return (
    <section id="about" aria-labelledby="about-title" className="section">
      <div className="wrap">
        <div className="mb-14 flex items-end justify-between gap-6">
          <h2 id="about-title" className="label">
            (01) About
          </h2>
          <p className="label hidden sm:block">{profile.languages.join(' · ')}</p>
        </div>

        <p ref={para} className="max-w-[22ch] text-[2.1rem] font-semibold leading-[1.08] tracking-[-0.03em] sm:max-w-none sm:text-5xl lg:text-[4.2rem]" aria-label={TEXT.replace(/[[\]]/g, '')}>
          {parts.map((p, i) => (
            <span key={i} aria-hidden>
              <span data-w className={`inline-block ${p.hi ? 'iris-text' : ''}`}>
                {p.t}
              </span>{' '}
            </span>
          ))}
        </p>

        <ul className="mt-24 grid gap-4 sm:grid-cols-3">
          {about.stats.map((s) => (
            <li key={s.label} className="pane spot relative overflow-hidden rounded-4xl p-7" onPointerMove={spot}>
              <p className="font-kinetic text-7xl leading-none sm:text-8xl" style={{ fontVariationSettings: "'wght' 850, 'wdth' 75" }}>
                {s.prefix}
                <Odometer value={s.value} />
                <span className="text-4xl text-muted sm:text-5xl">{s.suffix}</span>
              </p>
              <p className="label mt-6">{s.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Feed pointer position to the .spot radial highlight. */
export function spot(e: React.PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--sx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--sy', `${e.clientY - r.top}px`);
}
