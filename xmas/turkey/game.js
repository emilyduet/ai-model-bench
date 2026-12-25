// 火雞大逃亡 – 遊戲本體。 EmilyDuet
import * as THREE from 'three';
import * as W from './world.js';
import { A, unlock, mute, hush, sfx, music, pump, renderAudio } from './audio.js';
const $ = i => document.getElementById(i), { LANE, CL } = W, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => (t = clamp(t), t * t * (3 - 2 * t)), damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const Q = new URLSearchParams(location.search), DEMO = +(Q.get('demo') || 0), GOAL = DEMO === 1 ? 800 : 1280, KM = 240, N = GOAL / CL;
const store = { get: k => { try { return localStorage.getItem('turkey.' + k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem('turkey.' + k, v); } catch (e) {} } };

// ───── 畫面基本設定 ─────
const canvas = $('c'), R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .3, 260); scene.fog = new THREE.Fog(0x3a4a86, 38, 128);
const hemi = new THREE.HemisphereLight(0x9fb2ff, 0x6a4a50, 2), sun = new THREE.DirectionalLight(0xdfe8ff, 2.2), warm = new THREE.DirectionalLight(0xffa860, .8), spot = new THREE.PointLight(0xff5020, 0, 30, 1.2); scene.add(hemi, sun, sun.target, warm, warm.target, spot);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 26, bottom: -12, near: 1, far: 60 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
const sky = W.makeSky(), snow = W.makeSnow(1100), dots = new W.Dots(420), sparks = new W.Dots(760, true); scene.add(sky, snow, dots.m, sparks.m);
const C = h => new THREE.Color().setHex(h), SKY = {
  tp: { top: 0x0b1238, mid: 0x2a3a78, hor: 0x5b68a6, hs: 0xc4ccf4, hg: 0x9a7466, hi: 2.35, sun: 0xfff0e2, si: 2.2, wc: 0xffa45c, wi: 1.35, sn: 1, mt: .5, st: .5 },
  nm: { top: 0x170a30, mid: 0x46235c, hor: 0x8a4a6c, hs: 0xffd6c8, hg: 0x8a5a44, hi: 2.1, sun: 0xffecd8, si: 2, wc: 0xffa060, wi: 1.2, sn: .35, mt: .3, st: .3 },
  ct: { top: 0x061433, mid: 0x17406c, hor: 0x4a86a0, hs: 0xc4e4f8, hg: 0x7a7a50, hi: 2.3, sun: 0xfff4e0, si: 2.4, wc: 0xffc080, wi: 1, sn: .16, mt: 1, st: 1 },
  cy: { top: 0x150f38, mid: 0x4a2a58, hor: 0x9a5a56, hs: 0xffc8b0, hg: 0x8a5a40, hi: 2.2, sun: 0xffeadc, si: 2, wc: 0xff9a50, wi: 1.1, sn: .2, mt: .5, st: .5 }
};
SKY.cz = SKY.cy; for (const s of Object.values(SKY)) { for (const k of ['top', 'mid', 'hor']) s[k + 'S'] = new THREE.Color().setHex(s[k], THREE.LinearSRGBColorSpace); s.fog = C(s.hor); s.hsC = C(s.hs); s.hgC = C(s.hg); s.sunC = C(s.sun); s.wcC = C(s.wc); }
const cur = {};
function mood(key, dt) { // 天空、霧、燈光慢慢換
  const s = SKY[key], k = dt > 5 ? 1 : 1 - Math.exp(-1.1 * dt), u = sky.material.uniforms; u.top.value.lerp(s.topS, k); u.mid.value.lerp(s.midS, k); u.hor.value.lerp(s.horS, k); scene.fog.color.lerp(s.fog, k);
  hemi.color.lerp(s.hsC, k); hemi.groundColor.lerp(s.hgC, k); sun.color.lerp(s.sunC, k); warm.color.lerp(s.wcC, k); hemi.intensity = lerp(hemi.intensity, s.hi, k); sun.intensity = lerp(sun.intensity, s.si, k); warm.intensity = lerp(warm.intensity, s.wi, k);
  u.mt.value = lerp(u.mt.value, s.mt, k); u.st.value = lerp(u.st.value, s.st, k); snow.material.uniforms.a.value = lerp(snow.material.uniforms.a.value, s.sn, k);
}

// ───── 路段：排好順序，跑過就回收 ─────
const src = W.chunks(), pool = new Map(), live = new Map(); let fin = null, room = null;
const secOf = i => { if (G.endless) return ['cz', 'ct', 'nm', 'tp'][Math.floor(Math.max(0, i) / 6) % 4]; const f = i / N; return f < .28 ? 'tp' : f < .54 ? 'nm' : f < .8 ? 'ct' : 'cy'; };
function pick(i) { const s = secOf(i), first = i > 0 && secOf(i - 1) !== s, a = (first && src[s + 'G']) || src[s]; return a[((i % a.length) + a.length) % a.length]; }
function tiles(z) {
  const c = Math.floor(-z / CL), last = G.endless ? 1e9 : N - 1, lo = G.st === 'finale' || G.st === 'card' ? c - 2 : c - (G.st === 'menu' || G.st === 'intro' ? 3 : 1), hi = Math.min(last, c + (G.st === 'menu' ? 1 : 3));
  for (const [i, m] of live) if (i < lo || i > hi) { scene.remove(m); pool.get(m.userData.s).push(m); live.delete(i); }
  for (let i = lo; i <= hi; i++) if (!live.has(i)) { const s = pick(i); let p = pool.get(s); if (!p) pool.set(s, p = []); const m = p.pop() || s.clone(); m.userData.s = s; m.position.z = -i * CL; scene.add(m); live.set(i, m); }
}
const clearTiles = () => { for (const [i, m] of live) { scene.remove(m); pool.get(m.userData.s).push(m); } live.clear(); };

// ───── 角色和東西 ─────
const tk = W.makeTurkey(), ch = W.makeChef(); scene.add(tk.root, ch.root); ch.root.scale.setScalar(.86);
const OM = W.obstacleModels(), opool = {}, corn = new THREE.InstancedMesh(W.cornGeo(), W.propMat, 90); corn.frustumCulled = false; corn.castShadow = true; scene.add(corn);
const items = { hat: W.hatItem(), tea: W.teaItem() }; for (const k in items) { items[k].visible = false; items[k].scale.setScalar(1.15); scene.add(items[k]); }
const cars = []; { const k = new W.Kit(); k.rbox(1.7, .7, 3.6, .15, 0, .55, 0, 0xe8edf4).rbox(1.5, .6, 1.9, .15, 0, 1.1, .1, 0x34405c).box(1.3, .16, .06, 0, .6, 1.82, 0xff3a28, { glow: 1.8 }).box(1.3, .16, .06, 0, .55, -1.82, 0xfff2c8, { glow: 1.8 }).halo(1.4, 0, .6, 1.9, 0xff4030, .6); const p = k.group(false, false); for (let i = 0; i < 6; i++) { const m = i ? p.clone() : p; cars.push(m); m.visible = false; scene.add(m); } }
const G = { st: 'menu', t: 0, dist: 0, x: 0, lane: 0, y: 0, vy: 0, roll: 0, speed: 0, score: 0, corn: 0, danger: 0, inv: 0, hat: 0, tea: 0, gap: 5, slow: 0, endless: false, time: 0, shake: 0, buf: null, bufT: 0, combo: 0, comboT: 0, km: 0, top: .5, ft: 0, hint: {}, smash: 0, gapHold: 0, base: 0 };
let rows = [], corns = [], drops = [], obs = [], flying = [], nextRow = 0, safe = 0, itemPlan = [], rnd = Math.random, rowN = 0, clock = 0;
const P = { eye: 1, lx: 0, ly: 0, yaw: 0, pitch: 0, beak: 0, wing: .2, fear: 0, run: 0, happy: false, x: false, ph: 0, q: 1, qv: 0, wob: 0, blink: 2, fall: 0, sit: 0, cheer: 0 };

