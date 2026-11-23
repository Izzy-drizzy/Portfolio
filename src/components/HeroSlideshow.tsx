import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import HeroVideo from './HeroVideo';
import ImageZoom from './ImageZoom';
import { prefersReducedMotion } from './AutoVideo';

interface HeroSlideshowProps {
  videoSrc: string;
  videoLabel: string;
  imageSrc: string;
  imageAlt: string;
}

// The page's own entrance animation takes about a second of this, so the screenshot is readable for ~5 s.
const HOLD_MS = 6500;
const WARM_MS = 3500; // start fetching the video this long into the screenshot hold
const SWIPE_PX = 40;
const SLIDES = 2; // 0 = screenshot, 1 = video

/**
 * Hero slideshow: the screenshot first (held ~5 s), then the video, which plays to the end before the
 * slideshow returns to the screenshot. Everything sits in one fixed 16:9 frame so the page never jumps.
 */
export default function HeroSlideshow({ videoSrc, videoLabel, imageSrc, imageAlt }: HeroSlideshowProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [reduced] = useState(prefersReducedMotion);
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(0); // bumped to restart the screenshot hold
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() => typeof document === 'undefined' || document.visibilityState === 'visible');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [warm, setWarm] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const goTo = useCallback((i: number) => {
    setIndex(((i % SLIDES) + SLIDES) % SLIDES);
    setHold((h) => h + 1);
  }, []);

  // Visibility of the frame and of the tab.
  useEffect(() => {
    const box = frameRef.current;
    if (!box) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= 0.25), { threshold: [0, 0.25, 0.5] });
    io.observe(box);
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // Screenshot hold: only runs on slide 1, on screen, in a visible tab, with no zoom open.
  const running = !reduced && index === 0 && inView && tabVisible && !zoomOpen;
  useEffect(() => {
    if (!running) return;
    const warmT = setTimeout(() => setWarm(true), WARM_MS);
    const t = setTimeout(() => goTo(1), HOLD_MS);
    return () => {
      clearTimeout(warmT);
      clearTimeout(t);
    };
  }, [running, hold, goTo]);

  const onVideoEnded = () => {
    if (reduced) return; // stays on the last frame
    goTo(0);
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.pointerType === 'mouse') return;
    touch.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy)) goTo(index + (dx < 0 ? 1 : -1));
  };

  const arrow =
    'w-8 h-8 rounded-full border border-[var(--border-md)] text-[var(--text)] flex items-center justify-center hover:bg-[var(--text)]/10 transition-colors';

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Left to spend: screenshot and concept video">
      {/* The frame. Its ground is black to match the screenshot's own ground, so no seam shows at the sides. */}
      <div
        ref={frameRef}
        className="relative w-full aspect-video rounded-xl overflow-hidden bg-black"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { touch.current = null; }}
      >
        <div
          role="group"
          aria-roledescription="slide"
          aria-label="1 of 2: screenshot"
          aria-hidden={index !== 0}
          inert={index !== 0}
          className={`absolute inset-0 transition-opacity duration-[600ms] ${index === 0 ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
          <ImageZoom
            src={imageSrc}
            alt={imageAlt}
            loading="eager"
            onOpenChange={setZoomOpen}
            className="absolute inset-0 w-full h-full object-contain"
          />
        </div>

        <div
          role="group"
          aria-roledescription="slide"
          aria-label="2 of 2: video"
          aria-hidden={index !== 1}
          inert={index !== 1}
          className={`absolute inset-0 transition-opacity duration-[600ms] ${index === 1 ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
          <HeroVideo
            bare
            src={videoSrc}
            label={videoLabel}
            active={index === 1}
            loop={false}
            onEnded={onVideoEnded}
            preload={warm || index === 1 ? 'auto' : 'metadata'}
          />
        </div>
      </div>

      {/* Controls sit under the frame so they never cover the screens or the sound button. */}
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center">
          {Array.from({ length: SLIDES }, (_, i) => (
            <button
              key={i}
              type="button"
              data-video-control
              onClick={() => goTo(i)}
              aria-label={i === 0 ? 'Show the screens' : 'Show the video'}
              aria-current={i === index}
              className="py-3 px-1 first:pl-0"
            >
              <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? 'bg-[var(--text)] w-5' : 'bg-[var(--text)]/30 w-1.5'}`} />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" data-video-control onClick={() => goTo(index - 1)} aria-label="Previous slide" className={arrow}>
            <ArrowLeft size={14} />
          </button>
          <button type="button" data-video-control onClick={() => goTo(index + 1)} aria-label="Next slide" className={arrow}>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
