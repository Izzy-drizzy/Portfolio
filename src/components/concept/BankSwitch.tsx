import { useState } from 'react';
import PhoneShot from './PhoneShot';
import SegmentedSwitch from './SegmentedSwitch';

export interface Moment {
  /** One image per option, in the same order as the options. */
  srcs: string[];
  alts: string[];
}

interface BankSwitchProps {
  /** Exactly two labels, shown as they are written. */
  options: [string, string];
  moments: Moment[];
  width: number;
  height: number;
  defaultIndex?: number;
  /** Accessible name for the switch. */
  label: string;
  /** Classes for the wrapper that lays the moments out. */
  gridClassName?: string;
  /** Classes for each moment's cell. */
  itemClassName?: string;
  /** Where the switch sits above the moments from the md breakpoint up. Below md it stays at the start, where the strip begins. */
  align?: 'start' | 'end';
  /** Classes for the outer wrapper, for example the same max width as the grid so an end-aligned switch lines up with the last screen. */
  className?: string;
}

/**
 * A two-state switch that shows the same moments in one look or the other and cross-fades between them.
 * Both images of a moment sit in one grid cell, so nothing shifts. A native radio group gives keyboard use for free.
 */
export default function BankSwitch({ options, moments, width, height, defaultIndex = 0, label, gridClassName = '', itemClassName = '', align = 'start', className = '' }: BankSwitchProps) {
  const [index, setIndex] = useState(defaultIndex);

  return (
    <div className={className}>
      <div className={`mb-6 flex ${align === 'end' ? 'md:justify-end' : ''}`}>
        <SegmentedSwitch label={label} options={options} index={index} onChange={setIndex} />
      </div>
      <div className={gridClassName}>
        {moments.map((m, i) => (
          <div key={m.srcs[0]} className={itemClassName}>
            <PhoneShot
              src={m.srcs[0]}
              alt={m.alts[0]}
              width={width}
              height={height}
              delay={i * 0.07}
              variants={m.srcs.map((src, k) => ({ src, alt: m.alts[k] }))}
              activeVariant={index}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
