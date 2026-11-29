import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Lightbulb, RotateCcw } from 'lucide-react';
import Glow from './Glow';
import SegmentedSwitch from './SegmentedSwitch';

// Talks to a same-origin prototype page in an iframe. The prototype posts
//   { source: 'concept-proto', type: 'state', screen, brand, ... }
// on every change and once when ready, and listens for
//   { target: 'concept-proto', type: 'go' | 'brand' | 'restart', ... }.
// With `hints`, the prototype loads public/prototypes/guide/guide.js, and the Hints switch sends
//   { target: 'concept-proto', type: 'hints', on }.

interface ProtoState {
  screen: string;
  brand?: string;
  [key: string]: unknown;
}

export interface PrototypeBrand { id: string; label: string }
export interface PrototypeJump { screen: string; label: string; icon: ReactNode }

interface PrototypeFrameProps {
  src: string;
  /** Title of the iframe. */
  title: string;
  /** Size of the design in px. Sets the aspect ratio of the inner area. */
  width: number;
  height: number;
  frame?: 'phone' | 'browser';
  brands?: PrototypeBrand[];
  defaultBrand?: string;
  /** Accessible name of the brand switch. */
  brandsLabel?: string;
  jumps?: PrototypeJump[];
  /** Visible name of the group of jump buttons. */
  jumpsLabel?: string;
  /** Caption by screen id. */
  captions?: Record<string, string>;
  /** Screen id whose caption shows before the prototype reports in. Defaults to the first caption. */
  initialScreen?: string;
  hint?: string;
  /** Show the Hints switch. Only for prototypes wired to the guided hints (hints.js and guide.js). */
  hints?: boolean;
  restartLabel?: string;
  /** Heading and paragraph, shown above the controls. */
  intro?: ReactNode;
  /** 'side' puts the controls beside the frame from lg up (default). 'stacked' puts intro, controls and caption above a full width frame. */
  layout?: 'side' | 'stacked';
  /** Shown only while a stacked browser frame scrolls sideways (below lg). */
  narrowHint?: string;
  className?: string;
}

const controlRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]';

