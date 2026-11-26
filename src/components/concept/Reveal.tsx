import { createContext, useContext, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react';

// Reveal on scroll. Content is visible by default. Only once the component has mounted and found itself
// in or below the viewport does it hide for a moment and then fade and rise into place, once.
// Reduced motion, a missing IntersectionObserver or a scroll position already past the element all leave it simply visible.
type State = 'visible' | 'hidden' | 'shown';

const GroupContext = createContext<State | null>(null);
const EASE = 'cubic-bezier(0.22, 0.61, 0.36, 1)';
const DURATION = 400;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function useRevealState<T extends HTMLElement>(enabled: boolean) {
  const ref = useRef<T>(null);
  const [state, setState] = useState<State>('visible');

  useLayoutEffect(() => {
    const el = ref.current;
    if (!enabled || !el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    const rect = el.getBoundingClientRect();
    if (rect.bottom < 0) return; // already scrolled past
    setState('hidden');
    let timer: ReturnType<typeof setTimeout> | undefined;
    let io: IntersectionObserver | undefined;
    let onScroll: (() => void) | undefined;
    if (rect.top < window.innerHeight * 0.92) {
      timer = setTimeout(() => setState('shown'), 30);
    } else {
      io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState('shown');
          io?.disconnect();
          if (onScroll) window.removeEventListener('scroll', onScroll);
        }
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      io.observe(el);
      // A jump past the element (End key, an anchor, fast flick) can skip the observer, so also check on scroll.
      onScroll = () => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
          setState('shown');
          io?.disconnect();
          if (onScroll) window.removeEventListener('scroll', onScroll);
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    return () => {
      if (timer) clearTimeout(timer);
      io?.disconnect();
      if (onScroll) window.removeEventListener('scroll', onScroll);
    };
  }, [enabled]);

  return { ref, state };
}

function styleFor(state: State, delay: number, y: number): CSSProperties {
  if (state === 'visible') return {};
  if (state === 'hidden') return { opacity: 0, transform: `translate3d(0, ${y}px, 0)` };
  return {
    opacity: 1,
    transform: 'none',
    transition: `opacity ${DURATION}ms ${EASE} ${delay}s, transform ${DURATION}ms ${EASE} ${delay}s`,
  };
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds. Use index * 0.07 for a row that arrives one after another. */
  delay?: number;
  /** Rise distance in px: 12 to 16 for text, a little more for screens. */
  y?: number;
  as?: 'div' | 'li' | 'p' | 'figure';
}

/** Fades and rises once. Inside a RevealGroup it follows the group instead of watching on its own. */
export function Reveal({ children, className, delay = 0, y = 14, as = 'div' }: RevealProps) {
  const group = useContext(GroupContext);
  const own = useRevealState<HTMLDivElement>(group === null);
  const Tag = as as 'div';
  const state = group ?? own.state;
  return (
    <Tag ref={own.ref as Ref<HTMLDivElement>} className={className} style={styleFor(state, delay, y)}>
      {children}
    </Tag>
  );
}

/** One watcher for a row of Reveal children, so a strip that scrolls sideways on a phone is not left blank. */
export function RevealGroup({ children, className }: { children: ReactNode; className?: string }) {
  const { ref, state } = useRevealState<HTMLDivElement>(true);
  return (
    <GroupContext.Provider value={state}>
      <div ref={ref} className={className}>{children}</div>
    </GroupContext.Provider>
  );
}
