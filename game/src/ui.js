// Interface: top HUD (day, watch, coins, catch counted, creel worth, quota), the
// orders strip, and the slide-in panels — spots, shop, logbook. Panels return their
// clickable buttons so main.js owns every state change.
import { BAITS, DAY_QUOTA, RARITY_NAMES, RODS, SPOTS, TIMES } from './config.js';
import { drawFish, rarityStars } from './fishart.js';
import { panel, roundRect, W } from './render.js';

const INK = '#f2e8d5';
const GOLD = '#ffd696';
const DIM = '#9fc3d8';

export function text(ctx, s, x, y, size = 17, color = INK, align = 'left', weight = '') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, serif`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawHud(ctx, s) {
  panel(ctx, 14, 12, W - 28, 58, 0.82);
  text(ctx, 'BAGAN SENJA', 32, 34, 24, GOLD, 'left', 'bold');
  text(ctx, 'the stilt-light fishery', 32, 56, 13, DIM);
  const time = TIMES[s.timeIdx];
  text(ctx, `Day ${s.day} · ${time.name} ${time.en}`, 330, 34, 19, INK, 'left', 'bold');
  text(ctx, SPOTS[s.spotIdx].name, 330, 56, 13, DIM);
  text(ctx, `🪙 ${s.coins}c`, 620, 34, 21, GOLD, 'left', 'bold');
  text(ctx, `rod: ${RODS[s.rodIdx].name}`, 620, 56, 13, DIM);
  text(ctx, `🧺 ${s.creel.length} fish · ${s.creelWorth}c`, 800, 34, 20, INK, 'left', 'bold');
  text(ctx, `caught today: ${s.caughtToday}`, 800, 56, 13, DIM);
  // Village quota bar: what the day was worth, at a glance.
  text(ctx, `kitchen quota ${Math.min(s.soldToday, DAY_QUOTA)}/${DAY_QUOTA}c`, 1030, 28, 13.5, DIM);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, 1030, 40, 218, 13, 6); ctx.fill();
  ctx.fillStyle = s.soldToday >= DAY_QUOTA ? '#8fe3a0' : '#ffb36b';
  roundRect(ctx, 1030, 40, 218 * Math.min(1, s.soldToday / DAY_QUOTA), 13, 6); ctx.fill();
}

export function drawOrders(ctx, s) {
  panel(ctx, W - 344, 82, 330, 34 + s.orders.length * 30, 0.8);
  text(ctx, '📋 Village orders', W - 326, 102, 16, GOLD, 'left', 'bold');
  s.orders.forEach((o, i) => {
    const y = 130 + i * 30;
    const done = o.have >= o.need;
    text(ctx, `${done ? '✓' : '·'} ${o.sp.name} ×${o.need}`, W - 326, y, 15, done ? '#8fe3a0' : INK);
    text(ctx, `${o.have}/${o.need}  +${o.reward}c`, W - 32, y, 15, done ? '#8fe3a0' : DIM, 'right');
  });
}

export function drawBottomBar(ctx, s, buttons) {
  panel(ctx, 14, 656, 852, 52, 0.82);
  SPOTS.forEach((spot, i) => {
    const x = 26 + i * 150;
    const active = i === s.spotIdx;
    ctx.fillStyle = active ? 'rgba(255,179,107,0.32)' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, x, 664, 142, 36, 9); ctx.fill();
    if (active) { ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6; roundRect(ctx, x, 664, 142, 36, 9); ctx.stroke(); }
    text(ctx, `${i + 1} ${spot.name}`, x + 71, 682, 13.5, active ? GOLD : INK, 'center', active ? 'bold' : '');
    buttons.push({ x, y: 664, w: 142, h: 36, action: 'spot', arg: i });
  });
  const bait = BAITS[s.baitIdx];
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  roundRect(ctx, 634, 664, 218, 36, 9); ctx.fill();
  text(ctx, `B bait: ${bait.name} ×${s.baitStock[s.baitIdx]}`, 743, 682, 14, INK, 'center');
  buttons.push({ x: 634, y: 664, w: 218, h: 36, action: 'bait' });
  for (const [label, action, x] of [['S shop', 'shop', 880], ['L log', 'log', 992], ['? help', 'help', 1104]]) {
    panel(ctx, x, 656, 102, 52, 0.82);
    text(ctx, label, x + 51, 682, 16, s.panel === action ? GOLD : INK, 'center', 'bold');
    buttons.push({ x, y: 656, w: 102, h: 52, action });
  }
}

export function drawShop(ctx, s, buttons) {
  const x = W - 430, y = 82, w = 416;
  panel(ctx, x, y, w, 560, 0.94);
  text(ctx, '🏪 Warung Dermaga — shop', x + 22, y + 30, 21, GOLD, 'left', 'bold');
  text(ctx, `🪙 ${s.coins}c`, x + w - 22, y + 30, 19, GOLD, 'right', 'bold');
  let cy = y + 66;
  text(ctx, 'BAIT', x + 22, cy, 13, DIM, 'left', 'bold'); cy += 24;
  BAITS.forEach((b, i) => {
    text(ctx, `${b.name} · ${b.en}`, x + 22, cy + 10, 16, INK, 'left', 'bold');
    text(ctx, `${b.note}  (have ${s.baitStock[i]})`, x + 22, cy + 30, 12.5, DIM);
    buyButton(ctx, buttons, x + w - 104, cy, `buy ${b.price}c`, 'buyBait', i, s.coins >= b.price);
    cy += 46;
  });
  cy += 2;
  text(ctx, 'RODS — gear changes the cast and the fight', x + 22, cy, 13, DIM, 'left', 'bold'); cy += 24;
  RODS.forEach((r, i) => {
    const owned = i <= s.rodIdx;
    text(ctx, `${r.name} · ${r.en}${i === s.rodIdx ? '  (in hand)' : ''}`, x + 22, cy + 10, 16, owned ? '#8fe3a0' : INK, 'left', 'bold');
    text(ctx, r.note, x + 22, cy + 30, 12.5, DIM);
    if (!owned) buyButton(ctx, buttons, x + w - 104, cy, `buy ${r.price}c`, 'buyRod', i, s.coins >= r.price);
    cy += 46;
  });
  cy += 4;
  ctx.fillStyle = s.creel.length ? 'rgba(143,227,160,0.25)' : 'rgba(255,255,255,0.07)';
  roundRect(ctx, x + 22, cy, w - 44, 46, 11); ctx.fill();
  if (s.creel.length) { ctx.strokeStyle = '#8fe3a0'; ctx.lineWidth = 1.6; roundRect(ctx, x + 22, cy, w - 44, 46, 11); ctx.stroke(); }
  text(ctx, s.creel.length ? `Sell the creel — ${s.creel.length} fish for ${s.creelWorth}c` : 'Creel is empty — go catch something', x + w / 2, cy + 23, 17, INK, 'center', 'bold');
  buttons.push({ x: x + 22, y: cy, w: w - 44, h: 46, action: 'sell' });
}

function buyButton(ctx, buttons, x, y, label, action, arg, afford) {
  ctx.fillStyle = afford ? 'rgba(255,179,107,0.3)' : 'rgba(255,255,255,0.06)';
  roundRect(ctx, x, y, 82, 38, 9); ctx.fill();
  if (afford) { ctx.strokeStyle = GOLD; ctx.lineWidth = 1.4; roundRect(ctx, x, y, 82, 38, 9); ctx.stroke(); }
  text(ctx, label, x + 41, y + 19, 14, afford ? GOLD : DIM, 'center', 'bold');
  buttons.push({ x, y, w: 82, h: 38, action, arg });
}

export function drawLog(ctx, s) {
  const x = W - 430, y = 82, w = 416;
  panel(ctx, x, y, w, 560, 0.94);
  text(ctx, '📖 Logbook — the day\u2019s worth', x + 22, y + 30, 21, GOLD, 'left', 'bold');
  const found = s.species.filter((sp) => s.log[sp.id]?.count > 0).length;
  text(ctx, `${found}/${s.species.length} species · ${s.totalCaught} fish all time`, x + 22, y + 56, 14, DIM);
  s.species.forEach((sp, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const cx = x + 22 + col * 196, cy = y + 92 + row * 56;
    const entry = s.log[sp.id];
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    roundRect(ctx, cx, cy - 24, 188, 50, 9); ctx.fill();
    if (entry?.count) {
      drawFish(ctx, sp, cx + 44, cy + 2, 74, 1, 0, { wag: 0.05 });
      text(ctx, sp.name, cx + 92, cy - 8, 13.5, INK, 'left', 'bold');
      text(ctx, `×${entry.count} · best ${entry.best.toFixed(2)} kg`, cx + 92, cy + 12, 11.5, DIM);
    } else {
      text(ctx, '? ? ?', cx + 44, cy + 1, 17, DIM, 'center');
      text(ctx, 'undiscovered', cx + 92, cy - 8, 13, DIM);
      text(ctx, rarityStars(sp.rarity), cx + 92, cy + 12, 11, DIM);
    }
  });
  const cy = y + 92 + 8 * 56 + 8;
  text(ctx, `Creel now: ${s.creel.length} fish worth ${s.creelWorth}c · sold today ${s.soldToday}c`, x + 22, cy, 14.5, GOLD);
}

export function drawHelp(ctx) {
  const x = 340, y = 120, w = 600;
  panel(ctx, x, y, w, 470, 0.96);
  text(ctx, 'How to fish the bagan', x + w / 2, y + 38, 27, GOLD, 'center', 'bold');
  const lines = [
    ['Aim', 'Move the mouse over the water; the rings mark your spot.'],
    ['Cast', 'Hold Space or mouse to charge, release to cast.'],
    ['  ', 'Land inside the rings for a faster, bigger bite.'],
    ['Bite', 'Shadows circle, the bobber nibbles — wait for the plunge,'],
    ['  ', 'then strike (Space/click) before the ring closes.'],
    ['Fight', 'Hold to reel. Ease off while it thrashes or the line snaps.'],
    ['  ', 'Reel hardest in the rests; watch the tension band.'],
    ['Day', 'Each cast moves the watch: Fajar → Siang → Senja → Malam.'],
    ['  ', 'Species feed at their own hours, spots and baits.'],
    ['Sell', 'Fill village orders, sell the creel at the shop (S),'],
    ['  ', 'buy better bait and rods, meet the kitchen quota.'],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, x + 44, y + 92 + i * 31, 16, GOLD, 'left', 'bold');
    text(ctx, v, x + 118, y + 92 + i * 31, 16, INK);
  });
  text(ctx, 'Keys 1-4 spots · B bait · S shop · L log · M mute · H help', x + w / 2, y + 436, 14, DIM, 'center');
}

export function drawCatchCard(ctx, s, t) {
  const c = s.lastCatch;
  if (!c) return;
  const w = 560, h = 330, x = (W - w) / 2, y = 150;
  panel(ctx, x, y, w, h, 0.96);
  text(ctx, c.isNew ? '✦ NEW SPECIES ✦' : 'CAUGHT!', x + w / 2, y + 36, 25, c.isNew ? '#8fe3a0' : GOLD, 'center', 'bold');
  const bob = Math.sin(t * 3) * 5;
  drawFish(ctx, c.sp, x + w / 2, y + 138 + bob, 340, 1, t, { wag: 0.22 });
  text(ctx, `${c.sp.name} · ${c.sp.en}`, x + w / 2, y + 226, 26, INK, 'center', 'bold');
  text(ctx, `${rarityStars(c.sp.rarity)} ${RARITY_NAMES[c.sp.rarity]}`, x + w / 2, y + 254, 16, GOLD, 'center');
  text(ctx, `${c.kg.toFixed(2)} kg · ${c.cm} cm · worth ${c.value}c`, x + w / 2, y + 284, 19, INK, 'center', 'bold');
  text(ctx, `creel: ${s.creel.length} fish · ${s.creelWorth}c — Space to cast again`, x + w / 2, y + 312, 14, DIM, 'center');
}

export function drawTension(ctx, s) {
  const x = 470, y = 104, w = 340;
  panel(ctx, x - 16, y - 34, w + 32, 96, 0.85);
  text(ctx, `${s.fight.sp.name} — ${s.fight.phaseLabel}`, x + w / 2, y - 14, 17, GOLD, 'center', 'bold');
  // Tension band: green safe zone widens with a better rod.
  const band = s.safeBand;
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; roundRect(ctx, x, y + 2, w, 18, 8); ctx.fill();
  ctx.fillStyle = 'rgba(143,227,160,0.55)';
  roundRect(ctx, x + w * (0.5 - band / 2), y + 2, w * band, 18, 8); ctx.fill();
  ctx.fillStyle = s.fight.tension > 82 ? '#ff6b57' : '#ffd696';
  roundRect(ctx, x, y + 2, w * Math.min(1, s.fight.tension / 100), 18, 8); ctx.fill();
  text(ctx, 'tension', x, y + 34, 12.5, DIM);
  text(ctx, `${Math.max(0, Math.ceil(s.fight.distance))} m to the deck`, x + w, y + 34, 12.5, DIM, 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; roundRect(ctx, x, y + 44, w, 9, 4); ctx.fill();
  ctx.fillStyle = '#7fd4e8';
  roundRect(ctx, x, y + 44, w * (1 - s.fight.distance / s.fight.startDistance), 9, 4); ctx.fill();
}
