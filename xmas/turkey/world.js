// 火雞大逃亡 – 造型與場景：全部用程式捏出來，沒有外部圖片或模型。 EmilyDuet
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const LANE = 2, CL = 40;
const { Vector3: V3, Color, Matrix4: M4 } = THREE;
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const U = { bend: { value: new THREE.Vector2(0, 0) }, fade: { value: new THREE.Vector2(60, 60) }, t: { value: 0 }, px: { value: 1 } };

// ───── 材質（共用幾個就好）─────
const PV = `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
{ float d_ = max( 0., - mvPosition.z - 9. ); mvPosition.y -= d_*d_*uBend.y; mvPosition.x += d_*d_*uBend.x; }
gl_Position = projectionMatrix * mvPosition;`;
function dress(m, key, rim) {
  m.onBeforeCompile = s => {
    s.uniforms.uBend = U.bend;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uBend; attribute float aGlow; varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;').replace('#include <project_vertex>', PV);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vGlow;');
    if (rim) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight += vec3(.75,.62,.9) * pow( 1. - saturate( dot( normal, normalize( vViewPosition ) ) ), 3. ) * ${rim};\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => key; return m;
}
export const worldMat = dress(new THREE.MeshLambertMaterial({ vertexColors: true }), 'w', 0);
export const charMat = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0 }), 'c', '.55');
export const propMat = dress(new THREE.MeshLambertMaterial({ vertexColors: true }), 'p', '.35');
export const glowMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uBend: U.bend, uFade: U.fade }, vertexShader: `uniform vec2 uBend,uFade; attribute vec3 color; varying vec2 vU; varying vec3 vC;
 void main(){ vU=uv; vec4 p=modelViewMatrix*vec4(position,1.); float d=max(0.,-p.z-9.); p.y-=d*d*uBend.y; p.x+=d*d*uBend.x; vC=color*clamp(1.-(-p.z-uFade.x)/uFade.y,0.,1.)*smoothstep(1.5,6.,-p.z); gl_Position=projectionMatrix*p; }`,
  fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ float r=length(vU-.5)*2.; float a=max(0.,1.-r); gl_FragColor=vec4(vC*a*a,1.); }` });

// ───── 積木：把很多小形狀合成一塊 ─────
const UG = {}, ug = (k, f) => UG[k] || (UG[k] = f());
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3(), _m = new M4(), _n3 = new THREE.Matrix3(), _c = new Color(), _d = new Color();
export const col = c => c instanceof Color ? c : new Color(c);
export class Kit {
  constructor() { this.P = []; this.N = []; this.C = []; this.W = []; this.I = []; this.M = new M4(); this.sg = { P: [], U: [], C: [], I: [] }; this.gl = { P: [], U: [], C: [], I: [] }; }
  at(x, y, z, ry, fn) { const o = this.M; this.M = o.clone().multiply(new M4().makeRotationY(ry).setPosition(x, y, z)); fn(this); this.M = o; return this; }
  add(g, c, x, y, z, sx, sy, sz, o = {}) {
    _e.set(o.rx || 0, o.ry || 0, o.rz || 0); _q.setFromEuler(_e); _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz)).premultiply(this.M); _n3.getNormalMatrix(_m);
    const a = g.attributes.position, n = g.attributes.normal, b = this.P.length / 3; _c.set(c); const lo = o.low ?? 1; g.boundingBox || g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y;
    for (let i = 0; i < a.count; i++) {
      const ly = (a.getY(i) - y0) / (y1 - y0 || 1); _p.fromBufferAttribute(a, i).applyMatrix4(_m); this.P.push(_p.x, _p.y, _p.z);
      _p.fromBufferAttribute(n, i).applyMatrix3(_n3).normalize(); this.N.push(_p.x, _p.y, _p.z);
      let k = lo + (1 - lo) * ly; if (o.fn) { _p.fromBufferAttribute(a, i); _d.copy(_c); o.fn(_p, _d); this.C.push(_d.r * k, _d.g * k, _d.b * k); } else this.C.push(_c.r * k, _c.g * k, _c.b * k); this.W.push(o.glow || 0);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.I.push(b + g.index.getX(i)); else for (let i = 0; i < a.count; i++) this.I.push(b + i);
    return this;
  }
  box(w, h, d, x, y, z, c, o) { return this.add(ug('b', () => new THREE.BoxGeometry(1, 1, 1)), c, x, y, z, w, h, d, o); }
  rbox(w, h, d, r, x, y, z, c, o) { const n = this.hi || 1; return this.add(ug(`r${w.toFixed(2)},${h.toFixed(2)},${d.toFixed(2)},${r},${n}`, () => new RoundedBoxGeometry(w, h, d, n, r)), c, x, y, z, 1, 1, 1, o); }
  cyl(rt, rb, h, x, y, z, c, o = {}) { const s = o.seg || 10, k = rb ? rt / rb : 0; return this.add(ug(`c${k.toFixed(2)},${s}`, () => new THREE.CylinderGeometry(k, 1, 1, s)), c, x, y, z, rb, h, rb, o); }
  sph(rx, ry, rz, x, y, z, c, o = {}) { const s = o.seg || (this.hi ? 14 : 8); return this.add(ug('s' + s, () => new THREE.SphereGeometry(1, s, Math.round(s * .7))), c, x, y, z, rx, ry, rz, o); }
  tor(r, t, x, y, z, c, o = {}) { const a = o.arc || Math.PI * 2; return this.add(ug(`t${(t / r).toFixed(2)},${a.toFixed(2)}`, () => new THREE.TorusGeometry(1, t / r, 6, a > 4 ? 18 : 10, a)), c, x, y, z, r, r, r, o); }
  tri(x, z, w, h, c, ry, lean = 0) { const b = this.P.length / 3, cx = Math.cos(ry) * w, cz = Math.sin(ry) * w; _c.set(c); for (const [px, py, pz, k] of [[x - cx, 0, z - cz, .45], [x + cx, 0, z + cz, .45], [x + lean, h, z, 1.15]]) { _p.set(px, py, pz).applyMatrix4(this.M); this.P.push(_p.x, _p.y, _p.z); this.N.push(0, 1, .3); this.C.push(_c.r * k, _c.g * k, _c.b * k); this.W.push(0); } this.I.push(b, b + 1, b + 2, b, b + 2, b + 1); }
  quad(t, pts, uv, c) { const b = t.P.length / 3; for (let i = 0; i < 4; i++) { _p.copy(pts[i]).applyMatrix4(this.M); t.P.push(_p.x, _p.y, _p.z); t.U.push(...uv[i]); t.C.push(c.r, c.g, c.b); } t.I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  sign(name, w, h, x, y, z, o = {}) { const a = o.ry || 0, cx = Math.cos(a) * w / 2, cz = -Math.sin(a) * w / 2, r = SG[name], k = o.b ?? 1; if (!r) throw Error('sign ' + name); this.quad(this.sg, [new V3(x - cx, y - h / 2, z - cz), new V3(x + cx, y - h / 2, z + cz), new V3(x + cx, y + h / 2, z + cz), new V3(x - cx, y + h / 2, z - cz)], [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]], _c.setRGB(k, k, k)); return this; }
  halo(r, x, y, z, c, a = .5, o = {}) { // 光暈：立著的永遠朝鏡頭；flat 是地上的光
    const p = _s.set(x, y, z).applyMatrix4(this.M).clone(), k = this.M; this.M = I4; const cc = new Color().setHex(c, THREE.LinearSRGBColorSpace).multiplyScalar(a), rx = o.w || r, ry = o.h || r;
    this.quad(this.gl, o.flat ? [new V3(p.x - rx, p.y, p.z + ry), new V3(p.x + rx, p.y, p.z + ry), new V3(p.x + rx, p.y, p.z - ry), new V3(p.x - rx, p.y, p.z - ry)] : [new V3(p.x - rx, p.y - ry, p.z), new V3(p.x + rx, p.y - ry, p.z), new V3(p.x + rx, p.y + ry, p.z), new V3(p.x - rx, p.y + ry, p.z)], [[0, 0], [1, 0], [1, 1], [0, 1]], cc); this.M = k; return this;
  }
  geo() { const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', f(this.P, 3)); g.setAttribute('normal', f(this.N, 3)); g.setAttribute('color', f(this.C, 3)); g.setAttribute('aGlow', f(this.W, 1)); g.setIndex(this.P.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.I), 1) : new THREE.BufferAttribute(new Uint16Array(this.I), 1)); g.computeBoundingSphere(); return g; }
  static flat(t) { const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', f(t.P, 3)); g.setAttribute('uv', f(t.U, 2)); g.setAttribute('color', f(t.C, 3)); g.setIndex(t.I); g.computeBoundingSphere(); return g; }
  mesh(mat = charMat, cast = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = cast; return m; }
  group(cast = false, recv = true) { const g = new THREE.Group(), m = this.mesh(worldMat, cast); m.receiveShadow = recv; g.add(m); if (this.sg.I.length) g.add(new THREE.Mesh(Kit.flat(this.sg), signMat())); if (this.gl.I.length) { const h = new THREE.Mesh(Kit.flat(this.gl), glowMat); h.renderOrder = 5; g.add(h); } g.traverse(o => { o.frustumCulled = false; o.matrixAutoUpdate = true; }); return g; }
}
const I4 = new M4();
const kit = (f, hi = 0) => { const k = new Kit(); k.hi = hi; f(k); return k; };

// ───── 招牌：一張大畫布畫完全部的字 ─────
const FONT = '"PingFang TC","Microsoft JhengHei","Noto Sans TC","Noto Sans CJK TC","Heiti TC",sans-serif';
const SG = {}; let _sm;
const VS = '老街茶行 阿春麵店 福氣旅社 平安藥局 大吉書店 好運彩券 快樂理髮 美美照相 日日洗衣 古早味冰 深夜豆漿 五金百貨 修機車 金喜喜餅 旺來水果 卡啦歌唱 臭豆腐 香雞排 糖葫蘆 地瓜球 滷味 蚵仔煎 射氣球 烤玉米 方塊酥 涼麵 魚頭湯 茶葉蛋 青草茶 紅豆湯 藥燉排骨 撈金魚'.split(' ');
const HS = '阿嬤柑仔店 老街茶行 福氣麵攤 日日豆漿 香香雞排 芋圓紅豆湯 夜市牛排 珍珠奶茶 手工方塊酥 山腳涼麵 砂鍋魚頭 平安藥局 關東煮 小籠包 烤玉米 熱甜湯'.split(' ');
const ST = [['#c4231d', '#ffe9a6'], ['#fff1cf', '#b3261e'], ['#14693f', '#fff6d0'], ['#ffc531', '#7a1a10'], ['#1f4fa3', '#ffffff'], ['#fbe6ea', '#a3195b'], ['#e8641b', '#fffbe0'], ['#5b2a83', '#ffe27a']];
export function neon(x, t, cx, cy, s, c, w = 0) { x.font = `900 ${s}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (w) { x.lineJoin = 'round'; x.lineWidth = w; x.strokeText(t, cx, cy); } x.fillStyle = c; x.fillText(t, cx, cy); }
function board(x, X, Y, W, H, st, r = 14) { const g = x.createLinearGradient(X, Y, X, Y + H); g.addColorStop(0, st[0]); g.addColorStop(1, st[0]); x.fillStyle = '#241018'; x.fillRect(X, Y, W, H); x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(X + 5, Y + 5, W - 10, H - 10, r) : x.rect(X + 5, Y + 5, W - 10, H - 10); x.fill(); x.strokeStyle = st[1]; x.lineWidth = 5; x.globalAlpha = .75; x.beginPath(); x.roundRect ? x.roundRect(X + 13, Y + 13, W - 26, H - 26, r * .7) : x.rect(X + 13, Y + 13, W - 26, H - 26); x.stroke(); x.globalAlpha = 1; }
function atlas() {
  const S = 2048, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.fillStyle = '#1a1020'; x.fillRect(0, 0, S, S);
  const reg = (n, X, Y, W, H) => SG[n] = [(X + 2) / S, 1 - (Y + H - 2) / S, (X + W - 2) / S, 1 - (Y + 2) / S];
  VS.forEach((t, i) => { const X = (i % 16) * 128, Y = (i >> 4) * 400, st = ST[(i * 5 + (i >> 3)) % 8]; board(x, X, Y, 128, 400, st); const n = t.length, s = Math.min(92, 350 / n); for (let j = 0; j < n; j++) neon(x, t[j], X + 64, Y + 200 + (j - (n - 1) / 2) * Math.min(108, 360 / n), s, st[1]); reg('v' + i, X, Y, 128, 400); SG['v' + t] = SG['v' + i]; });
  HS.forEach((t, i) => { const X = (i % 4) * 512, Y = 800 + (i >> 2) * 150, st = ST[(i * 3 + 1) % 8]; board(x, X, Y, 512, 150, st); neon(x, t, X + 256, Y + 78, Math.min(96, 450 / t.length), st[1]); reg('h' + i, X, Y, 512, 150); SG['h' + t] = SG['h' + i]; });
  [['夜市', '#8c1230', '#ffe27a'], ['歡迎來到嘉義', '#b3261e', '#fff3c4']].forEach(([t, a, b], i) => { board(x, i * 1024, 1400, 1024, 230, [a, b], 26); neon(x, i ? t : '★ 平安夜市 ★', i * 1024 + 512, 1520, i ? 140 : 130, b); reg('g' + i, i * 1024, 1400, 1024, 230); });
  [['南下　嘉義', '直直走'], ['嘉義', '快到了'], ['休息站', '不准休息']].forEach(([a, b], i) => { const X = i * 512, Y = 1640; x.fillStyle = '#0c6b45'; x.fillRect(X, Y, 512, 200); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(X + 12, Y + 12, 488, 176); neon(x, a, X + 256, Y + 68, 78, '#fff'); neon(x, b, X + 256, Y + 148, 54, '#ffe27a'); reg('r' + i, X, Y, 512, 200); });
  ['火雞肉飯', '真正火雞肉飯', '隔壁才是分店 火雞肉飯', '阿發火雞肉飯'].forEach((t, i) => { const X = i * 512, Y = 1850; board(x, X, Y, 512, 190, ST[[3, 0, 1, 6][i]], 18); if (t.includes(' ')) { const [a, b] = t.split(' '); neon(x, a, X + 256, Y + 54, 48, ST[1][1]); neon(x, b, X + 256, Y + 124, 96, ST[1][1]); } else neon(x, t, X + 256, Y + 98, Math.min(112, 440 / t.length), ST[[3, 0, 1, 6][i]][1]); reg('t' + i, X, Y, 512, 190); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function signMat() {
  if (_sm) return _sm; _sm = new THREE.MeshBasicMaterial({ map: atlas(), vertexColors: true, toneMapped: false, side: THREE.DoubleSide });
  _sm.onBeforeCompile = s => { s.uniforms.uBend = U.bend; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uBend;').replace('#include <project_vertex>', PV); }; _sm.customProgramCacheKey = () => 's'; return _sm;
}
signMat();
export const signTex = () => _sm.map;

// ───── 房子（正面在 z=0 朝 +z，寬度沿 x）─────
const WARM = [0xffc56b, 0xffb04a, 0xffd98f, 0xffa85c], SNOW = 0xe6eeff;
function win(k, x, y, w, h, R, lit, grille) { if (grille && k.lite) grille = false;
  k.box(w + .22, h + .22, .12, x, y, .02, 0x3a2c30); k.box(w, h, .1, x, y, .06, lit ? WARM[R() * 4 | 0] : 0x223052, { glow: lit ? 1.05 : .25, low: .8 });
  if (lit && R() < .5) k.box(w * .28, h, .04, x + (R() < .5 ? -1 : 1) * w * .34, y, .12, [0xd8574a, 0xf2e2c0, 0x5a8f7b][R() * 3 | 0], { glow: .35 });
  k.box(.07, h, .05, x, y, .13, 0x3a2c30);
  if (grille) { const gx = .42; for (let i = 0; i <= 4; i++) k.box(.045, h + .3, .045, x - w / 2 - .1 + (w + .2) * i / 4, y, gx, 0x8f9bb0); for (const j of [-1, 0, 1]) k.box(w + .28, .045, .045, x, y + j * (h / 2 + .13), gx, 0x8f9bb0); for (const s of [-1, 1]) k.box(.045, .06, gx, x + s * (w / 2 + .1), y - h / 2 - .13, gx / 2, 0x8f9bb0); k.box(w + .28, .05, gx, x, y - h / 2 - .15, gx / 2, 0x6d7688); }
}
function building(k, w, h, R, o = {}) {
  const D = 4.6, f = 3, C = o.pal[R() * o.pal.length | 0], sn = o.snow || 0, n = Math.max(1, Math.round((h - f) / 2.9)), fh = (h - f) / n;
  k.box(w, h - f, D, 0, f + (h - f) / 2, -D / 2, C, { low: .62 }); k.box(w, f, D - 1.4, 0, f / 2, -1.4 - (D - 1.4) / 2, 0x3b2a30, { low: .6 });
  for (const s of [-1, 1]) k.box(.5, f, .5, s * (w / 2 - .25), f / 2, -.25, C, { low: .55 }); k.box(w + .1, .28, .5, 0, f + .06, .06, 0xcfc3b4); // 騎樓
  const lit = R() < .8; if (lit) { k.box(w - 1.3, 2.35, .1, 0, 1.25, -1.36, 0xffb85c, { glow: .95, low: .75 }); for (let i = 0; i < 3; i++) k.box(w - 1.6, .07, .3, 0, .6 + i * .62, -1.2, 0x6b3f26); for (let i = 0; i < 9; i++) k.box(.22, .2 + R() * .2, .2, -w / 2 + 1.1 + i * (w - 2.2) / 8, .78 + (i % 3) * .62, -1.14, [0xc8382e, 0x3f8f5a, 0xf0c24a, 0x4b78c2][R() * 4 | 0], { glow: .3 }); k.halo(1, 0, .06, .5, 0xffa040, .38, { flat: 1, w: 2.6, h: 3 }); }
  else { k.box(w - 1, 2.6, .1, 0, 1.3, -1.36, 0x7f8794, { low: .7 }); for (let i = 0; i < 7; i++) k.box(w - 1, .05, .06, 0, .3 + i * .36, -1.29, 0x5c6472); }
  if (o.h) k.box(w - .5, 1.06, .22, 0, f + .55, .14, 0x2a1820).sign(o.h, w - .7, .98, 0, f + .55, .27, { b: o.sb ?? 1 });
  for (let i = 0; i < n; i++) { const y = f + fh * (i + .5) + (i ? 0 : .35), m = w > 7.5 ? 3 : 2; for (let j = 0; j < m; j++) { const x = (j - (m - 1) / 2) * (w / m); win(k, x, y, Math.min(1.7, w / m - .7), 1.25, R, R() < .68, R() < .55); if (R() < .4) { k.rbox(.85, .55, .5, .06, x + .2, y - 1.12, .3, 0xd5dae2).cyl(.2, .2, .04, x + .12, y - 1.12, .57, 0x596273, { rx: Math.PI / 2 }); if (sn) k.rbox(.92, .14, .56, .06, x + .2, y - .8, .3, SNOW); } } }
  if (R() < .6) { const y = f + fh + .1, x = (R() - .5) * (w - 3); k.box(2.4, .05, .05, x, y + .9, .85, 0xc9a368); for (let i = 0; i < 4; i++) k.box(.42, .55 + R() * .3, .04, x - .85 + i * .57, y + .58, .85, [0xe85d5d, 0xf6e7c8, 0x5a9ad0, 0xf2b63c, 0x74b57a][R() * 5 | 0], { glow: .12 }); }
  k.box(w + .14, .5, .2, 0, h + .2, -.02, C, { low: .85 }); if (sn) { k.rbox(w + .3, .26 * sn + .06, 1.1, .08, 0, h + .5, -.35, SNOW); k.box(w, .12, D, 0, h + .1, -D / 2, SNOW); k.rbox(w + .1, .16, .55, .06, 0, f + .27, .1, SNOW); }
  const tx = (R() - .5) * (w - 3); if (R() < .75) { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(.09, 1, .09, tx + a * .5, h + .5, -2 + b * .5, 0x707a8a); k.cyl(.75, .75, 1.5, tx, h + 1.75, -2, 0xaebbd0, { seg: 12 }); k.cyl(.2, .75, .3, tx, h + 2.65, -2, 0xc4cede, { seg: 12 }); if (sn) k.sph(.74, .28, .74, tx, h + 2.62, -2, SNOW, { seg: 10 }); }
  else { k.box(3, 1.9, 2.4, tx * .4, h + 1, -2.4, 0x5b7a74); k.box(3.3, .12, 2.7, tx * .4, h + 2, -2.4, sn ? SNOW : 0x9a4a3a, { rx: .1 }); win(k, tx * .4, h + 1.1, 1.2, .8, R, true); }
  if (o.v) { const x = (R() < .5 ? -1 : 1) * (w / 2 - .7), H = 3.3, y = f + 2.9; k.box(.16, H + .16, 1.22, x, y, .95, 0x2a1820); for (const s of [1, -1]) k.sign(o.v, 1.06, H, x + s * .1, y, .95, { ry: s * Math.PI / 2 }); k.box(.06, .06, .5, x, y + 1.2, .2, 0x444a58); if (sn) k.rbox(.3, .14, 1.3, .06, x, y + H / 2 + .1, .95, SNOW); k.halo(2.3, x, y, 1, o.vc || 0xff8a50, .2); }
}
function person(k, x, z, ry, R) { const c = [0xc8443c, 0x3f7fb5, 0x4f9b62, 0xe0a030, 0x8a5bb0, 0xe07a9a][R() * 6 | 0]; k.at(x, 0, z, ry, k => { k.cyl(.2, .34, .85, 0, .62, 0, c, { seg: 10, low: .7 }).sph(.3, .2, .3, 0, 1.02, 0, c, { seg: 8 }); k.sph(.25, .26, .25, 0, 1.4, 0, 0xf5c9a4, { seg: 10 }).sph(.27, .2, .27, 0, 1.53, -.03, [0x2c2024, 0xd83c34, 0x3d7a55, 0xf4e4c4][R() * 4 | 0], { seg: 10 }); for (const s of [-1, 1]) k.sph(.03, .04, .03, s * .09, 1.4, .23, 0x201418, { seg: 6 }).cyl(.07, .07, .22, s * .11, .1, 0, 0x33303c, { seg: 6 }); }); }
function lamp(k, s, z, c = 0xffc878) { const x = s * 3.85; k.cyl(.07, .1, 5.2, x, 2.6, z, 0x3c4658, { seg: 6 }).box(1.1, .08, .1, x - s * .5, 5.15, z, 0x3c4658).box(.6, .12, .26, x - s * .95, 5.06, z, 0xffe6b0, { glow: 1.6 }); k.halo(1.5, x - s * .95, 5, z, c, .6).halo(1, x - s * 1.1, .05, z, c, .42, { flat: 1, w: 3, h: 3.6 }); }
function road(k, R, o) {
  k.box(7.2, .2, CL, 0, -.1, -CL / 2, o.road); for (const s of [-1, 1]) { k.box(2.4, .3, CL, s * 4.8, .0, -CL / 2, o.walk); k.box(.16, .34, CL, s * 3.56, .0, -CL / 2, o.curb); for (let i = 0; i < 10; i++) k.box(.08, .012, 2.1, s * 1, .008, -i * 4 - 1.5, o.line, { glow: .12 }); }
}
function snowPatch(k, x, z, rx, rz, y = .016) { for (const [a, b, c] of [[0, 0, 1], [.45, .7, .66], [-.4, -.75, .58]]) k.add(ug('snow', () => new THREE.CylinderGeometry(.82, 1, 1, 14)), SNOW, x + a * rx, y, z + b * rz, rx * c, .07, rz * c); }
function lights(k, z, R, y = 7.4, half = 5.4) { const c = [0xff5a4a, 0xffd257, 0x5ad07a, 0x5ab4ff, 0xff8ad0]; let px, py; for (let i = 0; i <= 16; i++) { const u = i / 16 * 2 - 1, X = u * half, Y = y - 1.1 * (1 - u * u); if (i) k.box(Math.hypot(X - px, Y - py), .03, .03, (X + px) / 2, (Y + py) / 2, z, 0x20242e, { rz: Math.atan2(Y - py, X - px) }); if (i % 2) { const h = c[(i >> 1) % 5]; k.sph(.11, .15, .11, X, Y - .14, z, h, { glow: 1.7, seg: 6 }); k.halo(.55, X, Y - .14, z, h, .5); } px = X; py = Y; } }
function pole(k, s, z) { k.cyl(.1, .14, 8.4, s * 3.9, 4.2, z, 0x6c6a70, { seg: 7 }).box(1.7, .1, .1, s * 3.9, 7.7, z, 0x54525c).box(1.3, .1, .1, s * 3.9, 7.1, z, 0x54525c).cyl(.24, .24, .6, s * 3.9 - s * .3, 6.5, z, 0x7f8794, { seg: 8 }); }
function parked(k, s, z, c, R) { k.at(s * 4.7, .15, z, s * .3 + Math.PI / 2, k => scooterParts(k, c, R)); }
function scooterParts(k, c) { // 沿 x 方向，長 1.7
  for (const x of [-.62, .62]) k.cyl(.25, .25, .16, x, .25, 0, 0x23222a, { rx: Math.PI / 2, seg: 14 }).cyl(.11, .11, .18, x, .25, 0, 0xaeb6c4, { rx: Math.PI / 2, seg: 8 });
  k.rbox(.86, .34, .36, .1, .32, .55, 0, c).rbox(.62, .12, .3, .05, -.24, .34, 0, 0x3a3a46).rbox(.14, .72, .4, .06, -.55, .66, 0, c, { rz: -.22 }).rbox(.78, .14, .32, .07, .34, .8, 0, 0x2a2024).cyl(.035, .035, .5, -.46, 1.0, 0, 0x596070, { rx: Math.PI / 2, seg: 6 }).rbox(.2, .16, .26, .05, -.5, 1.0, 0, c).sph(.08, .08, .08, -.61, 1.0, 0, 0xfff2c0, { glow: 1.4, seg: 8 }).rbox(.06, .1, .2, .03, .77, .62, 0, 0xff4030, { glow: .9 });
  for (const s of [-1, 1]) k.cyl(.012, .012, .24, -.44, 1.13, s * .24, 0x596070, { seg: 5, rx: s * .3 }).sph(.075, .055, .03, -.44, 1.25, s * .29, 0xbfd4ee, { seg: 8 }); k.rbox(.4, .06, .3, .03, .34, .89, 0, SNOW);
}
// ───── 四種路段，每種幾個版本，重複使用 ─────
const PAL = { tp: [0x9a5a48, 0xc9b08c, 0x6f8f8c, 0xb98a5e, 0x8d94a8, 0xa86f5c], cy: [0xc98f5a, 0xd8b98a, 0xa8604a, 0x8fa07c, 0xc77f6a, 0xb8a38c] };
const RD = { tp: { road: 0x5f5f6e, walk: 0xa09aa2, curb: 0xc4c2cc, line: 0xf0ecf0 }, nm: { road: 0x5e4c56, walk: 0x86707a, curb: 0xc0a0a0, line: 0xf0d8a8 }, ct: { road: 0x5c5f68, walk: 0x6a7c4e, curb: 0x9aa4a6, line: 0xf2e6b0 }, cy: { road: 0x54484e, walk: 0xa08674, curb: 0xd0b9a0, line: 0xffeec8 } };
function chunkTown(seed, type) {
  const R = rng(seed), tp = type === 'tp', end = type === 'cz'; return kit(k => {
    road(k, R, RD[tp ? 'tp' : 'cy']); let vi = seed * 3, hi = seed;
    for (const s of [-1, 1]) {
      let z = 0; const ws = seed % 2 ? [9, 11, 9.4, 10.6] : [10.6, 8.8, 11, 9.6];
      for (let i = 0; i < 4; i++) { const w = ws[(i + (s > 0 ? 1 : 0)) % 4], h = 6.2 + [0, 2.8, 5.4][R() * 3 | 0] + R(); const vs = tp ? 16 : 0, v = tp ? (vi += 3) % 16 : [24, 25, 26, 27, 28, 29, 13, 14, 6, 9][(vi += 3) % 10], hn = tp ? ['h0', 'h1', 'h2', 'h3', 'h5', 'h11'][(hi++) % 6] : ['h8', 'h9', 'h10', 'h11', 'h2', 'h15'][(hi++) % 6];
        k.at(s * 5.95, .1, z - w / 2, -s * Math.PI / 2, k => building(k, w - .12, h, R, { pal: PAL[tp ? 'tp' : 'cy'], snow: tp ? 1 : 0, h: end ? 't' + (hi % 4) : hn, v: 'v' + v, vc: [0xff7a50, 0xffc050, 0xff5a80, 0x60c0ff][R() * 4 | 0] })); z -= w; }
      lamp(k, s, -9 - (s > 0 ? 18 : 0)); if (tp) pole(k, s, -31 + (s > 0 ? 18 : 0));
      if (tp) { for (let i = 0; i < 8; i++) { const w = .35 + R() * .45; snowPatch(k, s * (3.5 - w * .55), -i * 5 - R() * 3, w, 1.1 + R() * 1.5, .0); } for (let i = 0; i < 6; i++) snowPatch(k, s * (4.4 + R() * .9), -R() * CL, .4 + R() * .4, .7 + R() * 1.2, .16); k.sph(.2, .14, CL / 2, s * 3.62, .17, -CL / 2, SNOW, { seg: 7 }); }
      parked(k, s, -6 - R() * 28, [0xd8453c, 0x3f9b9b, 0xf0b63c, 0xeeeeee][R() * 4 | 0], R);
      for (let i = 0; i < 3; i++) { const z = -R() * CL, x = s * 5.2; k.cyl(.28, .2, .4, x, .35, z, 0xb0603c, { seg: 8 }); if (tp && i === 0) { k.cyl(0, .5, .9, x, .95, z, 0x2f7a4a, { seg: 8 }).cyl(0, .38, .7, x, 1.4, z, 0x378a54, { seg: 8 }).sph(.09, .09, .09, x, 1.82, z, 0xffe070, { glow: 1.6, seg: 6 }); for (let j = 0; j < 6; j++) k.sph(.06, .06, .06, x + Math.cos(j * 2.1) * .36, .75 + j * .12, z + Math.sin(j * 2.1) * .36, [0xff5040, 0xffd040, 0x60c0ff][j % 3], { glow: 1.4, seg: 5 }); } else k.sph(.36, .42, .36, x, .8, z, 0x3f7f4c, { seg: 8 }); }
      person(k, s * 4.9, -14 - R() * 20, -s * 1.4, R);
    }
    for (let i = 0; i < 7; i++) k.box(.52, .012, 2.4, (i - 3) * .98, .009, -1.8, 0xe8e6ee, { glow: .1 });
    for (let i = 0; i < 3; i++) { const x = (R() - .5) * 4, z = -9 - i * 11 - R() * 5; k.cyl(.42, .42, .012, x, .008, z, 0x2f3040, { seg: 14 }).cyl(.33, .33, .012, x, .012, z, 0x4c4e62, { seg: 14 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.halo(1, s * (2.3 + R() * .7), .03, -3 - i * 6.6 - R() * 3, [0xff8a40, 0xffc060, 0xff5a60, 0x58c08a, 0xff9ab0, 0xffb050][(i + seed + (s > 0 ? 3 : 0)) % 6], tp ? .3 : .24, { flat: 1, w: 1.5, h: 3.8 });
    lights(k, -5, R, 8.6); lights(k, -25, R, 8.9);
  });
}
function stall(k, R, i) { // 正面朝 +z，寬 4.4
  const a = [[0xe0483c, 0xfff1dc], [0x2f8f6a, 0xfff1dc], [0xf0a02c, 0xfff6e0], [0x3b78c4, 0xffffff]][i % 4], w = 4.2;
  k.rbox(w, 1, 1.3, .06, 0, .55, -.7, 0xb9774a, { low: .7 }).box(w + .1, .08, 1.45, 0, 1.08, -.68, 0xdfe5ee).box(w - .3, .55, .04, 0, .6, -.03, a[0], { glow: .25 }); k.box(w, 1.6, .1, 0, 1.95, -1.6, 0xffc070, { glow: .9, low: .8 });
  for (const s of [-1, 1]) k.box(.08, 2.8, .08, s * w / 2, 1.4, .1, 0x9aa4b4).box(.08, 2.8, .08, s * w / 2, 1.4, -1.6, 0x9aa4b4);
  for (let j = 0; j < 7; j++) k.box(w / 7 + .01, .08, 2.4, (j - 3) * w / 7, 2.86, -.5, a[j % 2], { rx: .2, glow: .25 }).box(w / 7 + .01, .34, .06, (j - 3) * w / 7, 2.5, .68, a[j % 2], { glow: .32 });
  for (let j = 0; j < 8; j++) k.sph(.17, .15, .17, -w / 2 + .4 + j * (w - .8) / 7, 1.22, -.45 - (j % 2) * .4, [[0xe85030, 0xffc040], [0xf2b050, 0xc8702c], [0x7ac050, 0xe04858]][i % 3][j % 2], { glow: .3, seg: 7 });
  for (let j = 0; j < 3; j++) { const x = (j - 1) * 1.4; k.sph(.12, .14, .12, x, 2.32, .2, 0xfff0b8, { glow: 1.8, seg: 7 }).halo(.75, x, 2.3, .25, 0xffc060, .55); } k.halo(1, 0, .05, 1.2, 0xffa848, .5, { flat: 1, w: 2.6, h: 2.8 }); person(k, .3, -1.15, 0, R);
}
function chunkMarket(seed, gate) {
  const R = rng(seed * 77), order = [16, 17, 18, 19, 20, 21, 22, 23, 28, 29, 30, 31]; let n = seed * 4; return kit(k => {
    road(k, R, RD.nm); for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) { const z = -3 - i * 5.65, id = n++ % 12, h = ['h4', 'h5', 'h6', 'h7', 'h12', 'h13', 'h14', 'h15'][(n * 3) % 8]; if (gate && i === 0) continue; k.at(s * 4.75, .14, z, -s * Math.PI / 2, k => { stall(k, R, n); k.sign(h, 3.3, .82, 0, 3.4, .5).box(3.4, .92, .08, 0, 3.4, .44, 0x2a1820); k.box(.1, 2.5, .92, 2.05, 3.9, .75, 0x2a1820); for (const q of [1, -1]) k.sign('v' + order[id], .82, 2.4, 2.05 + q * .07, 3.9, .75, { ry: q * Math.PI / 2 }); k.halo(1.9, 2.05, 3.9, .8, [0xff6a50, 0xffc050, 0xff70b0][id % 3], .26); }); if (R() < .6) person(k, s * 3.95, z - 2.6, s * (R() < .5 ? .9 : -2), R); }
      let z = 0; for (const w of [13, 14, 13]) { k.at(s * 8.6, .1, z - w / 2, -s * Math.PI / 2, k => { k.lite = 1; building(k, w - .1, 7 + R() * 5, R, { pal: PAL.tp, snow: .4 }); k.lite = 0; }); z -= w; }
    }
    for (let j = 0; j < 4; j++) { const z = -5 - j * 10; let px, py; for (let i = 0; i <= 10; i++) { const u = i / 5 - 1, X = u * 4.6, Y = 8.5 - .9 * (1 - u * u); if (i) k.box(Math.hypot(X - px, Y - py), .03, .03, (X + px) / 2, (Y + py) / 2, z, 0x20242e, { rz: Math.atan2(Y - py, X - px) }); if (i % 2 && i < 10 && i !== 5) { k.sph(.3, .28, .3, X, Y - .42, z, [0xf03a26, 0xf2902a][(i + j) % 4 >> 1], { glow: .8, seg: 9 }).cyl(.14, .14, .06, X, Y - .1, z, 0xffd070, { seg: 8 }).cyl(.03, .05, .3, X, Y - .86, z, 0xffd070, { seg: 5 }).halo(1.05, X, Y - .42, z, 0xff7040, .5); } px = X; py = Y; } }
    if (gate) { for (const s of [-1, 1]) k.rbox(.6, 6.2, .6, .1, s * 4, 3.1, -2, 0xb3261e).rbox(.9, .5, .9, .1, s * 4, .25, -2, 0x6b2a22).sph(.4, .4, .4, s * 4, 6.5, -2, 0xffd257, { glow: .8 }).halo(1.3, s * 4, 6.5, -1.6, 0xffc050, .5); k.rbox(9.2, 1.9, .5, .15, 0, 6.6, -2, 0x7a1420).sign('g0', 8.3, 1.75, 0, 6.6, -1.7).halo(5, 0, 6.6, -1.5, 0xff8050, .3); for (let i = 0; i < 12; i++) k.sph(.1, .1, .1, -4.1 + i * .745, 7.62, -1.75, 0xffe9a0, { glow: 1.8, seg: 6 }); }
  });
}
function palm(k, x, z, h, R) { const l = (R() - .5) * .5; k.cyl(.1, .17, h, x + l / 2, h / 2, z, 0x9aa088, { seg: 6, rz: -l / h, low: .6 }).cyl(.15, .12, .9, x + l, h + .3, z, 0x6fae5c, { seg: 6 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + R() * .4; for (let j = 0; j < 2; j++) k.box(1.15, .05, .34 - j * .1, x + l + Math.cos(a) * (.55 + j * .95), h + .95 - j * .42 - .02 * i, z + Math.sin(a) * (.55 + j * .95), j ? 0x3f8a4a : 0x4fa257, { ry: -a, rz: .12 - j * .75 }); } }
function chunkCountry(seed, sign) {
  const R = rng(seed * 131); return kit(k => {
    road(k, R, RD.ct); k.box(34, .2, CL, 20.4, -.22, -CL / 2, 0x4c6a3a).box(30, .2, CL, -18.4, -.22, -CL / 2, 0x4c6a3a);
    for (const s of [-1, 1]) { // 水田
      for (let i = 0; i < 2; i++) k.box(10.4, .06, CL / 2 - 1.4, s * 12.4, -.1, -CL / 4 - i * CL / 2, 0x35648a, { glow: .35 }); k.box(.7, .3, CL, s * 6.9, -.05, -CL / 2, 0x7a6a44); k.box(12, .28, 1.1, s * 12.4, -.05, -CL / 2, 0x7a6a44); k.box(12, .28, .8, s * 12.4, -.05, -.4, 0x7a6a44);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 22; j++) { const z = -1.8 - j * 1.72 + (R() - .5) * .3; if (Math.abs(z + CL / 2) < 1) continue; const x = s * (7.8 + i * 1.12) + (R() - .5) * .3, c = [0x9fc04a, 0xc9b84a, 0x7fae48][R() * 3 | 0]; for (let q = 0; q < 3; q++) k.tri(x + (R() - .5) * .3, z, .13, .75 + R() * .4, c, q * 1.05, (R() - .5) * .3); }
      for (let i = 0; i < 5; i++) palm(k, s * (6.6 + (i % 2) * .4), -4 - i * 8 - R() * 2, 5.4 + R() * 2.6, R);
      for (let i = 0; i < 10; i++) k.box(.1, .6, .12, s * 3.9, .4, -i * 4 - 2, 0xc9d2da).box(.06, .1, .13, s * 3.9 - s * .04, .56, -i * 4 - 2, s > 0 ? 0xff6a40 : 0xffd060, { glow: 1.7 }); k.box(.07, .2, CL, s * 3.9, .52, -CL / 2, 0xaab6c2);
    }
    // 左邊高架的高速公路
    k.box(8, .7, CL, -23, 7.2, -CL / 2, 0x8b93a3).box(.25, .8, CL, -19.1, 7.9, -CL / 2, 0xb4bcc9); for (const z of [-10, -30]) k.box(1.5, 7, 1.6, -23, 3.4, z, 0x7c8494, { low: .6 }).box(6.6, .8, 1.8, -23, 6.6, z, 0x7c8494); for (let i = 0; i < 4; i++) k.box(.08, 2.2, .08, -19.3, 9.3, -5 - i * 10, 0x59606e).box(.9, .1, .2, -19.8, 10.4, -5 - i * 10, 0xffe0a0, { glow: 1.7 }).halo(1.7, -19.8, 10.3, -5 - i * 10, 0xffb850, .55);
    // 農舍
    if (seed % 2) k.at(16, 0, -24, -.9, k => { k.box(8, 2.8, 4, 0, 1.4, 0, 0xb5603f, { low: .7 }); for (const s of [-1, 1]) k.box(8.6, .2, 2.9, 0, 3.5, s * 1.2, 0x7a3326, { rx: s * .55 }); for (const x of [-2.6, 2.6]) win(k, x, 1.6, 1.3, 1, () => .3, true); k.box(1.4, 2.1, .1, 0, 1.05, 2.03, 0xffb85c, { glow: 1 }).halo(3, 0, 1.4, 2.8, 0xffa040, .42); });
    else k.at(9.4, 0, -14, -.4, k => { k.cyl(.07, .07, 2.4, 0, 1.2, 0, 0x8a6a40).box(1.9, .09, .09, 0, 1.55, 0, 0x8a6a40).rbox(.7, .85, .35, .1, 0, 1.35, 0, 0xc8443c).sph(.32, .33, .32, 0, 2.05, 0, 0xe8c890, { seg: 10 }).cyl(0, .34, .7, .06, 2.6, 0, 0xd8372f, { rz: -.2 }).sph(.11, .11, .11, .2, 2.95, 0, 0xffffff, { seg: 8 }); for (const s of [-1, 1]) k.sph(.05, .05, .05, s * .12, 2.1, .29, 0x201418, { seg: 6 }); });
    lamp(k, seed % 2 ? 1 : -1, -20, 0xffd8a0);
    if (sign !== undefined) { for (const s of [-1, 1]) k.box(.22, 7, .22, s * 4.4, 3.5, -8, 0xa8b2be); k.box(9, .2, .2, 0, 6.9, -8, 0xa8b2be).box(5.3, 2.15, .12, 0, 6.4, -7.9, 0x0a4a30).sign('r' + sign, 5.1, 2, 0, 6.4, -7.8).halo(4, 0, 6.4, -7.4, 0x50d090, .14); }
  });
}
function gateCy(k) { for (const s of [-1, 1]) k.rbox(.7, 6, .7, .1, s * 4.1, 3, -2, 0xc4502e).sph(.45, .45, .45, s * 4.1, 6.3, -2, 0xffd257, { glow: .9 }).halo(1.3, s * 4.1, 6.3, -1.6, 0xffc050, .5); k.rbox(9.4, 1.9, .5, .2, 0, 6.5, -2, 0x6b1a18).sign('g1', 8.2, 1.7, 0, 6.5, -1.7).halo(5, 0, 6.5, -1.4, 0xffa050, .3); return k; }
let CK; export function chunks() { return CK || (CK = { tp: [1, 2, 3].map(i => chunkTown(i, 'tp').group()), nmG: [chunkMarket(5, true).group()], nm: [1, 2, 3].map(i => chunkMarket(i).group()), ctG: [chunkCountry(4, 0).group()], ct: [chunkCountry(1).group(), chunkCountry(2, 2).group(), chunkCountry(3).group(), chunkCountry(6, 1).group()], cyG: [gateCy(chunkTown(4, 'cy')).group()], cy: [5, 6].map(i => chunkTown(i, 'cy').group()), cz: [7, 8].map(i => chunkTown(i, 'cz').group()) }); }

// ───── 障礙物 ─────
export const OBS = {
  cart: { h: 2.6, half: .65, tall: 1 }, scooter: { h: 1.0, half: .35 }, cone: { h: .85, half: .3 }, bucket: { h: .95, half: .35 }, steam: { h: 1.05, half: .5 }, line: { h: 9, y0: 1.0, half: .2, wide: 1 }
};
const cloth = [0xe8584e, 0xf6e6c4, 0x4d8fd0, 0xf2b63c, 0x74b57a, 0xd670a4, 0xffffff];
let OM; export function obstacleModels() {
  if (OM) return OM; const mk = (f, sg) => { const k = kit(f), g = new THREE.Group(), m = k.mesh(propMat); g.add(m); if (k.sg.I.length) g.add(new THREE.Mesh(Kit.flat(k.sg), signMat())); if (k.gl.I.length) g.add(new THREE.Mesh(Kit.flat(k.gl), glowMat)); return g; };
  const cart = (c, s) => mk(k => { k.rbox(1.7, .82, 1.15, .07, 0, .78, 0, c, { low: .7 }).box(1.8, .07, 1.25, 0, 1.22, 0, 0xe3e8f0); for (const x of [-.6, .6]) k.cyl(.34, .34, .1, x, .34, .5, 0x2a2430, { rx: Math.PI / 2, seg: 14 }).cyl(.1, .1, .13, x, .34, .5, 0xd0a040, { rx: Math.PI / 2, seg: 8 }).box(.07, 1.3, .07, x * 1.3, 1.85, .5, 0xaab4c2).box(.07, 1.3, .07, x * 1.3, 1.85, -.5, 0xaab4c2); for (let i = 0; i < 6; i++) k.box(.325, .07, 1.7, (i - 2.5) * .32, 2.56, 0, i % 2 ? 0xfff1dc : c, { glow: .3 }).box(.325, .24, .05, (i - 2.5) * .32, 2.44, .84, i % 2 ? 0xfff1dc : c, { glow: .35 }); k.cyl(.3, .26, .3, -.4, 1.4, 0, 0xc0c8d4, { seg: 14 }).cyl(.27, .27, .03, -.4, 1.56, 0, 0xe8a04a, { glow: .5, seg: 14 }).cyl(.22, .2, .24, .35, 1.37, .05, 0xc0c8d4, { seg: 12 }).sph(.16, .1, .16, .35, 1.5, .05, 0xe85030, { glow: .3 }).sph(.11, .13, .11, .62, 2.2, .45, 0xfff0b8, { glow: 1.8 }).halo(.7, .62, 2.2, .5, 0xffc060, .55).halo(.7, -.4, 1.6, .5, 0xff9a40, .3); k.sign(s, 1.5, .46, 0, .82, .59); });
  const sc = c => mk(k => scooterParts(k, c));
  OM = {
    cart: [cart(0xd8453c, 'h12'), cart(0x2f8f6a, 'h13'), cart(0xe89a28, 'h14')], scooter: [sc(0x35a0a0), sc(0xe0503c), sc(0xf2be3a)],
    cone: [mk(k => { for (const x of [-.58, .58]) k.rbox(.5, .08, .5, .03, x, .05, 0, 0x2a2a30).cyl(.05, .2, .8, x, .47, 0, 0xff6a1f, { seg: 12, glow: .22 }).cyl(.115, .145, .14, x, .5, 0, 0xffffff, { seg: 12, glow: .4 }); for (let i = 0; i < 6; i++) k.box(.215, .16, .06, (i - 2.5) * .215, .68, .06, i % 2 ? 0x26222a : 0xffd02c, { glow: .3 }); })],
    bucket: [mk(k => { const b = (x, y, z, c) => k.cyl(.33, .25, .46, x, y, z, c, { seg: 14, low: .75 }).cyl(.29, .29, .02, x, y + .225, z, 0x4a90c8, { seg: 14, glow: .3 }).tor(.33, .03, x, y + .23, z, 0xffffff, { rx: Math.PI / 2 }).tor(.3, .018, x, y + .1, z + .1, 0xe8e8ee, { arc: Math.PI, rx: -.9, rz: Math.PI }); b(-.42, .24, 0, 0x2f7fd0); b(.42, .24, .02, 0xe0483c); b(0, .24, -.35, 0x3fa860); b(0, .7, 0, 0xf2b63c); })],
    steam: [mk(k => { k.cyl(.5, .42, .18, 0, .09, 0, 0x8a93a2, { seg: 14 }); for (let i = 0; i < 4; i++) k.cyl(.62, .62, .19, 0, .28 + i * .2, 0, i % 2 ? 0xe0b270 : 0xd19c58, { seg: 18, low: .7 }).tor(.62, .03, 0, .37 + i * .2, 0, 0xa8743a, { rx: Math.PI / 2 }); k.sph(.6, .16, .6, 0, .98, 0, 0xe8c48a, { seg: 16 }).cyl(.05, .05, .1, 0, 1.15, 0, 0xa8743a); for (let i = 0; i < 5; i++) k.sph(.12, .1, .12, Math.cos(i * 1.26 + .6) * .62, .3, Math.sin(i * 1.26 + .6) * .62, 0xfff6ea, { seg: 8 }); })],
    line: [0, 1].map(v => mk(k => { for (const s of [-1, 1]) k.cyl(.06, .08, 2.7, s * 3.45, 1.35, .28, 0xb9925a, { rx: .2, seg: 6 }).cyl(.06, .08, 2.7, s * 3.45, 1.35, -.28, 0xb9925a, { rx: -.2, seg: 6 }).sph(.12, .12, .12, s * 3.45, 2.62, 0, 0xffd257, { glow: 1 }); k.cyl(.05, .05, 7.4, 0, 2.55, 0, 0xd0a868, { rz: Math.PI / 2, seg: 7 });
      [[-2.75, 0], [-1.65, 1], [-.55, 2], [.55, 0], [1.65, 3], [2.75, 1]].forEach(([x, t], i) => { const c = cloth[(i * 3 + v * 2) % 7], g = { glow: .22 }; if ((t + v) % 4 === 0) k.rbox(.62, 1.05, .1, .05, x, 1.95, 0, c, g).rbox(.95, .32, .1, .05, x, 2.3, 0, c, g).box(.63, .1, .11, x, 1.75, 0, 0xffffff, g); else if ((t + v) % 4 === 1) { k.rbox(.62, .3, .1, .04, x, 2.35, 0, c, g); for (const s of [-1, 1]) k.rbox(.27, 1.15, .1, .04, x + s * .17, 1.8, 0, c, g); } else if ((t + v) % 4 === 2) { k.box(.92, 1.25, .06, x, 1.88, 0, 0xc8302e, g); for (let j = 0; j < 7; j++) k.cyl(.14, .14, .08, x + (j % 2 - .5) * .44, 1.4 + j * .16, 0, [0xff9ab0, 0xffe070][j % 2], { rx: Math.PI / 2, seg: 7, glow: .3 }); } else { for (const s of [-1, 1]) k.rbox(.2, .72, .1, .05, x + s * .24, 2.12, 0, c, g).rbox(.36, .2, .1, .05, x + s * .24 + .07, 1.76, 0, c, g).box(.21, .12, .11, x + s * .24, 2.42, 0, 0xffffff, g); } }); }))
  }; return OM;
}
export function cornGeo() { return kit(k => { k.sph(.17, .36, .17, 0, .08, 0, 0xffc928, { seg: 9, glow: .55, fn: (p, c) => { if (Math.sin(p.y * 26) * Math.sin(Math.atan2(p.x, p.z) * 9) > .25) c.multiplyScalar(.72); } }); for (let i = 0; i < 3; i++) { const a = i * 2.09; k.sph(.1, .3, .05, Math.cos(a) * .14, -.14, Math.sin(a) * .14, 0x5cb84a, { ry: -a + 1.57, rx: 0, rz: 0, seg: 6, glow: .25 }); } }).geo(); }
const mGroup = f => { const k = kit(f, 2), g = new THREE.Group(); g.add(k.mesh(charMat)); if (k.gl.I.length) g.add(new THREE.Mesh(Kit.flat(k.gl), glowMat)); return g; };
export const hatItem = () => mGroup(k => { k.cyl(0, .5, .95, 0, .5, 0, 0xe0342c, { seg: 18, glow: .3 }).tor(.48, .13, 0, .05, 0, 0xffffff, { rx: Math.PI / 2, glow: .35 }).sph(.17, .17, .17, 0, 1.02, 0, 0xffffff, { glow: .45 }).halo(1.5, 0, .5, 0, 0xff6a50, .5); });
function teaParts(k, g = .3) { k.cyl(.3, .23, .72, 0, .36, 0, 0xd8a878, { seg: 16, glow: g }).cyl(.31, .31, .05, 0, .74, 0, 0xffffff, { seg: 16, glow: g }).cyl(.045, .045, .7, .06, .95, 0, 0xff5a7a, { rz: -.15, seg: 8, glow: g }); for (let i = 0; i < 14; i++) k.sph(.055, .055, .055, Math.cos(i * 2.4) * .22, .09 + (i % 3) * .09, Math.sin(i * 2.4) * .22, 0x3a1a10, { seg: 6 }); k.box(.3, .24, .02, 0, .45, .27, 0xffffff, { glow: g }).sph(.05, .05, .02, -.06, .47, .285, 0x3a1a10, { seg: 6 }).sph(.05, .05, .02, .06, .47, .285, 0x3a1a10, { seg: 6 }); }
export const teaItem = () => mGroup(k => { k.at(0, 0, 0, 0, k => teaParts(k)); k.halo(1.5, 0, .5, 0, 0xffc070, .5); });

// ───── 火雞 ─────
const piv = (p, x, y, z, f) => { const g = new THREE.Group(); g.position.set(x, y, z); if (f) g.add(kit(f, 3).mesh()); p.add(g); return g; };
export function makeTurkey() {
  const root = new THREE.Group(), sq = piv(root, 0, 0, 0), spin = piv(sq, 0, .85, 0), b = piv(spin, 0, -.85, 0), T = { root, sq, spin, b };
  const DB = 0x6b3b22;
  b.add(kit(k => { k.sph(.56, .54, .62, 0, .84, 0, DB, { seg: 22, fn: (p, c) => { const f = Math.max(0, -p.z * .8 - p.y * .5 + .1); c.lerp(new Color(0xb5774a), Math.min(1, f * 1.1)); if (Math.sin(p.y * 15 + Math.abs(Math.sin(Math.atan2(p.x, p.z) * 7)) * 2.2) > .72) c.multiplyScalar(.72); } }); k.sph(.235, .44, .235, 0, 1.24, -.32, 0x85502f, { rx: .22, seg: 16 }); }, 3).mesh());
  T.fan = piv(b, 0, .82, .4, k => { const L = (n, r, w, a, c, c2, z) => { for (let i = 0; i < n; i++) { const t = (i / (n - 1) - .5) * a, s = Math.sin(t), q = Math.cos(t); for (const e of z ? [z, -z] : [0]) k.sph(w, r * .5, .05, s * r * .55, q * r * .55, e, c, { rz: -t, seg: 10, fn: (p, d) => { if (p.y > .55) d.set(c2); } }); } }; L(11, 1.18, .19, 3.75, 0xc92f27, 0xff7a5a, 0); L(9, .9, .165, 3.5, 0xf08424, 0xffb45a, .06); L(7, .62, .14, 3.2, 0xffca3a, 0xffe998, .115); k.sph(.24, .24, .16, 0, .02, 0, DB, { seg: 12 }); }); T.fan.rotation.x = .42;
  T.wing = [-1, 1].map(s => piv(b, s * .5, 1.0, -.02, k => { k.sph(.13, .34, .27, s * .08, -.24, .04, 0x57301b, { seg: 12 }); for (let i = 0; i < 3; i++) k.sph(.06, .2, .1, s * .11, -.44 + i * .03, .02 + i * .13, 0x8a5230, { seg: 8, rx: .3 }); }));
  T.leg = [-1, 1].map(s => { const g = piv(b, s * .22, .5, .02, k => k.cyl(.05, .05, .27, 0, -.12, 0, 0xf2a531, { seg: 8 })); g.k = piv(g, 0, -.25, 0, k => { k.cyl(.045, .05, .25, 0, -.11, 0, 0xf2a531, { seg: 8 }); for (const t of [-1, 0, 1]) k.sph(.05, .035, .15, t * .075, -.225, -.1, 0xf2a531, { ry: -t * .45, seg: 8 }); k.sph(.045, .035, .08, 0, -.225, .07, 0xf2a531, { seg: 8 }); }); return g; });
  const h = T.head = piv(b, 0, 1.5, -.4); h.add(kit(k => { k.sph(.29, .29, .28, 0, .06, 0, 0x9c6440, { seg: 18 }); for (const s of [-1, 1]) k.sph(.09, .06, .05, s * .21, -.03, -.19, 0xf08a72, { seg: 8 }); }).mesh());
  T.eye = [-1, 1].map(s => { const e = piv(h, s * .145, .15, -.2, k => k.sph(.16, .17, .15, 0, 0, 0, 0xffffff, { seg: 16, glow: .42 })); e.p = piv(e, 0, 0, 0, k => k.sph(.075, .08, .035, 0, 0, -.135, 0x1a0e10, { seg: 12 }).sph(.026, .028, .02, -.025, .035, -.163, 0xffffff, { seg: 7, glow: 1 })); return e; });
  T.happy = piv(h, 0, .14, -.35, k => { for (const s of [-1, 1]) k.tor(.1, .028, s * .15, -.03, 0, 0x2a1410, { arc: Math.PI }); }); T.x = piv(h, 0, .15, -.37, k => { for (const s of [-1, 1]) for (const r of [-1, 1]) k.box(.26, .055, .04, s * .16, 0, 0, 0x2a1410, { rz: r * .78 }); }); T.happy.visible = T.x.visible = false;
  T.lid = piv(h, 0, .32, -.3, k => { for (const s of [-1, 1]) k.rbox(.15, .045, .05, .02, s * .13, 0, -.02, 0x3a1c10, { rz: -s * .34 }); });
  T.beakU = piv(h, 0, .0, -.24, k => k.cyl(0, .12, .28, 0, .0, -.12, 0xffc02e, { rx: -Math.PI / 2, seg: 12 })); T.beakU.scale.y = .8; T.beakL = piv(h, 0, -.05, -.22, k => k.cyl(0, .09, .2, 0, 0, -.09, 0xf09a1c, { rx: -Math.PI / 2, seg: 10 })); T.beakL.scale.y = .6;
  T.wat = piv(h, 0, -.08, -.24, k => k.sph(.08, .16, .07, 0, -.16, 0, 0xe0342c, { seg: 10 }).sph(.055, .1, .05, .06, -.1, .01, 0xe0342c, { seg: 8 })); T.snood = piv(h, .05, .06, -.36, k => k.sph(.04, .12, .04, .06, -.07, 0, 0xe0342c, { seg: 8, rz: .3 }));
  T.hat = piv(h, .03, .29, .02, k => k.cyl(.1, .23, .26, 0, .13, 0, 0xe0342c, { seg: 14 }).tor(.215, .06, 0, .02, 0, 0xffffff, { rx: Math.PI / 2 })); T.hat.rotation.z = -.16; T.tip = piv(T.hat, 0, .24, 0, k => k.cyl(.02, .1, .26, .05, .1, .02, 0xc92a24, { seg: 10, rz: -.4 }).sph(.085, .085, .085, .12, .23, .04, 0xffffff, { seg: 10 }));
  // 偽裝：紅外套、大白鬍子、大帽子
  T.dis = piv(b, 0, 0, 0, k => { k.sph(.6, .53, .65, 0, .85, 0, 0xd8302a, { seg: 20, fn: (p, c) => { if (Math.abs(p.x) < .12 && p.z < 0) c.set(0xffffff); if (p.y < -.62) c.set(0xffffff); } }).tor(.6, .07, 0, .8, 0, 0x2a1a1c, { rx: Math.PI / 2 }).rbox(.22, .18, .06, .03, 0, .8, -.66, 0xffd257, { glow: .3 }).tor(.5, .09, 0, .5, 0, 0xffffff, { rx: Math.PI / 2 }).tor(.27, .09, 0, 1.28, -.2, 0xffffff, { rx: Math.PI / 2 - .3 }); }); T.beard = piv(h, 0, -.05, -.2, k => { for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.6; k.sph(.12, .15, .1, Math.sin(a) * .25, -.15 - Math.cos(a) * .16, .02 - Math.cos(a) * .06, 0xffffff, { seg: 8, glow: .15 }); } k.sph(.15, .06, .06, -.1, -.03, -.08, 0xffffff, { seg: 8, rz: .2 }).sph(.15, .06, .06, .1, -.03, -.08, 0xffffff, { seg: 8, rz: -.2 }); });
  T.dis.visible = T.beard.visible = false;
  T.scarf = piv(b, 0, 1.12, -.28, k => { k.tor(.27, .1, 0, 0, 0, 0xd8302a, { rx: Math.PI / 2 - .3, fn: (p, c) => { if (Math.sin(Math.atan2(p.y, p.x) * 6) > 0) c.set(0x2f8f5a); } }); for (let i = 0; i < 4; i++) k.rbox(.2, .13, .08, .02, .16, -.14 - i * .12, -.27 - i * .015, i % 2 ? 0x2f8f5a : 0xd8302a); }); T.scarf.visible = false;
  T.cup = piv(b, .72, .75, -.35, k => teaParts(k)); T.cup.scale.setScalar(.85); T.cup.visible = false;
  T.stars = piv(root, 0, 0, 0); for (let i = 0; i < 5; i++) { const s = piv(T.stars, Math.cos(i * 1.257) * .62, 0, Math.sin(i * 1.257) * .62, k => { for (let j = 0; j < 5; j++) k.cyl(0, .07, .17, -Math.sin(j * 1.257) * .1, Math.cos(j * 1.257) * .1, 0, 0xffd83a, { rz: j * 1.257, seg: 4, glow: 1 }); k.sph(.09, .09, .05, 0, 0, 0, 0xffd83a, { seg: 6, glow: 1 }); }); s.userData.i = i; } T.stars.visible = false;
  return T;
}
// ───── 胖廚師和冒煙的烤箱 ─────
export function makeChef() {
  const root = new THREE.Group(), b = piv(root, 0, 0, 0), C = { root, b };
  b.add(kit(k => { k.sph(.86, .84, .8, 0, 1.2, 0, 0xfdf6ea, { seg: 24 }); k.sph(.8, .62, .3, 0, 1.0, -.58, 0xffffff, { seg: 16 }); k.tor(.8, .06, 0, 1.3, 0, 0xc8302c, { rx: Math.PI / 2 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.sph(.055, .055, .04, s * .17, 1.72 - i * .2, -.6 - i * .11, 0xffcf4a, { seg: 8 }); for (const s of [-1, 1]) k.sph(.2, .1, .06, s * .17, 1.12, .8, 0xc8302c, { rz: s * .5, seg: 8 }); k.sph(.07, .07, .06, 0, 1.13, .83, 0xe85048, { seg: 8 }); k.tor(.36, .11, 0, 1.92, -.02, 0x2f8f5a, { rx: Math.PI / 2 }); }).mesh());
  C.leg = [-1, 1].map(s => piv(b, s * .34, .55, 0, k => k.cyl(.2, .22, .45, 0, -.2, 0, 0x4a4a62, { seg: 10 }).sph(.21, .13, .3, 0, -.44, -.08, 0x2a2430, { seg: 10 })));
  C.arm = [-1, 1].map(s => piv(b, s * .72, 1.55, -.1, k => k.cyl(.17, .2, .62, 0, -.02, -.3, 0xfdf6ea, { rx: -Math.PI / 2, seg: 10 }).cyl(.2, .2, .13, 0, -.02, -.64, 0xffffff, { rx: -Math.PI / 2, seg: 10 }).sph(.24, .22, .3, 0, -.02, -.86, 0xe0483c, { seg: 12, fn: (p, c) => { if (Math.sin(p.x * 9) * Math.sin(p.z * 9) > .35) c.set(0xffe0a0); } }).sph(.1, .1, .15, -s * .2, .06, -.78, 0xe0483c, { seg: 8 })));
  const h = C.head = piv(b, 0, 2.25, -.08); h.add(kit(k => { k.sph(.46, .44, .44, 0, 0, 0, 0xf6bd96, { seg: 20 }).sph(.13, .12, .13, 0, -.02, -.45, 0xf08a72, { seg: 12 }); for (const s of [-1, 1]) k.sph(.12, .08, .06, s * .28, -.08, -.33, 0xf49a86, { seg: 8 }).sph(.1, .12, .08, s * .45, 0, 0, 0xf6bd96, { seg: 8 }).sph(.2, .075, .08, s * .15, -.15, -.42, 0x4a2a1c, { rz: s * .3, seg: 10 }).sph(.06, .06, .05, s * .34, -.09, -.38, 0x4a2a1c, { seg: 8 }).sph(.12, .18, .1, s * .36, .12, .14, 0x4a2a1c, { seg: 8 }); k.cyl(.4, .4, .34, 0, .46, .02, 0xffffff, { seg: 20 }); for (let i = 0; i < 6; i++) k.sph(.27, .25, .27, Math.cos(i * 1.047) * .27, .78, .02 + Math.sin(i * 1.047) * .27, 0xffffff, { seg: 12 }); k.sph(.34, .3, .34, 0, .92, .02, 0xffffff, { seg: 12 }); }).mesh());
  C.eye = [-1, 1].map(s => piv(h, s * .17, .1, -.39, k => k.sph(.095, .11, .06, 0, 0, 0, 0xffffff, { seg: 10, glow: .2 }).sph(.05, .06, .03, 0, 0, -.05, 0x1a0e10, { seg: 8 }))); C.brow = [-1, 1].map(s => piv(h, s * .18, .26, -.4, k => k.rbox(.24, .07, .07, .03, 0, 0, 0, 0x4a2a1c))); C.happy = piv(h, 0, .1, -.44, k => { for (const s of [-1, 1]) k.tor(.09, .026, s * .17, -.03, 0, 0x2a1410, { arc: Math.PI }); }); C.happy.visible = false;
  const o = C.oven = piv(root, 0, 0, -1.75, k => { k.rbox(1.5, 1.15, 1, .12, 0, .85, 0, 0xc8382e, { low: .75 }).rbox(1.6, .14, 1.1, .05, 0, 1.47, 0, 0xe8e2d8).rbox(1.12, .62, .08, .04, 0, .78, -.5, 0x3a2a2c).rbox(.96, .46, .08, .03, 0, .78, -.53, 0xff8a2a, { glow: 1.4 }).rbox(1, .06, .1, .02, 0, 1.17, -.55, 0xdfe5ee); for (let i = 0; i < 4; i++) k.cyl(.06, .06, .06, -.45 + i * .3, 1.32, -.52, 0xffe0a0, { rx: Math.PI / 2 }); for (const x of [-.6, .6]) for (const z of [-.38, .38]) k.cyl(.17, .17, .12, x, .17, z, 0x2a2430, { rz: Math.PI / 2, seg: 12 }); k.cyl(.12, .12, .7, .5, 1.85, .25, 0x7d8696, { seg: 10 }).cyl(.2, .16, .12, .5, 2.2, .25, 0x5c6472, { seg: 10 }).box(1.3, .07, .07, 0, 1.4, .72, 0xdfe5ee); for (const x of [-.6, .6]) k.box(.07, .07, .3, x, 1.4, .6, 0xdfe5ee); for (const x of [-.3, .1]) k.cyl(.2, .2, .04, x, 1.56, -.1, 0xff6a2a, { glow: 1.2, seg: 14 }); });
  const g = kit(k => k.halo(1.5, 0, .8, -.75, 0xff8030, .75).halo(1.4, 0, .06, -1.2, 0xff7020, .5, { flat: 1 }).halo(.9, 0, 1.7, 0, 0xff7030, .4)); o.add(new THREE.Mesh(Kit.flat(g.gl), glowMat)); return C;
}
// ───── 被抓後的火鍋小屋 ─────
export function hotpotRoom() {
  const k = kit(k => {
    k.box(17, .2, 20, 0, -.1, 5, 0x9c5f38); for (let i = 0; i < 17; i++) k.box(.03, .01, 20, -8 + i, .006, 5, 0x6d3f24); k.sph(3.6, .04, 2.6, 0, .02, .8, 0xa8362e, { seg: 28 }).sph(3.2, .05, 2.25, 0, .02, .8, 0xe8b25a, { seg: 28 }).sph(3.05, .06, 2.12, 0, .02, .8, 0xb8443a, { seg: 28 }); k.box(17, 16, .2, 0, 8, -3.4, 0xe3b27a, { low: .8, glow: .1 }).box(17, 1.5, .1, 0, .75, -3.27, 0x8f5230).box(.2, 16, 9, -7.6, 8, 0, 0xd8a56c, { glow: .06 }).box(.2, 16, 9, 7.6, 8, 0, 0xd8a56c, { glow: .06 });
    k.box(3.3, 2.5, .1, 0, 4.1, -3.28, 0x6b3a22).box(3, 2.2, .08, 0, 4.1, -3.24, 0x1c2f66, { glow: .6 }).box(.1, 2.2, .1, 0, 4.1, -3.2, 0x6b3a22).box(3, .1, .1, 0, 4.1, -3.2, 0x6b3a22).rbox(3.5, .2, .4, .06, 0, 2.86, -3.1, 0x8f5230); const R = rng(5); for (let i = 0; i < 34; i++) k.sph(.05, .05, .02, (R() - .5) * 2.8, 3.1 + R() * 2, -3.18, 0xffffff, { glow: 1, seg: 5 }); k.sph(1.4, .22, .1, 0, 3.05, -3.16, 0xffffff, { glow: .5 });
    for (const s of [-1, 1]) { k.box(.75, 2.6, .05, s * 2.7, 4, -3.25, 0xd0302a, { glow: .15 }); for (let i = 0; i < 4; i++) k.box(.4, .4, .06, s * 2.7, 4.85 - i * .57, -3.23, 0xffd257, { rz: .78, glow: .2 }); }
    let px, py; for (let i = 0; i <= 24; i++) { const u = i / 12 - 1, X = u * 5.6, Y = 6.5 - .7 * (1 - Math.abs(((u * 2 + 2) % 1) * 2 - 1)) - .1; k.sph(.24, .17, .14, X, Y, -3.1, 0x2f7f4a, { seg: 7 }); if (i % 2) k.sph(.1, .12, .1, X, Y - .14, -2.95, [0xff5040, 0xffd040, 0x60c0ff, 0xff80c0][(i >> 1) % 4], { glow: 1.7, seg: 7 }).halo(.5, X, Y - .14, -2.8, [0xff5040, 0xffd040, 0x60c0ff, 0xff80c0][(i >> 1) % 4], .5); }
    // 小聖誕樹
    for (let i = 0; i < 4; i++) k.cyl(.1, 1.05 - i * .2, 1, 4.4, 1.1 + i * .62, -2, i % 2 ? 0x2f8a50 : 0x28784a, { seg: 14 }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .95 - i * .052; k.sph(.09, .09, .09, 4.4 + Math.cos(a) * r, .8 + i * .15, -2 + Math.sin(a) * r, [0xff5040, 0xffd040, 0x60c0ff][i % 3], { glow: 1.4, seg: 6 }); } k.sph(.2, .2, .1, 4.4, 3.55, -2, 0xffe070, { glow: 1.6 }).halo(1, 4.4, 3.5, -1.8, 0xffd060, .6);
    k.cyl(1.75, 1.75, .14, 0, 1.2, .5, 0xc8402e, { seg: 32 }).tor(1.74, .07, 0, 1.2, .5, 0xffd257, { rx: Math.PI / 2 }).cyl(.2, .35, 1.2, 0, .6, .5, 0x6b3a22, { seg: 12 }).cyl(.8, .8, .06, 0, .05, .5, 0x6b3a22, { seg: 20 });
    k.cyl(.66, .5, .38, 0, 1.5, .4, 0xd9a441, { seg: 26 }).tor(.67, .05, 0, 1.69, .4, 0xffd98a, { rx: Math.PI / 2 }).cyl(.6, .6, .03, 0, 1.655, .4, 0xe8552c, { seg: 26, glow: .45, fn: (p, c) => { if (p.x > 0) c.set(0xfff0d0); } }); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .14 + (i % 4) * .12; k.sph(.085, .06, .085, Math.cos(a) * r, 1.69, .4 + Math.sin(a) * r, [0xffffff, 0x7ac050, 0xffc928, 0xf2a07a][i % 4], { seg: 8, glow: .2 }); } k.halo(1.7, 0, 1.9, .6, 0xff9a50, .45);
    const plate = (x, z, f) => { k.cyl(.36, .26, .07, x, 1.31, z, 0xffffff, { seg: 18 }); f(x, z); }; plate(-.95, 1.35, (x, z) => { for (let i = 0; i < 5; i++) k.sph(.12, .09, .16, x + Math.cos(i * 1.26) * .15, 1.4, z + Math.sin(i * 1.26) * .15, i % 2 ? 0x8fcf5a : 0xd8f0a0, { seg: 8 }); }); plate(.95, 1.35, (x, z) => { for (let i = 0; i < 3; i++) k.cyl(.09, .09, .2, x - .14 + i * .14, 1.42, z, 0xffc928, { rx: Math.PI / 2, seg: 10 }); }); plate(0, 1.72, (x, z) => { for (let i = 0; i < 6; i++) k.rbox(.13, .13, .13, .02, x - .15 + (i % 3) * .15, 1.4 + (i > 2 ? .12 : 0), z, 0xfff4dc); }); for (const s of [-1, 1]) k.cyl(.2, .12, .17, s * 1.15, 1.36, .55, 0x3f7fc0, { seg: 14 }).sph(.17, .06, .17, s * 1.15, 1.44, .55, 0xffffff, { seg: 10 });
    for (const s of [-1, 1]) k.cyl(.42, .5, .72, s * 2.25, .36, .35, 0xe0483c, { seg: 14 }).cyl(.46, .46, .06, s * 2.25, .75, .35, 0xf0685c, { seg: 14 });
    k.cyl(.02, .02, 8, 0, 10.2, .5, 0x3a2a2c, { seg: 5 }).cyl(.18, .75, .5, 0, 6, .5, 0xe0483c, { seg: 20 }).sph(.22, .22, .22, 0, 5.75, .5, 0xfff0c0, { glow: 2 }).halo(2.6, 0, 5.6, .8, 0xffc060, .5);
  }); return k.group(false, true);
}
// ───── 結局：嘉義圓環，滿街都是火雞肉飯 ─────
const TN = [['火雞肉飯', 0, '#ffc531', '#8c1a10'], ['阿發火雞肉飯', 0, '#c4231d', '#ffe9a6'], ['真正火雞肉飯', '本店絕無分店', '#fff1cf', '#b3261e'], ['火雞肉飯', '隔壁才是本店', '#14693f', '#fff6d0'], ['火雞肉飯', '二十四小時營業', '#1f4fa3', '#ffffff'], ['圓環火雞肉飯', 0, '#e8641b', '#fffbe0'], ['火雞肉飯', '大碗加蛋', '#ffc531', '#7a1a10'], ['火雞肉飯', '外送很快', '#a3195b', '#fff0c8'], ['阿嬤火雞肉飯', '門沒有鎖', '#c4231d', '#ffffff'], ['火雞肉飯', '聖誕節照常營業', '#14693f', '#ffe27a'], ['老王火雞肉飯', 0, '#fff1cf', '#a3195b'], ['火雞肉飯', '別逃了進來坐', '#5b2a83', '#ffe27a']];
export function finaleSet() {
  const g = new THREE.Group(), CZ = -36, S = { g, signs: [], CZ, big: [] }, R = rng(99);
  const k = kit(k => {
    k.box(7.2, .2, 16, 0, -.1, -6, 0x54484e).cyl(23.6, 23.6, .2, 0, -.1, CZ, 0x5a4c52, { seg: 48 }).cyl(40, 40, .2, 0, -.14, CZ, 0xa08674, { seg: 40 }); for (const s of [-1, 1]) k.box(3, .3, 11, s * 5.1, 0, -5, 0xa08674); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; k.box(1.25, .012, .16, Math.sin(a) * 12.5, .012, CZ + Math.cos(a) * 12.5, 0xffeec8, { ry: a, glow: .12 }); }
    k.cyl(6.4, 6.6, .5, 0, .2, CZ, 0xd8c0a0, { seg: 36 }).cyl(6, 6, .06, 0, .46, CZ, 0x4f8f50, { seg: 36 }); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; k.sph(.42, .36, .42, Math.cos(a) * 5.7, .65, CZ + Math.sin(a) * 5.7, [0xe0483c, 0xffd257, 0xf6f0e0][i % 3], { seg: 7, glow: .15 }); }
    k.cyl(3.6, 3.8, .7, 0, .75, CZ, 0xe8dcc8, { seg: 30 }).cyl(3.3, 3.3, .06, 0, 1.08, CZ, 0x5ac0e8, { seg: 30, glow: .7 }).cyl(.4, .6, 1.6, 0, 1.8, CZ, 0xe8dcc8, { seg: 14 }).cyl(1.6, .5, .5, 0, 2.7, CZ, 0xe8dcc8, { seg: 24 }).cyl(1.45, 1.45, .06, 0, 2.94, CZ, 0x7ad4f4, { seg: 24, glow: .8 }).sph(.42, .5, .42, 0, 3.4, CZ, 0xffd257, { glow: .7 }).halo(5, 0, 2, CZ + 2, 0x60c0ff, .4).halo(1, 0, .1, CZ, 0x60c0ff, .3, { flat: 1, w: 9, h: 9 });
    [35, 58, 81, 104, 127, 150].forEach((d, i) => { for (const s of [-1, 1]) { const a = s * d * Math.PI / 180; k.at(Math.sin(a) * 27, .05, CZ - Math.cos(a) * 27, -a, k => building(k, 11, 7 + ((i * 2 + (s > 0 ? 1 : 0)) % 3) * 2.6, R, { pal: PAL.cy })); } });
    k.at(0, .05, CZ - 28, 0, k => { building(k, 21, 15, R, { pal: [0xa8604a] }); k.box(18.6, .5, .4, 0, 16, -.3, 0x3c3038); for (const x of [-8, -3, 3, 8]) k.box(.3, 3, .3, x, 16.6, -1, 0x3c3038).box(.2, 7, .2, x, 20, -1.2, 0x3c3038, { rx: .1 }); });
    for (let i = 0; i < 8; i++) { const a = (i * 45 + 22) * Math.PI / 180, x = Math.sin(a) * 15.5, z = CZ + Math.cos(a) * 15.5; if (Math.abs(x) < 7 && z > CZ) continue; k.cyl(.07, .1, 4.4, x, 2.2, z, 0x3c4658, { seg: 6 }).sph(.34, .34, .34, x, 4.6, z, 0xffe6b0, { glow: 1.5 }).halo(1.7, x, 4.6, z + .3, 0xffc070, .55).halo(1, x, .06, z, 0xffb050, .35, { flat: 1, w: 4, h: 4 }); }
  }); g.add(k.group(false, true));
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const mk = (t, w, h, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false, transparent: !!o.tr, depthWrite: !o.tr })); if (o.tr) m.renderOrder = 3; m.material.color.setScalar(.03); return m; };
  const tx = TN.map(([a, b, bg, fg]) => cv(512, 256, (x, W, H) => { board(x, 0, 0, W, H, [bg, fg], 24); neon(x, a, W / 2, b ? 100 : 132, Math.min(124, 450 / a.length), fg); if (b) neon(x, b, W / 2, 200, Math.min(56, 440 / b.length), fg); }));
  [35, 58, 81, 104, 127, 150].forEach((d, i) => { for (const s of [-1, 1]) { const a = s * d * Math.PI / 180, n = i * 2 + (s > 0 ? 1 : 0), H = 7 + (n % 3) * 2.6, p = new THREE.Group(); p.position.set(Math.sin(a) * 27, 0, CZ - Math.cos(a) * 27); p.rotation.y = -a; const m = mk(tx[n], 8.4, 4.2); m.position.set(0, H + 2.7, .5); const q = mk(tx[(n + 5) % 12], 5.4, 2.7); q.position.set(0, 4.6, .55); const v = mk(tx[(n + 7) % 12], 4.4, 2.2); v.position.set(n % 2 ? 5.1 : -5.1, 6.2, 2.3); v.rotation.y = Math.PI / 2; const w = v.clone(); w.rotation.y = -Math.PI / 2; p.add(m, q, v, w); g.add(p); S.signs.push(m, q, v); } });
  for (const s of [-1, 1]) { const m = mk(tx[s > 0 ? 11 : 6], 4.3, 2.15); m.position.set(s * 8.3, 4.7, -.14); m.rotation.y = Math.PI; g.add(m); S.signs.push(m); }
  // 屋頂上的大招牌
  const B = new THREE.Group(); B.position.set(0, 21.2, CZ - 27.6); g.add(B); S.B = B; const bd = mk(cv(1024, 340, (x, W, H) => { board(x, 0, 0, W, H, ['#b3150f', '#ffd257'], 34); x.fillStyle = '#fff3b8'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(28 + i * (W - 56) / 39, 26, 8, 0, 7); x.arc(28 + i * (W - 56) / 39, H - 26, 8, 0, 7); x.fill(); } for (let i = 1; i < 12; i++) { x.beginPath(); x.arc(26, 26 + i * (H - 52) / 12, 8, 0, 7); x.fill(); x.beginPath(); x.arc(W - 26, 26 + i * (H - 52) / 12, 8, 0, 7); x.fill(); } }), 22.5, 7.5); B.add(bd); S.board = bd;
  [...'火雞肉飯'].forEach((ch, i) => { const m = mk(cv(256, 256, x => { x.shadowColor = '#ff9a20'; x.shadowBlur = 26; neon(x, ch, 128, 134, 214, '#ffe14a'); x.shadowBlur = 0; x.lineWidth = 5; x.strokeStyle = '#fff8d0'; x.strokeText(ch, 128, 134); }), 5, 5, { tr: 1 }); m.position.set((i - 1.5) * 5, -.05, .12); B.add(m); S.big.push(m); });
  const mas = mk(cv(512, 512, x => { const E = (cx, cy, rx, ry, c, r = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, rx, ry, r, 0, 7); x.fill(); }; for (const [r, c, n] of [[205, '#e0342c', 9], [165, '#f58a24', 8], [125, '#ffd03a', 7]]) for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 3.3; E(256 + Math.sin(a) * r * .62, 250 - Math.cos(a) * r * .62, 38, r * .42, c, a); } E(256, 270, 104, 112, '#7a4526'); for (const s of [-1, 1]) { x.strokeStyle = '#2a1410'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.arc(256 + s * 42, 246, 24, Math.PI, 0); x.stroke(); E(256 + s * 74, 284, 20, 12, '#ff9a86'); } x.fillStyle = '#ffc531'; x.beginPath(); x.moveTo(226, 270); x.lineTo(286, 270); x.lineTo(256, 306); x.fill(); E(276, 316, 13, 26, '#e0342c'); x.fillStyle = '#e0342c'; x.beginPath(); x.moveTo(186, 176); x.lineTo(326, 176); x.lineTo(290, 74); x.fill(); E(290, 74, 22, 22, '#fff'); x.fillStyle = '#fff'; x.beginPath(); x.roundRect ? x.roundRect(172, 158, 168, 36, 18) : x.rect(172, 158, 168, 36); x.fill(); E(256, 372, 170, 44, '#fffdf4'); for (let i = 0; i < 26; i++) E(120 + i * 11, 356 + (i * 37) % 22, 12, 6, i % 3 ? '#ffffff' : '#f0c890', i); x.fillStyle = '#2f6fc0'; x.beginPath(); x.moveTo(76, 378); x.lineTo(436, 378); x.quadraticCurveTo(420, 490, 330, 498); x.lineTo(182, 498); x.quadraticCurveTo(92, 490, 76, 378); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.moveTo(104, 412); x.lineTo(408, 412); x.stroke(); }), 7.4, 7.4, { tr: 1 }); mas.position.set(0, 7.1, .05); B.add(mas); S.mas = mas;
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(46, 26), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float a;void main(){float r=max(0.,1.-length(u-.5)*2.);gl_FragColor=vec4(vec3(1.,.42,.12)*r*r*a,1.);}' })); gl.position.set(0, 0, -.6); B.add(gl); S.halo = gl; return S;
}
// ───── 天空和雪 ─────
export function makeSky() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { top: { value: new Color() }, mid: { value: new Color() }, hor: { value: new Color() }, mt: { value: 0 }, st: { value: .5 }, t: U.t }, vertexShader: 'varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 v;uniform vec3 top,mid,hor;uniform float mt,st,t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){vec3 d=normalize(v);float y=d.y;vec3 c=mix(hor,mid,smoothstep(.0,.3,y));c=mix(c,top,smoothstep(.25,.85,y));
    vec2 g=vec2(atan(d.x,-d.z)*24.,y*34.);vec2 i=floor(g),f=fract(g)-.5;float r=h(i);vec2 o=vec2(h(i+3.1),h(i+7.7))-.5;float s=smoothstep(.09,.0,length(f-o*.7))*step(.8,r);c+=s*st*smoothstep(.08,.35,y)*(.6+.4*sin(t*2.+r*90.));
    vec3 md=normalize(vec3(.34,.5,-.8));float m=dot(d,md);c=mix(c,vec3(1.,.95,.8),smoothstep(.9972,.9978,m));c+=vec3(.5,.45,.4)*pow(max(0.,m),220.)*.7+vec3(.16,.15,.2)*pow(max(0.,m),18.);
    float a=atan(d.x,-d.z);float k=.035+.03*sin(a*5.)+.018*sin(a*13.+1.)+.008*sin(a*31.);c=mix(c,mix(hor,mid*.6,.55),mt*smoothstep(k+.004,k-.004,y)*smoothstep(-.06,.03,y));gl_FragColor=vec4(c,1.);}` }));
  m.renderOrder = -10; m.frustumCulled = false; return m;
}
export function makeSnow(n) {
  const p = new Float32Array(n * 3), s = new Float32Array(n), R = rng(3); for (let i = 0; i < n; i++) { p[i * 3] = R(); p[i * 3 + 1] = R(); p[i * 3 + 2] = R(); s[i] = .5 + R(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.t, c: { value: new V3() }, a: { value: 1 }, px: U.px }, vertexShader: `attribute float s;uniform float t,px,a;uniform vec3 c;varying float o;void main(){vec3 B=vec3(34.,20.,44.);vec3 w=position*B+vec3(sin(t*.7+s*20.)*.8+t*.5,-t*(1.6+s*1.3),0.);w=mod(w-c,B)-B*.5+c;w.y+=2.;vec4 p=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(9.,(2.2+s*2.6)*px*7./max(1.,-p.z));o=a*smoothstep(1.,4.,-p.z)*smoothstep(24.,12.,-p.z)*step(s,.5+a);}`, fragmentShader: 'varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.95,.97,1.,o*smoothstep(1.,.35,r)*.85);}' })); m.frustumCulled = false; m.renderOrder = 8; return m;
}
// ───── 粒子：煙、彩帶、火花、星星 ─────
export class Dots {
  constructor(n, add) { this.n = n; this.i = 0; this.a = Array.from({ length: n }, () => ({ l: 0 })); const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('sz', new THREE.BufferAttribute(this.s, 3));
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { px: U.px, uBend: U.bend }, vertexShader: 'attribute vec4 col;attribute vec3 sz;uniform float px;uniform vec2 uBend;varying vec4 c;varying vec2 q;void main(){c=col;q=sz.yz;vec4 p=modelViewMatrix*vec4(position,1.);float d=max(0.,-p.z-9.);p.y-=d*d*uBend.y;p.x+=d*d*uBend.x;gl_Position=projectionMatrix*p;gl_PointSize=min(260.,sz.x*px*projectionMatrix[1][1]*400./max(.5,-p.z));if(col.a<=0.)gl_Position=vec4(9.);}',
      fragmentShader: 'varying vec4 c;varying vec2 q;void main(){vec2 u=gl_PointCoord-.5;float s=sin(q.y),k=cos(q.y);u=vec2(k*u.x-s*u.y,s*u.x+k*u.y);float r=length(u)*2.,a;if(q.x<.5)a=smoothstep(1.,.2,r);else if(q.x<1.5)a=step(abs(u.x),.46)*step(abs(u.y),.22);else if(q.x<2.5)a=smoothstep(1.,.75,r);else{float t=atan(u.y,u.x);a=smoothstep(.05,.0,r-(.62+.34*cos(t*5.)));}if(a*c.a<.01)discard;gl_FragColor=vec4(c.rgb,a*c.a);}' })); this.m.frustumCulled = false; this.m.renderOrder = add ? 7 : 6; }
  add(o) { const p = this.a[this.i = (this.i + 1) % this.n]; Object.assign(p, { vx: 0, vy: 0, vz: 0, g: 0, dr: 0, s: .3, s2: null, a: 1, sh: 0, r: Math.random() * 6, w: 0, m: 1, c: [1, 1, 1] }, o); p.l = p.m; if (p.s2 === null) p.s2 = p.s; }
  tick(dt) { let live = 0; for (let i = 0; i < this.n; i++) { const p = this.a[i], c = i * 4; if (p.l <= 0) { this.c[c + 3] = 0; continue; } live++; p.l -= dt; const u = 1 - Math.max(0, p.l) / p.m, d = Math.exp(-p.dr * dt); p.vy -= p.g * dt; p.vx *= d; p.vy *= d; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.w * dt; if (p.fl !== undefined && p.y < p.fl) { p.y = p.fl; p.vy *= -.3; p.vx *= .8; p.vz *= .8; } this.p[i * 3] = p.x; this.p[i * 3 + 1] = p.y; this.p[i * 3 + 2] = p.z; this.c[c] = p.c[0]; this.c[c + 1] = p.c[1]; this.c[c + 2] = p.c[2]; this.c[c + 3] = p.a * (p.sh === 0 ? (1 - u) * Math.min(1, u * 8) : Math.min(1, (1 - u) * 4)); this.s[i * 3] = p.s + (p.s2 - p.s) * u; this.s[i * 3 + 1] = p.sh; this.s[i * 3 + 2] = p.r; } this.m.visible = live > 0; if (live || this.was) { this.g.attributes.position.needsUpdate = this.g.attributes.col.needsUpdate = this.g.attributes.sz.needsUpdate = true; } this.was = live; }
}
