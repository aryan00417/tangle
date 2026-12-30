import { useEffect, useRef, useState } from 'react';
import { useShiver } from '../../utils/shiver.jsx';
import { getShiverStyle } from '../../utils/shiver.jsx';
import styles from './PixelScene.module.css';

// True 4x4 Bayer ordered-dither matrix (0..15)
const BAYER_4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

const PALETTE = {
  paper: '#EDEAE4',
  ink: '#111111',
  peri: '#9FB0DE',
  lav: '#C9BEE3',
  red: '#D63A2B'
};

function ditherRect(ctx, x, y, w, h, cA, cB, density = 0.5) {
  for (let py = Math.floor(y); py < Math.floor(y + h); py += 1) {
    for (let px = Math.floor(x); px < Math.floor(x + w); px += 1) {
      const threshold = (BAYER_4[py & 3][px & 3] + 0.5) / 16;
      ctx.fillStyle = density > threshold ? cB : cA;
      ctx.fillRect(px, py, 1, 1);
    }
  }
}

function pxLine(ctx, x0, y0, x1, y1, color) {
  ctx.fillStyle = color;
  let dx = Math.abs(x1 - x0);
  let dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let x = Math.round(x0);
  let y = Math.round(y0);
  const ex = Math.round(x1);
  const ey = Math.round(y1);
  let guard = 0;
  while (guard < 400) {
    guard += 1;
    ctx.fillRect(x, y, 1, 1);
    if (x === ex && y === ey) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
  }
}

