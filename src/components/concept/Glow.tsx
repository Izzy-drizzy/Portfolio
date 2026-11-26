/** One soft radial light behind a group of phones. Uses the page's text colour at low opacity, so it works in both themes. */
export default function Glow({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-[-12%] ${className}`}
      style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--text) 11%, transparent), transparent)' }}
    />
  );
}
