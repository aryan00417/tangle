import { useShiver } from '../../utils/shiver.jsx';
import styles from './Knot.module.css';

/**
 * Tangle's brand mark: a hand-drawn vermilion red knot with an ink outline.
 * Supports three states used throughout Blind Mode and the reveal mechanic:
 *  - tied: tight trefoil/pretzel knot
 *  - loosening: gradually pulls apart according to `looseness` (0..1)
 *  - untied: two separated curved thread ends
 */
export function Knot({
  state = 'tied',
  looseness = 0,
  size = 36,
  showInkOutline = true,
  className = '',
  label
}) {
  const { frame } = useShiver();
  const isUntied = state === 'untied' || looseness >= 1;
  const t = state === 'loosening' ? Math.max(0, Math.min(1, looseness)) : 0;
  const jitter = frame === 1 ? 0.6 : frame === 2 ? -0.5 : 0;

  // Spread loops outward as the knot loosens
  const spread = t * 6.5;

  const ariaLabel =
    label ||
    (isUntied
      ? 'Untied red thread'
      : state === 'loosening'
        ? `Loosening red knot, ${Math.round(t * 100)} percent untied`
        : 'Tied red knot');

  return (
    <span
      className={`${styles.root} ${className}`}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={styles.svg}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isUntied ? (
          <>
            {showInkOutline ? (
              <>
                <path
                  d={`M3 ${26 + jitter} C10 ${22 - jitter}, 14 ${14}, 19 ${17 + jitter} C22 19, 19 27, 14 29`}
                  stroke="var(--ink)"
                  strokeWidth="6.4"
                />
                <path
                  d={`M45 ${22 - jitter} C38 ${26 + jitter}, 34 ${34}, 29 ${31 - jitter} C26 29, 29 21, 34 19`}
                  stroke="var(--ink)"
                  strokeWidth="6.4"
                />
              </>
            ) : null}
            <path
              d={`M3 ${26 + jitter} C10 ${22 - jitter}, 14 ${14}, 19 ${17 + jitter} C22 19, 19 27, 14 29`}
              stroke="var(--thread-line)"
              strokeWidth="3.6"
            />
            <path
              d={`M45 ${22 - jitter} C38 ${26 + jitter}, 34 ${34}, 29 ${31 - jitter} C26 29, 29 21, 34 19`}
              stroke="var(--thread-line)"
              strokeWidth="3.6"
            />
          </>
        ) : (
          <>
            {/* Outer tail left & right */}
            {showInkOutline ? (
              <path
                d={`M2 ${29 + jitter} C9 ${28 - spread * 0.4}, 11 ${16 - spread * 0.3}, ${19 - spread * 0.2} ${15 + jitter} C${28} ${13 - spread * 0.6}, ${32} ${28 + spread * 0.4}, ${24} ${32 + spread * 0.2} C${16} ${36 + spread * 0.4}, ${15 + spread * 0.3} ${22 - spread * 0.2}, ${24} ${18 - spread * 0.5} C${32 + spread * 0.2} ${14}, ${36} ${26 + jitter}, 46 ${22 - jitter}`}
                stroke="var(--ink)"
                strokeWidth="7.4"
                className={styles.loop}
              />
            ) : null}
            <path
              d={`M2 ${29 + jitter} C9 ${28 - spread * 0.4}, 11 ${16 - spread * 0.3}, ${19 - spread * 0.2} ${15 + jitter} C${28} ${13 - spread * 0.6}, ${32} ${28 + spread * 0.4}, ${24} ${32 + spread * 0.2} C${16} ${36 + spread * 0.4}, ${15 + spread * 0.3} ${22 - spread * 0.2}, ${24} ${18 - spread * 0.5} C${32 + spread * 0.2} ${14}, ${36} ${26 + jitter}, 46 ${22 - jitter}`}
              stroke="var(--thread-line)"
              strokeWidth="4.2"
              className={styles.loop}
            />
            {/* Tiny over-under knot highlight stroke */}
            <path
              d={`M${19 - spread * 0.2} ${21 + jitter} C22 18, 26 18, ${28 + spread * 0.2} ${22 - jitter}`}
              stroke="var(--ink)"
              strokeWidth="1.4"
              opacity="0.7"
            />
          </>
        )}
      </svg>
    </span>
  );
}
