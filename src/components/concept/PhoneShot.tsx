import type { ReactNode } from 'react';
import { ZoomIn } from 'lucide-react';
import ImageZoom from '../ImageZoom';
import { Reveal } from './Reveal';

interface PhoneShotProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  /** Small icon before the caption. */
  icon?: ReactNode;
  loading?: 'lazy' | 'eager';
  /** Reveal delay in seconds. */
  delay?: number;
  /** Set false where the parent already animates the screen (the hero). */
  reveal?: boolean;
  /** Several images stacked in one cell, cross-faded. When set, src and alt are ignored in favour of this list. */
  variants?: { src: string; alt: string }[];
  /** Which variant shows. */
  activeVariant?: number;
  className?: string;
}

/** A phone screen that opens in the zoom overlay. On a hover device it lifts a little and shows a zoom cue. */
export default function PhoneShot({ src, alt, width, height, caption, icon, loading = 'lazy', delay = 0, reveal = true, variants, activeVariant = 0, className = '' }: PhoneShotProps) {
  const body = (
    <figure className={`m-0 ${className}`}>
      <div className="group relative motion-safe:transition-transform motion-safe:duration-300 ease-out motion-safe:[@media(hover:hover)]:hover:-translate-y-1">
        {/* The deeper shadow fades in as its own layer, so only opacity and transform ever change */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-xl opacity-0 shadow-[0_18px_36px_-10px_rgba(0,0,0,0.55)] motion-safe:transition-opacity motion-safe:duration-300 [@media(hover:hover)]:group-hover:opacity-100" />
        <div className="relative rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] shadow-[0_8px_20px_-10px_rgba(0,0,0,0.45)]">
          {variants ? (
            <div className="grid">
              {variants.map((v, k) => (
                <div
                  key={v.src}
                  aria-hidden={k !== activeVariant || undefined}
                  className={`[grid-area:1/1] motion-safe:transition-opacity motion-safe:duration-300 ${k === activeVariant ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
                >
                  <ImageZoom src={v.src} alt={v.alt} width={width} height={height} loading={loading} className="block w-full h-auto" />
                </div>
              ))}
            </div>
          ) : (
            <ImageZoom src={src} alt={alt} width={width} height={height} loading={loading} className="block w-full h-auto" />
          )}
          <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 hidden h-7 w-7 items-center justify-center rounded-full bg-[var(--bg)]/80 text-[var(--text)] opacity-0 backdrop-blur-sm motion-safe:transition-opacity motion-safe:duration-200 [@media(hover:hover)]:flex [@media(hover:hover)]:group-hover:opacity-100">
            <ZoomIn size={14} />
          </span>
        </div>
      </div>
      {caption && (
        <figcaption className="mt-2 flex items-center gap-1.5 text-xs text-[var(--text-500)]">
          {icon && <span aria-hidden="true" className="shrink-0 text-[#F45D01]">{icon}</span>}
          {caption}
        </figcaption>
      )}
    </figure>
  );
  return reveal ? <Reveal delay={delay} y={16}>{body}</Reveal> : body;
}
