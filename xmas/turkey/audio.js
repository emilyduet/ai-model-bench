// 火雞大逃亡 – 聲音：全部用 Web Audio 當場合成，旋律為原創。 EmilyDuet
const mf = n => 440 * 2 ** ((n - 69) / 12);
export const A = { ctx: null, muted: false, mode: 'off', bpm: 138, step: 0, next: 0, log: null, clock: () => 0 };
let G = null; // { c, sfx, mus, out }

function graph(c) {
  const out = c.createGain(), comp = c.createDynamicsCompressor(), sfx = c.createGain(), mus = c.createGain();
  comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .16;
  sfx.gain.value = .72; mus.gain.value = .44; sfx.connect(comp); mus.connect(comp); comp.connect(out); out.connect(c.destination);
  const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = nb.getChannelData(0); let s = 7;
  for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; }
  return { c, sfx, mus, out, nb };
}
export function unlock() {
  try {
    if (!A.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A.ctx = new C(); A.g = graph(A.ctx); A.g.out.gain.value = A.muted ? 0 : 1; }
    if (A.ctx.state !== 'running') A.ctx.resume().catch(() => {});
  } catch (e) {}
}
export function mute(m) { A.muted = m; if (A.ctx) A.g.out.gain.setTargetAtTime(m ? 0 : 1, A.ctx.currentTime, .03); }
export function hush(h) { if (A.ctx) h ? A.ctx.suspend().catch(() => {}) : A.ctx.resume().catch(() => {}); }

function env(t, a, d, v, dest) { const g = G.c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(dest || G.sfx); return g; }
function tone(type, f0, f1, t, d, v, dest, a = .005) {
  const o = G.c.createOscillator(), g = env(t, a, d, v, dest); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
  o.connect(g); o.start(t); o.stop(t + a + d + .03); return o;
}
function noise(t, d, v, type, f0, f1, q = 1, dest, a = .003) {
  const s = G.c.createBufferSource(), f = G.c.createBiquadFilter(); s.buffer = G.nb; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + d);
  s.connect(f); f.connect(env(t, a, d, v, dest)); s.start(t, (t * 7.3) % .9); s.stop(t + a + d + .03);
}
function gobble(t, base = 480, d = .62, v = .3) { // 咕嚕咕嚕
  const o = G.c.createOscillator(), l = G.c.createOscillator(), lg = G.c.createGain(), am = G.c.createGain(), bp = G.c.createBiquadFilter(), g = env(t, .02, d, v);
  o.type = 'sawtooth'; o.frequency.setValueAtTime(base * .8, t); o.frequency.linearRampToValueAtTime(base * 1.25, t + d * .25); o.frequency.exponentialRampToValueAtTime(base * .6, t + d);
  l.type = 'triangle'; l.frequency.setValueAtTime(21, t); l.frequency.linearRampToValueAtTime(14, t + d); lg.gain.value = base * .35; l.connect(lg); lg.connect(o.frequency);
  const ag = G.c.createGain(); ag.gain.value = .5; am.gain.value = .55; l.connect(ag); ag.connect(am.gain);
  bp.type = 'bandpass'; bp.Q.value = 1.6; bp.frequency.setValueAtTime(900, t); bp.frequency.linearRampToValueAtTime(1500, t + d * .3); bp.frequency.linearRampToValueAtTime(700, t + d);
  o.connect(bp); bp.connect(am); am.connect(g); o.start(t); l.start(t); o.stop(t + d + .1); l.stop(t + d + .1);
}
function bell(t, v, dest) { noise(t, .07, v, 'bandpass', 7600, 7600, 5, dest, .001); tone('square', 5230, 5230, t, .05, v * .12, dest, .001); tone('square', 6810, 6810, t, .04, v * .1, dest, .001); }
function chef(t, n, p = 1) { for (let i = 0; i < n; i++) { const f = (150 + 40 * Math.sin(i * 2.1)) * p, u = t + i * .13; const o = tone('sawtooth', f * 1.1, f * .85, u, .1, .0001); o.disconnect(); const bp = G.c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3; bp.frequency.value = 500 + 380 * (i % 3); o.connect(bp); bp.connect(env(u, .012, .11, .5)); } }

