// Bagan Senja — game state and mechanics.
// Loop: aim → charge & cast → read the nibbles → strike on the plunge → tension
// fight (reel in the rests, ease off in the thrash) → catch card → orders, shop,
// better gear, deeper spots. Each cast advances the watch of the day.
import { BAITS, RODS, SPECIES, SPOTS, TIMES } from './config.js';
import { clamp, lerp, makeRng, pickWeighted } from './random.js';
import { drawWorld, spawnSplash, WATER_Y, W, H } from './render.js';
import { drawBottomBar, drawCatchCard, drawHelp, drawHud, drawLog, drawOrders, drawShop, drawTension, text } from './ui.js';
import { ensureAudio, setMuted, isMuted, sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 182);
const rng = makeRng(seed);

const s = {
  t: 0, day: 1, timeIdx: 2, spotIdx: 3, baitIdx: 0, rodIdx: 0,
  coins: 120, baitStock: [12, 3, 1, 0],
  creel: [], creelWorth: 0, log: {}, orders: [],
  caughtToday: 0, totalCaught: 0, soldToday: 0,
  phase: 'idle', panel: null, message: 'Aim over the water, hold Space to charge your cast.',
  aimX: 820, power: 0, charging: false, chargeDir: 1,
  bobber: null, castAnim: null, wait: null, fight: null, lastCatch: null,
  shadows: [], particles: [], rodBend: 0, buttons: [], shotMode: null,
  species: SPECIES,
  get safeBand() { return 0.42 * RODS[this.rodIdx].band; },
  recomputeCreel() { this.creelWorth = this.creel.reduce((a, c) => a + c.value, 0); },
};

function newOrders() {
  const pool = SPECIES.filter((sp) => sp.rarity <= 3);
  s.orders = [];
  const used = new Set();
  while (s.orders.length < 3) {
    const sp = pool[Math.floor(rng() * pool.length)];
    if (used.has(sp.id)) continue;
    used.add(sp.id);
    const need = sp.rarity === 3 ? 1 : 2 + Math.floor(rng() * 2);
    s.orders.push({ sp, need, have: 0, reward: Math.round(sp.priceKg * need * 0.55) });
  }
}
newOrders();
loadSave();
if (params.get('shot')) applyShot(s, params.get('shot'));

function loadSave() {
  if (params.get('shot') || params.get('seed')) return;
  try {
    const raw = localStorage.getItem('bagan-senja-save');
    if (!raw) return;
    const d = JSON.parse(raw);
    Object.assign(s, {
      day: d.day ?? 1, coins: d.coins ?? 120, rodIdx: d.rodIdx ?? 0,
      baitStock: d.baitStock ?? s.baitStock, log: d.log ?? {}, totalCaught: d.totalCaught ?? 0,
    });
  } catch { /* fresh start */ }
}
function save() {
  if (s.shotMode) return;
  try {
    localStorage.setItem('bagan-senja-save', JSON.stringify({
      day: s.day, coins: s.coins, rodIdx: s.rodIdx, baitStock: s.baitStock,
      log: s.log, totalCaught: s.totalCaught,
    }));
  } catch { /* private mode */ }
}

// ---- species choice: spot × watch × bait, rarity gated by depth and lure ----
function rollSpecies(quality) {
  const baitId = BAITS[s.baitIdx].id;
  return pickWeighted(rng, SPECIES, (sp) => {
    let w = sp.spots[s.spotIdx] * sp.times[s.timeIdx];
    w *= sp.baits[baitId] ?? 0.55;
    w *= Math.pow(0.42, sp.rarity - 1); // legends are legends
    if (quality > 0.85 && sp.rarity >= 3) w *= 1.8; // a perfect cast is noticed
    return w;
  });
}
function rollWeight(sp, quality) {
  const [lo, hi] = sp.kg;
  const bias = clamp(SPOTS[s.spotIdx].sizeBias * (0.75 + quality * 0.55), 0.5, 1.9);
  const u = Math.pow(rng(), 1.6 / bias);
  return lo + (hi - lo) * u;
}

