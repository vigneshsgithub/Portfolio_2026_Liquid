'use client';
/**
 * ⌘K / Ctrl+K command palette: jump to sections, copy email, open links,
 * toggle theme / sound. Type to filter, ↑/↓ to move, Enter to run, Esc to close.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile, projects } from '@/data/profile';
import { scrollToId } from '@/lib/animations/smoothScroll';
import { store, useStore } from '@/lib/store';
import { toggleTheme } from '@/lib/theme';
import { sfx } from '@/lib/sound';

type Cmd = { group: string; label: string; hint?: string; run: () => void };

export default function CommandPalette() {
  const open = useStore((s) => s.palette);
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const [toast, setToast] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<Element | null>(null);

  const cmds: Cmd[] = useMemo(() => {
    const go = (id: string) => () => scrollToId(id);
    const link = (href: string) => () => window.open(href, '_blank', 'noopener');
    return [
      { group: 'Navigate', label: 'Home', run: go('top') },
      { group: 'Navigate', label: 'About', run: go('about') },
      { group: 'Navigate', label: 'Experience', run: go('experience') },
      { group: 'Navigate', label: 'BeeHub case study', run: go('beehub') },
      { group: 'Navigate', label: 'Tech stack playground', run: go('stack') },
      { group: 'Navigate', label: 'AI workflow', run: go('ai') },
      { group: 'Navigate', label: 'Projects', run: go('projects') },
      { group: 'Navigate', label: 'Education', run: go('education') },
      { group: 'Navigate', label: 'Beyond code', run: go('beyond') },
      { group: 'Navigate', label: 'Contact', run: go('contact') },
      {
        group: 'Contact',
        label: 'Copy email',
        hint: profile.email,
        run: () => {
          navigator.clipboard?.writeText(profile.email).catch(() => {});
          setToast('Email copied');
          sfx.success();
        },
      },
      { group: 'Contact', label: 'Send email', hint: profile.email, run: () => (location.href = `mailto:${profile.email}`) },
      { group: 'Contact', label: 'Call', hint: profile.phone, run: () => (location.href = profile.phoneHref) },
      { group: 'Contact', label: 'WhatsApp', run: link(profile.whatsapp) },
      { group: 'Contact', label: 'LinkedIn', hint: profile.linkedinDisplay, run: link(profile.linkedin) },
      ...projects.filter((p) => p.href).map((p) => ({ group: 'Projects', label: `Open ${p.name}`, hint: 'live demo', run: link(p.href!) })),
      { group: 'Settings', label: 'Toggle dark / light', hint: 'T', run: () => toggleTheme() },
      { group: 'Settings', label: 'Toggle sound', hint: 'S', run: () => store.set({ sound: !store.get().sound }) },
    ];
  }, []);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? cmds.filter((c) => (c.label + ' ' + c.group + ' ' + (c.hint ?? '')).toLowerCase().includes(t)) : cmds;
  }, [q, cmds]);

  // Global shortcuts
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        store.set({ palette: !store.get().palette });
      }
      const typing = (e.target as HTMLElement)?.closest?.('input, textarea');
      if (!typing && !store.get().palette && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (e.key === 't') toggleTheme();
        if (e.key === 's') store.set({ sound: !store.get().sound });
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  useEffect(() => {
    if (open) {
      opener.current = document.activeElement;
      setQ('');
      setI(0);
      setTimeout(() => input.current?.focus(), 30);
    } else (opener.current as HTMLElement | null)?.focus?.();
  }, [open]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  const run = (c: Cmd) => {
    store.set({ palette: false });
    sfx.click();
    setTimeout(c.run, 60);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') store.set({ palette: false });
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setI((v) => Math.min(list.length - 1, v + 1));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setI((v) => Math.max(0, v - 1));
    }
    if (e.key === 'Enter' && list[i]) run(list[i]);
  };

  let lastGroup = '';
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[150] flex items-start justify-center bg-fg/20 px-4 pt-[14vh] backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => e.target === e.currentTarget && store.set({ palette: false })}
            data-no-splash
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command menu"
              initial={{ y: 20, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 10, scale: 0.98, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="pane w-full max-w-xl overflow-hidden rounded-3xl !bg-card/95"
              onKeyDown={onKey}
            >
              <div className="flex items-center gap-3 border-b border-fg/10 px-5 py-4">
                <span className="font-mono text-xs text-muted">⌘K</span>
                <input
                  ref={input}
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setI(0);
                  }}
                  placeholder="Type a command or search…"
                  aria-label="Search commands"
                  aria-activedescendant={list[i] ? `cmd-${i}` : undefined}
                  aria-controls="cmd-list"
                  className="w-full bg-transparent text-base text-fg outline-none placeholder:text-muted"
                />
                <kbd className="rounded-md border border-fg/15 px-1.5 py-0.5 font-mono text-[10px] text-muted">esc</kbd>
              </div>
              <ul id="cmd-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2" data-lenis-prevent>
                {list.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted">No results</li>}
                {list.map((c, idx) => {
                  const head = c.group !== lastGroup ? ((lastGroup = c.group), c.group) : null;
                  return (
                    <li key={c.label} role="presentation">
                      {head && <p className="label px-3 pb-1 pt-3 !text-[10px]">{head}</p>}
                      <button
                        id={`cmd-${idx}`}
                        role="option"
                        aria-selected={idx === i}
                        type="button"
                        onMouseEnter={() => setI(idx)}
                        onClick={() => run(c)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${idx === i ? 'bg-fg text-bg' : 'text-fg'}`}
                      >
                        <span>{c.label}</span>
                        {c.hint && <span className={`font-mono text-[11px] ${idx === i ? 'text-bg/70' : 'text-muted'}`}>{c.hint}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="fixed bottom-24 left-1/2 z-[160] -translate-x-1/2 rounded-full bg-fg px-5 py-2.5 font-mono text-xs text-bg"
          >
            ✓ {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
