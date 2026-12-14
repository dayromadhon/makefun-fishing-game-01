// All sound is synthesized with WebAudio: waves, plops, reel clicks, strike and catch.
// No audio files, no network. Starts on first user gesture; M mutes.
let ctx = null;
let muted = false;
let waveGain = null;

export function setMuted(v) { muted = v; if (waveGain) waveGain.gain.value = muted ? 0 : 0.05; }
export function isMuted() { return muted; }

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  // Looping filtered noise = the sea breathing under the bagan.
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
  waveGain = ctx.createGain(); waveGain.gain.value = muted ? 0 : 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 160;
  lfo.connect(lfoGain); lfoGain.connect(filt.frequency);
  src.connect(filt); filt.connect(waveGain); waveGain.connect(ctx.destination);
  src.start(); lfo.start();
}

function tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}
function noiseBurst(dur, freq, vol = 0.14, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filt = ctx.createBiquadFilter(); filt.type = 'bandpass'; filt.frequency.value = freq; filt.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(filt); filt.connect(g); g.connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.35, 900, 0.08); tone(520, 0.3, 'sine', 0.04, 180); },
  plop() { tone(300, 0.16, 'sine', 0.14, 90); noiseBurst(0.12, 700, 0.1); },
  nibble() { tone(880, 0.07, 'triangle', 0.06); },
  strike() { tone(1180, 0.12, 'square', 0.07, 700); noiseBurst(0.2, 1600, 0.12); },
  reel() { tone(1900 + Math.random() * 500, 0.03, 'square', 0.025); },
  strain() { tone(140, 0.2, 'sawtooth', 0.05, 110); },
  snap() { noiseBurst(0.1, 2600, 0.16); tone(900, 0.25, 'sine', 0.1, 160); },
  splash() { noiseBurst(0.4, 600, 0.16); noiseBurst(0.25, 1100, 0.1, 0.08); },
  catchFish(rarity = 1) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, null, i * 0.09));
    if (rarity >= 4) [1319, 1568].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, null, 0.36 + i * 0.12));
  },
  coin() { tone(1568, 0.09, 'square', 0.05); tone(2093, 0.16, 'square', 0.05, null, 0.07); },
  buy() { tone(784, 0.1, 'triangle', 0.09); tone(1047, 0.14, 'triangle', 0.09, null, 0.08); },
  order() { [659, 880, 1175].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, null, i * 0.1)); },
  ui() { tone(660, 0.05, 'triangle', 0.05); },
};