// ---- cast / wait / strike ----
function startCharge() {
  if (s.phase !== 'idle' && s.phase !== 'caught') return;
  if (s.baitStock[s.baitIdx] <= 0) {
    s.message = `No ${BAITS[s.baitIdx].name} left — buy bait at the shop (S) or switch bait (B).`;
    return;
  }
  s.phase = 'charge'; s.charging = true; s.power = 0; s.chargeDir = 1; s.lastCatch = null;
}
function releaseCast() {
  if (s.phase !== 'charge') return;
  s.charging = false;
  s.baitStock[s.baitIdx]--;
  const targetX = clamp(s.aimX, 430, 1210);
  const landX = clamp(430 + s.power * 790 + (rng() - 0.5) * 26, 420, 1230);
  const quality = clamp(1 - Math.abs(landX - targetX) / 340, 0.15, 1);
  s.castAnim = { t: 0, fromX: 360, fromY: 292, toX: landX, quality };
  s.phase = 'casting';
  sfx.cast();
}
function landBobber() {
  const { toX, quality } = s.castAnim;
  s.bobber = { x: toX, y: WATER_Y + 24, baseY: WATER_Y + 24 };
  s.castAnim = null;
  s.phase = 'wait';
  const spot = SPOTS[s.spotIdx];
  const biteIn = (2.2 + rng() * 4.5) / (spot.bite * (0.7 + quality * 0.7));
  s.wait = { t: 0, biteIn, quality, nibbles: 0, nextNibble: 0.7 + rng(), strikeWindow: 0 };
  s.shadows = [];
  const n = 2 + Math.floor(rng() * 3);
  for (let i = 0; i < n; i++) {
    s.shadows.push({
      sp: rollSpecies(quality * 0.7), x: toX + (rng() - 0.5) * 420, y: WATER_Y + 78 + rng() * 130,
      len: 60 + rng() * 90, flip: rng() > 0.5 ? 1 : -1, phase: rng() * 6,
      speed: 22 + rng() * 30,
    });
  }
  spawnSplash(s.particles, toX, WATER_Y + 24, 16, 0.7);
  sfx.plop();
  s.message = quality > 0.85 ? 'Perfect cast — right in the rings. Watch the bobber…' : 'The bobber settles. Shadows are gathering…';
  advanceWatch();
}
function advanceWatch() {
  s.timeIdx++;
  if (s.timeIdx >= TIMES.length) {
    s.timeIdx = 0; s.day++; s.caughtToday = 0; s.soldToday = 0;
    newOrders();
    s.message = `Day ${s.day} dawns. New village orders on the board.`;
  }
}
function strike() {
  if (s.phase !== 'wait' || !s.wait) return;
  if (s.wait.strikeWindow > 0) {
    const quality = s.wait.quality;
    const sp = rollSpecies(quality);
    const kg = rollWeight(sp, quality);
    const distance = 34 + sp.strength * 14 + rng() * 10;
    s.fight = {
      sp, kg, distance, startDistance: distance, tension: 34,
      phase: 'run', phaseLabel: 'it runs — reel steady', phaseT: 1.1,
      stamina: clamp(0.35 + sp.strength * 0.22, 0.4, 1.25),
    };
    s.phase = 'fight';
    s.shadows = [];
    spawnSplash(s.particles, s.bobber.x, WATER_Y + 26, 34, 1.15);
    sfx.strike(); sfx.splash();
    s.message = `Hooked! Something ${sp.rarity >= 4 ? 'extraordinary' : 'strong'} is on the line…`;
  } else {
    s.phase = 'idle'; s.bobber = null; s.shadows = [];
    s.message = 'Too eager — you struck at a nibble and scared everything off.';
    sfx.splash();
  }
}
function updateWait(dt) {
  const w = s.wait;
  w.t += dt;
  for (const sh of s.shadows) {
    const dx = s.bobber.x - sh.x;
    sh.flip = dx > 0 ? 1 : -1;
    if (Math.abs(dx) > 70) sh.x += Math.sign(dx) * sh.speed * dt;
    sh.y += Math.sin(s.t * 1.8 + sh.phase) * 9 * dt;
  }
  if (w.strikeWindow > 0) {
    w.strikeWindow -= dt;
    s.bobber.y = s.bobber.baseY + 13 + Math.sin(s.t * 26) * 3;
    if (w.strikeWindow <= 0) {
      s.phase = 'idle'; s.bobber = null; s.shadows = [];
      s.message = 'It took the bait and left. The rings fade.';
    }
    return;
  }
  s.bobber.y = s.bobber.baseY + Math.sin(s.t * 2.4) * 2.6;
  if (w.t >= w.nextNibble && w.t < w.biteIn - 0.4) {
    w.nibbles++;
    w.nextNibble = w.t + 0.8 + rng() * 1.4;
    s.bobber.y += 6;
    spawnSplash(s.particles, s.bobber.x, WATER_Y + 26, 5, 0.4);
    sfx.nibble();
    s.message = w.nibbles === 1 ? 'A nibble… not yet. Wait for the plunge.' : 'Nibble, nibble… patience.';
  }
  if (w.t >= w.biteIn) {
    w.strikeWindow = 0.95;
    spawnSplash(s.particles, s.bobber.x, WATER_Y + 26, 22, 0.9);
    sfx.plop();
    s.message = 'THE PLUNGE — STRIKE NOW!';
  }
}