function drawDoll(ctx, cx, baseY, options = {}) {
  const {
    scale = 1,
    bodyColor = PALETTE.peri,
    shadeColor = PALETTE.lav,
    gazeX = 0,
    gazeY = 0,
    faceless = false,
    bob = 0,
    hairStyle = 'bob'
  } = options;

  const s = (n) => Math.round(n * scale);
  const by = baseY + bob;

  // Ground shadow (dithered ink)
  ditherRect(ctx, cx - s(8), baseY - s(1), s(16), s(3), PALETTE.paper, PALETTE.ink, 0.35);

  // Coat / dress body (trapezoid silhouette with dithered shade)
  for (let row = 0; row < s(18); row += 1) {
    const t = row / Math.max(1, s(18));
    const half = Math.round(s(5) + t * s(4));
    const y = by - s(18) + row;
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(cx - half - 1, y, half * 2 + 2, 1);
    for (let dx = -half; dx < half; dx += 1) {
      const thresh = (BAYER_4[y & 3][(cx + dx) & 3] + 0.5) / 16;
      const rightSide = dx > half * 0.25;
      ctx.fillStyle = rightSide && thresh < 0.55 ? shadeColor : bodyColor;
      ctx.fillRect(cx + dx, y, 1, 1);
    }
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(cx - s(9), by, s(18), 1);

  // Collar stitch
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(cx - s(2), by - s(18), s(4), s(2));

  // Tiny legs
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(cx - s(4), by + 1, s(2), s(4));
  ctx.fillRect(cx + s(2), by + 1, s(2), s(4));

  // Head (slightly large eerie-cute doll proportions)
  const headR = s(7);
  const headY = by - s(25) + Math.round(gazeY * 0.8);
  const headX = cx + Math.round(gazeX * 1.1);

  // Hair halo behind head
  if (hairStyle === 'bob') {
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(headX - headR - 1, headY - headR, headR * 2 + 2, headR + s(5));
  } else {
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(headX - headR - 1, headY - headR - 1, headR * 2 + 2, headR + 1);
  }

  // Face oval
  for (let dy = -headR; dy <= headR; dy += 1) {
    const span = Math.round(Math.sqrt(Math.max(0, headR * headR - dy * dy)));
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(headX - span - 1, headY + dy, span * 2 + 2, 1);
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(headX - span, headY + dy, span * 2, 1);
    // Subtle cheek dither in lavender
    if (dy > 0 && dy < 4) {
      ditherRect(ctx, headX - span + 1, headY + dy, Math.max(1, s(2)), 1, PALETTE.paper, PALETTE.lav, 0.7);
      ditherRect(ctx, headX + span - s(3), headY + dy, Math.max(1, s(2)), 1, PALETTE.paper, PALETTE.lav, 0.7);
    }
  }

  // Minimal bangs
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(headX - headR, headY - headR, headR * 2, Math.max(2, s(3)));
  ctx.fillRect(headX - headR, headY - headR + s(3), s(2), s(3));
  ctx.fillRect(headX + headR - s(2), headY - headR + s(3), s(2), s(3));

  // Eyes tracking pointer (or serene dots)
  if (!faceless) {
    const ex = Math.max(-2, Math.min(2, Math.round(gazeX)));
    const ey = Math.max(-1, Math.min(1, Math.round(gazeY)));
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(headX - s(3) + ex, headY + ey, Math.max(1, s(1.5)), Math.max(2, s(2)));
    ctx.fillRect(headX + s(1.5) + ex, headY + ey, Math.max(1, s(1.5)), Math.max(2, s(2)));
    // Tiny flat mouth
    ctx.fillRect(headX - 1 + ex, headY + s(4), 2, 1);
  }
}

function drawHallwayScene(ctx, w, h, gaze, hoverIdx, boil) {
  // Ordered-dither pastel lavender -> periwinkle walls
  ditherRect(ctx, 0, 0, w, h * 0.62, PALETTE.lav, PALETTE.peri, 0.35);
  ditherRect(ctx, 0, h * 0.62, w, h * 0.38, PALETTE.paper, PALETTE.lav, 0.4);

  // Perspective corridor lines
  pxLine(ctx, 0, 0, w * 0.32, h * 0.34, PALETTE.ink);
  pxLine(ctx, w, 0, w * 0.68, h * 0.34, PALETTE.ink);
  pxLine(ctx, 0, h, w * 0.32, h * 0.66, PALETTE.ink);
  pxLine(ctx, w, h, w * 0.68, h * 0.66, PALETTE.ink);

  // Back door frame
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(Math.round(w * 0.32), Math.round(h * 0.34), Math.round(w * 0.36), Math.round(h * 0.32));
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(Math.round(w * 0.32) + 0.5, Math.round(h * 0.34) + 0.5, Math.round(w * 0.36), Math.round(h * 0.32));

  // Dithered floor checker stripes
  for (let i = 0; i < 6; i += 1) {
    const yy = Math.round(h * 0.66 + i * 5);
    pxLine(ctx, 0, yy, w, yy, PALETTE.ink);
  }

  // Row of 5 identical dolls; hovering one makes the others stare at it!
  const xs = [26, 53, 80, 107, 134];
  const scales = [0.78, 0.88, 1.0, 0.88, 0.78];
  const baseYs = [74, 79, 84, 79, 74];

  xs.forEach((dx, i) => {
    let gx = gaze.x * 2;
    let gy = gaze.y * 1.2;
    if (hoverIdx !== null && hoverIdx !== i) {
      gx = hoverIdx > i ? 2 : -2;
      gy = 0;
    } else if (hoverIdx === i) {
      gx = 0;
      gy = -1;
    }
    drawDoll(ctx, dx, baseYs[i], {
      scale: scales[i],
      bodyColor: i === 2 ? PALETTE.lav : PALETTE.peri,
      shadeColor: i === 2 ? PALETTE.peri : PALETTE.lav,
      gazeX: gx,
      gazeY: gy,
      bob: (boil + i) % 3 === 1 ? -1 : 0,
      hairStyle: i % 2 === 0 ? 'bob' : 'short'
    });
  });

  // A single red thread looping along the front floor connecting doll #2 and #4
  pxLine(ctx, 53, 80, 80, 86 + (boil === 1 ? 1 : 0), PALETTE.red);
  pxLine(ctx, 80, 86 + (boil === 1 ? 1 : 0), 107, 80, PALETTE.red);
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(79, 85, 3, 3);
}

function drawCurtainScene(ctx, w, h, gaze, boil) {
  // Left room periwinkle, right room lavender
  ditherRect(ctx, 0, 0, w / 2, h, PALETTE.peri, PALETTE.paper, 0.5);
  ditherRect(ctx, w / 2, 0, w / 2, h, PALETTE.lav, PALETTE.paper, 0.5);

  // Floor band
  ditherRect(ctx, 0, h - 18, w, 18, PALETTE.paper, PALETTE.ink, 0.14);
  pxLine(ctx, 0, h - 18, w, h - 18, PALETTE.ink);

  // Dolls on opposite sides of the curtain, peeking slightly toward cursor/center
  drawDoll(ctx, 40, h - 14, {
    scale: 1.05,
    bodyColor: PALETTE.lav,
    shadeColor: PALETTE.peri,
    gazeX: Math.max(-1, Math.min(2, gaze.x * 2 + 1)),
    gazeY: gaze.y,
    bob: boil === 1 ? -1 : 0,
    hairStyle: 'bob'
  });

  drawDoll(ctx, w - 40, h - 14, {
    scale: 1.05,
    bodyColor: PALETTE.peri,
    shadeColor: PALETTE.lav,
    gazeX: Math.max(-2, Math.min(1, gaze.x * 2 - 1)),
    gazeY: gaze.y,
    bob: boil === 2 ? -1 : 0,
    hairStyle: 'short'
  });

  // Hanging paper curtain in center with jagged torn bottom
  const cx = Math.round(w / 2);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(cx - 10, 0, 20, h - 6);
  ditherRect(ctx, cx - 10, 0, 6, h - 6, PALETTE.paper, PALETTE.ink, 0.1);
  pxLine(ctx, cx - 10, 0, cx - 10, h - 6, PALETTE.ink);
  pxLine(ctx, cx + 10, 0, cx + 10, h - 6, PALETTE.ink);
  // Curtain folds
  pxLine(ctx, cx - 3, 2, cx - 3, h - 10, PALETTE.ink);
  pxLine(ctx, cx + 4, 2, cx + 4, h - 10, PALETTE.ink);
  // Hanging rod
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(cx - 20, 4, 40, 3);

  // Red thread passing right through a loose knot on the curtain
  const ky = 48 + (boil === 1 ? 1 : 0);
  pxLine(ctx, 48, ky + 4, cx - 3, ky, PALETTE.red);
  pxLine(ctx, cx + 3, ky, w - 48, ky + 4, PALETTE.red);
  // Tiny knot pixel diamond
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(cx - 4, ky - 4, 8, 8);
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(cx - 3, ky - 3, 6, 6);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(cx - 1, ky - 1, 2, 2);
}

function drawCafeScene(ctx, w, h, gaze, boil) {
  // Warm paper wall with dithered periwinkle window glow
  ditherRect(ctx, 0, 0, w, h - 22, PALETTE.paper, PALETTE.lav, 0.25);
  // Window frame
  ctx.fillStyle = PALETTE.peri;
  ctx.fillRect(46, 10, 68, 38);
  ditherRect(ctx, 46, 10, 68, 22, PALETTE.peri, PALETTE.paper, 0.45);
  ctx.strokeStyle = PALETTE.ink;
  ctx.strokeRect(46.5, 10.5, 68, 38);
  pxLine(ctx, 80, 10, 80, 48, PALETTE.ink);
  pxLine(ctx, 46, 30, 114, 30, PALETTE.ink);

  // Potted plant on windowsill
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(102, 42, 8, 6);
  ctx.fillStyle = PALETTE.lav;
  ctx.fillRect(103, 43, 6, 4);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(105, 36, 2, 6);
  ctx.fillRect(101, 34, 4, 3);
  ctx.fillRect(107, 33, 4, 3);

  // Floor
  ditherRect(ctx, 0, h - 22, w, 22, PALETTE.paper, PALETTE.peri, 0.35);
  pxLine(ctx, 0, h - 22, w, h - 22, PALETTE.ink);

  // Two dolls sitting across a tiny café table
  drawDoll(ctx, 42, h - 16, {
    scale: 0.96,
    bodyColor: PALETTE.peri,
    shadeColor: PALETTE.lav,
    gazeX: Math.max(-1, Math.min(2, gaze.x * 2 + 1)),
    gazeY: gaze.y,
    bob: boil === 1 ? -1 : 0,
    hairStyle: 'bob'
  });

  drawDoll(ctx, w - 42, h - 16, {
    scale: 0.96,
    bodyColor: PALETTE.lav,
    shadeColor: PALETTE.peri,
    gazeX: Math.max(-2, Math.min(1, gaze.x * 2 - 1)),
    gazeY: gaze.y,
    bob: boil === 2 ? -1 : 0,
    hairStyle: 'short'
  });

  // Table
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(58, 56, 44, 5);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(59, 57, 42, 3);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(79, 61, 3, 24);
  ctx.fillRect(70, 84, 20, 3);

  // Two mugs + tiny rising steam pixels
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(65, 50, 6, 6);
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(66, 51, 4, 4);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(89, 50, 6, 6);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(90, 51, 4, 4);

  // Steam
  ctx.fillStyle = PALETTE.ink;
  const sy = boil === 1 ? -2 : boil === 2 ? -1 : 0;
  ctx.fillRect(67, 46 + sy, 1, 2);
  ctx.fillRect(91, 45 - sy, 1, 2);

  // Small red napkin / thread loop between mugs
  pxLine(ctx, 71, 55, 89, 55, PALETTE.red);
}

function drawNotesScene(ctx, w, h, gaze, boil) {
  ditherRect(ctx, 0, 0, w, h, PALETTE.lav, PALETTE.paper, 0.55);
  ditherRect(ctx, 0, h - 24, w, 24, PALETTE.peri, PALETTE.paper, 0.4);
  pxLine(ctx, 0, h - 24, w, h - 24, PALETTE.ink);

  drawDoll(ctx, 36, h - 18, {
    scale: 0.96,
    bodyColor: PALETTE.peri,
    shadeColor: PALETTE.lav,
    gazeX: gaze.x * 1.8,
    gazeY: gaze.y,
    hairStyle: 'short'
  });

  drawDoll(ctx, w - 36, h - 18, {
    scale: 0.96,
    bodyColor: PALETTE.lav,
    shadeColor: PALETTE.peri,
    gazeX: gaze.x * 1.8,
    gazeY: gaze.y,
    hairStyle: 'bob'
  });

  // Floating folded note being passed mid-air on a red thread arc
  const ny = 36 + (boil === 1 ? -2 : boil === 2 ? 1 : 0);
  pxLine(ctx, 48, 44, w / 2, ny + 4, PALETTE.red);
  pxLine(ctx, w / 2, ny + 4, w - 48, 44, PALETTE.red);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(w / 2 - 11, ny - 6, 22, 15);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(w / 2 - 10, ny - 5, 20, 13);
  pxLine(ctx, w / 2 - 10, ny - 5, w / 2, ny + 2, PALETTE.ink);
  pxLine(ctx, w / 2 + 10, ny - 5, w / 2, ny + 2, PALETTE.ink);
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(w / 2 - 2, ny + 1, 4, 4);
}

const SCENE_ALT = {
  hallway: 'Dithered pixel illustration of five minimal-faced dolls standing in a pastel hallway linked by a red thread.',
  curtain: 'Two minimal-faced dolls standing on opposite sides of a hanging paper curtain tied with a loose red knot.',
  cafe: 'Two dolls sitting across a small cafe table with steaming mugs, a window, and a potted plant.',
  notes: 'Two figures passing a folded paper note across a red thread.'
};

/**
 * Ordered-dither pixel art comic panel rendered on <canvas>.
 * Strict 4-color risograph palette (+ tiny red thread accents): paper, ink,
 * periwinkle, and lavender. Dolls track the pointer subtly; in the hallway scene,
 * hovering one doll makes the others look toward it.
 */
export function PixelScene({
  scene = 'curtain',
  caption,
  stamp,
  tape = false,
  tilt = -1,
  alt,
  className = ''
}) {
  const { enabled, frame } = useShiver();
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [hoverIdx, setHoverIdx] = useState(null);

  const W = 160;
  const H = 96;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(0, 0, W, H);

    const activeBoil = enabled ? frame : 0;
    const activeGaze = enabled ? gaze : { x: 0, y: 0 };

    if (scene === 'hallway') {
      drawHallwayScene(ctx, W, H, activeGaze, enabled ? hoverIdx : null, activeBoil);
    } else if (scene === 'cafe') {
      drawCafeScene(ctx, W, H, activeGaze, activeBoil);
    } else if (scene === 'notes') {
      drawNotesScene(ctx, W, H, activeGaze, activeBoil);
    } else {
      drawCurtainScene(ctx, W, H, activeGaze, activeBoil);
    }
  }, [scene, gaze, hoverIdx, frame, enabled]);

  // Global cursor gaze tracking when shiver/motion is active
  useEffect(() => {
    if (!enabled) return undefined;
    const onMove = (e) => {
      if (!wrapRef.current) return;
      const rect = wrapRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 200));
      setGaze({ x: dx, y: dy });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [enabled]);

  const handleLocalMove = (e) => {
    if (scene !== 'hallway' || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const rel = (e.clientX - rect.left) / rect.width;
    const idx = Math.max(0, Math.min(4, Math.floor(rel * 5)));
    setHoverIdx(idx);
  };

  return (
    <figure
      ref={wrapRef}
      className={`${styles.frame} ${className}`}
      style={{ ...getShiverStyle(scene, tilt), margin: 0 }}
      onMouseMove={handleLocalMove}
      onMouseLeave={() => setHoverIdx(null)}
    >
      {tape ? <span className={styles.tapeTop} aria-hidden="true" /> : null}
      <div className={styles.inner}>
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className={styles.canvas}
          role="img"
          aria-label={alt || SCENE_ALT[scene] || SCENE_ALT.curtain}
        />
      </div>
      {caption || stamp ? (
        <figcaption className={styles.caption}>
          <span>{caption}</span>
          <span>{stamp}</span>
        </figcaption>
      ) : null}
    </figure>
  );
}
