'use client';
/**
 * Experience — stacked sticky cards. Each card pins a little lower than the
 * previous one; as the next card slides over it, the one underneath scales
 * back and dims (scrubbed), like a deck being dealt.
 */
import { useEffect, useRef } from 'react';
import { experience, techStack } from '@/data/profile';
import { gsap } from '@/lib/animations/gsap';

const practices = techStack.filter((t) => t.group === 'practice').map((t) => t.name);

export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    // Stacking only on large screens: on phones/tablets cards can be taller than
    // the viewport, and a pinned card would hide its own bottom under the next one.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(min-width: 1024px)').matches) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-card]');
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(card.querySelector('[data-inner]'), {
          scale: 0.9,
          opacity: 0.35,
          filter: 'blur(2px)',
          ease: 'none',
          scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  // Oldest → newest, then the "how I work" card.
  const roles = [...experience].reverse();
  const cards = [
    ...roles.map((r, i) => ({
      key: r.title,
      kicker: r.period,
      title: r.title,
      sub: `${r.company} · ${r.sector} · ${r.location}`,
      summary: r.summary,
      points: r.points,
      tone: i === 0 ? 'from-blue/25 via-violet/10' : 'from-pink/25 via-violet/10',
    })),
    {
      key: 'practice',
      kicker: 'Every day',
      title: 'How I work',
      sub: 'Practices behind the shipping',
      summary: 'Agents draft; every line is reviewed and tested before it ships.',
      points: practices,
      tone: 'from-lime/30 via-blue/10',
    },
  ];

  return (
    <section id="experience" ref={root} aria-labelledby="exp-title" className="section">
      <div className="wrap">
        <div className="mb-14 flex items-end justify-between">
          <h2 id="exp-title" className="title">
            Expe<span className="iris-text">rience</span>
          </h2>
          <p className="label hidden sm:block">(02) Jan 2025 → now</p>
        </div>

        <ol className="relative">
          {cards.map((c, i) => (
            <li key={c.key} data-card className="mb-6 last:mb-0 lg:sticky lg:mb-[12vh] lg:[top:var(--top)]" style={{ ['--top' as string]: `calc(12vh + ${i * 26}px)` }}>
              <article data-inner className={`pane relative origin-top overflow-hidden rounded-4xl !bg-card bg-gradient-to-br ${c.tone} to-transparent p-7 will-change-transform sm:p-12`}>
                <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
                  <div>
                    <p className="label">
                      {String(i + 1).padStart(2, '0')} — {c.kicker}
                    </p>
                    <h3 className="mt-5 font-kinetic text-5xl uppercase leading-[0.9] sm:text-7xl" style={{ fontVariationSettings: "'wght' 850, 'wdth' 72" }}>
                      {c.title}
                    </h3>
                    <p className="mt-4 text-muted">{c.sub}</p>
                    <p className="mt-8 max-w-md text-lg font-medium leading-snug">{c.summary}</p>
                  </div>
                  <ul className={c.key === 'practice' ? 'flex flex-wrap content-start gap-2' : 'space-y-3'}>
                    {c.points.map((p) =>
                      c.key === 'practice' ? (
                        <li key={p} className="pill !text-fg">
                          {p}
                        </li>
                      ) : (
                        <li key={p} className="flex gap-4 border-b border-fg/10 pb-3 text-[15px] leading-relaxed">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-fg" aria-hidden />
                          {p}
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
