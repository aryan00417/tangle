import { useEffect, useRef, useState } from 'react';
import { useShiver } from '../../utils/shiver.jsx';
import styles from './CursorRing.module.css';

/**
 * Subtle hand-drawn red ring that follows the pointer on desktop screens.
 * Disabled automatically on touch devices and when shiver / reduced-motion is off.
 */
export function CursorRing() {
  const { enabled } = useShiver();
  const ringRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    const fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (!fine) return undefined;

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let raf = null;

    const tick = () => {
      cx += (tx - cx) * 0.24;
      cy += (ty - cy) * 0.24;
      if (ringRef.current) {
        const half = ringRef.current.offsetWidth / 2;
        ringRef.current.style.transform = `translate3d(${(cx - half).toFixed(1)}px, ${(cy - half).toFixed(1)}px, 0)`;
      }
      raf = window.requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      setVisible(true);
      const target = e.target;
      const isClickable = Boolean(
        target && target.closest && target.closest('a, button, input, select, textarea, [role="button"]')
      );
      setInteractive(isClickable);
    };

    const onLeave = () => setVisible(false);

    raf = window.requestAnimationFrame(tick);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className={[styles.ring, visible ? styles.visible : '', interactive ? styles.active : '']
        .filter(Boolean)
        .join(' ')}
    />
  );
}
