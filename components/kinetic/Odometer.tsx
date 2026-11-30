'use client';
/** Rolling-digit counter: each digit column spins up to its value on view. */
import { useEffect, useRef, useState } from 'react';

export default function Odometer({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.6 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  const digits = String(value).split('');
  return (
    <span ref={ref} className="inline-flex overflow-hidden align-bottom" aria-label={String(value)}>
      {digits.map((d, i) => (
        <span key={i} aria-hidden className="relative inline-block h-[1em] overflow-hidden leading-none">
          <span
            className="flex flex-col transition-transform duration-[1600ms] [transition-timing-function:cubic-bezier(.2,.9,.1,1)]"
            style={{ transform: `translateY(${on ? -(Number(d) + 10) * 5 : 0}%)`, transitionDelay: `${i * 120}ms` }}
          >
            {/* two full cycles so small numbers still roll visibly */}
            {Array.from({ length: 20 }, (_, n) => (
              <span key={n} className="h-[1em]">
                {n % 10}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