function reset(endless) {
  for (const o of [...obs, ...flying]) freeObs(o); rows = []; corns = []; drops = []; obs = []; flying = []; clearTiles();
  Object.assign(G, { dist: 0, x: 0, lane: 0, y: 0, vy: 0, roll: 0, speed: 0, danger: 0, inv: 0, hat: 0, tea: 0, gap: 5, slow: 0, hits: 0, endless, time: 0, shake: 0, buf: null, ft: 0, gapHold: 0, combo: 0 });
  if (!endless) { G.score = 0; G.corn = 0; G.km = 0; G.smash = 0; } G.base = endless ? G.score : 0; rnd = DEMO ? W.rng(DEMO * 1225 + 6) : Math.random; nextRow = endless ? 60 : 50; safe = 0; rowN = 0;
  itemPlan = endless ? [120, 330] : [.17, .37, .56, .7, .87].map(f => f * GOAL); itemPlan.kind = endless ? 1 : 0; Object.assign(P, { x: false, happy: false, fall: 0, sit: 0, wob: 0, cheer: 0, eye: 1, q: 1, qv: 0 });
  tk.stars.visible = tk.scarf.visible = false; tk.root.rotation.set(0, 0, 0); tk.root.visible = ch.root.visible = true; ch.oven.visible = true; ch.happy.visible = false; ch.eye.forEach(e => e.visible = true); ch.root.rotation.set(0, 0, 0); spot.intensity = 0; if (fin) fin.g.visible = false; if (room) room.visible = false; scene.fog.near = 38; scene.fog.far = 128; W.U.fade.value.set(60, 60); $('cap').classList.remove('on'); bubble(''); $('skip').classList.add('hide'); mood(secOf(0), 99);
}
const freeObs = o => { scene.remove(o.m); o.m.scale.setScalar(1); o.m.rotation.set(0, 0, 0); (opool[o.k] ||= []).push(o.m); };
function putObs(type, lane, d) { const v = OM[type], n = rnd() * v.length | 0, k = type + n, m = (opool[k] ||= []).pop() || v[n].clone(), o = { type, lane, d, m, k, x: lane * LANE, ...W.OBS[type] }; m.position.set(o.wide ? 0 : o.x, 0, -d); if (type === 'scooter') m.rotation.y = rnd() < .5 ? 0 : Math.PI; scene.add(m); obs.push(o); return o; }
const LOW = { tp: ['bucket', 'scooter', 'cone', 'steam'], nm: ['steam', 'bucket', 'steam', 'cone'], ct: ['cone', 'scooter', 'cone', 'bucket'], cy: ['steam', 'scooter', 'cone', 'bucket'], cz: ['steam', 'scooter', 'cone', 'bucket'] };
function spawn() { // 一排一排排障礙，一定留得出一條活路，玉米會帶路
  while (nextRow < G.dist + 125) {
    if (!G.endless && nextRow > GOAL - 34) return; const d = nextRow, f = G.endless ? 1 : d / GOAL, dif = G.endless ? clamp(.75 + G.time / 160, 0, 1.15) : f * .85, sec = secOf(Math.floor(d / CL)), low = LOW[sec], lo = () => low[rnd() * 4 | 0], vAt = speedAt(d), prev = safe;
    let kind; const n = rowN++; if (!G.endless && n < 4) kind = ['one', 'jump', 'roll', 'two'][n]; else { const r = rnd(); kind = r < .2 ? 'one' : r < .36 ? 'jump' : r < .52 ? 'roll' : r < .7 ? 'two' : r < .86 ? 'mix' : 'wall'; }
    const row = { d, act: null, safe: prev, done: false }, others = l => [-1, 0, 1].filter(q => q !== l);
    if (kind === 'one') { putObs(rnd() < .5 ? 'cart' : lo(), prev, d); const c = others(prev).filter(q => Math.abs(q - prev) === 1); row.safe = c[rnd() * c.length | 0]; if (rnd() < dif) putObs(lo(), others(row.safe).find(q => q !== prev), d + 1); }
    else if (kind === 'jump') { const t = lo(); for (const q of [-1, 0, 1]) putObs(rnd() < .75 ? t : lo(), q, d); row.act = 'jump'; }
    else if (kind === 'roll') { putObs('line', 0, d); row.act = 'roll'; }
    else if (kind === 'two') { let c = [-1, 0, 1].filter(q => Math.abs(q - prev) <= 1); row.safe = c[rnd() * c.length | 0]; for (const q of others(row.safe)) putObs(rnd() < .7 ? 'cart' : lo(), q, d + rnd()); }
    else if (kind === 'mix') { const c = [-1, 0, 1].filter(q => Math.abs(q - prev) <= 1); row.safe = c[rnd() * c.length | 0]; row.act = 'jump'; putObs(lo(), row.safe, d); for (const q of others(row.safe)) putObs('cart', q, d); }
    else { row.safe = prev; for (const q of others(prev)) for (let j = 0; j < 2; j++) putObs(rnd() < .6 ? 'cart' : 'scooter', q, d + j * 3.4); }
    safe = row.safe; rows.push(row); const gapT = lerp(1.32, .86, clamp(dif)) * (kind === 'wall' ? 1.2 : 1), next = d + vAt * gapT;
    // 玉米：這一排的安全線，跳的地方排成弧線
    if (rnd() < .82) { const x = safe * LANE; if (row.act === 'jump') for (let j = -2; j <= 2; j++) corns.push({ x, y: .7 + 1.5 * (1 - (j / 2.6) ** 2), d: d + j * vAt * .115 }); else if (row.act === 'roll') for (let j = -1; j <= 1; j++) corns.push({ x, y: .45, d: d + j * 2.7 }); else for (let j = 0; j < 4; j++) corns.push({ x, y: .5, d: d - 2.5 + j * 2.7 }); }
    if (itemPlan.length && next > itemPlan[0]) { itemPlan.shift(); const k = itemPlan.kind++ % 2 ? 'hat' : 'tea'; if (G.endless) itemPlan.push(next + 480); drops.push({ k, x: safe * LANE, d: d + vAt * gapT * .34 }); }
    nextRow = next;
  }
}
const speedAt = d => G.endless ? Math.min(34, 19 + G.time * .11) : lerp(13.6, 18.6, d / GOAL);

// ───── 粒子小工具 ─────
const rr = (a, b) => a + Math.random() * (b - a), CF = [[1, .35, .3], [1, .82, .3], [.35, .8, .5], [.4, .7, 1], [1, .55, .8], [1, 1, 1]];
const puff = (x, y, z, n, c = [.92, .94, 1], s = .5, v = 2) => { for (let i = 0; i < n; i++) dots.add({ x, y, z, vx: rr(-v, v), vy: rr(.3, v), vz: rr(-v, v), dr: 3, s: s * .5, s2: s * 1.5, a: .75, m: rr(.35, .7), c }); };
const feathers = (x, y, z, n) => { for (let i = 0; i < n; i++) dots.add({ x, y, z, vx: rr(-4, 4), vy: rr(1, 6), vz: rr(-4, 3), g: 5, dr: 1.6, s: rr(.16, .3), sh: 1, w: rr(-6, 6), m: rr(.8, 1.7), c: [[.42, .23, .13], [.8, .2, .15], [.95, .55, .15]][i % 3] }); };
const twinkle = (x, y, z, n, c = [1, .85, .35]) => { for (let i = 0; i < n; i++) sparks.add({ x, y, z, vx: rr(-3, 3), vy: rr(0, 4), vz: rr(-3, 3), g: 6, dr: 1, s: rr(.12, .26), s2: .02, sh: 3, w: rr(-5, 5), m: rr(.3, .6), c }); };
const confetti = (x, y, z, n, up = 9) => { for (let i = 0; i < n; i++) dots.add({ x: x + rr(-3, 3), y: y + rr(0, 2), z: z + rr(-3, 3), vx: rr(-4, 4), vy: rr(up * .4, up), vz: rr(-4, 4), g: 5, dr: 1.3, s: rr(.14, .26), sh: 1, w: rr(-9, 9), m: rr(1.8, 3.6), fl: .05, c: CF[i % 6] }); };
const shells = []; const firework = (x, y, z, c, big = 1) => { shells.push({ x, y, z, c, t: .28, big }); for (let i = 0; i < 8; i++) sparks.add({ x, y: y - 8 + i, z, vy: 4, s: .3, s2: .05, m: .2 + i * .03, c: [1, .8, .5] }); sfx('boom', rr(.8, 1.3)); };
function shellTick(dt) { for (let i = shells.length; i--;) { const s = shells[i]; if ((s.t -= dt) > 0) continue; shells.splice(i, 1); const n = 58; for (let j = 0; j < n; j++) { const u = j / n * 2 - 1, a = j * 2.4, r = Math.sqrt(1 - u * u), v = rr(8, 10) * s.big; sparks.add({ x: s.x, y: s.y, z: s.z, vx: Math.cos(a) * r * v, vy: u * v, vz: Math.sin(a) * r * v, g: 4, dr: 1.5, s: .85 * s.big, s2: .15, m: rr(.9, 1.6), c: j % 5 ? s.c : [1, 1, .9] }); } sparks.add({ x: s.x, y: s.y, z: s.z, s: 9 * s.big, s2: 12, a: .5, m: .3, c: s.c }); } }

// ───── 文字 ─────
const HUD = { sc: $('sc'), cn: $('cn'), km: $('kmn'), where: $('where'), fill: $('fill'), me: $('me'), him: $('him') }; const txt = (e, v) => { if (e._v !== v) { e._v = v; e.textContent = v; } };
function toast(a, b = '', long) { const t = $('toast'); t.className = ''; t.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; t.append(s); } void t.offsetWidth; t.className = long ? 'go long' : 'go'; }
let bubT = 0, bubW = null; function bubble(s, sec = 1.8, who = ch) { const b = $('bubble'); if (s) { b.textContent = s; bubT = sec; bubW = who; } else bubT = 0; b.style.opacity = s ? 1 : 0; b._w = b.offsetWidth; b._h = b.offsetHeight; }
const v3 = new THREE.Vector3(); function bubbleTick(dt) { if (bubT <= 0) return; bubT -= dt; const b = $('bubble'); if (bubT <= 0) { b.style.opacity = 0; return; } (bubW === ch ? ch.head : tk.head).getWorldPosition(v3); v3.y += bubW === ch ? 1.35 : .9; v3.project(cam); const x = clamp((v3.x * .5 + .5) * vw, b._w / 2 + 8, vw - b._w / 2 - 8), y = clamp((-v3.y * .5 + .5) * vh - b._h - 6, 8, vh - b._h - 26); b.style.transform = `translate(${x - b._w / 2}px,${y}px)`; }
const cap = (h, on = true) => { const c = $('cap'); if (h) c.innerHTML = h; c.classList.toggle('on', on); };
const CITY = [[0, '台北'], [16, '新北'], [34, '桃園'], [68, '新竹'], [100, '苗栗'], [140, '台中'], [178, '彰化'], [206, '雲林'], [238, '嘉義'], [262, '台南'], [306, '高雄'], [346, '屏東'], [410, '台東'], [500, '花蓮'], [590, '宜蘭'], [640, '台北']];
const cityAt = k => { if (k > 640) k = (k - 640) % 640; let c = '台北'; for (const [a, n] of CITY) if (k >= a) c = n; return c; };
const LINE = { 台北: '捷運卡都還沒嗶，就被追上了。', 新北: '才過一座橋，腿就軟了。', 桃園: '到桃園才想起來，火雞不會飛。', 新竹: '新竹風太大，把你吹回廚師懷裡。', 苗栗: '草莓都還沒採到，先被採走了。', 台中: '想說喝杯珍奶再逃，然後就沒有然後了。', 彰化: '肉圓太香，你停下來聞了三秒。', 雲林: '差一點就到嘉義。其實沒到，比較好。', 嘉義: '都聞到飯香了，怎麼還往前跑？', 台南: '跑到台南，發現早餐就有火雞肉。', 高雄: '天氣太熱，自己先變成烤火雞。', 屏東: '再跑就掉進海裡了，休息一下。', 台東: '太陽都出來了，你還在跑。', 花蓮: '跑到花蓮，廚師說風景真好。', 宜蘭: '環島快跑完了，腿還在嗎？' };

