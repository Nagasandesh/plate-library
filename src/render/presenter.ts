import type { Aspect, PresenterPos, PresenterStyle } from '../types';
import { traceRoundRect } from './draw';
import { wave } from './math';

const cache = new Map<string, HTMLCanvasElement>();

function qbez(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  n = 16,
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const it = 1 - t;
    pts.push([
      it * it * p0[0] + 2 * it * t * p1[0] + t * t * p2[0],
      it * it * p0[1] + 2 * it * t * p1[1] + t * t * p2[1],
    ]);
  }
  return pts;
}

function traceBody(g: CanvasRenderingContext2D, cx: number, top: number, u: number): void {
  const r = [
    ...qbez([0.05, 0.46], [0.3, 0.4], [0.44, 0.54]),
    ...qbez([0.44, 0.54], [0.52, 0.64], [0.48, 0.86]),
    [0.42, 1.42] as [number, number],
  ];
  const l = [...r].reverse().map(([x, y]) => [-x, y] as [number, number]);
  g.beginPath();
  const pts = [...l, ...r];
  pts.forEach(([x, y], i) => {
    const px = cx + x * u;
    const py = top + y * u;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  });
  g.closePath();
}

function makeSprite(w: number, h: number, aspect: Aspect, style: PresenterStyle): HTMLCanvasElement {
  const u = aspect === '9:16' ? w * 0.5 : h * 0.56;
  const bw = Math.max(8, Math.ceil(u * 1.25));
  const bh = Math.max(8, Math.ceil(u * 1.62));
  const cnv = document.createElement('canvas');
  cnv.width = bw;
  cnv.height = bh;
  const g = cnv.getContext('2d');
  if (!g) return cnv;
  const cx = bw / 2;
  const top = u * 0.06;
  const rim = style === 'rim';
  const chair = rim ? '#0e141c' : '#8a7764';
  const body = rim ? '#1a2432' : '#2c3648';
  const bodyHi = rim ? '#2a3a50' : '#445068';
  const shirt = rim ? '#667488' : '#d5cbbd';

  g.fillStyle = 'rgba(0,0,0,0.32)';
  g.beginPath();
  g.ellipse(cx, bh - u * 0.045, u * 0.42, u * 0.04, 0, 0, Math.PI * 2);
  g.fill();

  traceRoundRect(g, cx - 0.4 * u, top + 0.42 * u, 0.8 * u, bh - top - 0.36 * u, 0.14 * u);
  g.fillStyle = chair;
  g.fill();

  if (rim) {
    traceBody(g, cx, top, u);
    g.save();
    g.shadowColor = 'rgba(120, 230, 214, 0.95)';
    g.shadowBlur = u * 0.05;
    g.shadowOffsetX = -u * 0.014;
    g.fillStyle = '#041018';
    g.fill();
    g.restore();
    traceBody(g, cx, top, u);
    g.save();
    g.shadowColor = 'rgba(245, 196, 110, 0.8)';
    g.shadowBlur = u * 0.045;
    g.shadowOffsetX = u * 0.016;
    g.fillStyle = '#041018';
    g.fill();
    g.restore();
  }

  traceBody(g, cx, top, u);
  const grad = g.createLinearGradient(cx - 0.4 * u, top, cx + 0.4 * u, top + u);
  grad.addColorStop(0, bodyHi);
  grad.addColorStop(0.45, body);
  grad.addColorStop(1, rim ? '#101820' : '#1b2433');
  g.fillStyle = grad;
  g.fill();

  g.beginPath();
  g.ellipse(cx, top + 0.18 * u, 0.125 * u, 0.155 * u, 0, 0, Math.PI * 2);
  const hg = g.createLinearGradient(cx, top, cx, top + 0.36 * u);
  hg.addColorStop(0, bodyHi);
  hg.addColorStop(1, body);
  g.fillStyle = hg;
  g.fill();
  if (rim) {
    g.strokeStyle = 'rgba(130, 230, 216, 0.55)';
    g.lineWidth = Math.max(1, u * 0.012);
    g.stroke();
  }

  g.fillStyle = body;
  g.fillRect(cx - 0.05 * u, top + 0.28 * u, 0.1 * u, 0.16 * u);

  g.beginPath();
  g.moveTo(cx - 0.09 * u, top + 0.46 * u);
  g.lineTo(cx + 0.09 * u, top + 0.46 * u);
  g.lineTo(cx, top + 0.7 * u);
  g.closePath();
  g.fillStyle = shirt;
  g.fill();

  return cnv;
}

function sprite(w: number, h: number, aspect: Aspect, style: PresenterStyle): HTMLCanvasElement {
  const key = `${w}x${h}:${aspect}:${style}`;
  const hit = cache.get(key);
  if (hit) return hit;
  if (cache.size > 48) cache.clear();
  const made = makeSprite(w, h, aspect, style);
  cache.set(key, made);
  return made;
}

/** Seated stand-in. 16:9 uses `pos`; 9:16 is always centered in the lower half. */
export function drawPresenter(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  aspect: Aspect,
  style: PresenterStyle,
  pos: PresenterPos,
): void {
  const spr = sprite(w, h, aspect, style);
  const bob = wave(t, 1) * h * 0.004;
  let x: number;
  let y: number;
  if (aspect === '9:16') {
    x = (w - spr.width) / 2;
    y = h * 0.36 + bob;
  } else {
    const cx = pos === 'left' ? w * 0.24 : pos === 'center' ? w * 0.5 : w * 0.76;
    x = cx - spr.width / 2;
    y = h * 0.1 + bob;
  }
  ctx.drawImage(spr, x, y);
}
