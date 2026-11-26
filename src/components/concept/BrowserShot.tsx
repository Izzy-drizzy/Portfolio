import ImageZoom from '../ImageZoom';

interface BrowserShotProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  loading?: 'lazy' | 'eager';
  className?: string;
}

/** A desktop screen in a plain browser-style frame with a thin top bar. Opens in the zoom overlay. */
export default function BrowserShot({ src, alt, width, height, loading = 'lazy', className = '' }: BrowserShotProps) {
  return (
    <div className={`overflow-hidden rounded-xl border border-[var(--border-md)] bg-[var(--surface)] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.6)] ${className}`}>
      <div aria-hidden="true" className="flex h-7 items-center gap-1.5 border-b border-[var(--border-md)] px-3">
        <span className="h-2 w-2 rounded-full bg-[var(--border-sm)]" />
        <span className="h-2 w-2 rounded-full bg-[var(--border-sm)]" />
        <span className="h-2 w-2 rounded-full bg-[var(--border-sm)]" />
      </div>
      <ImageZoom src={src} alt={alt} width={width} height={height} loading={loading} className="block h-auto w-full" />
    </div>
  );
}
