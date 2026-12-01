// Geometry helpers for drawing elegant red-thread curves.

export interface Pt {
  x: number;
  y: number;
}

// Quadratic curve between two points, bowed by `bow` (perpendicular offset).
export function threadPath(a: Pt, b: Pt, bow = 0): string {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  // perpendicular unit vector
  const px = -dy / len;
  const py = dx / len;
  const cx = mx + px * bow;
  const cy = my + py * bow;
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

// Cubic smoothing through several points (for timelines / maps).
export function smoothPath(points: Pt[], tension = 0.25): string {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1.x + ((p2.x - p0.x) / 6) * (1 + tension);
    const c1y = p1.y + ((p2.y - p0.y) / 6) * (1 + tension);
    const c2x = p2.x - ((p3.x - p1.x) / 6) * (1 + tension);
    const c2y = p2.y - ((p3.y - p1.y) / 6) * (1 + tension);
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

export function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}
