import { createRng } from './seed.js';

/**
 * Generates an irregular, hand-inked closed rectangle path in normalized
 * coordinates (0..width, 0..height) with subtly bowed edges and uneven corners.
 */
export function buildWobblyRectPath(width, height, seed = 'rect', options = {}) {
  const { inset = 3, jitter = 2.6, corner = 8, segments = 4 } = options;
  const rng = createRng(seed);
  const w = width - inset;
  const h = height - inset;
  const x0 = inset;
  const y0 = inset;

  const j = (scale = 1) => (rng() - 0.5) * 2 * jitter * scale;

  const points = [];

  // Top edge (left -> right)
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const x = x0 + corner * (1 - t) + (w - corner) * t;
    const y = y0 + j(i === 0 || i === segments ? 0.6 : 1);
    points.push([x, y]);
  }
  // Right edge (top -> bottom)
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const x = w + j(i === 0 || i === segments ? 0.6 : 1);
    const y = y0 + corner * (1 - t) + (h - corner) * t;
    points.push([x, y]);
  }
  // Bottom edge (right -> left)
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const x = w - corner * (1 - t) - (w - corner) * t + j(0.2);
    const y = h + j(i === 0 || i === segments ? 0.6 : 1);
    points.push([x, y]);
  }
  // Left edge (bottom -> top)
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const x = x0 + j(i === 0 || i === segments ? 0.6 : 1);
    const y = h - corner * (1 - t) - (h - corner) * t;
    points.push([x, y]);
  }

  let d = `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    const mx = ((prev[0] + curr[0]) / 2 + j(0.35)).toFixed(2);
    const my = ((prev[1] + curr[1]) / 2 + j(0.35)).toFixed(2);
    d += ` Q ${prev[0].toFixed(2)} ${prev[1].toFixed(2)} ${mx} ${my}`;
  }
  d += ' Z';
  return d;
}

/**
 * Generates a hand-drawn curved thread path between two points with optional sag/loop.
 */
export function buildThreadPath(x1, y1, x2, y2, seed = 'thread', options = {}) {
  const { sag = 26, wobble = 9, loops = 0, tugOffset = 0 } = options;
  const rng = createRng(seed);
  const dx = x2 - x1;
  const dy = y2 - y1;

  if (loops > 0) {
    const cx1 = x1 + dx * 0.3 + (rng() - 0.5) * wobble;
    const cy1 = y1 + dy * 0.3 + sag + tugOffset;
    const midX = x1 + dx * 0.52 + (rng() - 0.5) * wobble * 1.4;
    const midY = y1 + dy * 0.48 + sag * 0.5 + tugOffset;
    const cx2 = x1 + dx * 0.72 + (rng() - 0.5) * wobble;
    const cy2 = y1 + dy * 0.75 - sag * 0.45 + tugOffset;
    return [
      `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
      `C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${midX.toFixed(1)} ${(midY - 18).toFixed(1)}, ${midX.toFixed(1)} ${midY.toFixed(1)}`,
      `C ${(midX - 18).toFixed(1)} ${(midY + 22).toFixed(1)}, ${(midX + 18).toFixed(1)} ${(midY + 22).toFixed(1)}, ${midX.toFixed(1)} ${midY.toFixed(1)}`,
      `C ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${(x2 - dx * 0.12).toFixed(1)} ${(y2 + sag * 0.25).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`
    ].join(' ');
  }

  const c1x = x1 + dx * 0.32 + (rng() - 0.5) * wobble;
  const c1y = y1 + dy * 0.25 + sag + tugOffset + (rng() - 0.5) * wobble;
  const c2x = x1 + dx * 0.68 + (rng() - 0.5) * wobble;
  const c2y = y1 + dy * 0.75 - sag * 0.38 + tugOffset + (rng() - 0.5) * wobble;

  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/**
 * Generates a small hand-drawn scribble sparkline path from numeric values (0..1).
 */
export function buildScribbleSparkline(values, width = 92, height = 26, seed = 'spark', frame = 0) {
  const rng = createRng(`${seed}-${frame}`);
  const padX = 3;
  const padY = 4;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;

  const pts = values.map((v, i) => {
    const t = values.length > 1 ? i / (values.length - 1) : 0.5;
    const x = padX + t * usableW + (rng() - 0.5) * 1.4;
    const y = padY + (1 - v) * usableH + (rng() - 0.5) * 1.8;
    return [x, y];
  });

  if (pts.length < 2) return '';
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i += 1) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const mx = ((px + cx) / 2 + (rng() - 0.5) * 1.5).toFixed(1);
    const my = ((py + cy) / 2 + (rng() - 0.5) * 1.5).toFixed(1);
    d += ` Q ${px.toFixed(1)} ${py.toFixed(1)} ${mx} ${my}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
  return d;
}
