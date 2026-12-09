import type { PlateContext, PlateRenderer } from '../../types';
import {
  breathe,
  field,
  fillV,
  glow,
  pass,
  phase,
  puff,
  rgba,
  vignette,
  wave,
  wrap01,
} from '../kit';

const smoke = field(18, 21);
const embers = field(40, 22);
const lounge = field(16, 23);
const dust = field(20, 24);

function alphaSmoke(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#070605';
  ctx.fillRect(0, 0, w, h);
  glow(ctx, w * 0.5, h * 0.95, w * 0.45, '#3a2a12', 0.45);
  for (const p of smoke) {
    const rise = pass(t, 1) * (0.55 + p.v * 0.3);
    const y = wrap01(p.y - rise) * h * 1.1 - h * 0.05;
    const x = w * (p.x + wave(t, 1, p.p) * 0.04);
    const ry = h * (0.08 + p.r * 0.08);
    const rx = ry * (1.4 + p.k);
    const gold = p.k > 0.62;
    puff(ctx, x, y, rx, ry, gold ? '#c6a15b' : '#8a8178', gold ? 0.38 : 0.28);
  }
  for (const p of embers) {
    const y = wrap01(p.y - pass(t, 2) * (0.4 + p.v * 0.4)) * h;
    const x = w * (p.x + wave(t, 2, p.p) * 0.02);
    ctx.fillStyle = rgba(p.k > 0.5 ? '#f2e6c9' : '#c6a15b', 0.35 + p.a * 0.5);
    ctx.fillRect(x, y, p.k > 0.8 ? 2.5 : 1.4, p.k > 0.8 ? 2.5 : 1.4);
  }
  const sheen = -w * 0.5 + pass(t, 1) * w * 2;
  ctx.save();
  ctx.translate(sheen, 0);
  const g = ctx.createLinearGradient(0, 0, w * 0.18, 0);
  g.addColorStop(0, 'rgba(242,230,201,0)');
  g.addColorStop(0.5, 'rgba(242,230,201,0.16)');
  g.addColorStop(1, 'rgba(242,230,201,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w * 0.18, h);
  ctx.restore();
  ctx.strokeStyle = 'rgba(198,161,91,0.7)';
  ctx.lineWidth = 1;
  ctx.strokeRect(w * 0.05, h * 0.06, w * 0.9, h * 0.88);
  vignette(c, 0.62);
}

function gym(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#1a1212'],
    [1, '#0a0808'],
  ]);
  ctx.save();
  ctx.globalAlpha = 0.18;
  for (let i = -2; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#2a2424' : '#161212';
    ctx.beginPath();
    ctx.moveTo(i * w * 0.22, 0);
    ctx.lineTo(i * w * 0.22 + w * 0.1, 0);
    ctx.lineTo(i * w * 0.22 + w * 0.28, h);
    ctx.lineTo(i * w * 0.22 + w * 0.18, h);
    ctx.fill();
  }
  ctx.restore();
  const bx = w * (c.aspect === '9:16' ? 0.5 : 0.32);
  const by = h * 0.42;
  ctx.strokeStyle = '#8a8d92';
  ctx.lineWidth = Math.max(4, h * 0.012);
  ctx.beginPath();
  ctx.moveTo(bx - w * 0.16, by);
  ctx.lineTo(bx + w * 0.16, by);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#5c6066';
    const x = bx + side * w * 0.16;
    ctx.fillRect(x - w * 0.02, by - h * 0.045, w * 0.045, h * 0.09);
  }
  ctx.fillStyle = rgba('#ff4d2e', 0.85);
  ctx.fillRect(bx - 3, by - h * 0.02, 6, h * 0.04);
  for (const p of embers) {
    const y = wrap01(p.y - pass(t, 2) * (0.55 + p.v * 0.4)) * h;
    const x = w * (p.x + wave(t, 1, p.p) * 0.015);
    glow(ctx, x, y, 5 + p.r * 8, p.k > 0.6 ? '#ffb087' : '#ff4d2e', 0.45);
  }
  vignette(c, 0.55);
}