// ───── 輸入：手指滑動（一次可以連滑）、方向鍵 ─────
const act = { left: () => move(-1), right: () => move(1), up: () => jump(), down: () => roll() };
const playing = () => G.st === 'run' || (G.st === 'intro' && G.t > .3);
function input(k) { if (DEMO && !G.pilotOff && !act.auto) return; if (playing()) act[k](); }
function move(s) { const n = clamp(G.lane + s, -1, 1); if (n === G.lane) { P.wob = .12; return; } G.lane = n; sfx('lane'); }
function jump() { if (G.y > .02 || G.vy > 0) { G.buf = 'up'; G.bufT = .22; return; } G.roll = 0; G.vy = 12.2; P.qv = 5; sfx('jump'); if (Math.random() < .35) sfx('gobble', 560, .3, .16); puff(G.x, .1, -G.dist, 5); }
function roll() { if (G.y > .05) { G.vy = Math.min(G.vy, -20); G.buf = 'down'; G.bufT = .4; return; } G.roll = .62; P.qv = -4; sfx('roll'); puff(G.x, .1, -G.dist, 6); }
const ptr = new Map();
addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('button,a')) return; ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, last: null }); if (A.ctx && A.ctx.state !== 'running') unlock(); }, { passive: true });
addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; for (const q of ev.length ? ev : [e]) { const dx = q.clientX - p.x, dy = q.clientY - p.y, ax = Math.abs(dx), ay = Math.abs(dy), m = Math.max(ax, ay); if (m < 22) continue; const k = ax > ay ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; if (k === p.last && m < 95) continue; input(k); p.last = k; p.x = q.clientX; p.y = q.clientY; } }, { passive: true });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => ptr.delete(e.pointerId), { passive: true });
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false }); document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());
const KEY = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowDown: 'down', KeyS: 'down' };
addEventListener('keydown', e => { const k = KEY[e.code]; if (e.code === 'KeyM') return toggleMute(); if (G.st === 'menu' && !DEMO && ready && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); return start(); } if (!k || (G.st === 'card' && e.code === 'Space')) return; e.preventDefault(); if (!e.repeat) input(k); });

// ───── 流程 ─────
let ready = false, muted = store.get('mute') === '1';
const ICON = [`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`, `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`];
function toggleMute() { muted = !muted; mute(muted); store.set('mute', muted ? 1 : 0); icon(); } const icon = () => { $('mute').innerHTML = ICON[+muted]; $('mute').setAttribute('aria-pressed', muted); };
mute(muted); icon(); const best = () => +(store.get('best') || 0), showRec = () => $('rec').textContent = best() ? `最遠紀錄　${best()} 公里${best() >= KM ? '（到過嘉義）' : ''}` : '';
function start(endless = false) {
  unlock(); $('start').classList.add('hide'); $('cardw').classList.add('hide'); reset(endless); G.st = 'intro'; G.t = 0; $('hud').classList.add('on'); music('run', 138); sfx('gobble', 620, .7, .34); sfx('chef', 5); bubble(endless ? '宵夜還沒吃完耶！' : '別跑啊～！', 1.6); P.eye = 1.5; P.qv = 7; if (endless) toast('繼續逃！', '會越來越快喔'); hudTick(true);
}
function hit(o) {
  if (G.inv > 0) return; G.hits++; knock(o); sfx('hit'); G.shake = .5; G.inv = 1.35; G.slow = 1; P.wob = 1; P.eye = 1.6; P.qv = -7; puff(G.x, .8, -G.dist - .5, 10, [1, .95, .85], .7, 4); feathers(G.x, 1, -G.dist, 12); twinkle(G.x, 1.6, -G.dist - .4, 8); G.combo = 0; try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
  if (G.hat > 0) { toast('撞到了！', '還好他認不出來'); return; } if (G.danger > 0) return caught(); G.danger = 7; toast('撞到了！', '再撞一次就被抓'); setT(.55, () => { bubble(['等等我～！', '鍋子滾了啦！', '快涼掉了！', '你跑什麼～！'][G.hint.b = ((G.hint.b ?? 0) + 1) % 4], 2); sfx('chef', 4); });
}
function knock(o) { o.hit = true; const s = o.wide ? 0 : (Math.sign(o.x - G.x) || (Math.random() < .5 ? -1 : 1)); o.v = [s * rr(4, 7), rr(7, 10), -G.speed - rr(4, 8)]; o.w = [rr(-7, 7), rr(-5, 5), rr(-7, 7)]; o.life = 1.6; obs.splice(obs.indexOf(o), 1); flying.push(o); if (o.type === 'bucket') for (let i = 0; i < 14; i++) dots.add({ x: o.x, y: .8, z: -o.d, vx: rr(-4, 4), vy: rr(2, 6), vz: rr(-6, 0), g: 14, s: .25, m: .7, sh: 2, a: .8, c: [.55, .8, 1] }); if (o.type === 'steam') for (let i = 0; i < 9; i++) dots.add({ x: o.x, y: .9, z: -o.d, vx: rr(-4, 4), vy: rr(3, 8), vz: rr(-9, -2), g: 15, s: .32, m: 1.2, sh: 2, c: [1, .97, .9], fl: .12 }); }
const later = []; const setT = (t, f) => later.push({ t, f });
function caught() { G.st = 'caught'; G.t = 0; music('off'); bubble(''); $('vig').style.opacity = 0; toast('抓到了！'); sfx('gobble', 760, .8, .4); later.length = 0; G.gap0 = G.gap; for (const o of [...obs]) if (o.d < G.dist + 5) { obs.splice(obs.indexOf(o), 1); freeObs(o); } corns = corns.filter(c => c.d > G.dist + 5); }
function hotpot() {
  G.st = 'hotpot'; G.t = 0; if (!room) { room = W.hotpotRoom(); room.position.set(600, 0, 0); scene.add(room); } room.visible = true; $('hud').classList.remove('on'); clearTiles(); for (const o of [...obs, ...flying]) freeObs(o); obs = []; flying = []; corns = []; drops = []; P.sit = 1; P.wob = 0; P.x = false; P.run = 0; G.hat = G.tea = 0; tk.scarf.visible = true; ch.oven.visible = false; ch.eye.forEach(e => e.visible = false); ch.happy.visible = true; scene.fog.near = 200; scene.fog.far = 400; W.U.bend.value.set(0, 0); W.U.fade.value.set(60, 60); mood('cy', 99); snap = true; sfx('warm'); music('menu'); dots.a.forEach(p => p.l = 0); sparks.a.forEach(p => p.l = 0);
}
function card(win) {
  G.st = 'card'; G.win = win; const km = Math.round(G.km), was = best(), rec = km > was; if (rec) store.set('best', km); const c = cityAt(Math.max(0, km)); $('ch').textContent = win ? '恭喜！你逃到了\n全台灣最危險的地方' : `在${c}被抓去吃火鍋`; $('cp').textContent = win ? '這裡滿街都在賣火雞肉飯。' : (km > 640 ? '環島都跑完了，你是認真的火雞。' : LINE[c]); $('n1').textContent = G.score; $('n2').textContent = km + ' 公里'; $('n3').textContent = Math.max(was, km) + ' 公里' + (rec && was ? '！' : ''); $('more').classList.toggle('hide', !win); $('again').classList.toggle('b2', !!win); cap('', false); $('cardw').classList.remove('hide'); G.top = ($('cardw').firstElementChild.offsetTop) / vh; $('skip').classList.add('hide'); showRec(); if (rec && !win) sfx('power');
}
const note = s => { const n = $('note'); n.textContent = s; n.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove('on'), 2600); };
async function share() {
  const km = Math.round(G.km), url = location.origin + location.pathname, text = G.win ? `我在「火雞大逃亡」從台北逃到嘉義了！結果看到招牌我就昏倒了，換你試試看：` : `我在「火雞大逃亡」逃了 ${km} 公里，在${cityAt(km)}被抓去吃火鍋，你能逃更遠嗎？`;
  if (navigator.share) try { await navigator.share({ title: '火雞大逃亡', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  const s = text + ' ' + url; let ok = false; try { await navigator.clipboard.writeText(s); ok = true; } catch (e) { const t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); } note(ok ? '已經複製好了，貼給朋友吧' : '複製不了，請直接傳網址給朋友');
}
$('go').onclick = () => start(); $('again').onclick = () => { sfx('click'); start(); }; $('more').onclick = () => { sfx('click'); start(true); }; $('share').onclick = share; $('mute').onclick = () => { unlock(); toggleMute(); $('mute').blur(); }; $('skip').onclick = () => { if (G.st === 'finale') { for (const s of fin.signs) s.on = 1; G.ft = Math.max(G.ft, 21.4); evI = EV.findIndex(e => e[0] > 21.3); fin.big.forEach(b => b.on = 1); fin.board.on = fin.mas.on = 1; P.fall = 1; P.x = true; P.happy = false; tk.stars.visible = true; music('off'); $('toast').className = ''; } };
let paused = false; document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(true); if (!DEMO && (playing() || G.st === 'intro')) { paused = true; $('pause').classList.remove('hide'); } } else { lastT = 0; if (!paused) hush(false); } }); $('resume').onclick = () => { paused = false; $('pause').classList.add('hide'); hush(false); unlock(); lastT = 0; };