// ---- the fight: read the fish, don't mash ----
function updateFight(dt, reeling) {
  const f = s.fight;
  const rod = RODS[s.rodIdx];
  f.phaseT -= dt;
  if (f.phaseT <= 0) {
    const tired = f.stamina < 0.3;
    const table = tired
      ? [['rest', 'it rests — reel hard!', 1.5], ['run', 'a last run — reel steady', 0.9], ['thrash', 'it thrashes — ease off!', 0.7]]
      : [['run', 'it runs — reel steady', 1.2], ['thrash', 'it thrashes — ease off!', 1.0], ['rest', 'it rests — reel hard!', 1.1]];
    const next = table[Math.floor(rng() * table.length)];
    f.phase = next[0]; f.phaseLabel = next[1]; f.phaseT = next[2] * (0.8 + rng() * 0.5);
    if (f.phase === 'thrash') { spawnSplash(s.particles, fightFishX(), WATER_Y + 30, 30, 1.2); sfx.splash(); }
  }
  const strength = f.sp.strength * (0.7 + f.kg / Math.max(1, f.sp.kg[1]) * 0.6);
  if (reeling) {
    const gain = f.phase === 'rest' ? 13 : f.phase === 'run' ? 7.5 : 3.2;
    f.distance -= gain * rod.reel * dt;
    const load = f.phase === 'thrash' ? 34 : f.phase === 'run' ? 19 : 9;
    f.tension += load * strength / rod.band * dt;
    f.stamina -= dt * (f.phase === 'rest' ? 0.16 : 0.07);
    if (Math.random() < dt * 14) sfx.reel();
    if (f.tension > 80 && Math.random() < dt * 3) sfx.strain();
  } else {
    f.tension -= 30 * dt;
    f.distance += (f.phase === 'run' ? 4.5 : 1.4) * strength * dt;
    f.stamina += dt * 0.03;
  }
  f.tension = clamp(f.tension, 0, 112);
  f.distance = clamp(f.distance, 0, f.startDistance * 1.25);
  s.rodBend = clamp(0.25 + f.tension / 130, 0, 1);
  s.bobber.x = fightFishX();
  if (f.tension >= 100) {
    s.phase = 'idle'; s.fight = null; s.bobber = null; s.rodBend = 0;
    s.message = 'SNAP. The line parted in the thrash. Ease off sooner — or buy a better rod.';
    sfx.snap();
    return;
  }
  if (f.distance <= 0.5) landFish();
}
function fightFishX() {
  if (!s.fight) return 820;
  return clamp(400 + s.fight.distance * 9.5, 420, 1180);
}
function landFish() {
  const f = s.fight;
  const value = Math.max(2, Math.round(f.kg * f.sp.priceKg));
  const cm = Math.round(14 + Math.pow(f.kg, 0.42) * 26);
  const isNew = !s.log[f.sp.id];
  s.log[f.sp.id] = s.log[f.sp.id] || { count: 0, best: 0 };
  s.log[f.sp.id].count++;
  s.log[f.sp.id].best = Math.max(s.log[f.sp.id].best, f.kg);
  s.creel.push({ sp: f.sp, kg: f.kg, value });
  s.recomputeCreel();
  s.caughtToday++; s.totalCaught++;
  for (const o of s.orders) if (o.sp.id === f.sp.id && o.have < o.need) o.have++;
  s.lastCatch = { sp: f.sp, kg: f.kg, cm, value, isNew };
  s.phase = 'caught'; s.fight = null; s.bobber = null; s.rodBend = 0;
  spawnSplash(s.particles, 430, WATER_Y + 30, 40, 1.3);
  sfx.splash(); sfx.catchFish(f.sp.rarity);
  s.message = `${f.sp.name}, ${f.kg.toFixed(2)} kg — into the creel (${s.creelWorth}c).`;
  save();
}

