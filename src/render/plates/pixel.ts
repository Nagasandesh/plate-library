import type { PlateContext, PlateRenderer } from '../../types';
import { fillV, pass, rgba, vignette, wave, wrap01 } from '../kit';

const GLYPH: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '8': ['111', '101', '111', '101', '111'],
  H: ['101', '101', '111', '101', '101'],
  P: ['110', '101', '110', '100', '100'],
  S: ['111', '100', '111', '001', '111'],
  C: ['111', '100', '100', '100', '111'],
  O: ['111', '101', '101', '101', '111'],
  R: ['110', '101', '110', '101', '101'],
  E: ['111', '100', '110', '100', '111'],
  ' ': ['0', '0', '0', '0', '0'],
};

function pixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  scale: number,
  color: string,
): void {
  ctx.fillStyle = color;
  let cx = x;
  for (const ch of text) {
    const g = GLYPH[ch] ?? GLYPH[' '];
    for (let r = 0; r < g.length; r++) {
      for (let col = 0; col < g[r].length; col++) {
        if (g[r][col] === '1') ctx.fillRect(cx + col * scale, y + r * scale, scale, scale);
      }
    }
    cx += (g[0].length + 1) * scale;
  }
}

function parallax(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  const s = Math.max(4, Math.round(Math.min(w, h) / 90));
  fillV(c, [
    [0, '#241b4a'],
    [1, '#3a6ea5'],
  ]);
  ctx.fillStyle = '#e8c872';
  ctx.fillRect(w * 0.72, h * 0.12, s * 3, s * 3);
  ctx.fillStyle = '#f4f0e4';
  for (let i = 0; i < 4; i++) {
    const x = wrap01(i / 4 - pass(t, 1) * 0.25) * w;
    ctx.fillRect(x, h * 0.22, s * 4, s * 2);
    ctx.fillRect(x + s, h * 0.22 - s, s * 2, s);
  }
  const tile = s * 20;
  const shift = pass(t, 1) * tile;
  ctx.fillStyle = '#152038';
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w + s; x += s) {
    const u = ((x + shift) / tile) * Math.PI * 2;
    const peak = Math.abs(Math.sin(u)) * h * 0.16;
    ctx.lineTo(x, h * 0.62 - peak);
  }
  ctx.lineTo(w, h);
  ctx.fill();
  for (let i = 0; i < 8; i++) {
    const x = Math.round(wrap01(i / 8 - pass(t, 1)) * w);
    const ground = Math.round(h * 0.78);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(x + s * 2, ground - s * 3, s, s * 3);
    ctx.fillStyle = i % 2 ? '#2f8f45' : '#1e6b3a';
    for (let k = 0; k < 3; k++) {
      const top = ground - s * (5 + k * 3);
      const half = s * (4 - k);
      ctx.beginPath();
      ctx.moveTo(x + s * 2 - half, top + s * 3);
      ctx.lineTo(x + s * 2, top);
      ctx.lineTo(x + s * 2 + half, top + s * 3);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = '#2a1d12';
  ctx.fillRect(0, h * 0.78, w, h * 0.22);
  ctx.fillStyle = '#3e8c4a';
  for (let x = 0; x < w; x += s) {
    const bob = Math.round(wave(t, 2, x) * s);
    ctx.fillRect(x, h * 0.78 - s + bob, s, s);
  }
}

function sunset(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  const s = Math.max(4, Math.round(Math.min(w, h) / 80));
  const bands = ['#2b1055', '#5c2a6b', '#c44b4b', '#ff6b3d', '#f9c74f'];
  const bh = h / bands.length;
  bands.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, i * bh, w, bh + 1);
    if (i % 2 === Math.floor(pass(t, 1) * 2) % 2) {
      ctx.fillStyle = rgba('#000000', 0.08);
      for (let y = i * bh; y < (i + 1) * bh; y += s) {
        for (let x = (y / s) % 2 === 0 ? 0 : s; x < w; x += s * 2) ctx.fillRect(x, y, s, s);
      }
    }
  });
  ctx.fillStyle = '#f9c74f';
  const r = s * 7;
  const cx = w * 0.5;
  const cy = h * 0.62;
  for (let y = -r; y <= r; y += s) {
    const span = Math.sqrt(Math.max(0, r * r - y * y));
    ctx.fillRect(cx - span, cy + y, span * 2, s);
  }
  ctx.fillStyle = '#1b1b2f';
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
  const x = wrap01(0.2 - pass(t, 1) * 0.3) * w;
  ctx.fillRect(x, h * 0.62, s * 6, s * 3);
  ctx.fillRect(x + s, h * 0.62 - s * 2, s * 4, s * 2);
}

