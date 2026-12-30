import { useEffect, useRef } from 'react';
import { seededRange } from '../../utils/seed.js';
import { Icon } from '../Icon/Icon.jsx';
import styles from './TornFrame.module.css';

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

const C = {
  paper: '#EDEAE4',
  ink: '#111111',
  peri: '#9FB0DE',
  lav: '#C9BEE3',
  red: '#D63A2B'
};

function dither(ctx, x, y, w, h, a, b, d = 0.5) {
  for (let py = Math.floor(y); py < Math.floor(y + h); py += 1) {
    for (let px = Math.floor(x); px < Math.floor(x + w); px += 1) {
      const t = (BAYER[py & 3][px & 3] + 0.5) / 16;
      ctx.fillStyle = d > t ? b : a;
      ctx.fillRect(px, py, 1, 1);
    }
  }
}

function drawPortrait(ctx, variant, w, h) {
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, w, h);

  if (variant === 'vinyl_balcony') {
    dither(ctx, 0, 0, w, h * 0.58, C.peri, C.lav, 0.4);
    dither(ctx, 0, h * 0.58, w, h * 0.42, C.paper, C.ink, 0.18);
    // Railing
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, 56, w, 3);
    for (let x = 8; x < w; x += 14) ctx.fillRect(x, 58, 2, 30);
    // Vinyl record sleeve
    ctx.fillStyle = C.ink;
    ctx.fillRect(24, 34, 42, 42);
    ctx.fillStyle = C.lav;
    ctx.fillRect(26, 36, 38, 38);
    // Peeking disc
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(68, 55, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(68, 55, 5, 0, Math.PI * 2);
    ctx.fill();
    // Little doll silhouette beside it
    ctx.fillStyle = C.ink;
    ctx.fillRect(92, 38, 28, 38);
    ctx.fillStyle = C.peri;
    ctx.fillRect(94, 40, 24, 34);
    ctx.fillStyle = C.paper;
    ctx.beginPath();
    ctx.arc(106, 28, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.fillRect(94, 16, 24, 9);
    ctx.fillRect(101, 28, 2, 3);
    ctx.fillRect(109, 28, 2, 3);
    return;
  }

  if (variant === 'late_diner') {
    dither(ctx, 0, 0, w, h, C.lav, C.paper, 0.5);
    // Checkered diner table
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 12; c += 1) {
        if ((r + c) % 2 === 0) {
          dither(ctx, c * 12, 62 + r * 8, 12, 8, C.paper, C.ink, 0.35);
        }
      }
    }
    // Red hanging lamp
    ctx.fillStyle = C.ink;
    ctx.fillRect(70, 0, 2, 18);
    ctx.fillStyle = C.red;
    ctx.fillRect(55, 18, 32, 10);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(55, 18, 32, 10);
    // Mug & noodle bowl
    ctx.fillStyle = C.ink;
    ctx.fillRect(42, 54, 24, 14);
    ctx.fillStyle = C.paper;
    ctx.fillRect(44, 56, 20, 10);
    ctx.fillStyle = C.ink;
    ctx.fillRect(88, 52, 12, 14);
    ctx.fillStyle = C.peri;
    ctx.fillRect(90, 54, 8, 10);
    // Steam dots
    ctx.fillStyle = C.ink;
    ctx.fillRect(50, 46, 2, 4);
    ctx.fillRect(56, 44, 2, 5);
    return;
  }

  if (variant === 'rain_window') {
    dither(ctx, 0, 0, w, h, C.peri, C.paper, 0.48);
    // Window mullion
    ctx.fillStyle = C.ink;
    ctx.fillRect(68, 0, 4, h);
    ctx.fillRect(0, 48, w, 4);
    // Slanted pixel rain streaks
    for (let i = 0; i < 28; i += 1) {
      const rx = (i * 19) % w;
      const ry = (i * 23) % h;
      ctx.fillStyle = i % 3 === 0 ? C.ink : C.paper;
      ctx.fillRect(rx, ry, 1, 7);
      ctx.fillRect(rx - 1, ry + 7, 1, 4);
    }
    // Red umbrella corner at bottom
    ctx.fillStyle = C.red;
    ctx.fillRect(14, 72, 48, 22);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 72, 48, 22);
    return;
  }

  if (variant === 'cat_fern') {
    dither(ctx, 0, 0, w, h, C.lav, C.peri, 0.3);
    // Shelf
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, 68, w, 5);
    // Tipped pot + fern leaves
    ctx.fillStyle = C.red;
    ctx.fillRect(28, 52, 20, 16);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 52, 20, 16);
    ctx.fillStyle = C.ink;
    ctx.fillRect(48, 56, 22, 3);
    ctx.fillRect(58, 48, 12, 5);
    // Cat silhouette looking innocent
    ctx.fillStyle = C.ink;
    ctx.fillRect(88, 36, 24, 32);
    ctx.fillRect(88, 28, 6, 8);
    ctx.fillRect(106, 28, 6, 8);
    ctx.fillStyle = C.paper;
    ctx.fillRect(93, 42, 4, 3);
    ctx.fillRect(103, 42, 4, 3);
    return;
  }

  // arcade_glow (default)
  dither(ctx, 0, 0, w, h, C.peri, C.lav, 0.52);
  // Checker floor
  for (let i = 0; i < 12; i += 1) {
    if (i % 2 === 0) ctx.fillStyle = C.ink;
    else ctx.fillStyle = C.paper;
    ctx.fillRect(i * 12, 74, 12, 22);
  }
  // Arcade cabinet
  ctx.fillStyle = C.ink;
  ctx.fillRect(42, 14, 56, 62);
  ctx.fillStyle = C.lav;
  ctx.fillRect(46, 18, 48, 26);
  ctx.fillStyle = C.red;
  ctx.fillRect(54, 52, 8, 8);
  ctx.fillStyle = C.paper;
  ctx.fillRect(70, 54, 6, 6);
  ctx.fillRect(80, 50, 6, 6);
  // High-score pixel bars on screen
  ctx.fillStyle = C.ink;
  ctx.fillRect(52, 26, 24, 3);
  ctx.fillRect(52, 33, 34, 3);
}