// ───── 結局的節奏表 ─────
let evI = 0; const wave = { i: 0 };
const EV = [
  [0, () => { music('off'); sfx('fanfare'); $('hud').classList.remove('on'); toast('嘉義到了！'); confetti(G.x, 3, -G.dist - 9, 70, 11); G.danger = 0; G.hat = G.tea = 0; }],
  [.9, () => firework(-7, 17, -GOAL + 14, [1, .4, .3])], [1.6, () => { firework(8, 20, -GOAL + 10, [.4, .8, 1]); if (store.get('won')) $('skip').classList.remove('hide'); }],
  [2.3, () => { toast('終於安全了！', '', true); sfx('gobble', 640, .8, .3); confetti(0, 4, -G.dist, 60, 9); P.cheer = 1; }], [2.7, () => firework(-6, 15, -GOAL + 16, [1, .8, .3], 1.15)], [3.2, () => firework(6, 18, -GOAL + 14, [.5, 1, .5])], [3.7, () => { firework(-1, 21, -GOAL + 8, [1, .5, .9], 1.25); confetti(0, 5, -G.dist, 50, 8); sfx('gobble', 700, .5, .26); }], [4.4, () => firework(-9, 16, -GOAL + 12, [.5, .7, 1])], [4.9, () => firework(7, 16, -GOAL + 14, [1, .6, .2], 1.1)],
  [5.9, () => { P.cheer = 0; sfx('buzz', .35); fin.flash = .2; }], [6.3, () => { sfx('buzz', .2); fin.flash = .35; }], [6.6, () => { bubble('……？', 1.3, tk); fin.flash = .3; sfx('buzz', .5); }],
  ...[0, 1, 2, 3].map(i => [8.7 + i * .62, () => { fin.big[i].on = 1; sfx('clunk', i * 2); G.shake = .28; for (let j = 0; j < 14; j++) sparks.add({ x: (i - 1.5) * 5 + rr(-2, 2), y: 19 + rr(-2, 2), z: -GOAL + fin.CZ - 27, vx: rr(-5, 5), vy: rr(-2, 6), g: 9, s: .6, m: rr(.4, .9), c: [1, .8, .3] }); }]),
  [11.3, () => { fin.board.on = fin.mas.on = 1; sfx('clunk', 9); sfx('power'); G.shake = .3; }],
  [12.6, () => { wave.i = 0; wave.t = 0; }], [16.5, () => { sfx('heart'); }], [17.1, () => { sfx('sting'); P.eye = 1.6; }], [17.3, () => sfx('heart')], [18.0, () => sfx('heart')], [18.7, () => { sfx('fall'); P.fallT = 1; }], [19.45, () => { sfx('thud'); G.shake = .45; puff(0, .2, -G.dist + 1, 22, [1, .95, .9], 1, 5); feathers(0, .6, -G.dist + .8, 16); P.x = true; tk.stars.visible = true; }], [19.8, () => sfx('birds')],
  [20.5, () => { cap('全台灣最危險的地方，<b>就是這裡</b>。'); music('menu'); }], [21.4, () => { ch.oven.visible = false; ch.happy.visible = true; ch.eye.forEach(e => e.visible = false); G.gap = 9; }], [23.2, () => { bubble('原來你要帶我來吃宵夜！', 3.4); sfx('chef', 6); }], [25.6, () => { store.set('won', 1); G.km = KM; card(true); }]
];
function arrive() { G.st = 'finale'; G.ft = 0; evI = 0; P.fallT = 0; G.km = KM; if (!fin) { fin = W.finaleSet(); scene.add(fin.g); } }
function finSetup() { if (!fin) { fin = W.finaleSet(); fin.g.traverse(o => o.frustumCulled = false); scene.add(fin.g); } if (!fin.g.visible || !fin.go) { fin.g.visible = true; fin.go = 1; fin.g.position.z = -GOAL; fin.flash = 0; for (const s of [...fin.signs, ...fin.big, fin.board, fin.mas]) { s.on = 0; s.l = 0; s.material.color.setScalar(.03); if (s.material.transparent) s.material.opacity = 0; } fin.halo.material.uniforms.a.value = 0; wave.i = 1e9; } }
const ORD = []; [35, 58, 81, 104, 127, 150].forEach((d, i) => [-1, 1].forEach((s, j) => ORD.push([s * d, i * 2 + j]))); ORD.sort((a, b) => a[0] - b[0]);
function finaleTick(dt) {
  G.ft += dt; while (evI < EV.length && EV[evI][0] <= G.ft) { const e = EV[evI++]; e[1](); if (G.st !== 'finale') break; } const t = G.ft; const stop = GOAL + 15; G.speed = clamp((stop - G.dist) * 1.6, 0, 18); G.dist = Math.min(stop, G.dist + G.speed * dt); G.x = damp(G.x, 0, 3, dt); G.lane = 0; G.y = Math.max(0, G.y + (G.vy -= 37 * dt) * dt); if (!G.y) G.vy = 0; G.roll = 0;
  if (t > 12.6 && wave.i < 12) { wave.t += dt; while (wave.i < 12 && wave.t > wave.i * .27) { const n = ORD[wave.i][1]; for (let j = 0; j < 3; j++) fin.signs[n * 3 + j].on = 1; sfx('tick', wave.i); if (++wave.i === 12) fin.signs.forEach(s => s.on = 1); } }
  if (P.fallT) P.fall = Math.min(1, P.fall + dt * (.35 + P.fall * 3.4)); if (t > 21.4) G.gap = damp(G.gap, 1.2, 1.7, dt); else G.gap = Math.max(G.gap, 4) + dt * 6;
  if (P.cheer && G.y === 0 && t > 2.4) { G.vy = 9; P.qv = 4; sfx('jump'); }
}
function signTick(dt) {
  if (!fin || !fin.g.visible) return; fin.flash = Math.max(0, fin.flash - dt); const f = fin.flash > 0 && Math.sin(clock * 70) > -.2 ? .4 : 0; let tot = 0;
  for (const s of fin.signs) { s.l = s.on ? damp(s.l, 1, 9, dt) : 0; const fl = s.on && s.l < .9 ? (Math.sin(clock * 90) > 0 ? 1 : .35) : 1; s.material.color.setScalar(.03 + .97 * s.l * fl); tot += s.l; }
  for (const s of fin.big) { s.l = s.on ? damp(s.l, 1, 10, dt) : f; s.material.color.setScalar(1); s.material.opacity = s.l * (s.on && s.l < .92 && Math.sin(clock * 80) < 0 ? .4 : 1); } const n = fin.big.reduce((a, b) => a + b.on, 0) / 4;
  fin.board.l = fin.board.on ? damp(fin.board.l, 1, 6, dt) : 0; fin.board.material.color.setScalar(.03 + .16 * n + .8 * fin.board.l * (.94 + .06 * Math.sin(clock * 9))); fin.mas.l = fin.mas.on ? damp(fin.mas.l, 1, 6, dt) : 0; fin.mas.material.color.setScalar(1); fin.mas.material.opacity = fin.mas.l; fin.mas.scale.setScalar(.6 + .4 * fin.mas.l + Math.sin(clock * 3) * .025); fin.mas.rotation.z = Math.sin(clock * 2) * .06; fin.halo.material.uniforms.a.value = .2 * f + n * .5 + fin.board.l * .4;
  spot.position.set(0, 7, -G.dist - 6); spot.intensity = f * 50 + n * 26 + Math.min(1, tot / 12) * 8;
  if (Math.random() < dt * 30) dots.add({ x: rr(-1, 1), y: 3.6, z: -GOAL + fin.CZ, vx: rr(-1.6, 1.6), vy: rr(4, 6), vz: rr(-1.6, 1.6), g: 9, s: .25, m: 1.1, sh: 2, a: .75, c: [.7, .92, 1] });
}

// ───── 示範模式：自己看路、自己閃 ─────
function autoplay() {
  const r = rows.find(q => q.d > G.dist - .8); if (!r) return; const eta = (r.d - G.dist) / Math.max(8, G.speed); act.auto = true;
  let clumsy = DEMO === 2 ? G.time > [8.6, 12.4, 99][G.hits] : DEMO === 1 && !G.hits && r.d / GOAL > .33 && G.tea <= 0; if (clumsy && !r.act && !obs.some(o => o.d > r.d - 2 && o.d < r.d + 5 && Math.abs(o.x - G.x) < 1)) { const o = obs.find(o => Math.abs(o.d - r.d) < 4); if (o && eta < 1) while (G.lane !== o.lane) move(Math.sign(o.lane - G.lane)); }
  if (!clumsy) { const it = drops.find(q => q.d > G.dist - .5 && q.d < r.d), to = it ? Math.round(it.x / LANE) : r.safe; if (G.lane !== to && eta < 1.15 && (G.pt = (G.pt || 0) + 1) > 5) { G.pt = 0; move(Math.sign(to - G.lane)); } if (r.act && !r.did && eta < (r.act === 'jump' ? .27 : .24) && Math.abs(G.x - r.safe * LANE) < .8) { r.did = 1; r.act === 'jump' ? jump() : roll(); } } act.auto = false;
}

