'use client';
/**
 * Hero — your portrait lives *inside* the fluid simulation (drawn by
 * FluidCanvas at [data-portrait-anchor]) so it ripples and refracts as you
 * stir the page. The giant kinetic name uses mix-blend-difference: ink on
 * paper, inverted where it crosses the photo.
 *
 * Scroll story (scrubbed while the hero leaves): the name stretches apart and
 * fades, the portrait shrinks and drifts up, the copy slides away.
 */
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile, socials } from '@/data/profile';
import { useStore } from '@/lib/store';
import { gsap } from '@/lib/animations/gsap';
import { scrollToId } from '@/lib/animations/smoothScroll';
import KineticText from '@/components/kinetic/KineticText';
import Magnetic from '@/components/ui/Magnetic';
import { SocialIcon } from '@/components/ui/Icons';
import { sfx } from '@/lib/sound';

export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const started = useStore((s) => s.introStarted);
  const fluid = useStore((s) => s.fluid);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom top', scrub: 0.8 },
      });
      tl.to(anchor.current, { scale: 0.62, yPercent: -18, ease: 'none' }, 0)
        .to(name.current, { letterSpacing: '0.12em', yPercent: -60, opacity: 0, ease: 'none' }, 0)
        .to(copy.current, { y: -120, opacity: 0, ease: 'none' }, 0)
        .to('[data-hero-cue]', { opacity: 0, ease: 'none' }, 0);
    }, section);
    return () => ctx.revert();
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    sfx.click();
    scrollToId(id);
  };

  return (
    // No sticky/pinned wrapper on purpose: those create a stacking context and
    // mix-blend-difference on the name must blend with the page-level fluid canvas.
    <section id="top" ref={section} aria-label="Introduction" className="relative h-[100svh] min-h-[640px]">
      <div className="relative h-full" data-cursor="Stir">
        {/* Portrait anchor — the fluid draws the photo here */}
        <div
          ref={anchor}
          data-portrait-anchor
          className="absolute inset-x-0 bottom-0 mx-auto aspect-[1000/1214] h-[60svh] max-w-[96vw] origin-bottom xl:h-[68svh] tall:bottom-[37svh] tall:h-auto tall:w-[min(78vw,40svh)]"
        >
          {fluid === 'off' && <Image src="/vicky.png" alt="Portrait of Vignesh S" fill priority sizes="(min-width: 768px) 40vw, 92vw" className="object-contain object-bottom" />}
          {fluid !== 'off' && <span className="sr-only">Portrait of Vignesh S, rendered in a live fluid simulation</span>}
        </div>

        {/* Top row */}
        <div className="wrap pointer-events-none absolute inset-x-0 top-5 flex items-start justify-between sm:top-8">
          <a href="#top" onClick={go('top')} className="pointer-events-auto flex items-center gap-2.5" aria-label="Vignesh S — home">
            <span className="iris-bg grid h-9 w-9 place-items-center rounded-xl font-kinetic text-lg font-black text-white" style={{ fontVariationSettings: "'wdth' 120" }}>
              V
            </span>
            <span className="label hidden !text-fg sm:block">
              Vignesh S<br />
              <span className="text-muted">Frontend Developer</span>
            </span>
          </a>
          <LiveStatus />
        </div>

        {/* Giant kinetic name */}
        <div ref={name} className="pointer-events-none absolute inset-x-0 top-[10%] flex justify-center mix-blend-difference tall:top-[12%]">
          <h1 className="text-white">
            <span className="sr-only">
              {profile.name} — {profile.tagline}
            </span>
            <KineticText
              text="VIGNESH"
              play={started}
              radius={420}
              className="font-kinetic uppercase leading-[0.8]"
              style={{ fontSize: "clamp(4.2rem, 17vw, 20rem)" }}
            />
          </h1>
        </div>

        {/* Bottom copy */}
        <div ref={copy} className="wrap absolute inset-x-0 bottom-24 grid gap-6 sm:bottom-28 wide:grid-cols-[1fr_auto_1fr] wide:items-end">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={started ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.5, ease: [0.2, 0.9, 0.2, 1] }}
            className="max-w-sm"
          >
            <p className="text-lg font-medium leading-snug text-fg sm:text-xl">
              I build fast, accessible interfaces — and lead the team that ships them.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Magnetic>
                <a href="#projects" onClick={go('projects')} className="btn-solid" data-cursor="View">
                  See the work
                </a>
              </Magnetic>
              <Magnetic>
                <a href="#contact" onClick={go('contact')} className="btn-line pane !border-fg/15">
                  Let&apos;s talk
                </a>
              </Magnetic>
            </div>
          </motion.div>

          <div className="hidden wide:block" />

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={started ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.7, ease: [0.2, 0.9, 0.2, 1] }}
            className="flex flex-col gap-4 wide:items-end wide:text-right"
          >
            <Roles />
            <ul className="hidden gap-2 wide:flex" aria-label="Social links">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target={s.icon === 'linkedin' || s.icon === 'whatsapp' ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="pane grid h-10 w-10 place-items-center rounded-full text-fg/80 transition-colors hover:text-fg"
                  >
                    <SocialIcon icon={s.icon} className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {fluid === 'on' && (
          <p data-hero-cue className="label pointer-events-none absolute left-1/2 top-9 hidden -translate-x-1/2 wide:lg:block">
            move to stir · click to splash
          </p>
        )}
      </div>
    </section>
  );
}

function Roles() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % profile.roles.length), 2400);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="relative h-8 overflow-hidden font-kinetic text-2xl uppercase sm:text-3xl" style={{ fontVariationSettings: "'wght' 800, 'wdth' 70" }} aria-live="off">
      <span className="sr-only">{profile.roles.join(', ')}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={i}
          aria-hidden
          initial={{ y: '100%', rotateX: -80 }}
          animate={{ y: '0%', rotateX: 0 }}
          exit={{ y: '-100%', rotateX: 80 }}
          transition={{ duration: 0.55, ease: [0.2, 0.9, 0.2, 1] }}
          className="iris-text block whitespace-nowrap"
        >
          {profile.roles[i]}
        </motion.span>
      </AnimatePresence>
    </p>
  );
}

function LiveStatus() {
  const [t, setT] = useState('--:--');
  useEffect(() => {
    const f = () => setT(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date()));
    f();
    const id = setInterval(f, 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="label pointer-events-none text-right !text-fg">
      Chennai, IN · {t} IST
      <br />
      <span className="text-muted">
        press <kbd className="font-mono">⌘K</kbd>
      </span>
    </p>
  );
}
