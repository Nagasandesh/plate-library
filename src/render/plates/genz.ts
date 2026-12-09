import type { PlateContext, PlateRenderer } from '../../types';
import {
  breathe,
  field,
  fillRoundRect,
  glow,
  hop,
  mulberry32,
  pass,
  traceHeart,
  traceStar,
  vignette,
  wave,
  wrap01,
} from '../kit';

const mesh = field(5, 41);

function y2k(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#e7eef5');
  g.addColorStop(0.5, '#c5d0dc');
  g.addColorStop(1, '#f3d5e6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const orbs = [
    [0.28, 0.4, 0.16, '#ffffff'],
    [0.62, 0.32, 0.12, '#ffd0e6'],
    [0.48, 0.62, 0.1, '#c6fbff'],
  ] as const;
  for (let i = 0; i < orbs.length; i++) {
    const [ox, oy, or, col] = orbs[i];
    const x = w * (ox + wave(t, 1, i) * 0.03);
    const y = h * (oy + wave(t, 1, i + 1) * 0.03);
    const r = Math.min(w, h) * or;
    const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, col);
    grad.addColorStop(1, '#8ea0b0');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 8; i++) {
    const x = w * (0.1 + (i * 0.11) % 0.8);
    const y = h * (0.15 + ((i * 0.17) % 0.7)) + wave(t, 1, i) * 6;
    ctx.fillStyle = i % 2 ? '#ff4fa3' : '#5ce1ff';
    traceStar(ctx, x, y, 7 + (i % 3) * 3, 2.5, 4);
    ctx.fill();
  }
  const band = -w * 0.4 + pass(t, 1) * w * 1.8;
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(band, 0, w * 0.08, h);
}

function glitch(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#0d0d0d';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#f5f5f0';
  ctx.fillRect(w * 0.12, h * 0.22, w * 0.5, h * 0.08);
  ctx.fillStyle = '#ff2a6d';
  ctx.fillRect(w * 0.18, h * 0.4, w * 0.36, h * 0.05);
  ctx.fillStyle = '#05d9e8';
  ctx.fillRect(w * 0.28, h * 0.52, w * 0.42, h * 0.04);
  const step = Math.floor(pass(t, 1) * 12);
  const rnd = mulberry32(200 + step);
  const slices = 8;
  for (let i = 0; i < slices; i++) {
    if (rnd() < 0.45) continue;
    const sy = Math.floor((i / slices) * h);
    const sh = Math.max(4, Math.floor(h / slices));
    const dx = (rnd() - 0.5) * w * 0.08;
    ctx.drawImage(c.ctx.canvas, 0, sy, w, sh, dx, sy, w, sh);
  }
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(255,42,109,0.25)';
  ctx.fillRect(4, 0, w, h);
  ctx.fillStyle = 'rgba(5,217,232,0.2)';
  ctx.fillRect(-4, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
  vignette(c, 0.35);
}

function stickers(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#fff6fb';
  ctx.fillRect(0, 0, w, h);
  const items = [
    { x: 0.18, y: 0.2, k: 'star', col: '#ffe14a' },
    { x: 0.72, y: 0.18, k: 'heart', col: '#ff4f8b' },
    { x: 0.3, y: 0.62, k: 'card', col: '#5ce1ff' },
    { x: 0.68, y: 0.55, k: 'star', col: '#7c5cff' },
    { x: 0.5, y: 0.34, k: 'heart', col: '#ff4f8b' },
    { x: 0.16, y: 0.78, k: 'card', col: '#ffe14a' },
  ];
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const x = w * it.x + wave(t, 1, i) * 8;
    const y = h * it.y + wave(t, 1, i + 1) * 8;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(wave(t, 1, i) * 0.12);
    if (it.k === 'star') {
      ctx.fillStyle = it.col;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 4;
      traceStar(ctx, 0, 0, 22, 9, 5);
      ctx.fill();
      ctx.stroke();
    } else if (it.k === 'heart') {
      ctx.fillStyle = it.col;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      traceHeart(ctx, 0, -10, 28);
      ctx.fill();
      ctx.stroke();
    } else {
      fillRoundRect(ctx, -28, -18, 56, 36, 8, it.col, '#fff', 3);
    }
    ctx.restore();
  }
}

function neonMesh(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#14081f';
  ctx.fillRect(0, 0, w, h);
  const cols = ['#ff2bd6', '#7c5cff', '#21e6ff', '#ff7ad9'];
  mesh.forEach((p, i) => {
    const o = { x: wave(t, 1, p.p), y: wave(t, 1, p.p + 1) };
    glow(ctx, w * (0.2 + p.x * 0.6 + o.x * 0.06), h * (0.2 + p.y * 0.6 + o.y * 0.06), Math.min(w, h) * 0.42, cols[i % cols.length], 0.55);
  });
  vignette(c, 0.35);
}

function meme(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, w, h);
  const pulse = 1 + hop(t, 2) * 0.03;
  const bw = w * 0.78 * pulse;
  const bh = h * 0.62 * pulse;
  const x = (w - bw) / 2;
  const y = h * 0.16;
  ctx.fillStyle = '#f4f4f4';
  ctx.fillRect(x, y, bw, bh);
  ctx.fillStyle = '#111';
  ctx.fillRect(x, y, bw, bh * 0.16);
  ctx.fillRect(x, y + bh * 0.84, bw, bh * 0.16);
  ctx.fillStyle = '#ffe14a';
  ctx.fillRect(x + bw * 0.12, y + bh * 0.06, bw * 0.35, bh * 0.045);
  ctx.fillStyle = '#ff3b30';
  ctx.fillRect(x + bw * 0.18, y + bh * 0.9, bw * 0.5, bh * 0.04);
}

function vapor(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#2b1055');
  sky.addColorStop(0.45, '#ff71ce');
  sky.addColorStop(1, '#1b0b3a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const sunY = h * 0.4;
  const sunR = Math.min(w, h) * 0.18;
  ctx.fillStyle = '#ffb15a';
  ctx.beginPath();
  ctx.arc(w * 0.5, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b1055';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(w * 0.5 - sunR, sunY - sunR * 0.1 + i * sunR * 0.22, sunR * 2, 3 + i);
  }
  const hz = h * 0.58;
  ctx.strokeStyle = 'rgba(1,205,254,0.75)';
  ctx.lineWidth = 1.5;
  const vp = w / 2;
  for (let k = -8; k <= 8; k++) {
    ctx.beginPath();
    ctx.moveTo(vp, hz);
    ctx.lineTo(vp + k * w * 0.2, h);
    ctx.stroke();
  }
  for (let j = 0; j < 8; j++) {
    const z = wrap01(j / 8 + pass(t, 1));
    const y = hz + (h - hz) * (0.05 + z * z);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

function brat(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#8ace00';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#111';
  const blocks = [
    [0.12, 0.16, 0.46, 0.08],
    [0.18, 0.3, 0.3, 0.07],
    [0.12, 0.44, 0.55, 0.09],
    [0.22, 0.6, 0.22, 0.06],
  ];
  for (const b of blocks) ctx.fillRect(w * b[0], h * b[1], w * b[2], h * b[3]);
  const slide = breathe(t);
  ctx.fillRect(w * (0.15 + slide * 0.25), h * 0.74, w * 0.28, h * 0.055);
}

export const genzPlates: Record<string, PlateRenderer> = {
  'y2k-chrome': y2k,
  'rgb-glitch': glitch,
  'sticker-collage': stickers,
  'neon-mesh-gradient': neonMesh,
  'meme-caption-frames': meme,
  'vaporwave-sunset-grid': vapor,
  'brat-lime-blocks': brat,
};
