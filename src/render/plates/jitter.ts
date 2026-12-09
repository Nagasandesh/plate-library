import type { PlateContext, PlateRenderer } from '../../types';
import { fillRoundRect, fillV, glow, hop, orbit, traceRoundRect, wave } from '../kit';

function kinetic(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#0e0e10';
  ctx.fillRect(0, 0, w, h);
  const shapes = [
    { x: 0.22, y: 0.32, k: 'sq', col: '#ff5a36' },
    { x: 0.42, y: 0.48, k: 'ci', col: '#3ddc97' },
    { x: 0.62, y: 0.3, k: 'sq', col: '#4c6fff' },
    { x: 0.3, y: 0.68, k: 'ci', col: '#f4f4f0' },
    { x: 0.55, y: 0.7, k: 'sq', col: '#ff5a36' },
  ];
  shapes.forEach((s, i) => {
    const jump = hop(t, 1, i * 0.18);
    const x = w * s.x;
    const y = h * s.y - jump * h * 0.06;
    const size = Math.min(w, h) * (0.1 + jump * 0.02);
    ctx.fillStyle = s.col;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(wave(t, 1, i) * 0.15);
    if (s.k === 'sq') ctx.fillRect(-size / 2, -size / 2, size, size);
    else {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });
}

function cards(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#eef1f6'],
    [1, '#dfe5ee'],
  ]);
  const layout = [
    { x: 0.14, y: 0.12, bw: 0.72, bh: 0.16 },
    { x: 0.18, y: 0.32, bw: 0.64, bh: 0.12 },
    { x: 0.22, y: 0.48, bw: 0.56, bh: 0.1 },
  ];
  layout.forEach((card, i) => {
    const pop = hop(t, 1, i * 0.2);
    const y = h * card.y - pop * 24;
    fillRoundRect(
      ctx,
      w * card.x,
      y,
      w * card.bw,
      h * card.bh,
      16,
      '#ffffff',
      'rgba(28,30,36,0.06)',
      1,
    );
    ctx.fillStyle = i === 0 ? '#ff5a36' : '#1c1e24';
    ctx.globalAlpha = 0.85;
    ctx.fillRect(w * card.x + 16, y + h * card.bh * 0.38, w * card.bw * (0.3 + i * 0.1), 6);
    ctx.globalAlpha = 1;
  });
}

function blobs(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#1a1030';
  ctx.fillRect(0, 0, w, h);
  const cols = ['#ff4d8d', '#7c5cff', '#3ddc97'];
  ctx.globalCompositeOperation = 'lighter';
  cols.forEach((col, i) => {
    const o = orbit(t, 1, (i * Math.PI * 2) / 3);
    const x = w * 0.5 + o.x * w * 0.16;
    const y = h * 0.48 + o.y * h * 0.12;
    const r = Math.min(w, h) * (0.22 + 0.06 * wave(t, 2, i));
    glow(ctx, x, y, r, col, 0.9);
  });
  ctx.globalCompositeOperation = 'source-over';
  vignetteSoft(c);
}

function vignetteSoft(c: PlateContext): void {
  const g = c.ctx.createRadialGradient(c.w / 2, c.h / 2, c.w * 0.2, c.w / 2, c.h / 2, c.w * 0.7);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.35)');
  c.ctx.fillStyle = g;
  c.ctx.fillRect(0, 0, c.w, c.h);
}

function blocks(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, w, h);
  const cols = ['#f5f1e6', '#ffb800', '#2f6fed', '#f5f1e6', '#ffb800'];
  const n = cols.length;
  const bw = w * 0.1;
  const gap = w * 0.03;
  const total = n * bw + (n - 1) * gap;
  const x0 = (w - total) / 2;
  const base = h * 0.62;
  cols.forEach((col, i) => {
    const p = ((t % 4) / 4 + i / n) % 1;
    const bounce = 4 * p * (1 - p);
    const bh = h * (0.12 + bounce * 0.22);
    ctx.fillStyle = col;
    ctx.fillRect(x0 + i * (bw + gap), base - bh, bw, bh);
  });
}

function bars(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#12141c';
  ctx.fillRect(0, 0, w, h);
  const cols = ['#5ce1ff', '#ff4d8d', '#f5f1e6', '#5ce1ff', '#ff4d8d', '#7dffb3'];
  const n = cols.length;
  const bw = Math.min(w * 0.08, 28);
  const gap = bw * 0.45;
  const total = n * bw + (n - 1) * gap;
  const x0 = w * 0.5 - total / 2;
  cols.forEach((col, i) => {
    const amp = 0.45 + 0.4 * (0.5 + 0.5 * wave(t, 1 + (i % 3), i));
    const bh = h * 0.45 * amp;
    const x = x0 + i * (bw + gap);
    const y = h * 0.62 - bh;
    traceRoundRect(ctx, x, y, bw, bh, bw / 2);
    ctx.fillStyle = col;
    ctx.fill();
  });
}

export const jitterPlates: Record<string, PlateRenderer> = {
  'jitter-kinetic-shapes': kinetic,
  'jitter-springy-cards': cards,
  'jitter-morph-blobs': blobs,
  'jitter-bouncy-blocks': blocks,
  'jitter-elastic-bars': bars,
};