const FX = {
  step: (t, i = 0) => { noise(t, .045, .1, 'lowpass', 900 + (i & 1) * 350, 300, .8); tone('sine', 150 + (i & 1) * 25, 70, t, .05, .13); },
  gobble: (t, b, d, v) => gobble(t, b, d, v),
  corn: (t, k = 0) => { const n = 76 + [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, k)]; tone('triangle', mf(n), mf(n), t, .09, .22); tone('sine', mf(n + 12), mf(n + 12), t + .05, .14, .16); },
  jump: t => { tone('sine', 260, 720, t, .2, .3); tone('triangle', 390, 980, t, .14, .1); },
  land: t => { noise(t, .09, .2, 'lowpass', 700, 180, .7); tone('sine', 130, 60, t, .09, .3); },
  roll: t => noise(t, .34, .28, 'bandpass', 500, 2200, 1.4),
  lane: t => noise(t, .1, .1, 'bandpass', 1300, 2600, 1.2),
  hit: t => { tone('sine', 190, 45, t, .28, .8); noise(t, .22, .55, 'lowpass', 2600, 300, .8); tone('square', 320, 90, t, .16, .16); noise(t + .1, .3, .2, 'bandpass', 2400, 1500, 6); gobble(t + .04, 700, .5, .36); },
  smash: t => { noise(t, .2, .45, 'bandpass', 1900, 500, .8); tone('sine', 240, 70, t, .15, .4); },
  power: t => [72, 76, 79, 84, 88].forEach((n, i) => { tone('triangle', mf(n), mf(n), t + i * .06, .18, .26); tone('square', mf(n), mf(n), t + i * .06, .08, .05); }),
  tea: t => { noise(t, .9, .3, 'bandpass', 400, 3800, 1.6, null, .1); tone('sawtooth', 110, 440, t, .5, .13); for (let i = 0; i < 5; i++) tone('sine', 300 + i * 70, 620 + i * 60, t + i * .05, .05, .16); },
  huh: t => { chef(t, 1, .9); chef(t + .22, 1, 1.5); },
  chef: (t, n = 4) => chef(t, n),
  pof: t => { noise(t, .5, .6, 'lowpass', 1600, 160, .7); tone('sine', 120, 40, t, .4, .7); for (let i = 0; i < 7; i++) noise(t + .08 + i * .09, .05, .3, 'bandpass', 700 + (i * 487) % 1500, 500, 3); },
  gate: t => { tone('triangle', mf(67), mf(67), t, .3, .2); tone('triangle', mf(71), mf(71), t + .1, .3, .2); tone('triangle', mf(74), mf(74), t + .2, .4, .2); },
  fanfare: t => { [[67, 0, .14], [67, .16, .14], [67, .32, .14], [72, .48, .5], [76, .48, .5], [79, .48, .5], [74, 1.0, .2], [77, 1.0, .2], [76, 1.24, .9], [79, 1.24, .9], [84, 1.24, .9]].forEach(([n, d, l]) => { tone('sawtooth', mf(n), mf(n), t + d, l, .1); tone('triangle', mf(n), mf(n), t + d, l, .2); }); noise(t + 1.24, .9, .16, 'highpass', 6000, 6000, .7); },
  boom: (t, p = 1) => { tone('sine', 700 * p, 1500 * p, t - .0, .28, .03); tone('sine', 110, 38, t + .28, .5, .5); noise(t + .28, .6, .28, 'lowpass', 1500, 200, .7); for (let i = 0; i < 6; i++) noise(t + .45 + i * .06, .03, .1, 'bandpass', 3000 + i * 500, 3000, 4); },
  buzz: (t, d = .3) => { tone('sawtooth', 120, 118, t, d, .16); tone('square', 240, 238, t, d, .06); noise(t, d, .09, 'bandpass', 4200, 4000, 3); },
  clunk: (t, i = 0) => { tone('sine', 95, 40, t, .5, .95); noise(t, .16, .5, 'lowpass', 1900, 200, .8); tone('sawtooth', mf(45 + i), mf(45 + i), t, .5, .16); tone('square', mf(57 + i), mf(57 + i), t, .35, .07); FX.buzz(t + .05, .25); },
  tick: (t, i = 0) => { tone('square', mf(60 + i), mf(60 + i), t, .09, .1); tone('sine', 140, 60, t, .12, .4); noise(t, .06, .16, 'bandpass', 3000, 1500, 2); },
  sting: t => { [[50, 0], [49, .34], [48, .68]].forEach(([n, d], i) => { const l = i === 2 ? 1.5 : .3; tone('sawtooth', mf(n), mf(n), t + d, l, .2); tone('sawtooth', mf(n + 6), mf(n + 6), t + d, l, .13); tone('sine', mf(n - 12), mf(n - 12), t + d, l, .5); }); },
  heart: t => { tone('sine', 75, 40, t, .13, .9); tone('sine', 66, 36, t + .19, .15, .7); },
  fall: t => { tone('sine', 1500, 240, t, .85, .22); },
  thud: t => { tone('sine', 110, 36, t, .35, 1); noise(t, .25, .5, 'lowpass', 900, 120, .7); },
  birds: t => { for (let i = 0; i < 9; i++) tone('sine', 2300 + (i * 731) % 900, 3100 + (i * 317) % 700, t + i * .27, .1, .07); },
  bubble: t => { for (let i = 0; i < 4; i++) tone('sine', 200 + (i * 173) % 260, 460 + (i * 91) % 240, t + i * .11, .07, .12); },
  warm: t => { [[60, 0], [64, .16], [67, .32], [71, .48], [76, .66]].forEach(([n, d]) => { tone('triangle', mf(n), mf(n), t + d, 1.3, .17); tone('sine', mf(n + 12), mf(n + 12), t + d, .8, .05); }); },
  click: t => tone('triangle', 660, 880, t, .07, .2),
};
export function sfx(n, ...a) {
  if (A.log) A.log.push([A.clock(), n, a]);
  if (!A.ctx || A.ctx.state !== 'running' || A.muted) return;
  G = A.g; try { FX[n](A.ctx.currentTime + .005, ...a); } catch (e) {}
}