// ───── 每一格的遊戲邏輯 ─────
function step(dt) {
  G.time += dt; const main = speedAt(G.dist); G.slow = Math.max(0, G.slow - dt * .85); const ramp = clamp((G.time - .3) * 1.1), target = main * ramp * (G.tea > 0 ? 1.62 : 1) * (1 - .55 * ease(G.slow)); G.speed = damp(G.speed, target, 7, dt); G.dist += G.speed * dt;
  if (DEMO && !G.pilotOff) autoplay(); G.x = damp(G.x, G.lane * LANE, 15, dt); const wasAir = G.y > 0; if (wasAir || G.vy > 0) { G.vy -= 37 * dt; G.y += G.vy * dt; if (G.y <= 0) { G.y = 0; G.vy = 0; P.qv = -6; sfx('land'); puff(G.x, .1, -G.dist, 6); if (G.buf && G.bufT > 0) { const b = G.buf; G.buf = null; b === 'up' ? jump() : roll(); } } } G.bufT -= dt; G.roll = Math.max(0, G.roll - dt);
  for (const k of ['danger', 'inv', 'hat', 'tea', 'gapHold']) G[k] = Math.max(0, G[k] - dt); if ((G.comboT -= dt) < 0) G.combo = 0;
  spawn(); if (!G.endless && G.dist > GOAL - 150) finSetup();
  // 撞到沒
  for (const o of [...obs]) { const dz = o.d - G.dist; if (dz < -7) { obs.splice(obs.indexOf(o), 1); freeObs(o); continue; } if (Math.abs(dz) > o.half + .34) continue; if (!o.wide && Math.abs(o.x - G.x) > 1.02) continue; const top = G.y + (G.roll > 0 ? .8 : 1.7), y0 = o.y0 || 0; if (G.y > o.h - .3 || top < y0 + .05) { if (!o.near && !o.wide) o.near = 1; continue; } if (G.tea > 0) { knock(o); sfx('smash'); G.shake = .16; G.smash++; twinkle(G.x, 1, -G.dist - 1, 10); confetti(o.x, .8, -o.d, 6, 6); continue; } hit(o); if (G.st !== 'run' && G.st !== 'intro') return; }
  // 玉米和道具
  const px = G.x, py = G.y + .8, mag = G.tea > 0 ? 2.8 : 1.05; for (let i = corns.length; i--;) { const c = corns[i], dz = c.d - G.dist; if (dz < -5) { corns.splice(i, 1); continue; } if (Math.abs(dz) < mag && Math.abs(c.x - px) < mag && Math.abs(c.y - py) < 1.15 + (G.tea > 0 ? 2 : 0)) { corns.splice(i, 1); G.corn++; G.comboT = 1.3; sfx('corn', G.combo++); twinkle(c.x, c.y + .1, -c.d, 4); } }
  for (let i = drops.length; i--;) { const c = drops[i], dz = c.d - G.dist; if (dz < -5) { drops.splice(i, 1); continue; } if (Math.abs(dz) < 1.1 && Math.abs(c.x - px) < 1.4 && G.y < 2) { drops.splice(i, 1); sfx('power'); twinkle(c.x, 1.2, -c.d, 24); if (c.k === 'hat') { G.hat = 6.5; G.danger = 0; G.gapHold = 2.6; toast('聖誕老人偽裝！'); setT(.7, () => { bubble('咦？火雞呢？', 1.8); sfx('huh'); }); } else { G.tea = 4.2; toast('珍奶衝刺！'); sfx('tea'); } } }
  const g = G.tea > 0 ? 13 : G.hat > 0 ? (G.gapHold > 0 ? 4.6 : 13) : G.danger > 0 ? lerp(5.6, 5, clamp(G.danger / 6)) : G.time < 3 ? 5 : 12.5; G.gap = damp(G.gap, g, G.danger > 6 ? 4 : 2, dt);
  G.score = G.base + Math.floor(G.dist) + G.corn * 10 + G.smash * 20 - (G.endless ? G.eb : 0); G.km = G.endless ? KM + G.dist * KM / 1280 : KM * clamp(G.dist / GOAL);
  // 小提示與換場景
  const nr = rows.find(r => r.d > G.dist); while (rows.length && rows[0].d < G.dist - 10) rows.shift(); if (!G.endless && nr && nr.d - G.dist < G.speed * 1.05) { const k = nr.act || (nr.d < 60 ? 'lane' : ''); if (k && !G.hint[k]) { G.hint[k] = 1; toast({ lane: '左右滑', jump: '往上滑', roll: '往下滑' }[k], { lane: '換線閃開', jump: '跳過去', roll: '滾過去' }[k]); } }
  const s = secOf(Math.floor((G.dist + 6) / CL)); if (s !== G.sec) { if (G.sec && G.time > 2) { toast({ tp: '台北老街', nm: '夜市到了', ct: '高速公路旁的稻田', cy: '快到嘉義了', cz: '嘉義市區' }[s], { tp: '雪越下越大', nm: '人好多，好香', ct: '檳榔樹看著你跑', cy: '應該……安全了吧', cz: '不要看招牌' }[s]); sfx('gate'); } G.sec = s; }
  if (G.endless) A.bpm = 138 + Math.min(44, G.time * .3); if (!G.endless && G.dist >= GOAL - 2) arrive();
}
let stepN = 0; function hudTick(f) {
  txt(HUD.sc, G.score); txt(HUD.cn, G.corn); if (G.endless) { txt(HUD.where, '無限逃亡・' + cityAt(G.km)); txt(HUD.km, Math.floor(G.km)); } else { const l = Math.max(0, Math.ceil(KM - G.km)); txt(HUD.where, `${cityAt(G.km)}・離嘉義還有`); txt(HUD.km, l); } $('track').style.visibility = G.endless ? 'hidden' : '';
  const p = clamp(G.km / KM) * 100; HUD.fill.style.width = p + '%'; HUD.me.style.left = p + '%'; HUD.him.style.left = Math.max(0, p - 3 - G.gap * 1.1) + '%'; for (const [id, v, m] of [['pHat', G.hat, 6.5], ['pTea', G.tea, 4.2]]) { const e = $(id); if (e._on !== v > 0) { e._on = v > 0; e.classList.toggle('hide', !e._on); } if (v > 0) e.lastElementChild.style.transform = `scaleX(${v / m})`; }
  $('vig').style.opacity = G.st === 'run' && G.danger > 0 ? (.45 + .3 * Math.sin(clock * 7)) * clamp(G.danger / 1.5) : 0;
}

