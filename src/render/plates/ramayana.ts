import type { PlateContext, PlateRenderer } from '../../types';
import { field, fillV, glow, pass, rgba, vignette, wave, wrap01 } from '../kit';

const sparks = field(28, 81);
const petals = field(10, 82);

function shikhara(
  ctx: CanvasRenderingContext2D,
  x: number,
  base: number,
  width: number,
  height: number,
): void {
  ctx.fillStyle = '#14080f';
  const steps = 5;
  for (let i = 0; i < steps; i++) {
    const sy = base - height * (0.18 + i * 0.14);
    const sw = width * (0.95 - i * 0.14);
    ctx.fillRect(x + (width - sw) / 2, sy, sw, height * 0.12);
  }
  ctx.beginPath();
  ctx.moveTo(x + width * 0.5, base - height);
  ctx.lineTo(x + width * 0.2, base - height * 0.72);
  ctx.lineTo(x + width * 0.8, base - height * 0.72);
  ctx.fill();
  ctx.fillRect(x + width * 0.46, base - height - height * 0.06, width * 0.08, height * 0.08);
  ctx.fillRect(x - width * 0.15, base - height * 0.22, width * 1.3, height * 0.08);
  ctx.fillRect(x - width * 0.28, base - height * 0.12, width * 1.56, height * 0.12);
}

function temple(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#1a1030'],
    [0.45, '#6a2a4a'],
    [0.62, '#e26a2c'],
    [1, '#2a120c'],
  ]);
  glow(ctx, w * 0.5, h * 0.58, w * 0.25, '#ffb347', 0.45);
  const base = h * (c.aspect === '9:16' ? 0.62 : 0.7);
  shikhara(ctx, w * 0.08, base, w * 0.16, h * 0.28);
  shikhara(ctx, w * 0.34, base, w * 0.28, h * 0.42);
  shikhara(ctx, w * 0.7, base, w * 0.18, h * 0.3);
  const water = h * 0.78;
  ctx.fillStyle = '#1a2438';
  ctx.fillRect(0, water, w, h - water);
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.translate(0, water * 2);
  ctx.scale(1, -1);
  shikhara(ctx, w * 0.34, base, w * 0.28, h * 0.42);
  ctx.restore();
  for (let i = 0; i < 8; i++) {
    const x = w * (0.12 + i * 0.1);
    const flick = 0.7 + 0.3 * wave(t, 4, i);
    glow(ctx, x, base + 4, 14, '#ffb347', 0.7 * flick);
    ctx.fillStyle = '#f2d48a';
    ctx.beginPath();
    ctx.ellipse(x, base + 2, 3, 6 * flick, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const p of sparks) {
    const y = wrap01(p.y - pass(t, 1) * 0.5) * h * 0.7;
    ctx.fillStyle = rgba('#f2d48a', 0.4 + p.a * 0.4);
    ctx.fillRect(w * p.x, y, 1.5, 1.5);
  }
  vignette(c, 0.35);
}

function rays(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#140a28'],
    [1, '#2a1030'],
  ]);
  const cx = w * 0.5;
  const cy = h * 0.42;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((pass(t, 1) * Math.PI * 2) / 12);
  for (let i = 0; i < 12; i++) {
    ctx.rotate((Math.PI * 2) / 12);
    ctx.fillStyle = rgba('#ffd56a', 0.18);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.max(w, h), -18);
    ctx.lineTo(Math.max(w, h), 18);
    ctx.fill();
  }
  ctx.restore();
  glow(ctx, cx, cy, Math.min(w, h) * 0.22, '#fff4d2', 0.85);
  const ly = h * 0.78;
  ctx.fillStyle = '#f2a3b3';
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 26, ly + Math.sin(a) * 10, 12, 6, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd56a';
  ctx.beginPath();
  ctx.ellipse(cx, ly, 10, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  vignette(c, 0.4);
}

