'use client';
/**
 * Contact — giant kinetic "LET'S TALK" that swells under the cursor, a big
 * email you can copy (with a fluid splash + toast), and quick links.
 */
import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile, socials } from '@/data/profile';
import KineticText from '@/components/kinetic/KineticText';
import Magnetic from '@/components/ui/Magnetic';
import { SocialIcon } from '@/components/ui/Icons';
import { fluidBus } from '@/lib/fluid/bus';
import { sfx } from '@/lib/sound';

export default function Contact() {
  const copyBtn = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {}
    setCopied(true);
    sfx.success();
    fluidBus.burstAt(copyBtn.current, 1.6);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden pb-10 pt-32 sm:pt-44">
      <div className="wrap">
        <p className="label mb-8 text-center">(09) Contact</p>
        <h2 id="contact-title" className="flex flex-col items-center text-center">
          <span className="sr-only">Let&apos;s talk</span>
          <KineticText text="LET'S" radius={380} className="font-kinetic leading-[0.8]" style={{ fontSize: 'clamp(4.5rem, 19vw, 22rem)' }} />
          <KineticText text="TALK" radius={380} className="iris-text font-kinetic leading-[0.8]" style={{ fontSize: 'clamp(4.5rem, 19vw, 22rem)' }} />
        </h2>

        <div className="mt-14 flex flex-col items-center gap-8">
          <Magnetic strength={0.25}>
            <button ref={copyBtn} type="button" onClick={copy} data-cursor="Copy" className="pane group relative flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-full px-4 py-3 xs:px-6 xs:py-4 sm:gap-4 sm:px-8 sm:py-5">
              <span className="min-w-0 break-all text-[15px] font-semibold tracking-tight xs:text-lg sm:text-3xl">{profile.email}</span>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-fg text-bg text-sm transition-transform group-hover:rotate-12 sm:h-10 sm:w-10" aria-hidden>
                {copied ? '✓' : '⧉'}
              </span>
              <span className="sr-only">{copied ? 'Copied' : 'Copy email address'}</span>
            </button>
          </Magnetic>

          <ul className="flex flex-wrap justify-center gap-3" aria-label="Other ways to reach me">
            <li>
              <a href={`mailto:${profile.email}`} className="btn-solid">
                Write an email
              </a>
            </li>
            {socials
              .filter((s) => s.icon !== 'email')
              .map((s) => (
                <li key={s.label}>
                  <a href={s.href} target={s.icon === 'phone' ? undefined : '_blank'} rel="noopener noreferrer" className="btn-line pane">
                    <SocialIcon icon={s.icon} className="h-4 w-4" />
                    {s.icon === 'phone' ? profile.phone : s.label}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </div>

      <AnimatePresence>
        {copied && (
          <motion.p
            role="status"
            initial={{ y: 30, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="fixed bottom-24 left-1/2 z-[160] -translate-x-1/2 rounded-full bg-fg px-5 py-2.5 font-mono text-xs text-bg"
          >
            ✓ Email copied
          </motion.p>
        )}
      </AnimatePresence>
    </section>
  );
}