// ───── 表情和動作 ─────
function poseTurkey(dt) {
  const st = G.st, T = tk, mv = clamp(G.speed / 9), run = st === 'run' || st === 'intro' || (st === 'finale' && G.speed > 1.5), air = G.y > .05, t = clock; P.ph += dt * (8 + G.speed * .75) * mv; const ph = P.ph, s = Math.sin(ph), c = Math.cos(ph);
  P.qv += (1 - P.q) * 240 * dt; P.qv *= Math.exp(-11 * dt); P.q = clamp(P.q + P.qv * dt, .6, 1.45); const st2 = air ? 1 + clamp(Math.abs(G.vy) * .012, 0, .14) : 1, q = P.q * st2 * (G.roll > 0 ? .84 : 1); T.sq.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q));
  T.root.position.set(G.x, G.y, -G.dist); P.wob = Math.max(0, P.wob - dt * 1.1); const lean = clamp((G.lane * LANE - G.x) * .3, -.5, .5) * (run ? 1 : 0);
  let sx = 0, sy = 0, sz = -lean * .7, py = .85; if (G.roll > 0) { const u = 1 - G.roll / .62; sx = -u * Math.PI * 2; py = .6; } if (P.fall) { const f = ease(P.fall); sx = f * 1.5; py = lerp(.85, .62, f); }
  sz += Math.sin(t * 24) * .28 * P.wob; sy += P.wob > .3 ? Math.sin(t * 13) * .5 * P.wob : 0; T.spin.rotation.set(sx, sy - lean * .9, sz); T.spin.position.y = py;
  T.b.position.y = -.85 + (run && !air ? Math.abs(s) * .1 : Math.sin(t * 3) * .012); T.b.rotation.set(run ? -.16 : 0, 0, run && !air ? s * .07 : 0);
  T.leg.forEach((l, i) => { const k = i ? 1 : -1; l.visible = G.roll <= 0; if (P.sit) { l.rotation.x = 1.45; l.k.rotation.x = -1.2 + Math.sin(t * 3 + i) * .2; } else if (P.fall > .1) { l.rotation.x = .1 + k * .12; l.k.rotation.x = .25 + (P.x && Math.sin(t * 2.1) > .86 && i ? Math.sin(t * 50) * .3 : 0); } else if (air) { l.rotation.x = k * .5 + .3; l.k.rotation.x = -1; } else if (run) { l.rotation.x = s * k * 1.05; l.k.rotation.x = -Math.max(0, c * k) * 1.2 - .1; } else { l.rotation.x = damp(l.rotation.x, 0, 10, dt); l.k.rotation.x = damp(l.k.rotation.x, 0, 10, dt); } });
  const scare = G.danger > 0 || G.time < 2.2 ? 1 : 0; let yaw = 0, pit = 0, lx = 0, ly = 0, beak = .12, wing = .25 + Math.sin(t * 3) * .05, eye = 1, fan = .42;
  if (st === 'menu') { const w = Math.sin(t * .9); yaw = w > .55 ? 1.0 : w < -.6 ? -.6 : 0; lx = yaw * .5; eye = 1.08 + .05 * Math.sin(t * 9); T.b.position.x = Math.sin(t * 38) * .012; beak = .15 + .1 * Math.max(0, Math.sin(t * 5)); wing = .3 + .06 * Math.sin(t * 20); }
  else T.b.position.x = 0;
  if (run) { wing = air ? 1.5 + Math.sin(t * 34) * .7 : .55 + Math.sin(ph * 2) * .4; beak = .2 + .2 * Math.max(0, Math.sin(t * 9)); const lb = scare && Math.sin(t * 2.6) > .1 && G.roll <= 0; yaw = lb ? 2.1 : Math.sin(t * 1.4) * .15; pit = lb ? .1 : 0; eye = scare ? 1.3 : 1.05; lx = lb ? .4 : Math.sin(t * 2) * .3; fan = .42 + Math.sin(ph * 2) * .05; if (G.tea > 0) { eye = 1.35; beak = .6; wing = 1.2 + Math.sin(t * 40) * .5; } }
  if (st === 'caught') { eye = 1.7; beak = .8; wing = 1.6 + Math.sin(t * 40) * .6; yaw = 2; }
  if (st === 'hotpot' || (st === 'card' && !G.win)) { const h = G.t > 2.2 || st === 'card'; P.happy = h; eye = h ? 1 : 1.25; ly = h ? 0 : -.35; lx = h ? 0 : Math.sin(t * 5) * .5; beak = h ? .25 + .25 * Math.max(0, Math.sin(t * 10)) : .1; pit = h ? Math.sin(t * 5) * .07 : -.1; wing = h ? .5 + Math.sin(t * 5) * .25 : .15; yaw = h ? Math.sin(t * 1.7) * .15 : 0; }
  if (st === 'finale' || (st === 'card' && G.win)) { const f = G.ft; if (P.cheer) { P.happy = true; wing = 1.7 + Math.sin(t * 22) * .6; beak = .6; T.root.rotation.y = Math.sin(t * 5) * .25; } else if (f > 5.9 && !P.x) { P.happy = false; T.root.rotation.y = damp(T.root.rotation.y, 0, 6, dt); ly = f > 6.7 ? .7 : 0; pit = f > 6.7 ? .32 : 0; lx = f < 6.7 ? Math.sin(t * 7) * .6 : 0; wing = .1; beak = f > 9 ? .3 : .1; eye = f > 16 ? 1.2 + .32 * ease((f - 16.6) / 1.2) : 1.2; if (f > 12.4 && f < 16.4) yaw = lerp(1.2, -1.2, (f - 12.4) / 4); if (f > 16.4) { beak = .2 + ease((f - 16.8) / .6) * .9; ly = .1; T.b.position.x = Math.sin(t * 55) * .022 * clamp(f - 16.6); pit = 0; } } if (P.fall) { fan = lerp(.42, 1.0, P.fall); wing = lerp(.2, 1.5, P.fall); beak = .7; } }
  P.eye = damp(P.eye, eye, 9, dt); P.yaw = damp(P.yaw, yaw, 11, dt); P.pitch = damp(P.pitch, pit, 9, dt); P.lx = damp(P.lx, lx, 14, dt); P.ly = damp(P.ly, ly, 14, dt); P.beak = damp(P.beak, beak, 18, dt); P.wing = damp(P.wing, wing, 24, dt);
  T.head.rotation.set(P.pitch + (run ? .12 : 0), P.yaw, run ? -s * .06 : 0); T.head.position.y = 1.5 + (run ? c * c * .05 : 0); if ((P.blink -= dt) < 0) P.blink = rr(1.6, 4); const bl = P.blink < .12 && P.eye < 1.25 ? .12 : 1;
  const hide = P.happy || P.x; T.eye.forEach((e, i) => { e.visible = !hide; e.scale.set(P.eye, P.eye * bl, 1 + (P.eye - 1) * .5); e.p.rotation.set(P.ly * .8, -P.lx * .8, 0); const ps = P.eye > 1.42 ? .55 : 1; e.p.scale.set(ps, ps, 1); }); T.happy.visible = P.happy && !P.x; T.x.visible = P.x; T.lid.visible = !hide; T.lid.position.y = .32 + (P.eye - 1) * .2; T.beakL.rotation.x = -P.beak * .75; T.beakU.rotation.x = P.beak * .25;
  T.wat.rotation.set(-G.vy * .03 + s * .25 * mv, 0, Math.sin(ph * .5 + 1) * .3 * mv); T.snood.rotation.z = Math.sin(t * 6) * .25; T.wing.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * P.wing); T.fan.rotation.x = damp(T.fan.rotation.x, fan + clamp(-G.vy * .02, -.3, .3), 12, dt); T.fan.rotation.z = lean * .6 + (run ? s * .05 : Math.sin(t * 1.6) * .03); T.tip.rotation.set(clamp(G.vy * .05 + G.speed * .02, -.6, .8), 0, Math.sin(ph) * .2 * mv); const hop = st === 'finale' && G.ft > 17 && G.ft < 18.7 ? Math.abs(Math.sin((G.ft - 17) * 5)) * .25 : 0; T.hat.position.y = .29 + hop;
  T.dis.visible = T.beard.visible = G.hat > 0 && (G.hat > 1.2 || Math.sin(t * 26) > 0); T.fan.scale.setScalar(damp(T.fan.scale.x, G.hat > 0 ? .42 : 1, 9, dt)); T.hat.scale.setScalar(damp(T.hat.scale.x, G.hat > 0 ? 1.7 : 1, 10, dt)); T.cup.visible = G.tea > 0; T.sq.visible = !(G.inv > 0 && st === 'run' && Math.sin(t * 34) < -.6);
  if (T.stars.visible) { T.stars.position.set(0, .95 + Math.sin(t * 3) * .04, 1.55); T.stars.rotation.y = t * 3.2; T.stars.children.forEach(k => k.rotation.y = -t * 3.2); } if (P.sit) T.root.position.set(598, .5 + Math.abs(Math.sin(t * 5)) * (P.happy ? .05 : 0), .35), T.root.rotation.y = -Math.PI / 2 - .95;
}
let chx = 0, cp = 0; function poseChef(dt) {
  const st = G.st, t = clock, C = ch; if (P.sit) { C.root.position.set(602, .05, .1); C.root.rotation.y = Math.PI / 2 + .95; C.b.position.y = Math.abs(Math.sin(t * 4)) * .04; C.b.rotation.set(0, 0, 0); C.arm[0].rotation.set(.15 + Math.sin(t * 4) * .12, .5, 0); C.arm[1].rotation.set(.9 + Math.sin(t * 8) * .2, -.2, 0); C.leg.forEach(l => l.rotation.x = 1.2); C.head.rotation.set(Math.sin(t * 4) * .06, Math.sin(t * 1.3) * .2, 0); C.root.visible = true; return; }
  C.root.rotation.y = 0; const sp = st === 'menu' ? .35 : clamp(G.speed / 12 + (st === 'finale' && G.ft > 21.4 && G.gap > 1.6 ? .5 : 0), 0, 1); cp += dt * (5 + 13 * sp) * (sp > .05 ? 1 : 0); chx = damp(chx, st === 'menu' ? (port ? 1.75 : 2.7) : st === 'finale' || st === 'card' ? -2.05 : G.x * .86, 4.5, dt); let z = -G.dist + G.gap, y = 0; if (st === 'menu') z = (port ? 4.6 : 4.2) + Math.sin(t * .8) * .3;
  if (st === 'caught') { const u = clamp(G.t / .42); z = -G.dist + lerp(G.gap0, .7, ease(u)); y = Math.sin(u * Math.PI) * 1.4; } C.root.position.set(chx, y, z); C.root.visible = G.gap < 11 || st === 'menu'; const s = Math.sin(cp); C.b.position.y = Math.abs(s) * .12; C.b.rotation.set(-.12 * sp, 0, s * .07); C.leg.forEach((l, i) => l.rotation.x = s * (i ? 1 : -1) * .95 * sp); const grab = G.danger > 0 && Math.sin(t * 3) > 0 || st === 'caught', huh = G.hat > 0 && G.gapHold > 0; C.arm.forEach((a, i) => { const k = i ? 1 : -1; if (st === 'finale' || st === 'card') a.rotation.set(1.3 + Math.sin(t * 9 + i) * .25, 0, 0); else if (huh) a.rotation.set(i ? 1.9 : .2, i ? -.5 : 0, 0); else a.rotation.set(grab ? .55 + Math.sin(t * 16 + i * 2) * .3 : .05 + s * .06, k * .12, 0); });
  C.head.rotation.set(0, huh ? Math.sin(t * 5) * .8 : Math.sin(t * 2) * .12, s * .06); C.brow.forEach((b, i) => b.rotation.z = (i ? 1 : -1) * (st === 'finale' || st === 'card' || huh ? -.25 : .35)); C.oven.position.set(Math.sin(cp * .5) * .04, Math.abs(Math.sin(cp * 1.4)) * .05, -1.75); C.oven.rotation.z = Math.sin(cp * .9) * .04; C.oven.visible = st !== 'caught' && !(st === 'finale' && G.ft > 21) && !(st === 'card');
  if (C.root.visible && C.oven.visible && Math.random() < dt * 20) dots.add({ x: chx + .46, y: 2.15, z: z - 1.4, vx: rr(-.3, .3), vy: rr(1, 2), vz: -G.speed * .55, dr: .4, s: .3, s2: 1.15, a: .55, m: rr(.7, 1.3), c: [.86, .86, .92] });
}

