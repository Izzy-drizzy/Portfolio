/** A large, very faint numeral for the corner of a card. */
export function FaintNumeral({ children }: { children: string }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute right-5 top-3 select-none text-6xl font-semibold leading-none tracking-tight text-[var(--text)] opacity-[0.06]">
      {children}
    </span>
  );
}

/** A small round marker in the same faint style, for lists. */
export function NumberMarker({ children }: { children: string }) {
  return (
    <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#F45D01]/30 font-mono text-[11px] text-[#F45D01]">
      {children}
    </span>
  );
}