function chess(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#0c0c0c';
  ctx.fillRect(0, 0, w, h);
  const cols = 8;
  const rows = 6;
  const boardW = w * 0.5;
  const boardH = h * 0.62;
  const x0 = w * 0.08;
  const y0 = h * 0.16;
  const cw = boardW / cols;
  const ch = boardH / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#e8e4dc' : '#2a2622';
      ctx.fillRect(x0 + col * cw, y0 + r * ch, cw + 0.5, ch + 0.5);
    }
  }
  ctx.strokeStyle = '#b08968';
  ctx.lineWidth = 6;
  ctx.strokeRect(x0 - 6, y0 - 6, boardW + 12, boardH + 12);
  const slide = breathe(t);
  const px = x0 + cw * (1.5 + slide * 2);
  const py = y0 + ch * 2.5;
  ctx.fillStyle = '#c4a574';
  ctx.beginPath();
  ctx.arc(px, py - ch * 0.12, cw * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(px - cw * 0.12, py, cw * 0.24, ch * 0.28);
  glow(ctx, w * 0.75, h * 0.2, w * 0.2, '#b08968', 0.12);
  vignette(c, 0.45);
}

function lion(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#1a0c06'],
    [1, '#070301'],
  ]);
  const cx = w * (c.aspect === '9:16' ? 0.5 : 0.34);
  const cy = h * 0.48;
  const reach = Math.min(w, h) * 0.46;
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const wob = wave(t, 2, i * 0.4) * 0.22;
    const inner = reach * 0.18;
    const mid = reach * (0.45 + (i % 5) * 0.03);
    const outer = reach * (0.78 + (i % 3) * 0.08);
    ctx.strokeStyle = i % 4 === 0 ? '#ffd978' : '#e8a317';
    ctx.globalAlpha = 0.35 + (i % 5) * 0.08;
    ctx.lineWidth = i % 3 === 0 ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.quadraticCurveTo(
      cx + Math.cos(a + wob) * mid,
      cy + Math.sin(a + wob) * mid,
      cx + Math.cos(a + wob * 0.5) * outer,
      cy + Math.sin(a + wob * 0.5) * outer,
    );
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  glow(ctx, cx, cy, reach * 0.35, '#6b2e12', 0.7);
  ctx.fillStyle = '#140a04';
  ctx.beginPath();
  ctx.arc(cx, cy, reach * 0.16, 0, Math.PI * 2);
  ctx.fill();
  vignette(c, 0.5);
}

function drive(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#07090e'],
    [0.45, '#141b28'],
    [1, '#05060a'],
  ]);
  const hz = h * 0.46;
  for (let i = 0; i < 18; i++) {
    const y = hz - 30 - (i % 6) * 8;
    const x = wrap01(i / 18 - pass(t, 2)) * w;
    ctx.fillStyle = rgba(i % 4 === 0 ? '#e10600' : '#c5ced6', 0.7);
    ctx.fillRect(x, y, w * 0.08, 2);
  }
  ctx.fillStyle = '#0a0c10';
  ctx.beginPath();
  ctx.moveTo(w * 0.2, h);
  ctx.lineTo(w * 0.42, hz);
  ctx.lineTo(w * 0.58, hz);
  ctx.lineTo(w * 0.8, h);
  ctx.fill();
  ctx.strokeStyle = rgba('#f4f6f8', 0.7);
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 22]);
  ctx.lineDashOffset = -pass(t, 2) * 80;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, hz + 8);
  ctx.lineTo(w * 0.5, h);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(225,6,0,0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.9);
  ctx.lineTo(w, h * 0.9);
  ctx.stroke();
  vignette(c, 0.45);
}

