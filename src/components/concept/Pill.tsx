import type { ReactNode } from 'react';

/** A quiet label with an icon. Not interactive: no hover state. Hidden from assistive tech when it only repeats nearby text. */
export default function Pill({ icon, children, decorative = true }: { icon: ReactNode; children: string; decorative?: boolean }) {
  return (
    <span aria-hidden={decorative || undefined} className="inline-flex items-center gap-2 rounded-full border border-[var(--border-md)] bg-[var(--surface)] px-3.5 py-1.5 text-xs text-[var(--text-300)] select-none">
      <span className="text-[#F45D01]">{icon}</span>
      {children}
    </span>
  );
}