// ---- shop / orders / spots ----
function doAction(action, arg) {
  ensureAudio();
  if (action === 'spot') {
    if (s.phase === 'fight' || s.phase === 'wait') { s.message = 'Not mid-cast — finish this one first.'; return; }
    if (arg !== s.spotIdx) {
      s.spotIdx = arg; advanceWatch();
      s.message = `${SPOTS[arg].name} — ${SPOTS[arg].note} (${SPOTS[arg].depth})`;
      sfx.ui();
    }
  } else if (action === 'bait') {
    s.baitIdx = (s.baitIdx + 1) % BAITS.length;
    s.message = `Bait: ${BAITS[s.baitIdx].name} ×${s.baitStock[s.baitIdx]} — ${BAITS[s.baitIdx].note}`;
    sfx.ui();
  } else if (action === 'shop' || action === 'log' || action === 'help') {
    s.panel = s.panel === action ? null : action;
    sfx.ui();
  } else if (action === 'buyBait') {
    const b = BAITS[arg];
    if (s.coins >= b.price) { s.coins -= b.price; s.baitStock[arg] += 5; s.message = `Bought 5 × ${b.name}.`; sfx.buy(); save(); }
    else s.message = 'Not enough coins — sell the creel first.';
  } else if (action === 'buyRod') {
    const r = RODS[arg];
    if (arg === s.rodIdx + 1 && s.coins >= r.price) {
      s.coins -= r.price; s.rodIdx = arg;
      s.message = `${r.name} in hand — wider safe band, faster reel.`;
      sfx.buy(); save();
    } else if (arg > s.rodIdx + 1) s.message = 'One rod at a time — buy the next in line.';
    else s.message = 'Not enough coins for that rod yet.';
  } else if (action === 'sell') {
    if (!s.creel.length) { s.message = 'The creel is empty.'; return; }
    let bonus = 0;
    for (const o of s.orders) {
      if (o.have >= o.need && !o.paid) { o.paid = true; bonus += o.reward; }
    }
    const total = s.creelWorth + bonus;
    s.coins += total; s.soldToday += s.creelWorth;
    s.message = bonus
      ? `Sold for ${s.creelWorth}c + ${bonus}c in completed orders = ${total}c.`
      : `Sold the creel for ${total}c.`;
    s.creel = []; s.recomputeCreel();
    if (s.orders.every((o) => o.paid)) newOrders();
    sfx.coin(); if (bonus) sfx.order();
    save();
  }
}

// ---- input ----
let holding = false;
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener('pointermove', (e) => { s.aimX = canvasPos(e).x; });
canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const p = canvasPos(e);
  const btn = [...s.buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) { doAction(btn.action, btn.arg); return; }
  holding = true;
  if (s.phase === 'wait') strike();
  else startCharge();
});
window.addEventListener('pointerup', () => { holding = false; if (s.phase === 'charge') releaseCast(); });
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  ensureAudio();
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') {
    e.preventDefault(); holding = true;
    if (s.phase === 'wait') strike(); else startCharge();
  } else if (k >= '1' && k <= '4') doAction('spot', Number(k) - 1);
  else if (k === 'b') doAction('bait');
  else if (k === 's') doAction('shop');
  else if (k === 'l') doAction('log');
  else if (k === 'h' || k === '?') doAction('help');
  else if (k === 'm') { setMuted(!isMuted()); s.message = isMuted() ? 'Muted.' : 'Sound on.'; }
  else if (k === 'escape') s.panel = null;
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key === 'Enter') { holding = false; if (s.phase === 'charge') releaseCast(); }
});