function crt(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#031806';
  ctx.fillRect(0, 0, w, h);
  const rows = ['SCORE  014280', 'READY', 'REC   04:00', 'CHANNEL  08', 'LOCK'];
  const size = Math.max(12, Math.round(h / 16));
  ctx.font = `${size}px ui-monospace, monospace`;
  ctx.textBaseline = 'top';
  const line = size * 1.6;
  const off = pass(t, 1) * line * rows.length;
  for (let i = -1; i < h / line + rows.length; i++) {
    const y = i * line - (off % (line * rows.length));
    const label = rows[(i + rows.length * 4) % rows.length];
    ctx.fillStyle = rgba('#39ff14', 0.8);
    ctx.fillText(label, w * 0.08, y);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
  const flick = 0.85 + 0.15 * wave(t, 3);
  ctx.fillStyle = rgba('#39ff14', 0.04 * flick);
  ctx.fillRect(0, 0, w, h);
  vignette(c, 0.65);
}

function hud(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#202040';
  ctx.fillRect(0, 0, w, h);
  const s = Math.max(3, Math.round(Math.min(w, h) / 100));
  ctx.strokeStyle = '#f0d060';
  ctx.lineWidth = s;
  ctx.strokeRect(s * 2, s * 2, w - s * 4, h - s * 4);
  pixelText(ctx, 'SCORE', w * 0.06, h * 0.08, s, '#f0d060');
  pixelText(ctx, '014280', w * 0.06, h * 0.08 + s * 7, s, '#ffffff');
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#ff4d6d';
    const x = w * 0.06 + i * s * 8;
    const y = h * 0.28;
    ctx.fillRect(x, y, s * 2, s * 2);
    ctx.fillRect(x + s * 3, y, s * 2, s * 2);
    ctx.fillRect(x + s, y + s * 2, s * 3, s * 2);
    ctx.fillRect(x + s * 1.5, y + s * 4, s * 2, s);
  }
  const bw = w * 0.28;
  const bh = s * 3;
  const bx = w * 0.06;
  const by = h * 0.48;
  ctx.fillStyle = '#101028';
  ctx.fillRect(bx, by, bw, bh);
  const fill = 0.35 + 0.5 * (0.5 + 0.5 * wave(t, 1));
  ctx.fillStyle = '#7dffb3';
  ctx.fillRect(bx, by, bw * fill, bh);
  pixelText(ctx, 'HP', bx, by + bh + s * 2, s, '#7dffb3');
}

function dungeon(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  const s = Math.max(6, Math.round(Math.min(w, h) / 48));
  ctx.fillStyle = '#1a120c';
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += s) {
    for (let x = 0; x < w; x += s) {
      const brick = ((x / s) | 0) + (((y / s) | 0) % 2 === 0 ? 0 : 0.5);
      ctx.fillStyle = brick % 2 < 1 ? '#3a2a22' : '#2a1d16';
      ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
    }
  }
  const fx = w * (c.aspect === '9:16' ? 0.5 : 0.3);
  const fy = h * 0.42;
  const flick = 0.75 + 0.25 * wave(t, 5) * wave(t, 3);
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(fx - s, fy, s * 2, s * 6);
  ctx.fillStyle = '#ff8c32';
  ctx.fillRect(fx - s * 1.5, fy - s * 3, s * 3, s * 3);
  ctx.fillStyle = '#ffd0a1';
  ctx.fillRect(fx - s * 0.5, fy - s * 2, s, s * 2);
  const g = ctx.createRadialGradient(fx, fy, 10, fx, fy, Math.min(w, h) * 0.45);
  g.addColorStop(0, rgba('#ff8c32', 0.35 * flick));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  vignette(c, 0.45);
}

export const pixelPlates: Record<string, PlateRenderer> = {
  'pixel-8bit-parallax': parallax,
  'pixel-16bit-sunset': sunset,
  'crt-scanline-terminal': crt,
  'retro-game-hud': hud,
  'pixel-torch-dungeon': dungeon,
};