// ───── 原創追逐小曲（A 小調，16 小節循環），加雪橇鈴 ─────
const CH = 'Am Am Dm E7 Am F Dm Am C G Am Em F C Dm E7'.split(' ');
const CD = { Am: [45, 57, 60, 64], Dm: [38, 57, 62, 65], E7: [40, 56, 59, 62], F: [41, 57, 60, 65], C: [48, 55, 60, 64], G: [43, 55, 59, 62], Em: [40, 55, 59, 64] };
const ML = [
  69, 0, 72, 76, 0, 76, 74, 72, 71, 72, 69, 0, 64, 0, 69, 0, 74, 0, 77, 81, 0, 81, 79, 77, 76, 75, 76, 80, 0, 76, 71, 0,
  69, 0, 72, 76, 0, 76, 74, 72, 77, 76, 74, 72, 0, 69, 72, 0, 74, 72, 71, 69, 68, 71, 74, 77, 76, 0, 72, 0, 69, 0, 0, 0,
  79, 0, 76, 0, 79, 81, 79, 76, 74, 0, 71, 0, 74, 76, 74, 71, 72, 71, 69, 72, 76, 0, 72, 0, 71, 69, 67, 71, 76, 0, 0, 0,
  77, 0, 72, 0, 77, 79, 77, 72, 76, 0, 72, 0, 76, 77, 76, 72, 74, 76, 77, 74, 81, 0, 77, 0, 80, 0, 76, 0, 71, 74, 73, 71];
