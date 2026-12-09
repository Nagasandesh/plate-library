import type { PlateContext, PlateRenderer } from '../../types';
import { field, fillV, glow, orbit, pass, rgba, vignette, wave, wrap01 } from '../kit';

const stars = field(80, 91);

function lowerThird(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#152238'],
    [1, '#0e1624'],
  ]);
  const bw = w * (0.28 + 0.04 * wave(t, 1));
  ctx.fillStyle = '#3dd6c6';
  ctx.fillRect(w * 0.06, h * 0.72, bw, 6);
  ctx.fillStyle = '#f0b429';
  ctx.fillRect(w * 0.06, h * 0.72, 8, 6);
  const tick = pass(t, 1);
  const tx = -20 + tick * (w * 0.5);
  ctx.globalAlpha = Math.sin(tick * Math.PI);
  ctx.fillStyle = '#e8eef8';
  ctx.fillRect(tx, h * 0.7, 18, 2);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(232,238,248,0.7)';
  ctx.lineWidth = 2;
  const m = 18;
  ctx.beginPath();
  ctx.moveTo(m, m + 16);
  ctx.lineTo(m, m);
  ctx.lineTo(m + 16, m);
  ctx.moveTo(w - m - 16, m);
  ctx.lineTo(w - m, m);
  ctx.lineTo(w - m, m + 16);
  ctx.stroke();
  vignette(c, 0.3);
}

function lightLeak(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#0c2430'],
    [1, '#061018'],
  ]);
  ctx.globalCompositeOperation = 'lighter';
  const a = orbit(t, 1, 0.4);
  const b = orbit(t, 1, 2.2);
  glow(ctx, w * (0.3 + a.x * 0.25), h * (0.3 + a.y * 0.15), w * 0.35, '#ff8a3c', 0.7);
  glow(ctx, w * (0.7 + b.x * 0.2), h * (0.65 + b.y * 0.1), w * 0.28, '#ffd27a', 0.55);
  glow(ctx, w * 0.1, h * 0.5, w * 0.2, '#f2a0a0', 0.35);
  const ys = h * (0.32 + 0.08 * wave(t, 1));
  const g = ctx.createLinearGradient(0, ys - 8, 0, ys + 8);
  g.addColorStop(0, 'rgba(255,210,122,0)');
  g.addColorStop(0.5, 'rgba(255,210,122,0.45)');
  g.addColorStop(1, 'rgba(255,210,122,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, ys - 10, w, 20);
  ctx.globalCompositeOperation = 'source-over';
  vignette(c, 0.35);
}

function tunnel(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#05060c';
  ctx.fillRect(0, 0, w, h);
  for (const p of stars) {
    const z = wrap01(p.y + pass(t, 1) * (0.6 + p.v * 0.5));
    const persp = 0.05 + z * z * 1.4;
    const x = w / 2 + (p.x - 0.5) * w * persp * 1.6;
    const y = h / 2 + (p.k - 0.5) * h * persp * 1.6;
    const r = persp * (2 + p.r * 4);
    ctx.fillStyle = rgba(p.a > 0.7 ? '#ffffff' : '#7ec8ff', 0.35 + z * 0.6);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  glow(ctx, w / 2, h / 2, 30, '#d6ecff', 0.4);
}

function liquid(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#071016';
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'lighter';
  const blobs = [
    ['#5ce1ff', 0.35, 0.45],
    ['#ff4fa3', 0.62, 0.4],
    ['#b388ff', 0.48, 0.62],
  ] as const;
  blobs.forEach((b, i) => {
    const o = orbit(t, 1, i * 2);
    glow(ctx, w * (b[1] + o.x * 0.08), h * (b[2] + o.y * 0.06), Math.min(w, h) * 0.28, b[0], 0.75);
  });
  ctx.globalCompositeOperation = 'source-over';
  ctx.beginPath();
  const surface = h * 0.7;
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) {
    const y = surface + Math.sin(x * 0.03 + ((t % 4) / 4) * Math.PI * 2) * 10;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.fillStyle = 'rgba(8,20,28,0.55)';
  ctx.fill();
}

function grid3d(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#07060f';
  ctx.fillRect(0, 0, w, h);
  const hz = h * 0.42;
  glow(ctx, w / 2, hz, w * 0.3, '#ff2bd6', 0.25);
  ctx.lineWidth = 1.4;
  const vp = w / 2;
  for (let k = -12; k <= 12; k++) {
    ctx.strokeStyle = k % 2 === 0 ? 'rgba(33,230,255,0.75)' : 'rgba(255,43,214,0.55)';
    ctx.beginPath();
    ctx.moveTo(vp, hz);
    ctx.lineTo(vp + k * w * 0.14, h);
    ctx.stroke();
  }
  for (let j = 0; j < 10; j++) {
    const z = wrap01(j / 10 + pass(t, 1));
    const y = hz + (h - hz) * (0.04 + z * z);
    ctx.strokeStyle = 'rgba(33,230,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

function flares(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#10182a'],
    [1, '#070b14'],
  ]);
  const o = orbit(t, 1, 0.2);
  const sx = w * (0.3 + o.x * 0.22);
  const sy = h * (0.35 + o.y * 0.12);
  glow(ctx, sx, sy, 70, '#fff6e0', 0.95);
  const cx = w / 2;
  const cy = h / 2;
  for (let i = 1; i <= 6; i++) {
    const f = i / 6;
    const x = sx + (cx - sx) * f * 1.6;
    const y = sy + (cy - sy) * f * 1.6;
    const r = 8 + i * 7;
    if (i % 2 === 0) {
      hex(ctx, x, y, r);
      ctx.fillStyle = rgba(i % 4 === 0 ? '#7eb6ff' : '#ffb35c', 0.35);
      ctx.fill();
    } else {
      ctx.fillStyle = rgba('#fff6e0', 0.28);
      ctx.beginPath();
      ctx.arc(x, y, r * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  vignette(c, 0.4);
}

function hex(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export const aePlates: Record<string, PlateRenderer> = {
  'ae-lower-third-stage': lowerThird,
  'light-leak-sweep': lightLeak,
  'particle-tunnel': tunnel,
  'liquid-iridescent': liquid,
  'perspective-3d-grid': grid3d,
  'lens-flare-parade': flares,
};