// ───── 鏡頭 ─────
let vw = 1, vh = 1, port = true, snap = true, shiftX = 0, shiftY = 0; const cpv = new THREE.Vector3(), clv = new THREE.Vector3(), tp = new THREE.Vector3(), tl = new THREE.Vector3(); let fov = 60;
function camera(dt) {
  const z = -G.dist, st = G.st; let f = port ? 66 : 54, k = 9, sx = 0, sy = 0, dang = G.danger > 0 || G.gapHold > 0 || G.time < 1.8 ? 1 : 0; G.cb = damp(G.cb || 0, dang, 2.6, dt); const b = G.cb;
  const back = () => { port ? (tp.set(G.x * .72, 5.2 + b * .9 + G.y * .12, z + 8.2 + b * 1.7), tl.set(G.x * .62, 1.5, z - 7 + b * 1.5)) : (tp.set(G.x * .5, 4.3 + b * 1.6 + G.y * .1, z + 7.6 + b * 2.4), tl.set(G.x * .45, 1.4, z - 7 + b * 2)); };
  if (st === 'menu') { port ? (tp.set(1.1 + Math.sin(clock * .4) * .25, 1.8, -7.4), tl.set(.2, 1.75, 1)) : (tp.set(1.5 + Math.sin(clock * .4) * .3, 1.7, -6), tl.set(.35, 1.35, 1)); f = port ? 52 : 44; k = 4; sx = port ? 0 : .22; }
  else if (st === 'intro') { back(); const u = ease((G.t - .25) / 1.25), a = Math.PI * (1 - u), r = Math.sin(u * Math.PI); const bx = tp.clone(), bl = tl.clone(); tp.set(lerp(1, bx.x, u) + r * 3.9, lerp(1.75, bx.y, u) + r * 1.6, z + lerp(-7.4, bx.z - z, u)); tl.set(lerp(0, bl.x, u), lerp(1.6, bl.y, u), z + (u < .5 ? lerp(1, 0, u * 2) : lerp(0, bl.z - z, ease(u * 2 - 1)))); f = lerp(port ? 52 : 44, f, u); k = 30; }
  else if (st === 'run') { back(); if (G.tea > 0) f += 11; f += clamp(G.speed - 17, 0, 14) * .5; k = 11; }
  else if (st === 'caught') { tp.set(G.x * .5 + 2.6, 3, z + 7.2); tl.set(G.x, 1.2, z); f = port ? 58 : 46; k = 6; }
  else if (P.sit) { const c = st === 'card' ? 1 : 0; port ? (tp.set(600 + Math.sin(clock * .3) * .5, 3.7, 12.2), tl.set(600, 2.0, 0)) : (tp.set(600 + Math.sin(clock * .3) * .6, 3.3, 8.6), tl.set(600, 1.95, 0)); f = port ? 58 : 44; sy = port ? clamp(.86 - G.top, .2, .3) * c : 0; sx = port ? 0 : .23 * c; k = 3; }
  else { const t = G.ft; k = 5;
    if (t < 2.1) { back(); k = 6; } else if (t < 5.9) { if (!G.c1) { G.c1 = 1; snap = true; } const u = (t - 2.1) / 3.8; tp.set(lerp(2.4, -2, u), lerp(.75, 1.1, u), z - (port ? 5.6 : 4.8)); tl.set(0, port ? 2.9 : 2.3, z + 2); f = port ? 64 : 56; }
    else if (t < 7.6) { if (G.c1 !== 2) { G.c1 = 2; snap = true; } tp.set(.5, 1.7, z - 3.4); tl.set(0, 1.55, z); f = port ? 46 : 38; }
    else if (t < 12.6) { if (G.c1 !== 3) { G.c1 = 3; snap = true; } const u = ease((t - 7.6) / 2.6), v = ease((t - 11.3) / 1.2); port ? (tp.set(0, lerp(2.3, 1.5, u), z + 5.8), tl.set(0, lerp(1.0, 14.6, u), z - 40)) : (tp.set(.9, lerp(2.2, 1.35, u), z + 5.2), tl.set(0, lerp(.8, 13.5, u), z - 40)); f = (port ? 58 : 44) - v * 5; }
    else if (t < 16.5) { if (G.c1 !== 4) { G.c1 = 4; snap = true; } const a = lerp(-1.9, 1.9, ease((t - 12.6) / 3.8)); tp.set(-Math.sin(a) * 4, 6, z - 8 + Math.cos(a) * 4); tl.set(Math.sin(a) * 30, 8.6, z - 8 - Math.cos(a) * 30); f = port ? 72 : 58; k = 12; }
    else if (t < 18.6) { if (G.c1 !== 5) { G.c1 = 5; snap = true; } const u = (t - 16.5) / 2.1; tp.set(0, 1.75, z - lerp(4.2, 3.05, ease(u))); tl.set(0, 1.55, z); f = port ? 46 : 38; k = 12; }
    else if (t < 20.4) { if (G.c1 !== 6) { G.c1 = 6; snap = true; } tp.set(4.4, 2.2, z - 2.2); tl.set(0, .9, z + .4); f = port ? 58 : 42; }
    else { if (G.c1 !== 7) { G.c1 = 7; snap = true; } const c = st === 'card' ? 1 : 0; port ? (tp.set(-1.5, 3, z + 10.4), tl.set(-.2, 7.2, z - 22)) : (tp.set(-2.2, 2.9, z + 9.6), tl.set(.4, 5.7, z - 24)); f = port ? 62 + 18 * c : 48; sy = port ? clamp(.79 - G.top, .16, .38) * c : 0; sx = port ? 0 : .2 * c; k = 2.5; }
  }
  if (snap) { cpv.copy(tp); clv.copy(tl); fov = f; snap = false; } else { const q = 1 - Math.exp(-k * dt); if (st === 'run' || st === 'intro') { cpv.z = tp.z; clv.z = tl.z; cpv.x = lerp(cpv.x, tp.x, q); cpv.y = lerp(cpv.y, tp.y, q); clv.x = lerp(clv.x, tl.x, q); clv.y = lerp(clv.y, tl.y, q); if (st === 'intro') { cpv.copy(tp); clv.copy(tl); } } else { cpv.lerp(tp, q); clv.lerp(tl, q); } fov = damp(fov, f, 4, dt); }
  G.shake = Math.max(0, G.shake - dt * 1.3); const sh = G.shake * G.shake * 1.3; cam.position.copy(cpv); cam.position.x += Math.sin(clock * 61) * sh; cam.position.y += Math.sin(clock * 73) * sh; cam.lookAt(clv); cam.fov = fov; shiftX = damp(shiftX, sx, 4, dt); shiftY = damp(shiftY, sy, 4, dt); cam.setViewOffset(vw, vh, shiftX * vw, shiftY * vh, vw, vh);
}
function size() { vw = innerWidth; vh = innerHeight; port = vw < vh; cam.aspect = vw / vh; R.setPixelRatio(ratio()); R.setSize(vw, vh, false); W.U.px.value = R.getPixelRatio() * vh / 800; snap = true; }
let lvl = 0; const LV = [2, 1.5, 1.2, 1, .8]; const ratio = () => Math.min(devicePixelRatio || 1, LV[lvl]); addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 200));
let slowT = 0, okT = 0; function perf(ms) { if (ms > 250 || G.st === 'card') return; slowT = lerp(slowT, ms, .04); if (slowT > 21.5) { if ((okT += ms) > 1100 && lvl < LV.length - 1) { lvl++; okT = 0; slowT = 16; if (lvl === 2) { sun.shadow.mapSize.set(512, 512); sun.shadow.map && (sun.shadow.map.dispose(), sun.shadow.map = null); } if (lvl === 4) snow.geometry.setDrawRange(0, 400); const s = snap; size(); snap = s; } } else okT = 0; }

