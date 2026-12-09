import type { PlateContext } from '../types';

export function rgba(hex: string, a = 1): string {
  const n = hex.replace('#', '');
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export function fillV(c: PlateContext, stops: Array<[number, string]>): void {
  const g = c.ctx.createLinearGradient(0, 0, 0, c.h);
  for (const [p, col] of stops) g.addColorStop(p, col);
  c.ctx.fillStyle = g;
  c.ctx.fillRect(0, 0, c.w, c.h);
}

export function fillH(c: PlateContext, stops: Array<[number, string]>): void {
  const g = c.ctx.createLinearGradient(0, 0, c.w, 0);
  for (const [p, col] of stops) g.addColorStop(p, col);
  c.ctx.fillStyle = g;
  c.ctx.fillRect(0, 0, c.w, c.h);
}

export function glow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 1,
): void {
  if (r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function vignette(c: PlateContext, strength = 0.55): void {
  const { ctx, w, h } = c;
  const g = ctx.createRadialGradient(
    w * 0.5,
    h * 0.45,
    Math.min(w, h) * 0.18,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.75,
  );
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function traceRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  line = 1,
): void {
  traceRoundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = line;
    ctx.stroke();
  }
}

export function traceStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  inner: number,
  points = 4,
): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function traceHeart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.32);
  ctx.bezierCurveTo(x, y - s * 0.05, x - s * 0.62, y - s * 0.02, x - s * 0.62, y + s * 0.28);
  ctx.bezierCurveTo(x - s * 0.62, y + s * 0.62, x, y + s * 0.74, x, y + s);
  ctx.bezierCurveTo(x, y + s * 0.74, x + s * 0.62, y + s * 0.62, x + s * 0.62, y + s * 0.28);
  ctx.bezierCurveTo(x + s * 0.62, y - s * 0.02, x, y - s * 0.05, x, y + s * 0.32);
  ctx.closePath();
}

export function fillCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  color: string,
): void {
  ctx.fillStyle = color;
  const puffs: Array<[number, number, number, number]> = [
    [0, 0, 0.5, 0.34],
    [0.38, -0.1, 0.36, 0.28],
    [-0.36, -0.06, 0.32, 0.26],
    [0.14, 0.08, 0.4, 0.28],
  ];
  for (const [px, py, rx, ry] of puffs) {
    ctx.beginPath();
    ctx.ellipse(x + px * s, y + py * s, rx * s, ry * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function fillHill(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  yNorm: number,
  amp: number,
  freq: number,
  shift: number,
  color: string,
): void {
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) {
    const y = h * yNorm + Math.sin(x * freq + shift) * amp;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function fillFlower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  petal: string,
  center: string,
): void {
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.ellipse(
      x + Math.cos(a) * s * 0.42,
      y + Math.sin(a) * s * 0.42,
      s * 0.36,
      s * 0.2,
      a,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = petal;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x, y, s * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = center;
  ctx.fill();
}

export function puff(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  alpha: number,
): void {
  const rad = Math.max(rx, ry, 1);
  const g = ctx.createRadialGradient(x - rx * 0.25, y - ry * 0.3, rad * 0.05, x, y, rad);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Scroll a repeated string by an integer number of copies per loop. */
export function marquee(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  font: string,
  color: string,
  t: number,
  w: number,
  laps = 1,
): void {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  const unit = Math.max(8, ctx.measureText(text).width);
  const off = ((t % 4) / 4) * laps * unit;
  const start = -(off % unit);
  for (let x = start; x < w + unit; x += unit) ctx.fillText(text, x, y);
}

let noiseCanvas: HTMLCanvasElement | null = null;

function noiseTile(): HTMLCanvasElement {
  if (noiseCanvas) return noiseCanvas;
  const cnv = document.createElement('canvas');
  cnv.width = 128;
  cnv.height = 128;
  const g = cnv.getContext('2d');
  if (!g) return cnv;
  const img = g.createImageData(128, 128);
  let a = 42;
  for (let i = 0; i < img.data.length; i += 4) {
    a = (a * 1664525 + 1013904223) >>> 0;
    const v = a & 255;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  noiseCanvas = cnv;
  return cnv;
}

export function grain(c: PlateContext, alpha = 0.08, drift = 0): void {
  const tile = noiseTile();
  const pat = c.ctx.createPattern(tile, 'repeat');
  if (!pat) return;
  c.ctx.save();
  c.ctx.globalAlpha = alpha;
  c.ctx.translate(drift, drift * 0.6);
  c.ctx.fillStyle = pat;
  c.ctx.fillRect(-drift - 10, -drift, c.w + 40, c.h + 40);
  c.ctx.restore();
}
