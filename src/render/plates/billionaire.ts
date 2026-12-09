import type { PlateContext, PlateRenderer } from '../../types';
import { field, fillV, glow, marquee, mulberry32, pass, rgba, vignette, wave, wrap01 } from '../kit';

const bubbles = field(36, 32);
const dust = field(30, 33);
const skyRnd = mulberry32(8);
const towers = Array.from({ length: 16 }, () => ({
  w: 0.03 + skyRnd() * 0.045,
  h: 0.18 + skyRnd() * 0.55,
  gap: 0.004 + skyRnd() * 0.012,
}));

function skyline(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#070b16'],
    [0.55, '#16325c'],
    [1, '#0a1020'],
  ]);
  const moonX = w * (0.72 + wave(t, 1) * 0.01);
  glow(ctx, moonX, h * 0.16, Math.min(w, h) * 0.16, '#f6f1e4', 0.55);
  ctx.fillStyle = '#f4f0e4';
  ctx.beginPath();
  ctx.arc(moonX, h * 0.16, Math.min(w, h) * 0.035, 0, Math.PI * 2);
  ctx.fill();
  const base = h * (c.aspect === '9:16' ? 0.62 : 0.72);
  let x = 0;
  for (const tw of towers) {
    const bw = tw.w * w;
    const bh = tw.h * (base * 0.85);
    ctx.fillStyle = '#0c1424';
    ctx.fillRect(x, base - bh, bw, bh);
    const lit = 0.55 + 0.45 * wave(t, 1, x);
    for (let wy = base - bh + 6; wy < base - 6; wy += 9) {
      for (let wx = x + 4; wx < x + bw - 4; wx += 7) {
        if (((wx * 3 + wy) | 0) % 5 > 2) continue;
        ctx.fillStyle = rgba('#f6c453', 0.25 + lit * ((((wx + wy) / 7) | 0) % 2 === 0 ? 0.7 : 0.15));
        ctx.fillRect(wx, wy, 2, 3);
      }
    }
    x += bw + tw.gap * w;
    if (x > w) break;
  }
  ctx.fillStyle = 'rgba(10,16,32,0.55)';
  ctx.fillRect(0, base, w, h - base);
  vignette(c, 0.35);
}

function jet(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#16130e'],
    [1, '#0b0c10'],
  ]);
  const cx = w * 0.34;
  const cy = h * 0.48;
  const rx = w * 0.2;
  const ry = h * 0.32;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - ry, 0, cy + ry);
  sky.addColorStop(0, '#8eb4d4');
  sky.addColorStop(0.6, '#d5e4f0');
  sky.addColorStop(1, '#f7f1e6');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  for (let i = 0; i < 5; i++) {
    const x = wrap01(i / 5 - pass(t, 1)) * rx * 2 + (cx - rx);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(x, cy + (i - 2) * 12, rx * 0.28, ry * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx + 6, ry + 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,238,246,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  vignette(c, 0.45);
}

function marbleDust(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#f7f4ef'],
    [1, '#e7dccc'],
  ]);
  ctx.strokeStyle = 'rgba(140,115,72,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const y = h * (0.2 + i * 0.14) + Math.sin(x * 0.01 + i + phaseSafe(t)) * 16;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  for (const p of dust) {
    const y = wrap01(p.y - pass(t, 1) * (0.4 + p.v * 0.4)) * h;
    const x = w * (p.x + wave(t, 1, p.p) * 0.02);
    glow(ctx, x, y, 2 + p.r * 3, '#c6a46a', 0.8);
  }
}

function phaseSafe(t: number): number {
  return ((t % 4) / 4) * Math.PI * 2;
}

function ticker(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#07080c';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(212,180,131,0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.38);
  ctx.lineTo(w * 0.92, h * 0.38);
  ctx.moveTo(w * 0.08, h * 0.62);
  ctx.lineTo(w * 0.92, h * 0.62);
  ctx.stroke();
  const size = Math.max(16, Math.round(h * 0.06));
  marquee(
    ctx,
    '  GOLD  2384   +0.6%     S&P  6021   +0.4%     BTC  98440   −1.1%     ',
    h * 0.5,
    `500 ${size}px Outfit, sans-serif`,
    '#f3e6c4',
    t,
    w,
    1,
  );
  vignette(c, 0.4);
}

function watchGlint(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, w, h);
  const cx = w * (c.aspect === '9:16' ? 0.5 : 0.36);
  const cy = h * 0.5;
  const r = Math.min(w, h) * 0.28;
  const g = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r);
  g.addColorStop(0, '#f7f7f5');
  g.addColorStop(0.45, '#c5ccd4');
  g.addColorStop(1, '#2a3038');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = r * 0.08;
  ctx.stroke();
  ctx.strokeStyle = '#1a1e24';
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const inner = r * (i % 5 === 0 ? 0.78 : 0.86);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  const env = Math.sin(pass(t, 1) * Math.PI);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.6 + pass(t, 1) * 1.4);
  const gl = ctx.createLinearGradient(-r, 0, r, 0);
  gl.addColorStop(0, 'rgba(255,255,255,0)');
  gl.addColorStop(0.5, `rgba(255,255,255,${0.55 * env})`);
  gl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl;
  ctx.fillRect(-r, -r * 0.08, r * 2, r * 0.16);
  ctx.restore();
  vignette(c, 0.45);
}

function champagne(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#2a1c10'],
    [0.4, '#c9a46a'],
    [1, '#f3e5c0'],
  ]);
  for (const p of bubbles) {
    const y = wrap01(p.y - pass(t, 2) * (0.45 + p.v * 0.5)) * h;
    const x = w * (p.x + wave(t, 1, p.p) * 0.02);
    const r = 2 + p.r * (p.k > 0.8 ? 10 : 5);
    ctx.strokeStyle = rgba('#fff8e8', 0.35 + p.a * 0.45);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(x - r * 0.3, y - r * 0.35, 1.4, 1.4);
  }
  vignette(c, 0.25);
}

export const billionairePlates: Record<string, PlateRenderer> = {
  'night-skyline-penthouse': skyline,
  'private-jet-window': jet,
  'marble-gold-dust': marbleDust,
  'luxury-stock-ticker': ticker,
  'rolex-macro-glint': watchGlint,
  'champagne-rise': champagne,
};
