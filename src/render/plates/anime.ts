import type { PlateContext, PlateRenderer } from '../../types';
import { field, fillV, glow, pass, phase, rgba, vignette, wave, wrap01 } from '../kit';

const petals = field(18, 71);
const rain = field(50, 72);

function speedLines(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#f7f4ef';
  ctx.fillRect(0, 0, w, h);
  const ox = w * (c.aspect === '9:16' ? 0.5 : 0.72);
  const oy = h * 0.42;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.rotate(phase(t) * Math.PI * 2);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    ctx.strokeStyle = i % 7 === 0 ? '#ff3355' : '#161616';
    ctx.lineWidth = i % 5 === 0 ? 4 : 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 30, Math.sin(a) * 30);
    ctx.lineTo(Math.cos(a) * Math.max(w, h), Math.sin(a) * Math.max(w, h));
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#f7f4ef';
  ctx.beginPath();
  ctx.arc(ox, oy, Math.min(w, h) * 0.08, 0, Math.PI * 2);
  ctx.fill();
}

function sakura(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#d5e4f4'],
    [1, '#fff5f7'],
  ]);
  ctx.strokeStyle = '#3d4a3a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(w * 0.05, h * 0.05);
  ctx.quadraticCurveTo(w * 0.3, h * 0.1, w * 0.55, h * 0.22);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.4, h * 0.16);
  ctx.quadraticCurveTo(w * 0.5, h * 0.28, w * 0.46, h * 0.4);
  ctx.stroke();
  for (const p of petals) {
    const y = wrap01(p.y + pass(t, 1) * (0.45 + p.v * 0.4)) * (h + 30) - 15;
    const x = w * (p.x + wave(t, 1, p.p) * 0.05);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.p + phase(t) * Math.PI * 2);
    ctx.fillStyle = rgba(p.k > 0.5 ? '#e89ab5' : '#f6c9d6', 0.8);
    ctx.beginPath();
    ctx.ellipse(0, 0, 4 + p.r * 4, 7 + p.r * 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function sunsetCity(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#ffb08a'],
    [0.45, '#ff7a59'],
    [1, '#2c2140'],
  ]);
  ctx.fillStyle = '#ffd29d';
  ctx.beginPath();
  ctx.arc(w * 0.62, h * 0.42, Math.min(w, h) * 0.12, 0, Math.PI * 2);
  ctx.fill();
  const base = h * 0.78;
  const buildings = [0.08, 0.18, 0.12, 0.22, 0.1, 0.16, 0.2, 0.11, 0.15];
  let x = 0;
  buildings.forEach((bw, i) => {
    const width = bw * w * 0.55;
    const bh = h * (0.18 + ((i * 3) % 5) * 0.06);
    ctx.fillStyle = '#2c2140';
    ctx.fillRect(x, base - bh, width, bh + 4);
    if (i % 2 === 0) {
      ctx.fillRect(x + width * 0.4, base - bh - h * 0.04, 3, h * 0.04);
    }
    ctx.fillStyle = '#f2e2c4';
    for (let wy = base - bh + 8; wy < base - 8; wy += 12) {
      if ((i + wy) % 3 === 0) ctx.fillRect(x + 6, wy, 3, 5);
    }
    x += width - 1;
  });
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const cx = wrap01(0.1 - pass(t, 1) * 0.25) * w;
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.22, w * 0.08, h * 0.03, 0, 0, Math.PI * 2);
  ctx.fill();
}

function screentone(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(0, 0, w, h);
  const step = Math.max(7, Math.round(Math.min(w, h) / 70));
  const shift = pass(t, 1) * step;
  ctx.fillStyle = 'rgba(26,26,26,0.45)';
  for (let y = h * 0.15; y < h * 0.7; y += step) {
    for (let x = w * 0.08 + ((y / step) % 2) * 2; x < w * 0.55; x += step) {
      ctx.beginPath();
      ctx.arc(x + shift, y, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 8;
  ctx.strokeRect(w * 0.05, h * 0.06, w * 0.9, h * 0.88);
  ctx.fillStyle = '#e23d3d';
  ctx.beginPath();
  const bx = w * 0.62;
  const by = h * 0.3;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 28 : 50;
    const px = bx + Math.cos(a) * r;
    const py = by + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function impact(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, w, h);
  const cx = w * 0.5;
  const cy = h * 0.42;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(wave(t, 1) * 0.08);
  const unit = Math.min(w, h) * 0.12;
  for (let ring = 0; ring < 3; ring++) {
    ctx.fillStyle = ring === 1 ? '#ffe14a' : ring === 2 ? '#ff2a2a' : '#f5f1e6';
    ctx.beginPath();
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = unit * (0.7 + ring * 0.85) * (i % 2 ? 0.42 : 1);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  const flash = Math.pow(Math.max(0, Math.cos(phase(t) * Math.PI * 2)), 12);
  ctx.fillStyle = rgba('#ffffff', flash * 0.85);
  ctx.fillRect(0, 0, w, h);
}

function neonRain(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#12183a'],
    [1, '#070914'],
  ]);
  ctx.fillStyle = '#0b1026';
  const base = h * 0.72;
  for (let i = 0; i < 7; i++) {
    const bw = w * (0.1 + (i % 3) * 0.03);
    const bh = h * (0.2 + (i % 4) * 0.06);
    ctx.fillRect(i * bw * 0.95, base - bh, bw, bh);
  }
  glow(ctx, w * 0.28, h * 0.48, 50, '#ff2bd6', 0.8);
  glow(ctx, w * 0.62, h * 0.42, 40, '#21e6ff', 0.75);
  ctx.fillStyle = '#ff2bd6';
  ctx.fillRect(w * 0.22, h * 0.46, w * 0.1, h * 0.05);
  ctx.fillStyle = '#21e6ff';
  ctx.fillRect(w * 0.56, h * 0.4, w * 0.08, h * 0.06);
  ctx.strokeStyle = 'rgba(201,212,238,0.45)';
  ctx.lineWidth = 1;
  for (const p of rain) {
    const y = wrap01(p.y + pass(t, 2) * (0.6 + p.v * 0.4)) * h;
    const x = w * p.x;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2, y + 10 + p.r * 8);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(20,28,50,0.55)';
  ctx.fillRect(0, base, w, h - base);
  vignette(c, 0.4);
}

export const animePlates: Record<string, PlateRenderer> = {
  'anime-speed-lines': speedLines,
  'sakura-petal-drift': sakura,
  'anime-sunset-city': sunsetCity,
  'manga-screentone': screentone,
  'anime-impact-burst': impact,
  'anime-neon-rain': neonRain,
};
