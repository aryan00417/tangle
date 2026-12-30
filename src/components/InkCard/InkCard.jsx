import { useMemo } from 'react';
import { seededRange } from '../../utils/seed.js';
import { buildWobblyRectPath } from '../../utils/threadMath.js';
import { getShiverStyle } from '../../utils/shiver.jsx';
import styles from './InkCard.module.css';

const SURFACE_FILL = {
  bright: 'var(--paper-bright)',
  paper: 'var(--paper)',
  shade: 'var(--paper-shade)',
  ink: 'var(--ink)',
  red: 'var(--thread)'
};

/**
 * Hand-inked card primitive with an irregular SVG border, hard offset ink shadow,
 * subtle seeded rotation (-2° to +2°), and optional masking tape or push-pin.
 * Inner content stays crisp — the displacement filter only affects the border SVG.
 */
export function InkCard({
  as: Tag = 'div',
  seed = 'card',
  tone = 'bright',
  tilt,
  shadow = 'md',
  attachment = 'none', // 'none' | 'tape' | 'pin'
  interactive = false,
  shiver = true,
  className = '',
  style,
  children,
  ...rest
}) {
  const resolvedTilt =
    typeof tilt === 'number' ? tilt : Number(seededRange(seed, -1.8, 1.8).toFixed(2));
  const tapeTilt = Number(seededRange(`${seed}-tape`, -5, 5).toFixed(2));

  const pathD = useMemo(
    () =>
      buildWobblyRectPath(100, 100, seed, {
        inset: 1.8,
        jitter: 1.4,
        corner: 3.8,
        segments: 4
      }),
    [seed]
  );

  const toneClass =
    tone === 'paper'
      ? styles.paper
      : tone === 'shade'
        ? styles.shade
        : tone === 'ink'
          ? styles.ink
          : tone === 'red'
            ? styles.red
            : '';

  return (
    <Tag
      className={[
        styles.card,
        toneClass,
        interactive ? styles.interactive : '',
        shiver ? 'shiver-card' : '',
        className
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        ...getShiverStyle(seed, resolvedTilt),
        '--tape-tilt': `${tapeTilt}deg`,
        backgroundColor: 'transparent',
        ...style
      }}
      {...rest}
    >
      <span
        aria-hidden="true"
        className={[
          styles.borderWrap,
          shadow === 'sm' ? styles.shadowSm : '',
          shadow === 'lg' ? styles.shadowLg : '',
          shadow === 'none' ? styles.shadowNone : ''
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <svg
          className={`${styles.borderSvg} ${shiver ? 'shiver-filter' : ''}`}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ '--shiver-delay': getShiverStyle(`${seed}-border`, 0)['--shiver-delay'] }}
        >
          <path d={pathD} fill={SURFACE_FILL[tone] || SURFACE_FILL.bright} className={styles.bodyPath} />
        </svg>
      </span>

      {attachment === 'tape' ? <span className={styles.tape} aria-hidden="true" /> : null}
      {attachment === 'pin' ? <span className={styles.pin} aria-hidden="true" /> : null}

      <div className={styles.content}>{children}</div>
    </Tag>
  );
}
