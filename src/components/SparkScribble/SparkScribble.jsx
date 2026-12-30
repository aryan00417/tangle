import { useMemo } from 'react';
import { buildScribbleSparkline } from '../../utils/threadMath.js';
import { useShiver } from '../../utils/shiver.jsx';

/**
 * Tiny hand-drawn scribble sparkline that subtly redraws on the global 6fps boil clock.
 */
export function SparkScribble({
  values = [0.25, 0.55, 0.42, 0.78, 0.66, 0.92],
  width = 96,
  height = 28,
  color = 'var(--thread-line)',
  seed = 'spark',
  label = 'Shared rhythm scribble'
}) {
  const { enabled, frame } = useShiver();
  const activeFrame = enabled ? frame : 0;

  const d = useMemo(
    () => buildScribbleSparkline(values, width, height, seed, activeFrame),
    [values, width, height, seed, activeFrame]
  );

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      role="img"
      aria-label={label}
      style={{ overflow: 'visible', display: 'block' }}
    >
      <path
        d={`M2 ${height - 4} L${width - 2} ${height - 4}`}
        stroke="var(--ink)"
        strokeWidth="1"
        strokeDasharray="2 3"
        opacity="0.3"
      />
      <path
        d={d}
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
