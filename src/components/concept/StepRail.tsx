import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Reveal, RevealGroup } from './Reveal';

export interface RailStep {
  key: string;
  /** The step's text. */
  text: ReactNode;
  /** The step's screens. */
  media: ReactNode;
}

function reduced() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * A row that follows the steps and keeps their columns: text on the left under the step text, screens on the right.
 * It has no number and the rail does not run through it.
 */
export function RailAside({ text, children, className = '' }: { text: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12 lg:pl-14 ${className}`}>
      <Reveal className="self-start lg:sticky lg:top-28 lg:col-span-4">{text}</Reveal>
      <RevealGroup className="min-w-0 lg:col-span-8">{children}</RevealGroup>
    </div>
  );
}

/**
 * Numbered steps down a thin rail. From the lg breakpoint the line fills as the reader scrolls, the marker of the step
 * in view is highlighted, and the text column stays in view while its screens scroll past. Below lg the rail is dropped
 * and the number sits inline with the text.
 */
export default function StepRail({ steps }: { steps: RailStep[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) setActive(items.current.indexOf(e.target as HTMLLIElement));
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [steps.length]);

  useEffect(() => {
    if (reduced()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = rail.current;
      if (!el || !fill.current) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.45 - r.top) / r.height));
      fill.current.style.transform = `scaleY(${p})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={rail} className="relative lg:pl-14">
      <div aria-hidden="true" className="absolute bottom-2 left-[15px] top-2 hidden w-px bg-[var(--border-md)] lg:block">
        <div ref={fill} className="h-full w-full origin-top bg-[#F45D01]" style={{ transform: 'scaleY(0)' }} />
      </div>
      <ol className="m-0 list-none space-y-16 p-0">
        {steps.map((step, i) => {
          const n = String(i + 1);
          const on = active === i;
          return (
            <li key={step.key} ref={(el) => { items.current[i] = el; }} className="relative grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
              <span aria-hidden="true" className="absolute -left-14 top-0 hidden h-8 w-8 items-center justify-center rounded-full border border-[var(--border-md)] bg-[var(--bg)] font-mono text-xs text-[var(--text-500)] lg:flex">
                <span className={`absolute inset-0 flex items-center justify-center rounded-full border border-[#F45D01] bg-[var(--bg)] text-[#F45D01] motion-safe:transition-[opacity,transform] motion-safe:duration-300 ${on ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}>{n}</span>
                <span className={`motion-safe:transition-opacity motion-safe:duration-300 ${on ? 'opacity-0' : 'opacity-100'}`}>{n}</span>
              </span>
              <Reveal className="flex gap-4 self-start lg:sticky lg:top-28 lg:col-span-4">
                <span aria-hidden="true" className="mt-1 shrink-0 font-mono text-xs text-[#F45D01] lg:hidden">{n}</span>
                <div>{step.text}</div>
              </Reveal>
              <RevealGroup className="min-w-0 lg:col-span-8">{step.media}</RevealGroup>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