function musStep(i, t, mode, d8) {
  const m = G.mus, s = i % 128, b = s >> 3, k = s & 7, c = CD[CH[b]], loud = mode === 'run';
  bell(t, k % 2 ? .1 : .2, m); if (loud) bell(t + d8 / 2, .06, m);
  if (k === 0 || k === 4) { const n = k ? (c[0] + 7 > 50 ? c[0] - 5 : c[0] + 7) : c[0]; tone('triangle', mf(n), mf(n) * .99, t, .2, .75, m); tone('square', mf(n), mf(n), t, .1, .09, m); if (loud) tone('sine', 130, 45, t, .12, .8, m); }
  if (k % 4 === 2) { for (let j = 1; j < 4; j++) tone('sawtooth', mf(c[j]), mf(c[j]), t, .09, .085, m); if (loud) noise(t, .09, .3, 'bandpass', 1900, 1500, .9, m); }
  if (loud && k % 2) noise(t, .03, .12, 'highpass', 8000, 8000, .8, m);
  const n = ML[s]; if (n && (loud || b % 2 === 0)) { tone('triangle', mf(n + (loud ? 0 : 12)), mf(n + (loud ? 0 : 12)), t, .2, loud ? .5 : .24, m); tone('sine', mf(n + 12), mf(n + 12), t, .13, .16, m); tone('sine', mf(n + 24), mf(n + 24), t, .04, .1, m); if (loud && i % 256 > 127) tone('square', mf(n - 12), mf(n - 12), t, .13, .07, m); }
}
export function music(mode, bpm) {
  if (A.log && (mode !== A.mode)) A.log.push([A.clock(), 'music', [mode, bpm || A.bpm]]);
  if (bpm) A.bpm = bpm; if (mode === A.mode) return; const was = A.mode; A.mode = mode; if (was === 'off') { A.step = 0; A.next = 0; }
}
export function pump() { // 每一格呼叫：把接下來 0.2 秒的音符排好
  if (!A.ctx || A.ctx.state !== 'running' || A.mode === 'off') return; const now = A.ctx.currentTime; if (A.next < now) A.next = now + .06; G = A.g;
  const d8 = 30 / (A.mode === 'menu' ? 112 : A.bpm); while (A.next < now + .22) { if (!A.muted) musStep(A.step, A.next, A.mode, d8); A.step++; A.next += d8; }
}
// 錄影用：把示範模式記下來的聲音事件重新算成一段 WAV（?demo=1 跑完後呼叫）
export async function renderAudio(sec) {
  const C = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new C(2, Math.ceil(sec * 44100), 44100), keep = G; G = graph(c);
  let md = 'off', bpm = 138, st = 0, nx = 0; const ev = (A.log || []).slice();
  const run = to => { if (md !== 'off') { const d8 = 30 / (md === 'menu' ? 112 : bpm); while (nx < to) { musStep(st++, nx + .02, md, d8); nx += d8; } } };
  for (const [t, n, a] of ev) { if (t > sec) break; if (n === 'music') { run(t); if (md === 'off') { st = 0; nx = t; } md = a[0]; bpm = a[1]; } else try { FX[n](t + .005, ...a); } catch (e) {} } run(sec);
  G = keep; const b = await c.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1), n = b.length, u = new DataView(new ArrayBuffer(44 + n * 4)), w = (o, s) => [...s].forEach((x, i) => u.setUint8(o + i, x.charCodeAt(0)));
  w(0, 'RIFF'); u.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); u.setUint32(16, 16, true); u.setUint16(20, 1, true); u.setUint16(22, 2, true); u.setUint32(24, 44100, true); u.setUint32(28, 176400, true); u.setUint16(32, 4, true); u.setUint16(34, 16, true); w(36, 'data'); u.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { u.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); u.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
  return new Blob([u.buffer], { type: 'audio/wav' });
}
