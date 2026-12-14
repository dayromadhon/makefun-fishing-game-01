// Procedural fish portraits: every species is drawn from its body plan (length, depth,
// tail shape, pattern, palette) so a snapper never looks like a mullet. Used for the
// leaping fight fish, the catch card, the creel, the log and the shop orders.
import { clamp } from './random.js';

export function drawFish(ctx, sp, x, y, len, flip = 1, t = 0, opts = {}) {
  const [ratio, depthRatio] = sp.body;
  const h = len * depthRatio * 0.62;
  const wag = Math.sin(t * 9 + (opts.phase || 0)) * (opts.wag ?? 0.10);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.rotate((opts.tilt || 0) + wag * 0.25);
  if (opts.shadow) { ctx.globalAlpha = 0.34; }
  const [main, dark, belly] = sp.colors;
  const bodyGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  bodyGrad.addColorStop(0, dark);
  bodyGrad.addColorStop(0.45, main);
  bodyGrad.addColorStop(1, belly);

  if (sp.tail === 'ray') { drawRay(ctx, sp, len, h, bodyGrad, wag); ctx.restore(); return; }

  // Tail first, behind the body, wagging against the swim cycle.
  ctx.save();
  ctx.translate(-len * 0.42, 0);
  ctx.rotate(wag);
  ctx.fillStyle = dark;
  ctx.beginPath();
  if (sp.tail === 'fork') {
    ctx.moveTo(0, 0); ctx.lineTo(-len * 0.24, -h * 0.62); ctx.lineTo(-len * 0.15, 0);
    ctx.lineTo(-len * 0.24, h * 0.62); ctx.closePath();
  } else if (sp.tail === 'fan') {
    ctx.moveTo(0, -h * 0.16); ctx.quadraticCurveTo(-len * 0.26, -h * 0.55, -len * 0.24, 0);
    ctx.quadraticCurveTo(-len * 0.26, h * 0.55, 0, h * 0.16); ctx.closePath();
  } else if (sp.tail === 'eel') {
    ctx.moveTo(0, -h * 0.3); ctx.quadraticCurveTo(-len * 0.34, -h * 0.1, -len * 0.42, h * 0.12);
    ctx.quadraticCurveTo(-len * 0.2, h * 0.34, 0, h * 0.3); ctx.closePath();
  } else { // round
    ctx.ellipse(-len * 0.13, 0, len * 0.15, h * 0.52, 0, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();

  // Dorsal fin.
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -h * (sp.id === 'arwana' ? 0.95 : 0.78), len * 0.2, -h * 0.4);
  ctx.quadraticCurveTo(0, -h * 0.3, -len * 0.18, -h * 0.42);
  ctx.fill();

  // Body: pointed snout, deep shoulder, tapered peduncle.
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.bezierCurveTo(len * 0.34, -h * 0.52, len * 0.05, -h * 0.56, -len * 0.22, -h * 0.4);
  ctx.bezierCurveTo(-len * 0.38, -h * 0.3, -len * 0.46, -h * 0.14, -len * 0.46, 0);
  ctx.bezierCurveTo(-len * 0.46, h * 0.14, -len * 0.38, h * 0.3, -len * 0.22, h * 0.4);
  ctx.bezierCurveTo(len * 0.05, h * 0.56, len * 0.34, h * 0.52, len * 0.5, 0);
  ctx.closePath();
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.save();
  ctx.clip();
  drawPattern(ctx, sp, len, h, dark, belly);
  // Scale sheen arcs.
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = Math.max(1, len * 0.006);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(len * (0.22 - i * 0.13), 0, h * 0.42, -1.1, 1.1);
    ctx.stroke();
  }
  ctx.restore();

  // Pectoral fin, gill curve, eye, mouth. Catfish get whiskers; the dragon gets horns.
  ctx.fillStyle = dark;
  ctx.save();
  ctx.translate(len * 0.16, h * 0.18);
  ctx.rotate(0.7 + wag * 0.6);
  ctx.beginPath(); ctx.ellipse(0, h * 0.16, len * 0.045, h * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = Math.max(1.2, len * 0.008);
  ctx.beginPath(); ctx.arc(len * 0.3, 0, h * 0.4, -1.15, 1.15); ctx.stroke();
  if (sp.id === 'lele' || sp.id === 'naga') {
    ctx.strokeStyle = dark; ctx.lineWidth = Math.max(1.4, len * 0.01);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, s * h * 0.1);
      ctx.quadraticCurveTo(len * 0.66, s * h * 0.3, len * 0.72, s * h * 0.52);
      ctx.stroke();
    }
  }
  if (sp.id === 'naga') {
    ctx.fillStyle = '#e8d9a0';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.34, s * h * 0.3);
      ctx.lineTo(len * 0.2, s * h * 0.72);
      ctx.lineTo(len * 0.42, s * h * 0.44);
      ctx.closePath(); ctx.fill();
    }
  }
  const eyeR = clamp(len * 0.035, 2, 9);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.16, eyeR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202b';
  ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.16, eyeR * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,43,0.55)';
  ctx.lineWidth = Math.max(1.2, len * 0.008);
  ctx.beginPath(); ctx.arc(len * 0.47, h * 0.08, len * 0.035, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function drawPattern(ctx, sp, len, h, dark, belly) {
  if (sp.pattern === 'stripe') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 3; i++) ctx.fillRect(-len * 0.4, -h * (0.28 - i * 0.24), len * 0.82, h * 0.09);
  } else if (sp.pattern === 'band') {
    ctx.fillStyle = dark; ctx.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(len * (0.24 - i * 0.17), 0); ctx.rotate(0.18);
      ctx.fillRect(-len * 0.028, -h * 0.55, len * 0.056, h * 1.1); ctx.restore();
    }
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'spot') {
    ctx.fillStyle = belly; ctx.globalAlpha = 0.8;
    const spots = [[0.24, -0.2], [0.05, 0.12], [-0.12, -0.26], [-0.26, 0.08], [0.14, 0.3], [-0.34, -0.12]];
    for (const [sx, sy] of spots) {
      ctx.beginPath(); ctx.arc(len * sx, h * sy, len * 0.028, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'glow') {
    ctx.fillStyle = 'rgba(190,255,240,0.9)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(len * (0.3 - i * 0.13), Math.sin(i * 1.7) * h * 0.22, len * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, len * 0.55);
    g.addColorStop(0, 'rgba(160,255,230,0.20)'); g.addColorStop(1, 'rgba(160,255,230,0)');
    ctx.fillStyle = g; ctx.fillRect(-len * 0.55, -h, len * 1.1, h * 2);
  }
}

function drawRay(ctx, sp, len, h, grad, wag) {
  const flap = Math.sin(wag * 6) * h * 0.18;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.42, 0);
  ctx.bezierCurveTo(len * 0.1, -h * 1.5 - flap, -len * 0.3, -h * 1.25, -len * 0.34, -h * 0.2);
  ctx.bezierCurveTo(-len * 0.36, h * 0.2, -len * 0.3, h * 1.25, len * 0.1, h * 1.5 + flap);
  ctx.bezierCurveTo(len * 0.28, h * 0.6, len * 0.4, h * 0.25, len * 0.42, 0);
  ctx.fill();
  ctx.strokeStyle = sp.colors[1]; ctx.lineWidth = Math.max(2, len * 0.012);
  ctx.beginPath();
  ctx.moveTo(-len * 0.3, 0);
  ctx.quadraticCurveTo(-len * 0.7, wag * len * 0.4, -len * 0.95, wag * len * 0.7);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [sx, sy] of [[0.15, -0.5], [-0.05, 0.4], [0.25, 0.25], [-0.18, -0.3]]) {
    ctx.beginPath(); ctx.arc(len * sx, h * sy * 1.6, len * 0.03, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#14202b';
  ctx.beginPath(); ctx.arc(len * 0.32, -h * 0.22, clamp(len * 0.03, 2, 8), 0, Math.PI * 2); ctx.fill();
}

export function rarityStars(rarity) { return '★'.repeat(rarity) + '☆'.repeat(5 - rarity); }