function whiskey(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#120a07'],
    [1, '#2a160e'],
  ]);
  glow(ctx, w * 0.32, h * 0.55, w * 0.28, '#c47a2c', 0.35);
  const gx = w * (c.aspect === '9:16' ? 0.5 : 0.3);
  const gy = h * 0.58;
  const gw = Math.min(w, h) * 0.22;
  const gh = gw * 1.35;
  ctx.strokeStyle = 'rgba(240,196,138,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(gx - gw * 0.45, gy - gh * 0.5);
  ctx.lineTo(gx - gw * 0.55, gy + gh * 0.45);
  ctx.quadraticCurveTo(gx, gy + gh * 0.6, gx + gw * 0.55, gy + gh * 0.45);
  ctx.lineTo(gx + gw * 0.45, gy - gh * 0.5);
  ctx.stroke();
  ctx.fillStyle = rgba('#c47a2c', 0.45);
  ctx.beginPath();
  const ly = gy + wave(t, 1) * 4;
  ctx.moveTo(gx - gw * 0.5, ly);
  ctx.quadraticCurveTo(gx, ly - 8, gx + gw * 0.5, ly);
  ctx.lineTo(gx + gw * 0.52, gy + gh * 0.42);
  ctx.quadraticCurveTo(gx, gy + gh * 0.55, gx - gw * 0.52, gy + gh * 0.42);
  ctx.fill();
  for (const p of lounge) {
    const y = wrap01(p.y - pass(t, 1) * 0.6) * h * 0.6;
    const x = gx + wave(t, 1, p.p) * 30 + (p.x - 0.5) * gw;
    puff(ctx, x, y, 26 + p.r * 30, 16 + p.k * 16, '#f0c48a', 0.12);
  }
  vignette(c, 0.5);
}

function marble(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#0e0e10';
  ctx.fillRect(0, 0, w, h);
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    const gold = i % 2 === 0;
    ctx.strokeStyle = rgba(gold ? '#c6a15b' : '#d4c4a8', gold ? 0.55 : 0.25);
    ctx.lineWidth = gold ? 2 : 5;
    for (let x = 0; x <= w; x += 10) {
      const u = x / w;
      const y =
        h * (0.15 + i * 0.11) +
        Math.sin(u * Math.PI * 2 * (1.2 + i * 0.15) + phase(t) * Math.PI * 2 + i) * h * 0.04;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const sx = -w * 0.3 + pass(t, 1) * w * 1.6;
  glow(ctx, sx, h * 0.4, w * 0.18, '#f2e6c9', 0.2);
  vignette(c, 0.4);
}

function boxing(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#1a0c0e'],
    [1, '#070405'],
  ]);
  const spot = 0.85 + 0.15 * wave(t, 1);
  glow(ctx, w * 0.5, h * 0.28, Math.min(w, h) * 0.48 * spot, '#f2f2f2', 0.28);
  ctx.strokeStyle = rgba('#f4f4f4', 0.8);
  ctx.lineWidth = Math.max(3, h * 0.008);
  for (let i = 0; i < 3; i++) {
    const y = h * (0.34 + i * 0.07);
    ctx.beginPath();
    ctx.moveTo(w * 0.08, y);
    ctx.lineTo(w * 0.92, y + wave(t, 1, i) * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#c8102e';
  ctx.fillRect(0, h * 0.33, w * 0.015, h * 0.16);
  ctx.fillRect(w * 0.985, h * 0.33, w * 0.015, h * 0.16);
  for (const p of dust) {
    const y = wrap01(p.y - pass(t, 1) * 0.3) * h;
    ctx.fillStyle = rgba('#ffffff', 0.15 + p.a * 0.25);
    ctx.fillRect(w * p.x, y, 1.5, 1.5);
  }
  vignette(c, 0.55);
}

export const alphaPlates: Record<string, PlateRenderer> = {
  'alpha-black-gold-smoke': alphaSmoke,
  'gym-iron-ember': gym,
  'chess-luxury': chess,
  'lion-gold-mane': lion,
  'carbon-night-drive': drive,
  'whiskey-lounge-smoke': whiskey,
  'dark-marble-gold-vein': marble,
  'boxing-ring-spotlight': boxing,
};
