import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface FloatProps {
  children: ReactNode;
  /** Distance in px, a few at most. */
  amplitude?: number;
  /** Seconds for one cycle. Give each item a different value so they drift out of step. */
  duration?: number;
  /** Seconds before the drift starts, to put items in different phases. */
  delay?: number;
  className?: string;
}

/** A very slow, small vertical drift. Stays still for reduced motion. Transform only. */
export default function Float({ children, amplitude = 5, duration = 8, delay = 0, className }: FloatProps) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -amplitude, 0] }}
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}
