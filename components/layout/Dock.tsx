'use client';
/**
 * Dock — floating bottom navigation with macOS-style magnification.
 * Items swell based on pointer distance; the active section gets a dot; a thin
 * iridescent bar shows scroll progress. Also hosts the theme, sound and ⌘K
 * controls. Hides while scrolling down fast, returns on scroll up.
 */
import { useEffect, useRef, useState } from 'react';
import { scrollToId } from '@/lib/animations/smoothScroll';
import { store, useStore } from '@/lib/store';
import { toggleTheme } from '@/lib/theme';
import { sfx } from '@/lib/sound';

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const I = {
  home: <path {...s} d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />,
  about: (
    <g {...s}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </g>
  ),
  work: (
    <g {...s}>
      <rect x="3" y="7" width="18" height="13" rx="2.5" />
      <path d="M9 7V5h6v2M3 13h18" />
    </g>
  ),
  beehub: <path {...s} d="M12 3 20 7.5v9L12 21l-8-4.5v-9zM12 3v18M4 7.5l16 9M20 7.5l-16 9" />,
  stack: (
    <g {...s}>
      <path d="m12 3 9 5-9 5-9-5z" />
      <path d="m3 13 9 5 9-5" />
    </g>
  ),
  ai: (
    <g {...s}>
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2" />
      <circle cx="12" cy="12" r="3.2" />
    </g>
  ),
  projects: (
    <g {...s}>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
    </g>
  ),
  contact: (
    <g {...s}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </g>
  ),
  sun: (
    <g {...s}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </g>
  ),
  moon: <path {...s} d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  soundOn: <path {...s} d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />,
  soundOff: <path {...s} d="M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6" />,
  cmd: <path {...s} d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z" />,
};

const ITEMS = [
  { id: 'top', label: 'Home', icon: I.home, mobile: true },
  { id: 'about', label: 'About', icon: I.about, mobile: false },
  { id: 'experience', label: 'Experience', icon: I.work, mobile: true },
  { id: 'beehub', label: 'BeeHub', icon: I.beehub, mobile: false },
  { id: 'stack', label: 'Stack', icon: I.stack, mobile: false },
  { id: 'ai', label: 'AI workflow', icon: I.ai, mobile: false },
  { id: 'projects', label: 'Projects', icon: I.projects, mobile: true },
  { id: 'contact', label: 'Contact', icon: I.contact, mobile: true },
];

function Btn({ label, onClick, children, current, mobile = true }: { label: string; onClick: (e: React.MouseEvent) => void; children: React.ReactNode; current?: boolean; mobile?: boolean }) {
return (
  <li className={mobile ? '' : 'hidden md:block'}>
    <button
      type="button"
      data-dock
      aria-label={label}
      aria-current={current ? 'true' : undefined}
      onClick={(e) => {
        sfx.click();
        onClick(e);
      }}
      className="group relative grid h-10 w-10 origin-bottom place-items-center rounded-2xl text-fg/80 transition-[transform,background] duration-150 hover:bg-fg/[0.06] hover:text-fg [transform:scale(var(--m,1))_translateY(calc((var(--m,1)_-_1)_*_-10px))]"
    >
      <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" aria-hidden>
        {children}
      </svg>
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 scale-90 whitespace-nowrap rounded-full bg-fg px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-bg opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:opacity-100">
        {label}
      </span>
      {current && <span className="absolute -bottom-1 h-1 w-1 rounded-full bg-fg" />}
    </button>
  </li>
);
}

export default function Dock() {
  const bar = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState('top');
  const [hidden, setHidden] = useState(false);
  const [dark, setDark] = useState(false);
  const sound = useStore((st) => st.sound);

  useEffect(() => {
    const html = document.documentElement;
    setDark(html.classList.contains('dark'));
    const mo = new MutationObserver(() => setDark(html.classList.contains('dark')));
    mo.observe(html, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);

  // Magnification
  useEffect(() => {
    const el = bar.current!;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const btns = () => Array.from(el.querySelectorAll<HTMLElement>('[data-dock]'));
    const move = (e: PointerEvent) => {
      btns().forEach((b) => {
        const r = b.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        const k = Math.max(0, 1 - d / 140);
        b.style.setProperty('--m', String(1 + k * k * 0.75));
      });
    };
    const leave = () => btns().forEach((b) => b.style.setProperty('--m', '1'));
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);

  // Active section + progress + hide on fast scroll down
  useEffect(() => {
    const els = ITEMS.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && setActive(en.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((e) => io.observe(e));
    let last = window.scrollY;
    let raf = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - innerHeight;
        if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        if (Math.abs(y - last) > 8) {
          setHidden(y > last && y - last > 40 && y > 400);
          last = y;
        }
        // Always come back once scrolling settles.
        clearTimeout(idle);
        idle = setTimeout(() => setHidden(false), 900);
        if (y < innerHeight * 0.5) setActive('top');
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      clearTimeout(idle);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <nav
      aria-label="Primary"
      className={`fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 transition-transform duration-500 ease-out sm:bottom-6 ${hidden ? 'translate-y-[150%]' : ''}`}
    >
      <div ref={bar} className="pane relative flex items-end gap-1 rounded-[22px] px-2 py-2">
        <div className="absolute inset-x-4 top-0 h-[2px] overflow-hidden rounded-full">
          <div ref={progress} className="iris-bg h-full origin-left" style={{ transform: 'scaleX(0)' }} />
        </div>
        <ul className="flex items-end gap-1">
          {ITEMS.map((it) => (
            <Btn key={it.id} label={it.label} current={active === it.id} mobile={it.mobile} onClick={() => scrollToId(it.id)}>
              {it.icon}
            </Btn>
          ))}
        </ul>
        <span className="mx-1 h-7 w-px self-center bg-fg/10" aria-hidden />
        <ul className="flex items-end gap-1">
          <Btn label={dark ? 'Light mode' : 'Dark mode'} onClick={(e) => toggleTheme(e.clientX, e.clientY)}>
            {dark ? I.sun : I.moon}
          </Btn>
          <Btn label={sound ? 'Sound off' : 'Sound on'} mobile={false} onClick={() => store.set({ sound: !store.get().sound })}>
            {sound ? I.soundOn : I.soundOff}
          </Btn>
          <Btn label="Command menu (⌘K)" onClick={() => store.set({ palette: true })}>
            {I.cmd}
          </Btn>
        </ul>
      </div>
    </nav>
  );
}
