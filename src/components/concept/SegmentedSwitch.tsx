interface SegmentedSwitchProps {
  /** Two or more labels, shown as they are written. */
  options: string[];
  index: number;
  onChange: (index: number) => void;
  /** Accessible name for the group. */
  label: string;
  /** Dimmed and ignoring input, for example until a prototype reports it is ready. */
  disabled?: boolean;
  className?: string;
}

/** A segmented switch built on a native radio group, so arrow keys work and the focus ring is real. Each option is at least 44px tall. */
export default function SegmentedSwitch({ options, index, onChange, label, disabled = false, className = '' }: SegmentedSwitchProps) {
  const name = `switch-${label.replace(/\s+/g, '-').toLowerCase()}`;
  const n = options.length;
  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={`relative inline-grid rounded-full border border-[var(--border-md)] bg-[var(--surface)] p-1 ${disabled ? 'opacity-50' : ''} ${className}`}
      style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className="absolute bottom-1 left-1 top-1 rounded-full border border-[var(--border-sm)] bg-[var(--surface-3)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
        style={{ width: `calc((100% - 8px) / ${n})`, transform: `translateX(${index * 100}%)` }}
      />
      {options.map((opt, i) => (
        <label key={opt} className="relative flex min-h-[44px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-5 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--text)]">
          <input
            type="radio"
            name={name}
            value={opt}
            checked={index === i}
            onChange={() => { if (!disabled) onChange(i); }}
            className="peer sr-only"
          />
          <span className="text-[var(--text-400)] peer-checked:font-medium peer-checked:text-[var(--text)]">{opt}</span>
        </label>
      ))}
    </div>
  );
}