// ---- frame ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  s.t += dt;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
function update(dt) {
  for (const p of s.particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; }
  s.particles = s.particles.filter((p) => p.age < p.life);
  if (s.shotMode === 'cover' && s.fight) {
    // Posed fight for the cover: keep the splash alive.
    if (Math.random() < dt * 6) spawnSplash(s.particles, fightFishX(), WATER_Y + 30, 8, 0.9);
    return;
  }
  if (s.phase === 'charge') {
    s.power += s.chargeDir * dt * 0.85;
    if (s.power >= 1) { s.power = 1; s.chargeDir = -1; }
    if (s.power <= 0) { s.power = 0; s.chargeDir = 1; }
    s.rodBend = 0.15 + s.power * 0.3;
  } else if (s.phase === 'casting') {
    s.castAnim.t += dt * 1.5;
    if (s.castAnim.t >= 1) landBobber();
  } else if (s.phase === 'wait') updateWait(dt);
  else if (s.phase === 'fight') updateFight(dt, holding);
  else s.rodBend = Math.max(0, s.rodBend - dt * 2);
}

function draw() {
  s.buttons = [];
  const view = {
    t: s.t, timeIdx: s.timeIdx, spotIdx: s.spotIdx, phase: s.phase,
    aimX: (s.phase === 'idle' || s.phase === 'charge' || s.phase === 'caught') && !s.panel ? s.aimX : null,
    bobber: s.bobber, shadows: s.shadows, particles: s.particles,
    rodBend: s.rodBend, charging: s.phase === 'charge',
    fightFish: null,
  };
  if (s.castAnim) {
    const a = s.castAnim;
    const x = lerp(a.fromX, a.toX, a.t);
    const y = lerp(a.fromY, WATER_Y + 24, a.t) - Math.sin(a.t * Math.PI) * 150;
    view.bobber = { x, y };
  }
  if (s.phase === 'fight' && s.fight) {
    const leap = s.fight.phase === 'thrash' ? Math.abs(Math.sin(s.t * 5.2)) * 86 : Math.abs(Math.sin(s.t * 2.6)) * 26;
    view.fightFish = {
      sp: s.fight.sp, x: fightFishX(), y: WATER_Y + 16 - leap,
      len: clamp(115 + s.fight.kg * 20, 125, 265), flip: -1,
      tilt: Math.sin(s.t * 5.2) * 0.35,
    };
    view.bobber = { x: fightFishX() - 60, y: WATER_Y + 16 - leap };
  }
  drawWorld(ctx, view);
  drawHud(ctx, s);
  if (s.panel !== 'shop' && s.panel !== 'log') drawOrders(ctx, s);
  if (s.phase === 'fight' && s.fight) drawTension(ctx, s);
  if (s.phase === 'charge') drawPower();
  if (s.phase === 'wait' && s.wait?.strikeWindow > 0) drawStrikeRing();
  if (s.phase === 'caught') drawCatchCard(ctx, s, s.t);
  if (s.panel === 'shop') drawShop(ctx, s, s.buttons);
  if (s.panel === 'log') drawLog(ctx, s);
  if (s.panel === 'help') drawHelp(ctx);
  drawBottomBar(ctx, s, s.buttons);
  // Message line above the bottom bar.
  ctx.fillStyle = 'rgba(9,26,40,0.78)';
  const mw = Math.min(900, 30 + s.message.length * 8.4);
  ctx.beginPath(); ctx.roundRect(14, 612, mw, 36, 10); ctx.fill();
  text(ctx, s.message, 30, 630, 16.5, '#f2e8d5');
}
function drawPower() {
  const x = 470, y = 596, w = 340;
  ctx.fillStyle = 'rgba(9,26,40,0.85)';
  ctx.beginPath(); ctx.roundRect(x - 14, y - 30, w + 28, 62, 12); ctx.fill();
  text(ctx, 'cast power — release in the rings', x + w / 2, y - 14, 14, '#ffd696', 'center', 'bold');
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 16, 8); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd4e8'); grad.addColorStop(0.7, '#ffd696'); grad.addColorStop(1, '#ff8a5c');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, w * s.power, 16, 8); ctx.fill();
  const aimPower = clamp((clamp(s.aimX, 430, 1210) - 430) / 790, 0, 1);
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + w * aimPower - 2, y - 5, 4, 26);
}
function drawStrikeRing() {
  const b = s.bobber;
  const r = 18 + s.wait.strikeWindow * 74;
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'STRIKE!', b.x, b.y - 76, 34, '#ffd23e', 'center', 'bold');
}

requestAnimationFrame(frame);