export default function PrototypeFrame({
  src, title, width, height, frame = 'phone', brands, defaultBrand, brandsLabel = 'Look', jumps, jumpsLabel, captions = {},
  initialScreen, hint, hints = false, restartLabel, intro, layout = 'side', narrowHint, className = '',
}: PrototypeFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [state, setState] = useState<ProtoState | null>(null);
  const [hintsOn, setHintsOn] = useState(true);
  const hintsOnRef = useRef(true);
  const hintsSynced = useRef(false);
  const [brandIndex, setBrandIndex] = useState(() => Math.max(0, brands?.findIndex((b) => b.id === defaultBrand) ?? 0));
  const ready = state !== null;

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow) return;
      const d = e.data as { source?: string; type?: string } & Partial<ProtoState>;
      if (!d || d.source !== 'concept-proto' || d.type !== 'state' || typeof d.screen !== 'string') return;
      setState(d as ProtoState);
      const i = brands?.findIndex((b) => b.id === d.brand) ?? -1;
      if (i >= 0) setBrandIndex(i);
      // the first time the prototype reports in, tell it whether hints are on, so the two agree
      if (hints && !hintsSynced.current) {
        hintsSynced.current = true;
        iframeRef.current.contentWindow?.postMessage({ target: 'concept-proto', type: 'hints', on: hintsOnRef.current }, window.location.origin);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [brands, hints]);

  const send = useCallback((msg: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage({ target: 'concept-proto', ...msg }, window.location.origin);
  }, []);

  const screen = state?.screen ?? initialScreen ?? Object.keys(captions)[0];
  const caption = captions[screen] ?? '';

  const iframe = (
    <iframe
      ref={iframeRef}
      src={src}
      title={title}
      loading="lazy"
      referrerPolicy="no-referrer"
      onLoad={() => { hintsSynced.current = false; }}
      className="block h-full w-full border-0"
    />
  );
  const ratio = { aspectRatio: `${width} / ${height}` };

  const dim = ready ? '' : 'opacity-50';

  const brandEl = brands && brands.length > 1 ? (
    <SegmentedSwitch
      label={brandsLabel}
      options={brands.map((b) => b.label)}
      index={brandIndex}
      disabled={!ready}
      onChange={(i) => { setBrandIndex(i); send({ type: 'brand', brand: brands[i].id }); }}
    />
  ) : null;

  const jumpsEl = jumps && jumps.length > 0 ? (
    <div role="group" aria-label={jumpsLabel}>
      {jumpsLabel && <p className="mb-3 text-xs text-[var(--text-500)]">{jumpsLabel}</p>}
      <div className="flex flex-wrap gap-2">
        {jumps.map((j) => (
          <button
            key={j.screen}
            type="button"
            aria-pressed={state?.screen === j.screen}
            aria-disabled={!ready || undefined}
            onClick={() => { if (ready) send({ type: 'go', screen: j.screen }); }}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm ${controlRing} ${dim} ${state?.screen === j.screen ? 'border-[#F45D01]/40 bg-[#F45D01]/5 text-[var(--text)]' : 'border-[var(--border-md)] bg-[var(--surface)] text-[var(--text-300)]'}`}
          >
            <span aria-hidden="true" className={state?.screen === j.screen ? 'text-[#F45D01]' : 'text-[var(--text-500)]'}>{j.icon}</span>
            {j.label}
          </button>
        ))}
      </div>
    </div>
  ) : null;

  const restartEl = restartLabel ? (
    <button
      type="button"
      aria-disabled={!ready || undefined}
      onClick={() => { if (ready) send({ type: 'restart' }); }}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--btn-bg)] px-5 text-sm font-medium text-[var(--btn-text)] ${controlRing} ${dim}`}
    >
      <RotateCcw size={14} aria-hidden="true" />
      {restartLabel}
    </button>
  ) : null;

  const hintsEl = hints ? (
    <button
      type="button"
      aria-pressed={hintsOn}
      onClick={() => {
        const on = !hintsOn;
        setHintsOn(on);
        hintsOnRef.current = on;
        send({ type: 'hints', on });
      }}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm ${controlRing} ${hintsOn ? 'border-[#F45D01]/40 bg-[#F45D01]/5 text-[var(--text)]' : 'border-[var(--border-md)] bg-[var(--surface)] text-[var(--text-300)]'}`}
    >
      <Lightbulb size={14} aria-hidden="true" className={hintsOn ? 'text-[#F45D01]' : 'text-[var(--text-500)]'} />
      Hints
    </button>
  ) : null;

  if (layout === 'stacked') {
    // The frame never gets shorter than a readable scale (860px wide), so below lg it scrolls sideways inside its own box.
    // From lg up its height is capped to the viewport. 34px is the browser bar and borders, 8rem the navigation and padding.
    const cap = `max(860px, calc((100svh - 8rem - 34px) * ${(width / height).toFixed(4)}))`;
    return (
      <div className={`flex flex-col gap-6 ${className}`}>
        {intro && <div>{intro}</div>}
        {brandEl}
        {/* The step buttons and Start again share one row, so the frame starts close to the heading. */}
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          {jumpsEl}
          {hintsEl ? <div className="flex flex-wrap items-center gap-2">{hintsEl}{restartEl}</div> : restartEl}
        </div>
        <p aria-live="polite" className="h-[3.5rem] text-sm leading-relaxed text-[var(--text-400)] lg:h-6">{caption}</p>
        {narrowHint && <p className="-mt-3 text-xs text-[var(--text-600)] lg:hidden">{narrowHint}</p>}
        <div
          role="region"
          aria-label={title}
          tabIndex={0}
          className={`overflow-x-auto rounded-xl lg:overflow-visible ${controlRing}`}
        >
          <div className="relative mx-auto w-full min-w-[860px] lg:max-w-[var(--cap)]" style={{ '--cap': cap } as CSSProperties}>
            <Glow className="hidden lg:block" />
            <div className="relative overflow-hidden rounded-xl border border-[var(--border-md)] bg-[var(--surface)] shadow-2xl">
              <div aria-hidden="true" className="flex h-8 items-center gap-1.5 border-b border-[var(--border-md)] px-3">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-sm)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-sm)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-sm)]" />
              </div>
              <div style={ratio}>{iframe}</div>
            </div>
          </div>
        </div>
        {hint && <p className="text-center text-xs text-[var(--text-600)]">{hint}</p>}
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:gap-x-12 lg:gap-y-4 ${className}`}>
      {/* Left column from lg up. Below lg its children join the single column in the order set by `order`. */}
      <div className="contents lg:col-span-6 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:justify-center lg:gap-6">
        {intro && <div className="order-1 lg:order-1">{intro}</div>}
        {brands && brands.length > 1 && (
          <div className="order-2 lg:order-2">
            <SegmentedSwitch
              label={brandsLabel}
              options={brands.map((b) => b.label)}
              index={brandIndex}
              disabled={!ready}
              onChange={(i) => { setBrandIndex(i); send({ type: 'brand', brand: brands[i].id }); }}
            />
          </div>
        )}
        {jumps && jumps.length > 0 && (
          <div role="group" aria-label={jumpsLabel} className="order-6 lg:order-3">
            {jumpsLabel && <p className="mb-3 text-xs text-[var(--text-500)]">{jumpsLabel}</p>}
            <div className="flex flex-wrap gap-2">
              {jumps.map((j) => (
                <button
                  key={j.screen}
                  type="button"
                  aria-pressed={state?.screen === j.screen}
                  aria-disabled={!ready || undefined}
                  onClick={() => { if (ready) send({ type: 'go', screen: j.screen }); }}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm ${controlRing} ${dim} ${state?.screen === j.screen ? 'border-[#F45D01]/40 bg-[#F45D01]/5 text-[var(--text)]' : 'border-[var(--border-md)] bg-[var(--surface)] text-[var(--text-300)]'}`}
                >
                  <span aria-hidden="true" className={state?.screen === j.screen ? 'text-[#F45D01]' : 'text-[var(--text-500)]'}>{j.icon}</span>
                  {j.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {(restartLabel || hintsEl) && (
          <div className="order-7 flex flex-wrap items-center gap-2 lg:order-4">
            {restartLabel && <button
              type="button"
              aria-disabled={!ready || undefined}
              onClick={() => { if (ready) send({ type: 'restart' }); }}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--btn-bg)] px-5 text-sm font-medium text-[var(--btn-text)] ${controlRing} ${dim}`}
            >
              <RotateCcw size={14} aria-hidden="true" />
              {restartLabel}
            </button>}
            {hintsEl}
          </div>
        )}
        <p aria-live="polite" className="order-4 h-[3.5rem] text-sm leading-relaxed text-[var(--text-400)] lg:order-5">{caption}</p>
      </div>

      <div className="order-3 flex justify-center lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:self-center">
        {/* A phone is never taller than the viewport allows, so its bottom buttons stay in view while it is used.
            22px is the bezel (border and padding on both sides). --reserve is the room kept for the navigation and section padding. */}
        <div
          className="relative w-full [--reserve:5rem] lg:[--reserve:13rem]"
          style={{
            maxWidth: frame === 'phone'
              ? `max(302px, min(${width + 22}px, calc((100svh - var(--reserve)) * ${(width / height).toFixed(4)} + 22px)))`
              : undefined,
          }}
        >
          <Glow />
          {frame === 'phone' ? (
            <div className="relative rounded-[2rem] border-[3px] border-[var(--border-md)] bg-[var(--surface)] p-2 shadow-2xl">
              <div className="overflow-hidden rounded-[1.5rem] bg-[var(--surface)]" style={ratio}>{iframe}</div>
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-xl border border-[var(--border-md)] bg-[var(--surface)] shadow-2xl">
              <div aria-hidden="true" className="flex h-8 items-center gap-1.5 border-b border-[var(--border-md)] px-3">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-sm)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-sm)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-sm)]" />
              </div>
              <div style={ratio}>{iframe}</div>
            </div>
          )}
        </div>
      </div>

      {hint && <p className="order-5 text-center text-xs text-[var(--text-600)] lg:col-span-5 lg:col-start-8 lg:row-start-2 lg:order-none">{hint}</p>}
    </div>
  );
}
