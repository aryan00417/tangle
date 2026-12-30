import { useEffect, useMemo, useRef, useState } from 'react';
import { buildThreadPath } from '../../utils/threadMath.js';
import { useShiver } from '../../utils/shiver.jsx';
import styles from './Thread.module.css';

/**
 * Hand-drawn vermilion red string connecting cards, tracking progress, or weaving
 * across sections. Supports:
 *  - drawOnScroll: reveals via stroke-dashoffset as the user scrolls past it
 *  - progress: 0..1 fill (used for onboarding question progress)
 *  - tugged: subtly tightens/bows when a connected card is hovered
 */
export function Thread({
  x1 = 6,
  y1 = 22,
  x2 = 314,
  y2 = 22,
  width = 320,
  height = 44,
  sag = 14,
  wobble = 6,
  loops = 0,
  strokeWidth = 3,
  seed = 'thread',
  drawOnScroll = false,
  progress,
  tugged = false,
  endDots = false,
  className = '',
  label
}) {
  const { enabled, frame } = useShiver();
  const pathRef = useRef(null);
  const wrapRef = useRef(null);
  const [length, setLength] = useState(400);
  const [scrollRatio, setScrollRatio] = useState(drawOnScroll ? 0.15 : 1);

  const boilOffset = enabled ? (frame === 1 ? 1.1 : frame === 2 ? -1 : 0) : 0;
  const tugOffset = tugged ? -10 : 0;

  const d = useMemo(
    () =>
      buildThreadPath(x1, y1, x2, y2, seed, {
        sag: sag + boilOffset,
        wobble,
        loops,
        tugOffset
      }),
    [x1, y1, x2, y2, seed, sag, boilOffset, wobble, loops, tugOffset]
  );

  useEffect(() => {
    if (pathRef.current && typeof pathRef.current.getTotalLength === 'function') {
      try {
        setLength(pathRef.current.getTotalLength());
      } catch {
        // Ignore SVG measurement failures
      }
    }
  }, [d]);

  useEffect(() => {
    if (!drawOnScroll || !enabled) {
      setScrollRatio(1);
      return undefined;
    }

    let rafId = null;
    const update = () => {
      if (!wrapRef.current) return;
      const rect = wrapRef.current.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Draw from entering bottom 92% to reaching 32% of viewport height
      const start = vh * 0.92;
      const end = vh * 0.28;
      const raw = (start - rect.top) / (start - end);
      setScrollRatio(Math.max(0.08, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        update();
      });
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [drawOnScroll, enabled]);

  const activeRatio = typeof progress === 'number' ? Math.max(0, Math.min(1, progress)) : scrollRatio;
  const dashOffset = length * (1 - activeRatio);

  return (
    <div ref={wrapRef} className={`${styles.wrap} ${className}`}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={styles.svg}
        preserveAspectRatio="none"
        style={{ height }}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      >
        {/* Soft faint track when used as a progress indicator */}
        {typeof progress === 'number' ? (
          <path
            d={d}
            fill="none"
            stroke="var(--ink)"
            strokeWidth={Math.max(1.5, strokeWidth - 1)}
            strokeDasharray="4 6"
            opacity="0.24"
          />
        ) : null}

        {/* Subtle ink shadow pass underneath the red string */}
        <path
          d={d}
          fill="none"
          stroke="var(--ink)"
          strokeWidth={strokeWidth + 1.2}
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={dashOffset}
          opacity="0.16"
          transform="translate(1, 2)"
        />

        {/* Primary vermilion thread */}
        <path
          ref={pathRef}
          d={d}
          className={styles.path}
          strokeWidth={strokeWidth}
          strokeDasharray={length}
          strokeDashoffset={dashOffset}
        />

        {endDots ? (
          <>
            <circle cx={x1} cy={y1} r="4" fill="var(--thread-line)" stroke="var(--ink)" strokeWidth="1.5" />
            <circle cx={x2} cy={y2} r="4" fill="var(--thread-line)" stroke="var(--ink)" strokeWidth="1.5" />
          </>
        ) : null}
      </svg>
    </div>
  );
}
