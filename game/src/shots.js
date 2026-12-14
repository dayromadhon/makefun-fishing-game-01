// Screenshot scenes (?shot=cover|catch|shop|spots): real game state, posed at the
// moments that show a complete fishing game — fight, catch, shop, spots.
import { SPECIES } from './config.js';

const byId = (id) => SPECIES.find((sp) => sp.id === id);

export function applyShot(s, shot) {
  s.coins = 486;
  s.day = 3;
  s.caughtToday = 7;
  s.totalCaught = 23;
  s.soldToday = 392;
  s.baitStock = [14, 8, 5, 2];
  s.baitIdx = 1;
  s.rodIdx = 1;
  s.creel = [
    { sp: byId('kembung'), kg: 0.62, value: 43 },
    { sp: byId('bandeng'), kg: 1.4, value: 119 },
    { sp: byId('baronang'), kg: 0.9, value: 99 },
    { sp: byId('kakap'), kg: 2.3, value: 506 },
    { sp: byId('bawal'), kg: 1.1, value: 165 },
    { sp: byId('layur'), kg: 0.8, value: 104 },
    { sp: byId('tongkol'), kg: 2.0, value: 280 },
  ];
  s.log = {
    teri: { count: 6, best: 0.1 }, belanak: { count: 4, best: 0.55 }, kembung: { count: 5, best: 0.8 },
    bandeng: { count: 3, best: 1.9 }, baronang: { count: 2, best: 1.2 }, bawal: { count: 1, best: 1.1 },
    layur: { count: 1, best: 0.8 }, tongkol: { count: 1, best: 2.0 }, kakap: { count: 1, best: 2.3 },
  };
  s.orders = [
    { sp: byId('kakap'), need: 2, have: 1, reward: 160 },
    { sp: byId('kembung'), need: 3, have: 3, reward: 90 },
    { sp: byId('kerapu'), need: 1, have: 0, reward: 220 },
  ];
  s.recomputeCreel();

  if (shot === 'cover') {
    s.timeIdx = 2; s.spotIdx = 3; s.phase = 'fight'; s.panel = null;
    s.fight = {
      sp: byId('kakap'), kg: 3.4, distance: 26, startDistance: 58, tension: 64,
      phase: 'thrash', phaseLabel: 'it thrashes — ease off!', phaseT: 0.7, stamina: 0.55,
    };
    s.bobber = { x: 830, y: 452 };
    s.rodBend = 0.85;
    s.message = 'Kakap Merah on the line — hold to reel, ease off in the thrash!';
  } else if (shot === 'catch') {
    s.timeIdx = 2; s.spotIdx = 1; s.phase = 'caught'; s.panel = 'log';
    s.lastCatch = { sp: byId('arwana'), kg: 4.26, cm: 78, value: 3834, isNew: true };
    s.message = 'Arwana Senja! The whole bagan saw that one.';
  } else if (shot === 'shop') {
    s.timeIdx = 3; s.spotIdx = 3; s.phase = 'idle'; s.panel = 'shop';
    s.message = 'Night under the lamps — sell the creel, rig for legends.';
  } else if (shot === 'spots') {
    s.timeIdx = 0; s.spotIdx = 2; s.phase = 'wait'; s.panel = null;
    s.bobber = { x: 760, y: 470, baseY: 470 };
    s.wait = { t: 1.2, biteIn: 99, quality: 0.9, nibbles: 1, nextNibble: 99, strikeWindow: 0 };
    s.shadows = [
      { sp: byId('lele'), x: 660, y: 560, len: 150, flip: 1, phase: 1, speed: 0 },
      { sp: byId('bandeng'), x: 880, y: 600, len: 110, flip: -1, phase: 3, speed: 0 },
      { sp: byId('belanak'), x: 820, y: 530, len: 80, flip: -1, phase: 5, speed: 0 },
    ];
    s.aimX = 760;
    s.message = 'Fajar at Muara Bakau — shadows are circling the bobber…';
  }
  s.shotMode = shot;
}
