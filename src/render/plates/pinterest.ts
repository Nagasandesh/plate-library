import type { PlateContext, PlateRenderer } from '../../types';
import { field, fillFlower, fillV, glow, grain, orbit, pass, rgba, vignette, wave, wrap01 } from '../kit';

const rain = field(40, 101);
const drops = field(8, 102);

function beige(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#e7e1d6';
  ctx.fillRect(0, 0, w, h);
  const cx = w * (c.aspect === '9:16' ? 0.5 : 0.34);
  const cy = h * 0.48;
  const r = Math.min(w, h) * 0.22;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(((t % 4) / 4) * Math.PI * 2);
  ctx.strokeStyle = '#8a8175';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#cfc6b8';
  ctx.strokeRect(w * 0.62, h * 0.3, Math.min(w, h) * 0.08, Math.min(w, h) * 0.08);
}

function academia(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#2a1c14'],
    [1, '#120c0a'],
  ]);
  glow(ctx, w * 0.18, h * 0.55, w * 0.22, '#3d6b4f', 0.35);
  const x0 = w * 0.55;
  for (let i = 0; i < 18; i++) {
    const bw = 8 + (i % 4) * 3;
    const bh = h * (0.18 + (i % 5) * 0.03);
    ctx.fillStyle = ['#8c6a43', '#6a4030', '#c4a574', '#3d4a38', '#d8c4a4'][i % 5];
    ctx.fillRect(x0 + i * 11, h * 0.42 - bh, bw, bh);
  }
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(x0 - 6, h * 0.4, w * 0.28, 6);
  const flick = 0.75 + 0.25 * wave(t, 5);
  const cx = w * 0.3;
  const cy = h * 0.58;
  ctx.fillStyle = '#e7c8a0';
  ctx.fillRect(cx - 4, cy, 8, h * 0.12);
  glow(ctx, cx, cy - 8, 22 * flick, '#e7c8a0', 0.8);
  ctx.fillStyle = '#fff2d0';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 10, 4, 8 * flick, 0, 0, Math.PI * 2);
  ctx.fill();
  vignette(c, 0.5);
}

function cottage(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#f4efe4';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(224,122,95,0.10)';
  const g = 28;
  for (let y = 0; y < h; y += g) {
    for (let x = 0; x < w; x += g) {
      if (((x / g) | 0) % 2 === ((y / g) | 0) % 2) ctx.fillRect(x, y, g, g);
    }
  }
  fillFlower(ctx, w * 0.2, h * 0.62, 16, '#e07a5f', '#f2d16b');
  fillFlower(ctx, w * 0.32, h * 0.74, 12, '#f4e1c1', '#e07a5f');
  fillFlower(ctx, w * 0.16, h * 0.78, 10, '#7ea16b', '#f7f3ea');
  const bee = orbit(t, 1, 0.4);
  const bx = w * (0.55 + bee.x * 0.12);
  const by = h * (0.4 + bee.y * 0.08);
  ctx.fillStyle = '#f2d16b';
  ctx.beginPath();
  ctx.ellipse(bx, by, 5, 3, orbit(t, 2).x, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2416';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(bx - 2, by);
  ctx.lineTo(bx + 2, by);
  ctx.stroke();
}

function moodboard(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#efe6da';
  ctx.fillRect(0, 0, w, h);
  const colors = ['#d97b66', '#87a8a0', '#e6c56e', '#2c2a29', '#f2e2d0', '#6e8b74'];
  const cols = 3;
  const rows = 2;
  const gap = 12;
  const mw = w * 0.7;
  const mh = h * 0.7;
  const ox = w * 0.08;
  const oy = h * 0.12;
  const cw = (mw - gap * (cols - 1)) / cols;
  const ch = (mh - gap) / rows;
  colors.forEach((col, i) => {
    const cx = i % cols;
    const cy = (i / cols) | 0;
    const x = ox + cx * (cw + gap);
    const y = oy + cy * (ch + gap);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, cw, ch);
    ctx.clip();
    ctx.fillStyle = col;
    const pan = i === 1 ? pass(t, 1) * 20 : 0;
    ctx.fillRect(x - pan, y, cw + 20, ch);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x + 22, y);
    ctx.lineTo(x + 15, y + 10);
    ctx.fill();
  });
}

function rainWindow(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#9aafc0'],
    [1, '#6d7f90'],
  ]);
  ctx.strokeStyle = 'rgba(217,226,234,0.45)';
  ctx.lineWidth = 1;
  for (const p of rain) {
    const y = wrap01(p.y + pass(t, 2) * (0.7 + p.v * 0.4)) * h;
    ctx.beginPath();
    ctx.moveTo(w * p.x, y);
    ctx.lineTo(w * p.x - 1, y + 12);
    ctx.stroke();
  }
  for (const p of drops) {
    const pr = pass(t, 1);
    const life = wrap01(pr + p.p);
    ctx.strokeStyle = rgba('#f7fbff', 1 - life);
    ctx.beginPath();
    ctx.arc(w * (0.2 + p.x * 0.6), h * (0.2 + p.y * 0.5), 4 + life * 16, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#6b5344';
  ctx.lineWidth = 8;
  ctx.strokeRect(w * 0.08, h * 0.08, w * 0.84, h * 0.84);
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.08);
  ctx.lineTo(w * 0.5, h * 0.92);
  ctx.moveTo(w * 0.08, h * 0.5);
  ctx.lineTo(w * 0.92, h * 0.5);
  ctx.stroke();
  glow(ctx, w * 0.7, h * 0.75, 40, '#f2c48a', 0.55);
  glow(ctx, w * 0.3, h * 0.8, 28, '#f2c48a', 0.4);
}

function linen(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#e6e0d6';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(176,164,148,0.35)';
  ctx.lineWidth = 1;
  for (let y = 0; y < h; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  const shade = pass(t, 1);
  const g = ctx.createLinearGradient(w * shade, 0, w * shade + w * 0.3, h);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.5, 'rgba(80,60,40,0.08)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#8a8f72';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.2, h * 0.62);
  ctx.quadraticCurveTo(w * 0.28, h * 0.4, w * 0.34, h * 0.55);
  ctx.moveTo(w * 0.3, h * 0.48);
  ctx.quadraticCurveTo(w * 0.36, h * 0.42, w * 0.4, h * 0.5);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(176,137,104,0.8)';
  ctx.strokeRect(w * 0.08, h * 0.08, w * 0.84, h * 0.84);
  grain(c, 0.04, 0);
}

export const pinterestPlates: Record<string, PlateRenderer> = {
  'beige-neutral-minimal': beige,
  'dark-academia-library': academia,
  'cottagecore-linen': cottage,
  'moodboard-grid': moodboard,
  'cozy-rain-window': rainWindow,
  'quiet-luxury-linen': linen,
};