/**
 * Torn-paper cut-out frame for Classic photos, revealed Blind portraits, and video stubs.
 * Uses ordered-dither canvas art (no stock imagery, no external broken links).
 */
export function TornFrame({
  variant = 'vinyl_balcony',
  caption,
  stamp,
  tape = true,
  locked = false,
  tilt,
  seed = 'torn',
  className = ''
}) {
  const canvasRef = useRef(null);
  const resolvedTilt =
    typeof tilt === 'number' ? tilt : Number(seededRange(seed, -1.9, 1.9).toFixed(2));
  const tapeTilt = Number(seededRange(`${seed}-tape`, -5, 5).toFixed(2));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    drawPortrait(ctx, variant, 140, 96);
  }, [variant]);

  return (
    <figure
      className={`${styles.wrap} ${className}`}
      style={{ '--tilt': `${resolvedTilt}deg`, '--tape-tilt': `${tapeTilt}deg`, margin: 0 }}
    >
      {tape ? <span className={styles.tape} aria-hidden="true" /> : null}
      <div className={styles.paper}>
        <div className={styles.media}>
          <canvas
            ref={canvasRef}
            width={140}
            height={96}
            className={styles.canvas}
            role="img"
            aria-label={locked ? 'Hidden photo behind paper curtain' : caption || 'Polaroid illustration'}
            style={locked ? { filter: 'blur(9px)' } : undefined}
          />
          {locked ? (
            <div className={styles.lockedVeil}>
              <Icon name="lock" size={20} color="var(--thread-line)" />
              <span>Untie together to see</span>
            </div>
          ) : null}
        </div>
        {caption || stamp ? (
          <figcaption className={styles.footer}>
            <span className={styles.caption}>{caption}</span>
            <span className={styles.stamp}>{stamp}</span>
          </figcaption>
        ) : null}
      </div>
    </figure>
  );
}
