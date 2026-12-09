import type { PlateContext, PlateRenderer } from '../../types';
import {
  breathe,
  field,
  fillRoundRect,
  fillV,
  glow,
  grain,
  pass,
  rgba,
  traceHeart,
  vignette,
  wave,
  wrap01,
} from '../kit';


const hearts = field(16, 51);
const petals = field(22, 52);

function pastelHearts(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#f8e4ea'],
    [1, '#f4e1d2'],
  ]);
  for (const p of hearts) {
    const y = wrap01(p.y - pass(t, 1) * (0.35 + p.v * 0.4)) * h;
    const x = w * (p.x + wave(t, 1, p.p) * 0.03);
    const s = 10 + p.r * 28;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(wave(t, 1, p.p) * 0.4);
    ctx.fillStyle = rgba(p.k > 0.5 ? '#e8a0bf' : '#c96b8a', 0.35 + p.a * 0.4);
    traceHeart(ctx, 0, -s * 0.4, s);
    ctx.fill();
    ctx.restore();
  }
}

function romanceGrain(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  const drift = wave(t, 1) * 3;
  ctx.save();
  ctx.translate(drift, 0);
  fillV(c, [
    [0, '#efd8c8'],
    [0.6, '#e7d3c1'],
    [1, '#d9b5a4'],
  ]);
  glow(ctx, w * 0.7, h * 0.2, w * 0.4, '#f2c1b6', 0.55);
  ctx.fillStyle = 'rgba(140,74,58,0.18)';
  ctx.beginPath();
  ctx.ellipse(w * 0.32, h * 0.55, w * 0.12, h * 0.18, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  grain(c, 0.18, wave(t, 1) * 10);
  vignette(c, 0.35);
}

function bloom(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#fff5f8'],
    [1, '#fde8ef'],
  ]);
  glow(ctx, w * 0.3, h * 0.4, w * 0.3, '#a7d7c5', 0.35);
  glow(ctx, w * 0.7, h * 0.6, w * 0.25, '#f7c873', 0.3);
  for (const p of petals) {
    const y = wrap01(p.y + pass(t, 1) * (0.4 + p.v * 0.35)) * (h + 40) - 20;
    const x = w * (p.x + wave(t, 1, p.p) * 0.04);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.p + phaseTurns(t));
    ctx.fillStyle = rgba(p.k > 0.55 ? '#e89ab5' : '#f7c6d4', 0.55);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5 + p.r * 7, 10 + p.r * 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function phaseTurns(t: number): number {
  return ((t % 4) / 4) * Math.PI * 2;
}

function scrapbook(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#f3e6d0';
  ctx.fillRect(0, 0, w, h);
  grain(c, 0.06, 0);
  ctx.save();
  ctx.translate(w * 0.2, h * 0.3);
  ctx.rotate(-0.12);
  ctx.fillStyle = 'rgba(224,122,95,0.55)';
  ctx.fillRect(0, 0, w * 0.42, h * 0.035);
  ctx.restore();
  ctx.save();
  ctx.translate(w * 0.55, h * 0.62);
  ctx.rotate(0.08);
  ctx.fillStyle = 'rgba(129,178,154,0.5)';
  ctx.fillRect(0, 0, w * 0.28, h * 0.03);
  ctx.restore();
  const rock = wave(t, 1) * 0.04;
  ctx.save();
  ctx.translate(w * 0.58, h * 0.38);
  ctx.rotate(-0.08 + rock);
  fillRoundRect(ctx, 0, 0, w * 0.24, h * 0.28, 2, '#f7f3ea', '#2c2a29', 1);
  ctx.fillStyle = '#87a8a0';
  ctx.fillRect(6, 6, w * 0.24 - 12, h * 0.16);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(w * 0.08, 6);
  ctx.lineTo(w * 0.14, 6);
  ctx.lineTo(w * 0.11, h * 0.04);
  ctx.fill();
  ctx.restore();
}

function polaroid(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#e7e0d4';
  ctx.fillRect(0, 0, w, h);
  const lead = breathe(t);
  const cards = [
    { rot: -0.08, x: 0.22, y: 0.22, col: '#7eb8c9', z: lead < 0.5 ? 0 : 1 },
    { rot: 0.06, x: 0.4, y: 0.28, col: '#f2a65a', z: 2 },
    { rot: -0.02, x: 0.3, y: 0.2, col: '#d97b66', z: lead < 0.5 ? 1 : 0 },
  ].sort((a, b) => a.z - b.z);
  for (const card of cards) {
    ctx.save();
    ctx.translate(w * card.x, h * card.y);
    ctx.rotate(card.rot + wave(t, 1) * 0.02);
    const pw = w * 0.28;
    const ph = h * 0.36;
    ctx.fillStyle = '#f6f1e7';
    ctx.shadowColor = 'rgba(0,0,0,0.15)';
    ctx.shadowBlur = 16;
    ctx.fillRect(0, 0, pw, ph);
    ctx.shadowBlur = 0;
    ctx.fillStyle = card.col;
    ctx.fillRect(pw * 0.08, ph * 0.08, pw * 0.84, ph * 0.62);
    ctx.restore();
  }
}

export const romcomPlates: Record<string, PlateRenderer> = {
  'pastel-hearts-float': pastelHearts,
  'film-grain-romance': romanceGrain,
  'soft-bloom-petals': bloom,
  'scrapbook-washi': scrapbook,
  'polaroid-stack': polaroid,
};
