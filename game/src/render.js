// The painted world: sky by watch of day, layered islands, living water, and the
// bagan itself — bamboo stilts, a hut, hanging lamps and the angler. Spot props
// change with where you fish: pier, reef, mangrove roots, or the deep platform.
import { TIMES } from './config.js';
import { drawFish } from './fishart.js';
import { clamp, lerp } from './random.js';

export const W = 1280, H = 720;
export const WATER_Y = 452;
export const ROD_TIP = { x: 438, y: 246 };

export function drawWorld(ctx, view) {
  const time = TIMES[view.timeIdx];
  drawSky(ctx, time, view.t);
  drawIslands(ctx, time, view.t);
  drawWater(ctx, time, view);
  drawSpotProps(ctx, view);
  drawShadows(ctx, view);
  drawBagan(ctx, view);
  if (view.aimX != null) drawAim(ctx, view);
  if (view.bobber) drawLineAndBobber(ctx, view);
  if (view.fightFish) drawFightFish(ctx, view);
  drawParticles(ctx, view.particles || []);
  if (view.timeIdx === 3) drawLampGlow(ctx, view.t);
}

function drawSky(ctx, time, t) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, time.sky[0]); g.addColorStop(0.62, time.sky[1]); g.addColorStop(1, time.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER_Y + 2);
  if (time.sun >= 0) {
    const sx = 980, sy = lerp(WATER_Y - 40, 110, time.sun);
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 240);
    glow.addColorStop(0, 'rgba(255,226,160,0.85)'); glow.addColorStop(1, 'rgba(255,226,160,0)');
    ctx.fillStyle = glow; ctx.fillRect(sx - 240, sy - 240, 480, 480);
    ctx.fillStyle = '#ffe9b8';
    ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#f4ecd2';
    ctx.beginPath(); ctx.arc(1010, 104, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = time.sky[0];
    ctx.beginPath(); ctx.arc(1024, 96, 23, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173.3) % W, y = (i * 97.7) % 300;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.4 + i));
      ctx.globalAlpha = tw * 0.8;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // Drifting cloud bands, tinted by the watch.
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 260 + t * (6 + i * 2)) % (W + 320)) - 160;
    const cy = 56 + (i % 4) * 52;
    cloud(ctx, cx, cy, 90 + (i % 3) * 36);
  }
  // Birds at dawn and dusk.
  if (time.id === 'fajar' || time.id === 'senja') {
    ctx.strokeStyle = 'rgba(30,30,50,0.7)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) {
      const bx = ((t * 26 + i * 150) % (W + 120)) - 60;
      const by = 120 + i * 26 + Math.sin(t * 2 + i) * 6;
      const flap = Math.sin(t * 7 + i * 1.6) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }
}
function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, s, s * 0.24, 0, 0, Math.PI * 2);
  ctx.ellipse(x - s * 0.5, y + s * 0.08, s * 0.62, s * 0.18, 0, 0, Math.PI * 2);
  ctx.ellipse(x + s * 0.52, y + s * 0.06, s * 0.66, s * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawIslands(ctx, time, t) {
  ctx.fillStyle = 'rgba(24,44,66,0.55)';
  ridge(ctx, [[0, 420], [180, 356], [360, 402], [560, 338], [760, 398], [980, 352], [1280, 408]], WATER_Y);
  ctx.fillStyle = 'rgba(16,34,52,0.78)';
  ridge(ctx, [[0, 446], [240, 402], [470, 438], [720, 396], [960, 440], [1280, 414]], WATER_Y);
  // A far lighthouse blinking on the right headland.
  const blink = (Math.sin(t * 1.8) > 0.55) ? 1 : 0.12;
  ctx.fillStyle = '#e8e2d2'; ctx.fillRect(1168, 372, 12, 44);
  ctx.fillStyle = '#b8452f'; ctx.fillRect(1168, 386, 12, 8); ctx.fillRect(1166, 364, 16, 9);
  ctx.fillStyle = `rgba(255,240,180,${blink})`;
  ctx.beginPath(); ctx.arc(1174, 368, 6, 0, Math.PI * 2); ctx.fill();
}
function ridge(ctx, pts, base) {
  ctx.beginPath(); ctx.moveTo(0, base);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(W, base); ctx.closePath(); ctx.fill();
}

function drawWater(ctx, time, view) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, time.water[0]); g.addColorStop(1, time.water[1]);
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // Sun/moon glitter path.
  const gx = time.sun >= 0 ? 980 : 1010;
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 5.6;
    const spread = 26 + i * 4.4;
    const x = gx + Math.sin(view.t * 2.2 + i * 1.7) * spread * 0.5 + ((i * 61) % 41) - 20;
    ctx.strokeStyle = `rgba(255,224,160,${0.34 - i * 0.005})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x - spread * 0.32, y); ctx.lineTo(x + spread * 0.32, y); ctx.stroke();
  }
  // Wavelets.
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.6;
  for (let row = 0; row < 9; row++) {
    const y = WATER_Y + 18 + row * 29;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x * 0.02 + view.t * 1.7 + row * 1.3) * 2.6;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(0, WATER_Y, W, 2);
}

function drawSpotProps(ctx, view) {
  const spot = view.spotIdx;
  if (spot === 1) { // reef: coral heads under the surface, right side
    for (let i = 0; i < 6; i++) {
      const x = 700 + i * 88, y = 640 + (i % 3) * 22;
      coral(ctx, x, y, 30 + (i % 3) * 9, ['#e2795b', '#d95f8e', '#e8a24b'][i % 3]);
    }
  } else if (spot === 2) { // mangrove roots + canopy fringe
    ctx.strokeStyle = 'rgba(52,40,30,0.9)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const x = 1080 + i * 44;
      ctx.beginPath(); ctx.moveTo(x, 300); ctx.quadraticCurveTo(x - 18, 430, x - 34, 560); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, 330); ctx.quadraticCurveTo(x + 22, 440, x + 30, 540); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(34,84,52,0.92)';
    for (let i = 0; i < 8; i++) cloud(ctx, 1060 + i * 34, 268 + (i % 3) * 22, 62);
  } else if (spot === 0) { // pier posts and a moored canoe
    ctx.fillStyle = '#5a4632';
    for (const x of [560, 700, 840]) ctx.fillRect(x, WATER_Y + 6, 12, 120);
    ctx.fillStyle = '#7a5c3e'; ctx.fillRect(530, WATER_Y - 4, 380, 10);
    canoe(ctx, 880, WATER_Y + 66 + Math.sin(view.t * 1.6) * 3, view.t);
  } else { // deep bagan: extra lamp posts out on the water
    for (const x of [760, 1010]) {
      ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(x, 620); ctx.lineTo(x, WATER_Y - 58); ctx.stroke();
      lamp(ctx, x, WATER_Y - 70, view.t, view.timeIdx === 3 ? 1 : 0.45);
    }
  }
}
function coral(ctx, x, y, s, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.globalAlpha = 0.75;
  for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) {
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.sin(a) * s * 0.6, y - s * 0.6, x + Math.sin(a) * s, y - s);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function canoe(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.6) * 0.02);
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.moveTo(-95, 0); ctx.quadraticCurveTo(0, 30, 95, 0); ctx.lineTo(76, -12); ctx.lineTo(-76, -12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a87444'; ctx.fillRect(-76, -14, 152, 5);
  ctx.strokeStyle = '#6e4a2a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(30, -12); ctx.lineTo(74, 16); ctx.stroke();
  ctx.restore();
}

function drawShadows(ctx, view) {
  for (const s of view.shadows || []) {
    drawFish(ctx, s.sp, s.x, s.y, s.len, s.flip, view.t, { shadow: true, wag: 0.16, phase: s.phase });
  }
}

function drawBagan(ctx, view) {
  const t = view.t;
  // Stilts into the water with reflections.
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  for (const x of [66, 150, 238, 322]) {
    ctx.beginPath(); ctx.moveTo(x, 404); ctx.lineTo(x - 14, 640); ctx.stroke();
    ctx.strokeStyle = 'rgba(74,56,38,0.35)';
    ctx.beginPath(); ctx.moveTo(x - 14, 640); ctx.lineTo(x - 20, 700); ctx.stroke();
    ctx.strokeStyle = '#4a3826';
  }
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(60, 520); ctx.lineTo(330, 470); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(60, 470); ctx.lineTo(330, 540); ctx.stroke();
  // Deck planks.
  ctx.fillStyle = '#8a6844'; ctx.fillRect(36, 392, 330, 16);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 52; x < 366; x += 26) ctx.fillRect(x, 392, 2, 16);
  // Hut with thatched roof.
  ctx.fillStyle = '#6e5136'; ctx.fillRect(58, 292, 128, 102);
  ctx.fillStyle = '#7d5f3f';
  for (let y = 306; y < 392; y += 16) ctx.fillRect(58, y, 128, 3);
  ctx.fillStyle = '#a8842f';
  ctx.beginPath();
  ctx.moveTo(38, 298); ctx.lineTo(122, 238); ctx.lineTo(206, 298); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,20,0.55)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(52 + i * 4, 292 - i * 2); ctx.lineTo(122, 244 + i * 3); ctx.lineTo(192 - i * 4, 292 - i * 2); ctx.stroke();
  }
  // Warm window.
  const winGlow = view.timeIdx === 3 || view.timeIdx === 2 ? 0.95 : 0.4;
  ctx.fillStyle = `rgba(255,196,96,${winGlow})`; ctx.fillRect(96, 322, 44, 40);
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 4; ctx.strokeRect(96, 322, 44, 40);
  ctx.beginPath(); ctx.moveTo(118, 322); ctx.lineTo(118, 362); ctx.stroke();
  // Hanging lamps along the deck edge — the bagan's famous light.
  for (const x of [216, 268, 322, 358]) lamp(ctx, x, 372 + Math.sin(t * 1.8 + x) * 2, t, view.timeIdx === 3 ? 1 : 0.55);
  ctx.strokeStyle = 'rgba(40,28,18,0.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(200, 356); ctx.quadraticCurveTo(290, 382, 366, 354); ctx.stroke();
  // Creel basket + bucket on deck.
  ctx.fillStyle = '#b08a4f';
  ctx.beginPath(); ctx.moveTo(196, 392); ctx.lineTo(204, 362); ctx.lineTo(238, 362); ctx.lineTo(246, 392); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,30,0.6)'; ctx.lineWidth = 2;
  for (const y of [372, 382]) { ctx.beginPath(); ctx.moveTo(200, y); ctx.lineTo(242, y); ctx.stroke(); }
  drawAngler(ctx, view);
}

function lamp(ctx, x, y, t, strength) {
  const flicker = 0.9 + Math.sin(t * 9 + x * 0.7) * 0.1;
  const g = ctx.createRadialGradient(x, y, 2, x, y, 66 * strength);
  g.addColorStop(0, `rgba(255,214,130,${0.75 * strength * flicker})`);
  g.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 70, y - 70, 140, 140);
  ctx.fillStyle = '#3a2c1c'; ctx.fillRect(x - 7, y - 12, 14, 4);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.ellipse(x, y, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6da';
  ctx.beginPath(); ctx.ellipse(x, y - 1, 3.4, 5.4, 0, 0, Math.PI * 2); ctx.fill();
}

function drawAngler(ctx, view) {
  const bend = view.rodBend || 0; // 0 idle .. 1 deep bend under load
  const lean = bend * 0.16 + (view.charging ? -0.1 : 0);
  ctx.save();
  ctx.translate(300, 392);
  ctx.rotate(lean);
  // Legs + sarong.
  ctx.fillStyle = '#31556e';
  ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-8, -52); ctx.lineTo(12, -52); ctx.lineTo(18, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c65d3b'; ctx.fillRect(-13, -58, 28, 9);
  // Torso.
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath(); ctx.moveTo(-11, -54); ctx.lineTo(-9, -102); ctx.quadraticCurveTo(6, -110, 16, -100);
  ctx.lineTo(15, -54); ctx.closePath(); ctx.fill();
  // Head + caping hat.
  ctx.fillStyle = '#a8744c';
  ctx.beginPath(); ctx.arc(4, -116, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9b96a';
  ctx.beginPath(); ctx.ellipse(4, -124, 27, 8, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-12, -124); ctx.quadraticCurveTo(4, -146, 20, -124); ctx.closePath(); ctx.fill();
  // Arms to the rod grip.
  ctx.strokeStyle = '#a8744c'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10, -96); ctx.lineTo(34, -78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -88); ctx.lineTo(26, -66); ctx.stroke();
  ctx.restore();
  // Rod: quadratic curve, tip pulled down by bend. ROD_TIP is the unloaded tip.
  const grip = { x: 330, y: 322 };
  const tip = { x: ROD_TIP.x + bend * 46, y: ROD_TIP.y + bend * 58 - (view.charging ? 26 : 0) };
  view.liveRodTip = tip;
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(316, 336);
  ctx.quadraticCurveTo(lerp(grip.x, tip.x, 0.55), lerp(grip.y, tip.y, 0.55) - 26 + bend * 30, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(316, 336);
  ctx.quadraticCurveTo(lerp(grip.x, tip.x, 0.55), lerp(grip.y, tip.y, 0.55) - 26 + bend * 30, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#2c3e50';
  ctx.beginPath(); ctx.arc(332, 330, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8d6e0';
  ctx.beginPath(); ctx.arc(332, 330, 3.4, 0, Math.PI * 2); ctx.fill();
}

function drawAim(ctx, view) {
  const x = clamp(view.aimX, 420, 1220);
  const pulse = 1 + Math.sin(view.t * 5) * 0.12;
  ctx.strokeStyle = 'rgba(255,230,170,0.9)'; ctx.lineWidth = 2.4;
  for (const r of [16, 34, 54]) {
    ctx.beginPath(); ctx.ellipse(x, WATER_Y + 26, r * pulse, r * 0.32 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,230,170,0.95)';
  ctx.beginPath(); ctx.arc(x, WATER_Y + 26, 3.4, 0, Math.PI * 2); ctx.fill();
}

function drawLineAndBobber(ctx, view) {
  const tip = view.liveRodTip || ROD_TIP;
  const b = view.bobber;
  ctx.strokeStyle = 'rgba(255,255,255,0.78)'; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  const sag = view.phase === 'fight' ? 4 : 46;
  ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + sag, b.x, b.y);
  ctx.stroke();
  if (view.phase !== 'fight') {
    // Ripples + bobber.
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 3; i++) {
      const r = 12 + ((view.t * 22 + i * 15) % 44);
      ctx.globalAlpha = 0.5 - r / 110;
      ctx.beginPath(); ctx.ellipse(b.x, b.y + 4, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e8452f';
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fdf6e8';
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#7a2a1c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(b.x, b.y - 8); ctx.lineTo(b.x, b.y - 17); ctx.stroke();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(b.x, b.y - 19, 3.6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawFightFish(ctx, view) {
  const f = view.fightFish;
  // Wake + splash ring where it surfaces.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(f.x, WATER_Y + 30, f.len * 0.62, f.len * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
  drawFish(ctx, f.sp, f.x, f.y, f.len, f.flip, view.t, { wag: 0.34, tilt: f.tilt || 0 });
}

export function spawnSplash(particles, x, y, n = 26, power = 1) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
    const v = (90 + Math.random() * 230) * power;
    particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.55 + Math.random() * 0.5, age: 0, r: 1.6 + Math.random() * 3.2,
    });
  }
}
function drawParticles(ctx, particles) {
  ctx.fillStyle = 'rgba(235,248,255,0.9)';
  for (const p of particles) {
    ctx.globalAlpha = clamp(1 - p.age / p.life, 0, 1);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawLampGlow(ctx, t) {
  // Fireflies over night water.
  ctx.fillStyle = 'rgba(255,240,170,0.9)';
  for (let i = 0; i < 26; i++) {
    const x = 380 + ((i * 211 + Math.sin(t * 0.7 + i) * 40) % 860);
    const y = 400 + ((i * 67) % 130) + Math.sin(t * 1.6 + i * 2.1) * 9;
    ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 2 + i * 1.3));
    ctx.beginPath(); ctx.arc(x, y, 2.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(9,26,40,${alpha})`;
  ctx.strokeStyle = 'rgba(255,214,150,0.4)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill(); ctx.stroke();
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