function bow(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#100818'],
    [1, '#2a1020'],
  ]);
  shikhara(ctx, w * 0.62, h * 0.78, w * 0.2, h * 0.28);
  const bx = w * 0.22;
  const by = h * 0.48;
  ctx.strokeStyle = '#f2d48a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bx, by - h * 0.22);
  ctx.quadraticCurveTo(bx - w * 0.08, by, bx, by + h * 0.22);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(bx, by - h * 0.22);
  ctx.lineTo(bx, by + h * 0.22);
  ctx.stroke();
  const p = pass(t, 1);
  const x = -40 + p * (w + 80);
  const y = by - (p - 0.5) * h * 0.05;
  const fade = Math.sin(p * Math.PI);
  glow(ctx, x, y, 22, '#ff8a3d', 0.8 * fade);
  ctx.strokeStyle = rgba('#fff4d2', fade);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.lineTo(x + 10, y);
  ctx.stroke();
  for (let i = 1; i <= 6; i++) {
    ctx.fillStyle = rgba('#f2d48a', fade * (1 - i / 7));
    ctx.beginPath();
    ctx.arc(x - i * 14, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  vignette(c, 0.45);
}

function lotus(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#14505a'],
    [1, '#0e2a33'],
  ]);
  const cx = w * (c.aspect === '9:16' ? 0.5 : 0.38);
  const cy = h * 0.5;
  ctx.strokeStyle = 'rgba(215,239,232,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    const p = wrap01(pass(t, 1) + i / 3);
    ctx.globalAlpha = 1 - p;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 20 + p * Math.min(w, h) * 0.4, 10 + p * h * 0.18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#1f6b55';
  ctx.beginPath();
  ctx.ellipse(cx - 70, cy + 30, 36, 14, -0.4, 0, Math.PI * 2);
  ctx.ellipse(cx + 80, cy - 20, 30, 12, 0.3, 0, Math.PI * 2);
  ctx.fill();
  const breathe = 0.9 + 0.1 * wave(t, 1);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(breathe, breathe);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    ctx.fillStyle = k % 2 ? '#f2a3b3' : '#f6c1cc';
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 22, Math.sin(a) * 12, 14, 7, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f4d35e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  for (const p of petals) {
    const y = wrap01(p.y + pass(t, 1) * 0.2) * h;
    ctx.fillStyle = rgba('#f2a3b3', 0.5);
    ctx.beginPath();
    ctx.ellipse(w * p.x, y, 4, 7, p.p, 0, Math.PI * 2);
    ctx.fill();
  }
}

function silk(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  const cols = ['#ff9933', '#e07020', '#6b1020', '#f4d35e', '#ff9933', '#8a1a28', '#f4d35e', '#c45512'];
  for (let i = 0; i < cols.length; i++) {
    const y0 = (i / cols.length) * h;
    const y1 = ((i + 1) / cols.length) * h + 8;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= w; x += 10) {
      const y = y0 + Math.sin(x * 0.02 + phase(t) + i * 0.4) * h * 0.025;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, y1);
    for (let x = w; x >= 0; x -= 10) {
      const y = y1 + Math.sin(x * 0.02 + phase(t) + i * 0.4) * h * 0.02;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = cols[i];
    ctx.fill();
  }
  for (const p of sparks) {
    ctx.fillStyle = rgba('#fff4d2', 0.35);
    const y = h * wrap01(p.y + wave(t, 1, p.p) * 0.02);
    ctx.fillRect(w * p.x, y, 1.5, 1.5);
  }
}

function phase(t: number): number {
  return ((t % 4) / 4) * Math.PI * 2;
}

export const ramayanaPlates: Record<string, PlateRenderer> = {
  'ramayana-temple-dusk': temple,
  'ramayana-divine-rays': rays,
  'ramayana-bow-streak': bow,
  'ramayana-lotus-pond': lotus,
  'ramayana-saffron-silk': silk,
};