// ───── 主迴圈 ─────
const im = new THREE.Matrix4(), iq = new THREE.Quaternion(), ie = new THREE.Euler(), iv = new THREE.Vector3(), is = new THREE.Vector3(); let lastT = 0, stp = 0, iris = 0, irisT = 0;
function drawIris(dt) { const e = $('iris'), D = Math.hypot(vw, vh); iris = irisT > iris ? Math.min(irisT, iris + dt * 3.2) : Math.max(irisT, iris - dt * 1.9); if (iris <= 0) { if (e._s) e.style.display = 'none', e._s = 0; return; } e._s = 1; e.style.display = 'block'; const r = D * (1 - ease(iris)); e.style.width = e.style.height = r + 'px'; }
function world(dt) {
  tiles(P.sit ? 0 : -G.dist); if (P.sit) clearTiles(); const inRoom = P.sit; if (!inRoom) { mood(G.st === 'finale' || G.st === 'card' ? 'cy' : secOf(Math.floor((G.dist + 14) / CL)), dt); const fz = G.st === 'finale' || G.st === 'card' || (fin && fin.g.visible); scene.fog.far = damp(scene.fog.far, fz ? 210 : 128, 1.2, dt); scene.fog.near = damp(scene.fog.near, fz ? 80 : 38, 1.2, dt); const e = G.st === 'run' || G.st === 'intro' ? (fin && fin.g.visible ? clamp((GOAL - G.dist - 30) / 90) : 1) : 0, bd = W.U.bend.value; bd.y = damp(bd.y, .00105 * e, 2.5, dt); bd.x = damp(bd.x, Math.sin(G.dist * .0085) * .0011 * e, 2.5, dt); if (G.st === 'finale' && G.ft > 2) bd.set(0, 0); }
  const z = inRoom ? 0 : -G.dist, x = inRoom ? 600 : 0; sun.position.set(x - 7, 20, z + 9); sun.target.position.set(x, 0, z - 5); warm.position.set(x + 6, 5, z + 9); warm.target.position.set(x, 0, z); if (G.st === 'menu' || G.st === 'intro' && G.t < .9) { sun.position.set(-6, 18, z - 9); sun.target.position.z = z + 5; warm.position.set(5, 4, z - 8); } if (G.st === 'finale' && G.ft > 2.1 && G.ft < 7.6 || G.st === 'finale' && G.ft > 16.5 && G.ft < 20.4) { sun.position.set(-6, 18, z - 9); warm.position.set(5, 4, z - 8); } if (inRoom) { sun.position.set(597, 14, 9); sun.target.position.set(600, 0, 0); warm.position.set(603, 6, 8); }
  sky.position.copy(cam.position); snow.material.uniforms.c.value.copy(cam.position); snow.visible = !inRoom; sky.visible = !inRoom;
  for (let i = flying.length; i--;) { const o = flying[i], m = o.m; if ((o.life -= dt) < 0) { flying.splice(i, 1); freeObs(o); continue; } o.v[1] -= 22 * dt; m.position.x += o.v[0] * dt; m.position.y = Math.max(.1, m.position.y + o.v[1] * dt); m.position.z += o.v[2] * dt; m.rotation.x += o.w[0] * dt; m.rotation.y += o.w[1] * dt; m.rotation.z += o.w[2] * dt; }
  let n = 0; for (const c of corns) { if (n >= 90) break; if (c.d > G.dist + 75) continue; im.compose(iv.set(c.x, c.y + Math.sin(clock * 4 + c.d) * .06, -c.d), iq.setFromEuler(ie.set(0, clock * 3 + c.d, .25)), is.setScalar(1)); corn.setMatrixAt(n++, im); } corn.count = n; corn.visible = n > 0; corn.instanceMatrix.needsUpdate = true;
  for (const k in items) items[k].visible = false; for (const d of drops) { const m = items[d.k]; m.visible = true; m.position.set(d.x, .65 + Math.sin(clock * 3.4) * .13, -d.d); m.rotation.y = d.k === 'tea' ? Math.sin(clock * 2) * .5 : clock * 2; }
  const ct = !inRoom && secOf(Math.floor((G.dist + 30) / CL)) === 'ct'; cars.forEach((c, i) => { c.visible = ct; if (ct) { const u = ((i * 31 + clock * 24 * (i % 2 ? 1 : -.3)) % 170 + 170) % 170; c.position.set(i % 2 ? -21.2 : -24.6, 7.55, -G.dist + 25 - u); } });
  if (G.st === 'run' && G.y <= 0 && G.speed > 5) { stp += dt * G.speed * .42; if (stp > 1) { stp--; sfx('step', stepN++); dots.add({ x: G.x + rr(-.2, .2), y: .08, z: z + .3, vx: rr(-.6, .6), vy: rr(.4, 1), vz: -G.speed * .5, dr: 3, s: .14, s2: .34, a: .5, m: .28, c: secOf(Math.floor(G.dist / CL)) === 'tp' ? [1, 1, 1] : [.8, .72, .66] }); } }
  if (G.tea > 0) { if (Math.random() < dt * 34) dots.add({ x: G.x + rr(-.4, .4), y: rr(.4, 1.6), z: z + .7, vx: rr(-1, 1), vy: rr(1, 4), vz: 3, g: 12, s: .2, m: .8, sh: 2, c: [.26, .13, .08], fl: .1 }); if (Math.random() < dt * 40) sparks.add({ x: G.x + rr(-3.4, 3.4), y: rr(.4, 4.5), z: z - 14, vz: 34, s: .14, s2: .3, m: .55, c: [1, .85, .6] }); }
  for (const o of obs) if ((o.type === 'cart' || o.type === 'steam') && o.d - G.dist < 45 && Math.random() < dt * 5) dots.add({ x: o.x + (o.type === 'cart' ? -.4 : 0), y: o.type === 'cart' ? 1.6 : 1.1, z: -o.d, vy: rr(.7, 1.4), vx: rr(-.2, .2), s: .25, s2: .9, a: .5, m: 1, c: [1, .97, .95] });
  if (inRoom && Math.random() < dt * 16) dots.add({ x: 600 + rr(-.4, .4), y: 1.8, z: .4 + rr(-.3, .3), vy: rr(.7, 1.5), vx: rr(-.2, .2), s: .3, s2: 1.3, a: .42, m: rr(1, 1.9), c: [1, .97, .93] }); if (inRoom && P.happy && Math.random() < dt * 2.4) sparks.add({ x: 600 + (Math.random() < .5 ? -1.9 : 1.9) + rr(-.4, .4), y: 3, z: .8, vy: .7, s: .3, s2: .2, sh: 3, w: 2, m: 1.1, c: [1, .7, .4] });
}
function tick(ts) {
  requestAnimationFrame(tick); if (!lastT) { lastT = ts; return; } const ms = ts - lastT; lastT = ts; if (paused || ms <= 0) return; perf(ms); let dt = Math.min(.05, ms / 1000); clock += dt; W.U.t.value = clock; G.t += dt;
  for (let i = later.length; i--;) if ((later[i].t -= dt) <= 0) later.splice(i, 1)[0].f();
  if (G.st === 'intro' || G.st === 'run') { const n = G.speed * dt > .4 ? 2 : 1; for (let i = 0; i < n && (G.st === 'intro' || G.st === 'run'); i++) step(dt / n); if (G.st === 'intro' && G.t > 1.55) G.st = 'run'; hudTick(); }
  else if (G.st === 'caught') { G.speed = damp(G.speed, 0, 5, dt); G.dist += G.speed * dt; G.y = Math.max(0, G.y - 9 * dt); if (G.t > .36 && !G.pf) { G.pf = 1; sfx('pof'); G.shake = .5; } if (G.t > .3 && G.t < 1.5 && Math.random() < dt * 90) { puff(G.x + rr(-1.1, 1.1), rr(.4, 2.4), -G.dist + rr(.4, 1.8), 3, [1, .96, .9], 2.4, 2.5); if (Math.random() < .4) feathers(G.x, 1.4, -G.dist, 2), twinkle(G.x + rr(-1, 1), 2, -G.dist + 1, 1); } if (G.t > 1.15) irisT = 1; if (iris >= 1) { G.pf = 0; hotpot(); irisT = 0; } }
  else if (G.st === 'hotpot') { if (G.t > .7 && !G.h1) { G.h1 = 1; cap('廚師：「跑什麼啦，<b>天氣這麼冷，叫你來吃火鍋而已</b>。」'); sfx('chef', 9, .9); } if (G.t > 2.3 && !G.h2) { G.h2 = 1; sfx('gobble', 520, .5, .22); twinkle(598, 2.6, .8, 12); } if (Math.random() < dt * 1.6) sfx('bubble'); if (G.t > 5) { G.h1 = G.h2 = 0; card(false); } }
  else if (G.st === 'finale') finaleTick(dt); if (G.st === 'finale' || G.st === 'run' || (G.st === 'card' && G.win)) signTick(dt); if (G.st === 'finale' && G.ft > 2.1 && G.ft < 3 && G.c1 === 7) G.c1 = 0;
  if (G.st === 'card' && G.win && Math.random() < dt * .55) firework(rr(-14, 14), rr(27, 33), -GOAL - 56, CF[Math.random() * 5 | 0]);
  drawIris(dt); shellTick(dt); poseTurkey(dt); poseChef(dt); camera(dt); world(dt); dots.tick(dt); sparks.tick(dt); bubbleTick(dt); pump(); R.render(scene, cam);
}
G.eb = 0; { const s0 = start; } // 無限模式接著原本的分數往上加
const _start = $('more').onclick; $('more').onclick = () => { G.eb = G.corn * 10 + G.smash * 20; _start(); };
size(); reset(false); G.sec = 'tp'; if (DEMO) { A.log = []; A.clock = () => clock; }
Promise.resolve(R.compileAsync ? R.compileAsync(scene, cam) : 0).catch(() => {}).then(() => { ready = true; const g = $('go'); g.disabled = false; g.textContent = '開始逃！'; showRec(); requestAnimationFrame(tick); if (DEMO) setTimeout(() => start(), 1200); });
window.__ok = true; window.__turkey = { G, P, A, R, scene, cam, rows: () => rows, obs: () => obs, drops: () => drops, start, tk, ch, renderAudio, get lvl() { return lvl; }, warp: d => { for (const o of [...obs, ...flying]) freeObs(o); obs = []; flying = []; rows = []; corns = []; drops = []; G.dist = d; nextRow = d + 30; snap = true; mood(secOf(Math.floor(d / CL)), 99); }, finale: t => { finSetup(); G.dist = GOAL + 15; arrive(); G.ft = t; }, GOAL, best };
