import { useEffect, useRef } from 'react';

/** A 2px line that fills as the page scrolls, sitting just under the fixed header. Transform only. */
export default function ReadingProgress({ anchorSelector = 'header' }: { anchorSelector?: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const place = () => {
      const h = document.querySelector(anchorSelector);
      if (wrap.current) wrap.current.style.top = `${h ? h.getBoundingClientRect().height : 0}px`;
      update();
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    place();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', place);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [anchorSelector]);

  return (
    <div ref={wrap} aria-hidden="true" className="pointer-events-none fixed left-0 right-0 z-[49] h-0.5">
      <div ref={bar} className="h-full origin-left bg-[#F45D01]" style={{ transform: 'scaleX(0)' }} />
    </div>
  );
}
