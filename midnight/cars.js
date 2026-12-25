/* 車モデル。実在の名車を思わせるシルエットだが、ロゴ・車名・エンブレムは一切使わないオリジナル。
   車体は断面を少しずつ変えながらつなぐ「ロフト」で滑らかに作る。x は前が+、y は高さ。 */
const CARS = [
  { id: 'striker', name: 'ストライカー WR-S', tag: '四輪駆動の高速セダン。クセがなく、路面に張り付く安定感',
    color: 0x1f55e0, rim: 0xd6b24a, spokes: 10, spokeW: .03,
    top: 83.3, acc: 15.0, brake: 28, han: 8, sta: 8, stats: [7, 7, 8, 8],
    W: 1.74, L: 4.42, wf: 1.26, wr: 1.26, n: 4.6, tumble: .09,
    deck: [[-2.21,.86],[-2.05,.97],[-1.55,.99],[-1.0,.95],[0,.93],[.9,.93],[1.5,.86],[1.95,.76],[2.21,.62]],
    wfac: [[-2.21,.9],[-1.5,1],[0,1],[1.4,1],[2.21,.9]],
    cab: [[-1.5,.98],[-1.15,1.2],[-.8,1.34],[-.2,1.4],[.35,1.38],[.7,1.2],[.98,.95]], bpillar: true,
    wing: { y: 1.43, z: 1.95, w: 1.5, stands: true }, scoopP: { x: 1.25, w: .5, l: .6, h: .08 },
    hb: [[.6,.74,.5,.14,.3,.0,.1]], tails: [[.58,.9,.5,.15]], mirrorX: .86,
    snd: { cyl: 4, idle: 800, red: 7600, gears: [.19,.32,.46,.62,.8,1], bright: .55, sub: 1.0, rasp: 2.2, buzz: .55, det: 1.035, turbo: .35, burble: 1.0, pop: .25 } }, // 水平対向EJ20風: 低く響く「ドコドコ」
    
  { id: 'raider', name: 'ナイトレイダー GT-X', tag: '四つ目テールのガンメタ大型クーペ。力強く素直な走り',
    color: 0x4b505e, rim: 0xb8bcc8, spokes: 10, spokeW: .03,
    top: 83.3, acc: 15.0, brake: 28, han: 7, sta: 8, stats: [8, 7, 7, 8],
    W: 1.76, L: 4.55, wf: 1.31, wr: 1.31, n: 5.2, tumble: .07,
    deck: [[-2.27,.92],[-2.15,.99],[-1.7,.99],[-1.2,.95],[0,.92],[1.0,.9],[1.7,.84],[2.1,.72],[2.27,.62]],
    wfac: [[-2.27,.94],[-1.6,1],[0,1],[1.5,1],[2.27,.93]],
    cab: [[-1.4,.98],[-1.2,1.17],[-.85,1.3],[-.3,1.34],[.3,1.33],[.65,1.2],[.98,.93]], bpillar: false,
    wing: { y: 1.22, z: 2.0, w: 1.45, stands: true },
    hb: [[.62,.74,.4,.13,.0,.0,.08]], roundTails: [[.42,.82],[.72,.82]], tailBand: true, mirrorX: .88,
    snd: { cyl: 6, idle: 850, red: 8600, gears: [.2,.33,.47,.62,.8,1], bright: 1.3, sub: .25, rasp: 2.8, buzz: .4, det: 1.008, turbo: 1.0, burble: .05, pop: .55 } }, // 直6ツインターボRB26風: 滑らかに伸びるハイトーン+ターボ音
    
  { id: 'viper', name: 'レッドヴァイパー R', tag: '低く丸いロータリー風FR。曲がるのが得意、挙動は少しシビア',
    color: 0xd9202f, rim: 0xcfd3dc, spokes: 5, spokeW: .07,
    top: 83.3, acc: 14.6, brake: 27, han: 9, sta: 6, stats: [7, 7, 9, 6],
    W: 1.76, L: 4.29, wf: 1.2, wr: 1.25, n: 4.2, tumble: .12,
    deck: [[-2.14,.74],[-2.0,.87],[-1.5,.91],[-.9,.9],[0,.9],[.6,.86],[1.2,.78],[1.8,.66],[2.05,.58],[2.14,.5]],
    wfac: [[-2.14,.92],[-1.4,1],[0,.98],[1.3,.98],[2.14,.84]],
    cab: [[-1.2,.9],[-.95,1.05],[-.6,1.17],[-.1,1.23],[.3,1.2],[.62,1.06],[.88,.88]],
    wing: { y: 1.02, z: 2.0, w: 1.4, small: true }, pop: [[.55, .0]],
    roundTails: [[.46,.76],[.78,.76]], mirrorX: .86, intakeWide: true,
    snd: { cyl: 8, idle: 1100, red: 9600, gears: [.22,.38,.56,.76,1], bright: 2.0, sub: 0, rasp: 4.2, buzz: .95, det: 1.012, turbo: 0, burble: 0, pop: 1 } }, // ロータリー風: 高く澄んだ「パァーン」という回転上昇
    
  { id: 'panda', name: 'パンダ・エイト', tag: '軽くて小さい白黒の旧車。最高速は控えめだが小回りが利く',
    color: 0xf2f4f8, rim: 0xc4c8d2, spokes: 5, spokeW: .06, steel: true,
    top: 83.3, acc: 14.0, brake: 27, han: 9, sta: 7, stats: [5, 6, 9, 7],
    W: 1.63, L: 4.2, wf: 1.2, wr: 1.2, n: 5.4, tumble: .08,
    deck: [[-2.1,.86],[-1.95,.95],[-1.6,.95],[-1.0,.9],[0,.88],[.9,.86],[1.5,.8],[1.9,.72],[2.1,.62]],
    wfac: [[-2.1,.94],[-1.4,1],[0,1],[1.4,1],[2.1,.92]],
    cab: [[-1.6,.96],[-1.2,1.1],[-.7,1.26],[-.2,1.335],[.3,1.32],[.65,1.15],[.95,.9]], bpillar: false,
    lowerBlack: .56, hoodBlack: .9,
    wing: { y: 1.0, z: 1.95, w: 1.3, small: true }, pop: [[.5, .0]],
    tails: [[.55,.84,.54,.17]], mirrorX: .78,
    snd: { cyl: 4, idle: 900, red: 7800, gears: [.24,.4,.58,.78,1], bright: 1.15, sub: .3, rasp: 3, buzz: .35, turbo: 0, burble: .15, pop: .6 } },
  { id: 'storm', name: 'ストーム・ターボ', tag: '長いボンネットと大きなウイング。パワーはあるが曲がりは難しい',
    color: 0xff7a1a, rim: 0xc9ccd6, spokes: 5, spokeW: .06,
    top: 83.3, acc: 15.3, brake: 28, han: 6, sta: 6, stats: [8, 8, 6, 6],
    W: 1.81, L: 4.52, wf: 1.3, wr: 1.25, n: 4.6, tumble: .1,
    deck: [[-2.26,.9],[-2.1,1.0],[-1.7,1.0],[-1.2,.96],[-.4,.9],[.5,.85],[1.2,.78],[1.8,.7],[2.1,.62],[2.26,.52]],
    wfac: [[-2.26,.94],[-1.5,1],[0,1],[1.4,1],[2.26,.88]],
    cab: [[-1.25,.96],[-.95,1.1],[-.55,1.22],[0,1.265],[.45,1.2],[.85,1.05],[1.12,.84]],
    wing: { y: 1.42, z: 2.0, w: 1.75, stands: true }, vents: true,
    hb: [[.72,.66,.28,.1,.1,.0,.08],[.45,.66,.28,.1,.05,.0,.08]], roundTails: [[.5,.86],[.8,.86]], tailBand: true, mirrorX: .88,
    snd: { cyl: 6, idle: 750, red: 7200, gears: [.18,.3,.43,.58,.76,1], bright: .8, sub: .65, rasp: 3, buzz: .2, turbo: 1, burble: .1, pop: .5 } },
  { id: 'toro', hidden: true, flame: true, exh: [.3], name: 'トロ・ヴェローチェ V12', tag: '【隠しマシン】紫のV12ミッドシップ。最高時速400km、高回転まで吹け上がり、アンダーネオンが路面を照らす',
    color: 0xa032e8, rim: 0xd9c8ff, spokes: 10, spokeW: .025, neon: 0xb45cff,
    top: 111.1, acc: 23, brake: 38, han: 8, sta: 9, stats: [10, 10, 8, 8],
    W: 2.03, L: 4.78, wf: 1.4, wr: 1.38, n: 3.6, tumble: .14,
    deck: [[-2.39,.84],[-2.0,.93],[-1.3,.97],[-.6,.95],[.3,.84],[1.2,.68],[1.8,.55],[2.2,.46],[2.39,.41]],
    wfac: [[-2.39,.9],[-1.8,.98],[-.2,1],[1.2,.98],[1.9,.86],[2.2,.7],[2.39,.52]], aven: true,
    cab: [[-.95,.94],[-.7,1.03],[-.25,1.11],[.3,1.136],[.7,1.1],[1.1,.92],[1.45,.72]],
    lowerBlack: .5, wing: { y: 1.0, z: 2.3, w: 1.7, small: true },
    hb: [[.62,.5,.42,.04,.16,.35,.32],[.5,.48,.2,.035,-.5,.35,.34]], tb: [[.5,.86,.62,.06,0],[.3,.8,.3,.05,.6]],
    sideIntake: [-.5,.5,.62,.2], engineCover: true, mirrorX: .9,
    snd: { cyl: 12, idle: 1150, red: 9800, gears: [.17,.28,.4,.53,.67,.82,1], bright: 1.9, sub: .08, rasp: 3.4, buzz: .75, det: 1.01, turbo: 0, burble: .05, pop: .9, echo: 1.8, vol: 1.25 } }
];

/* ---- 形を作る道具 ---- */
const cr = (pts, x) => { // Catmull-Rom補間
  const n = pts.length; if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[n - 1][0]) return pts[n - 1][1];
  let i = 0; while (i < n - 2 && x > pts[i + 1][0]) i++;
  const p0 = pts[Math.max(0, i - 1)][1], p1 = pts[i][1], p2 = pts[i + 1][1], p3 = pts[Math.min(n - 1, i + 2)][1], t = (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]);
  return .5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
};
const sgnpow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

/* 断面(角丸の四角形)を前後に並べて面を張る */
function loft(o) {
  const K = Math.max(3, Math.round((o.xb - o.xa) / o.step)), M = o.M, pos = [], col = [], idx = [];
  const section = x => {
    const hw = o.hw(x), yb = o.yb(x), yt = Math.max(yb + .002, o.yt(x)), ym = (yb + yt) / 2, hh = (yt - yb) / 2, pts = [];
    for (let i = 0; i < M; i++) { const a = i / M * Math.PI * 2; let px = hw * sgnpow(Math.cos(a), 2 / o.n); const py = ym + hh * sgnpow(Math.sin(a), 2 / o.n);
      if (o.tumble) px *= 1 - o.tumble * Math.max(0, (py - ym) / Math.max(hh, .02)); pts.push([px, py]); }
    return pts;
  };
  const rings = [];
  for (let k = 0; k <= K; k++) { const x = o.xa + (o.xb - o.xa) * k / K, pts = section(x); rings.push(pts);
    pts.forEach(p => { pos.push(p[0], p[1], -x); const c = o.color(x, p[1], p[0]); col.push(c.r, c.g, c.b); }); }
  for (let k = 0; k < K; k++) for (let i = 0; i < M; i++) { const A = k * M + i, B = k * M + (i + 1) % M, C = (k + 1) * M + i, D = (k + 1) * M + (i + 1) % M; idx.push(A, C, B, B, C, D); }
  const cap = (k, front) => {
    const x = o.xa + (o.xb - o.xa) * k / K, pts = rings[k], base = pos.length / 3; let cy = 0; pts.forEach(p => cy += p[1]); cy /= M;
    pts.forEach(p => { pos.push(p[0], p[1], -x); const c = o.capColor(p[1], cy); col.push(c.r, c.g, c.b); });
    pos.push(0, cy, -x); const c = o.capColor(cy, cy); col.push(c.r, c.g, c.b);
    for (let i = 0; i < M; i++) { const a = base + i, b = base + (i + 1) % M; if (front) idx.push(base + M, b, a); else idx.push(base + M, a, b); }
  };
  if (o.capFront !== false) cap(K, true); if (o.capRear !== false) cap(0, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function mergeGeos(list) {
  const P = [], N = [], C = [];
  for (const it of list) { const g = it.g.index ? it.g.toNonIndexed() : it.g, p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); } for (let i = 0; i < p.length / 3; i++) C.push(it.c.r, it.c.g, it.c.b); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return o;
}

const wheelCache = {};
function wheelGeos(spec, side) {
  const key = spec.id + side; if (wheelCache[key]) return wheelCache[key];
  const lathe = new THREE.LatheGeometry([[.22,-.125],[.32,-.125],[.345,-.1],[.352,-.05],[.352,.05],[.345,.1],[.32,.125],[.22,.125]].map(p => new THREE.Vector2(p[0], p[1])), 24); lathe.rotateZ(Math.PI / 2);
  const metal = new THREE.Color(spec.rim), dark = new THREE.Color(0x15161b), cap = metal.clone().multiplyScalar(.6), parts = [];
  const dish = new THREE.CylinderGeometry(.235, .235, .04, 24); dish.rotateZ(Math.PI / 2); dish.translate(side * .11, 0, 0); parts.push({ g: dish, c: spec.steel ? metal : dark });
  const lip = new THREE.TorusGeometry(.235, .024, 6, 28); lip.rotateY(Math.PI / 2); lip.translate(side * .125, 0, 0); parts.push({ g: lip, c: metal });
  const disc = new THREE.CylinderGeometry(.2, .2, .02, 20); disc.rotateZ(Math.PI / 2); disc.translate(side * .05, 0, 0); parts.push({ g: disc, c: new THREE.Color(0x3b3d46) });
  for (let i = 0; i < spec.spokes; i++) { const sp = new THREE.BoxGeometry(.03, .215, spec.spokeW); sp.translate(side * .13, .11, 0); sp.rotateX(i / spec.spokes * Math.PI * 2); parts.push({ g: sp, c: metal }); }
  const hub = new THREE.CylinderGeometry(.055, .055, .05, 12); hub.rotateZ(Math.PI / 2); hub.translate(side * .13, 0, 0); parts.push({ g: hub, c: cap });
  return (wheelCache[key] = { tire: lathe, rim: mergeGeos(parts) });
}

const glowMat = (color, op) => new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
const GLOW = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const BEAM = canvasTex(64, 128, (g, w, h) => { const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x / (w - 1)) * 2 - 1, v = y / (h - 1);
    const a = Math.pow(Math.max(0, 1 - v), 1.6) * Math.pow(Math.max(0, 1 - Math.abs(u) / (.4 + v * .6)), 1.3) * Math.min(1, v * 14), i = (y * w + x) * 4;
    im.data[i] = 255; im.data[i + 1] = 244; im.data[i + 2] = 205; im.data[i + 3] = a * 255; } g.putImageData(im, 0, 0); });
const FLAME = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,235,1)'); gr.addColorStop(.18, 'rgba(255,214,90,.95)'); gr.addColorStop(.5, 'rgba(255,110,20,.55)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const NEON = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.filter = 'blur(14px)'; g.fillStyle = '#fff'; g.beginPath(); g.roundRect ? g.roundRect(34, 52, w - 68, h - 104, 22) : g.rect(34, 52, w - 68, h - 104); g.fill(); });
const BLOB = canvasTex(64, 128, (g, w, h) => { g.filter = 'blur(6px)'; g.fillStyle = '#000'; g.beginPath(); g.roundRect ? g.roundRect(12, 14, w - 24, h - 28, 14) : g.rect(12, 14, w - 24, h - 28); g.fill(); });

let PAINT = null; const solidCache = {};
let AVENP = null;
const avenPaint = () => AVENP || (AVENP = paintMat().clone(), AVENP.clearcoat = 0, AVENP.envMapIntensity = .3, AVENP.metalness = .35, AVENP); // 大きな平面の反射が色づいて見えるので控えめに
const paintMat = () => PAINT || (PAINT = new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .55, roughness: .38, clearcoat: 1, clearcoatRoughness: .06, envMap: window.CAR_ENV || null, envMapIntensity: 1.0, emissive: 0x050608 }));
const solid = (c, o) => { const k = c + JSON.stringify(o || {}); return solidCache[k] || (solidCache[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, metalness: .5, roughness: .32, envMap: window.CAR_ENV || null, emissive: 0x08090e }, o || {}))); };
const darkM = () => solid(0x0c0c11, { metalness: .2, roughness: .6 });
const tireM = () => solid(0x0a0a0d, { metalness: 0, roughness: .85 });
let WHEELM = null; const wheelMat = () => WHEELM || (WHEELM = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .8, roughness: .35, envMap: window.CAR_ENV || null }));

/* 車を組み立てる。group の前が -z */
function buildCar(spec, opt) {
  opt = opt || {};
  const g = new THREE.Group(), W = spec.W, half = spec.L / 2, P = new THREE.Color(spec.color), dark = new THREE.Color(0x14151b), blk = new THREE.Color(0x0b0b0f), glass = new THREE.Color(0x0a1119);
  const deck = x => { let d = cr(spec.deck, x); for (const wx of WX) d = Math.max(d, .87 * Math.min(1, Math.max(0, (.85 - Math.abs(x - wx)) / .4))); return d; }, WX = [spec.wf, -spec.wr], AR = .435, WY = .384, WS = 1.09;
  // フェンダーの張り出し(タイヤの周りが少しふくらむ)と、実際に切り込んだホイールアーチ
  const hwF = x => { let f = 1; for (const wx of WX) f += .05 * Math.exp(-Math.pow((x - wx) / .55, 2)); return W / 2 * cr(spec.wfac, x) * f; };
  const ybBase = x => .25 + .06 * Math.pow(Math.abs(x) / half, 6);
  const ybF = x => { let y = ybBase(x); for (const wx of WX) { const dx = x - wx; if (Math.abs(dx) < AR) y = Math.max(y, WY + Math.sqrt(AR * AR - dx * dx)); } return Math.min(y, deck(x) - .07); };
  const xf = spec.cab[spec.cab.length - 1][0], xr = spec.cab[0][0], beltY = spec.cab[0][1];
  const bodyCol = (x, yy) => {
    if (yy < .31) return dark;
    if (spec.lowerBlack && yy < spec.lowerBlack) return dark;
    if (spec.hoodBlack && x > spec.hoodBlack && yy > deck(x) - .12) return blk;
    return P;
  };
  const capCol = (yy, cy) => yy < cy ? dark : P;
  const bodyOpt = { step: .05, M: 36, n: spec.n * 1.3, tumble: spec.tumble, hw: hwF, yb: ybF, yt: deck, color: bodyCol, capColor: capCol };
  const body = new THREE.Mesh(loft(Object.assign({ xa: -half, xb: half }, bodyOpt)), (spec.aven ? avenPaint() : paintMat())); g.add(body);
  const hood = new THREE.Mesh(loft(Object.assign({}, bodyOpt, { xa: xf - .05, xb: half })), (spec.aven ? avenPaint() : paintMat())); hood.visible = false; g.add(hood);
  const dashD = xf - .05 + .45, dash = new THREE.Mesh(new THREE.BoxGeometry(W * .8, .2, dashD), new THREE.MeshStandardMaterial({ color: 0x0c0d13, roughness: .85, metalness: 0 })); // 一人称用のダッシュボード(ボンネットとつなぐ)
  dash.position.set(0, beltY - .3, (.45 - (xf - .05)) / 2); dash.visible = false; g.add(dash); hood.userData.dash = dash;
  const cabY = x => cr(spec.cab, x);
  const cabCol = (x, yy) => {
    const u = (x - xr) / (xf - xr);
    if (u < .1 || u > .9 || (spec.bpillar && Math.abs(u - .5) < .04)) return P;
    if (yy > cabY(x) - .055 || yy < Math.min(beltY, deck(x)) - .04 + .05) return P;
    return glass;
  };
  const cabin = new THREE.Mesh(loft({ xa: xr, xb: xf, step: .07, M: 28, n: 3.4, tumble: .22, hw: x => W / 2 * .8 * (.8 + .2 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - xr) / (xf - xr))))), yb: x => Math.min(beltY, deck(x)) - .04, yt: cabY, color: cabCol, capColor: () => P }), (spec.aven ? avenPaint() : paintMat())); g.add(cabin);
  const fpHide = [body, cabin], add = (geo, mat, x, y, z, list) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); if (list) list.push(m); return m; };
  const trimM = darkM(), pM = solid(spec.color), headParts = [];
  // 車体の上の部品
  if (spec.scoopP) { const q = spec.scoopP; fpHide.push(add(new THREE.BoxGeometry(q.w, q.h, q.l), trimM, 0, deck(q.x) + q.h / 2 + .005, -q.x)); fpHide.push(add(new THREE.BoxGeometry(q.w * .8, q.h * .6, q.l * .75), solid(0x040405, { metalness: 0, roughness: 1 }), 0, deck(q.x) + q.h + .004, -q.x - .03)); } // ボンネットのエアスクープ
  if (spec.vents) for (const sx of [-1, 1]) add(new THREE.BoxGeometry(.3, .04, .5), trimM, sx * .4, deck(.9) + .015, -.9);
  if (spec.wing) { const w = spec.wing;
    add(new THREE.BoxGeometry(w.w, .05, .36), w.small ? pM : trimM, 0, w.y, w.z, fpHide).rotation.x = .08;
    if (w.stands) for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(.035, w.y - .9, .2), trimM, sx * (w.w / 2 - .14), (w.y + .9) / 2, w.z, fpHide); add(new THREE.BoxGeometry(.03, .15, .36), trimM, sx * w.w / 2, w.y + .03, w.z, fpHide); } }
  for (const sx of [-1, 1]) { // ドアミラー
    add(new THREE.BoxGeometry(.16, .09, .1), pM, sx * (W / 2 * spec.mirrorX - .02 + .1), beltY + .13, -(xf - .32), fpHide);
    add(new THREE.BoxGeometry(.04, .07, .06), trimM, sx * (W / 2 * spec.mirrorX - .02 + .04), beltY + .09, -(xf - .32), fpHide); }
  // 車体側面の x 座標(断面の形と同じ式)。ホイールとホイールアーチをここに合わせる
  const nn = spec.n * 1.3, surf = (x, y) => { const yb = ybBase(x), yt = deck(x), ym = (yb + yt) / 2, hh = (yt - yb) / 2, k = Math.min(1, Math.abs((y - ym) / hh));
    return hwF(x) * Math.pow(Math.max(0, 1 - Math.pow(k, nn)), 1 / nn) * (1 - spec.tumble * Math.max(0, (y - ym) / hh)); };
  const archMat = solid(0x050507, { metalness: 0, roughness: 1, side: THREE.DoubleSide });
  for (const sx of [-1, 1]) for (const wx of WX) { // アーチの内側(暗い内張り)
    const hwx = hwF(wx) * .96, ln = new THREE.CylinderGeometry(AR - .004, AR - .004, .34, 22, 1, true, 0, Math.PI); ln.rotateZ(Math.PI / 2);
    fpHide.push(add(ln, archMat, sx * (hwx - .17), WY, -wx)); }
  // ドアの合わせ目と取っ手(ボディの曲面に沿わせる)
  const seamM = solid(0x07080b, { metalness: 0, roughness: .8 });
  const seam = (x0, y0, y1, sx) => { const pos = [], idx = [], K = 8; for (let i = 0; i <= K; i++) { const y = y0 + (y1 - y0) * i / K, sd = sx * (surf(x0, y) + .003); pos.push(sd, y, -x0 - .006, sd, y, -x0 + .006); }
    for (let i = 0; i < K; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setIndex(idx); sg.computeVertexNormals(); return sg; };
  const dx1 = xf - .02, dx2 = xr + .05, dTop = x => deck(x) - .045;
  for (const sx of [-1, 1]) {
    fpHide.push(add(seam(dx1, .4, dTop(dx1), sx), seamM, 0, 0, 0), add(seam(dx2, .4, dTop(dx2), sx), seamM, 0, 0, 0));
    if (spec.bpillar) fpHide.push(add(seam((dx1 + dx2) / 2, .4, dTop((dx1 + dx2) / 2), sx), seamM, 0, 0, 0));
    const hx = dx2 + .22; fpHide.push(add(new THREE.BoxGeometry(.03, .025, .16), solid(0x9aa0ad, { metalness: .8, roughness: .3 }), sx * (surf(hx, dTop(hx) - .07) + .01), dTop(hx) - .07, -hx));
  }
  const wheels = [];
  for (const sx of [-1, 1]) for (const z of [-spec.wf, spec.wr]) {
    const x = -z, side = hwF(x) * .97 - .035;
    const wg = new THREE.Group(), geo = wheelGeos(spec, sx); wg.position.set(sx * (side - .1), WY, z); wg.scale.setScalar(WS);
    wg.add(new THREE.Mesh(geo.tire, tireM())); wg.add(new THREE.Mesh(geo.rim, wheelMat())); g.add(wg); wheels.push(wg); }
  // ライト類
  const headM = new THREE.MeshBasicMaterial({ color: 0xfff1c2 }), tailM = new THREE.MeshBasicMaterial({ color: 0x7c0b17 }), ell = (sx, sy, sz) => { const e = new THREE.SphereGeometry(1, 12, 8); e.scale(sx, sy, sz); return e; };
  for (const sx of [-1, 1]) {
    for (const h of spec.heads || []) { const hy = Math.min(h[1], deck(half - .15) - .03), hz = -half + .1; // 前端の高さに合わせて置く
      headParts.push(add(ell(h[2] + .025, h[3] + .02, .08), trimM, sx * h[0], hy, hz - .02), add(ell(h[2], h[3], .07), headM, sx * h[0], hy, hz - .045)); }
    for (const p of spec.pop || []) { const hx = half - .6, hy = deck(hx);
      headParts.push(add(new THREE.BoxGeometry(.3, .1, .22), pM, sx * p[0], hy + .04, -hx), add(ell(.1, .05, .08), headM, sx * p[0], hy + .1, -hx - .02)); }
    for (const h of spec.hb || []) { // 箱形のヘッドライト [x,y,幅,高さ,傾き,後退角,前端からの距離]
      const dz = h[6] == null ? .1 : h[6], hy = Math.min(h[1], deck(half - .2) - .02), bz = -(half - dz);
      const bz1 = add(new THREE.BoxGeometry(h[2] + .03, h[3] + .03, .09), trimM, sx * h[0], hy, bz), l1 = add(new THREE.BoxGeometry(h[2], h[3], .09), headM, sx * h[0], hy, bz - .03);
      for (const m of [bz1, l1]) { m.rotation.z = sx * h[4]; m.rotation.y = sx * (h[5] || 0); headParts.push(m); } }
    for (const t of spec.tb || []) { const m = add(new THREE.BoxGeometry(t[2], t[3], .05), tailM, sx * t[0], t[1], half - .03); m.rotation.z = -sx * (t[4] || 0); }
    for (const t of spec.tails || []) add(new THREE.BoxGeometry(t[2], t[3], .05), tailM, sx * t[0], t[1], half - .02);
    for (const t of spec.roundTails || []) add(new THREE.CylinderGeometry(.095, .095, .05, 14).rotateX(Math.PI / 2), tailM, sx * t[0], t[1], half - .02);
    for (const ex of spec.exh || [.5]) add(new THREE.CylinderGeometry(.05, .05, .18, 12).rotateX(Math.PI / 2), solid(0xcfd3dc, { metalness: .9, roughness: .2 }), sx * ex, .3, half - .02); // マフラー
  }
  if (!spec.aven) {
  headParts.push(add(new THREE.BoxGeometry(W * .4, .09, .03), trimM, 0, .46, -half + .02)); // グリル
  headParts.push(add(new THREE.BoxGeometry(W * .62, .1, .04), trimM, 0, .34, -half + .03)); // 下のエアインテーク
  headParts.push(add(new THREE.BoxGeometry(W * .94, .03, .26), trimM, 0, .26, -half + .1)); // フロントスプリッター
  }
  if (spec.aven) { // 低く尖ったくさび形のノーズ: 中央の六角インテーク、左右の下部インテーク、薄いスプリッター
    const nz = -half, ny = deck(half - .15), bm = solid(0x050507, { metalness: .15, roughness: .7 });
    headParts.push(add(new THREE.BoxGeometry(W * .30, .1, .05), bm, 0, ny - .13, nz + .1));
    for (const sx of [-1, 1]) { const a = add(new THREE.BoxGeometry(W * .17, .09, .05), bm, sx * W * .30, ny - .15, nz + .26); a.rotation.y = sx * .5; headParts.push(a);
      const v = add(new THREE.BoxGeometry(.5, .018, .05), trimM, sx * .3, ny - .02, nz + .08); v.rotation.y = -sx * .35; headParts.push(v); }
    headParts.push(add(new THREE.BoxGeometry(W * .78, .025, .2), trimM, 0, .2, nz + .16));
  }
  add(new THREE.BoxGeometry(W * .72, .1, .24), trimM, 0, .3, half - .1); // リアディフューザー
  if (!spec.tails || spec.roundTails) add(new THREE.BoxGeometry(W * .8, .07, .03), tailM, 0, .74, half - .03); // テールランプをつなぐ帯
  add(new THREE.BoxGeometry(.5, .12, .02), solid(0xdcdcdc, { metalness: 0, roughness: .6 }), 0, .62, half + .0); // ナンバープレート(文字なし)
  if (!spec.aven) headParts.push(add(new THREE.BoxGeometry(.5, .12, .02), solid(0xdcdcdc, { metalness: 0, roughness: .6 }), 0, .36, -half + .0));
  if (spec.tailBand) add(new THREE.BoxGeometry(W * .86, .2, .04), trimM, 0, .83, half - .035); // テールランプ周りの黒いパネル
  if (spec.intakeWide) headParts.push(add(new THREE.BoxGeometry(W * .72, .12, .05), trimM, 0, .4, -half + .02)); // 幅広の下部インテーク
  if (spec.engineCover) { add(new THREE.BoxGeometry(.95, .02, 1.1), solid(0x07070a, { metalness: .2, roughness: .5 }), 0, deck(-1.3) + .008, 1.3); // エンジンカバーの黒いルーバー
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(.06, .02, .95), solid(0x1a1a22), sx * .26, deck(-1.3) + .02, 1.3);
    for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(.09, .09, .06, 6).rotateX(Math.PI / 2), solid(0x15151a, { metalness: .6, roughness: .35 }), sx * .22, .5, half - .02); } // 六角のマフラー
  if (spec.sideIntake) { const si = spec.sideIntake; for (const sx of [-1, 1]) { const ig = new THREE.BoxGeometry(.03, si[3], si[2]); add(ig, solid(0x030304, { metalness: 0, roughness: 1 }), sx * (surf(si[0], si[1]) + .004), si[1], -si[0]); } } // 側面の大きなエアインテーク
  // 光のにじみと路面の光だまり、影
  const tailGlows = [], headGlows = [];
  for (const sx of [-1, 1]) {
    const t = new THREE.Sprite(glowMat(0xff2233, .4)); t.position.set(sx * .62, .74, half + .06); t.scale.setScalar(.75); g.add(t); tailGlows.push(t);
    const h = new THREE.Sprite(glowMat(0xfff1c2, .8)); h.position.set(sx * .6, .7, -half - .06); h.scale.setScalar(1.5); g.add(h); headGlows.push(h); headParts.push(h); }
  const tailPool = new THREE.Mesh(new THREE.PlaneGeometry(W * 2.4, 7), new THREE.MeshBasicMaterial({ map: BEAM, color: 0xff2030, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false }));
  tailPool.rotation.x = -Math.PI / 2; tailPool.position.set(0, .05, half + 3.4); g.add(tailPool);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(8, 22), new THREE.MeshBasicMaterial({ map: BEAM, transparent: true, opacity: opt.beam == null ? .55 : opt.beam, blending: THREE.AdditiveBlending, depthWrite: false }));
  beam.rotation.x = -Math.PI / 2; beam.rotation.z = Math.PI; beam.position.set(0, .05, -half - 11); g.add(beam);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W + .5, spec.L + .7), new THREE.MeshBasicMaterial({ map: BLOB, transparent: true, opacity: .75, depthWrite: false, color: 0x000000 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .02; g.add(shadow);
  if (spec.neon) { // 車体の下の紫のアンダーネオン(路面に広がる光と、車体下面の発光ライン)
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(W * 2.1, spec.L * 1.45), new THREE.MeshBasicMaterial({ map: NEON, color: spec.neon, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
    nm.rotation.x = -Math.PI / 2; nm.position.y = .045; nm.renderOrder = 2; g.add(nm);
    const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(spec.neon).lerp(new THREE.Color(0xffffff), .35) });
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(.05, .03, spec.L * .72), lm, sx * (W / 2 - .2), .17, 0, fpHide.slice(0, 0));
    add(new THREE.BoxGeometry(W * .7, .03, .05), lm, 0, .17, -half + .35); add(new THREE.BoxGeometry(W * .7, .03, .05), lm, 0, .17, half - .35);
  }
  // パトカーの屋根の赤色灯(赤と青が交互に光る)
  let siren = null;
  if (spec.police) {
    const ry = Math.max(...spec.cab.map(c => c[1])) + .06, rx = -.1, lamps = [];
    add(new THREE.BoxGeometry(1.0, .05, .26), darkM(), 0, ry - .02, rx);
    for (const [sx, c] of [[-1, 0xff2030], [1, 0x2a6bff]]) {
      const m = new THREE.MeshBasicMaterial({ color: c }), box = add(new THREE.BoxGeometry(.46, .11, .22), m, sx * .25, ry + .05, rx);
      const gl = new THREE.Sprite(glowMat(c, 1)); gl.position.set(sx * .25, ry + .1, rx); gl.scale.setScalar(3.4); g.add(gl); lamps.push({ m, gl, c: new THREE.Color(c) });
    }
    siren = lamps;
  }
  // 火を噴くエフェクト(隠しマシンの空ぶかし用)
  const flames = [];
  if (spec.flame) for (const sx of [-1, 1]) for (const ex of spec.exh || [.5]) for (let k = 0; k < 2; k++) {
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: FLAME, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); f.position.set(sx * ex, .3, half + .15 + k * .55); f.visible = false; g.add(f); flames.push({ f, k }); }
  const api = {
    group: g, wheels, half, len: spec.L, braking: false,
    setBrake(on) { if (on === api.braking) return; api.braking = on; tailM.color.setHex(on ? 0xff2a3a : 0x7c0b17); tailPool.material.opacity = on ? .55 : .16;
      for (const t of tailGlows) { t.material.opacity = on ? .85 : .4; t.scale.setScalar(on ? 1.6 : .75); } },
    setSiren(t) { if (!siren) return; const ph = Math.floor(t * 9) % 4; // 赤と青が交互に光る
      siren.forEach((l, i) => { const on = i === 0 ? ph === 0 || ph === 1 : ph === 2 || ph === 3; l.m.color.copy(l.c).multiplyScalar(on ? 1 : .15); l.gl.material.opacity = on ? .95 : .05; l.gl.scale.setScalar(on ? 4 : 1.2); }); },
    setFlame(v) { for (const q of flames) { q.f.visible = v > .02; if (v <= .02) continue; const fl = .75 + Math.random() * .5; q.f.material.opacity = Math.min(1, v) * (q.k ? .75 : 1); q.f.scale.setScalar((q.k ? .9 : .45) * fl * (.3 + v * 1.2)); q.f.position.z = half + .15 + q.k * .5 * v * (.8 + Math.random() * .4); } },
    setBeam(o) { beam.visible = o > 0; beam.material.opacity = o; },
    setExterior(v) { for (const e of fpHide) e.visible = v; for (const h of headParts) h.visible = v; for (const w of wheels) w.visible = v; hood.visible = !v; hood.userData.dash.visible = !v; }
  };
  return api;
}

/* 一般車の大型車: トラック(箱形の荷台)とバス。車体は箱の組み合わせ */
const HEAVY = [
  { id: 'truck', heavy: 'truck', L: 10, W: 2.5, hl: 5, hw: 1.25, v: [19, 23], snd: { idle: 700 } },
  { id: 'bus', heavy: 'bus', L: 10.6, W: 2.5, hl: 5.3, hw: 1.25, v: [23, 27], snd: { idle: 700 } }
];
function buildHeavy(kind, color, opt) {
  opt = opt || {};
  const g = new THREE.Group(), bus = kind === 'bus', L = bus ? 10.6 : 10, half = L / 2, W = 2.5;
  const mat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(c).multiplyScalar(.5), metalness: 0, roughness: .9, emissive: new THREE.Color(c).multiplyScalar(.07) }, o || {}));
  const box = (w, h, d, m, x, y, z) => { const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); e.position.set(x, y, z); g.add(e); return e; };
  const body = mat(color), dk = mat(0x0d0e12, { metalness: .1, roughness: .8 }), glassM = mat(0x0a141f, { metalness: .6, roughness: .15 });
  const tailM = new THREE.MeshBasicMaterial({ color: 0x7c0b17 }), headM = new THREE.MeshBasicMaterial({ color: 0xfff1c2 }), amberM = new THREE.MeshBasicMaterial({ color: 0xff9a2a });
  if (bus) {
    box(W, 2.55, L - .2, body, 0, 1.95, 0); box(W + .02, .7, L - .1, dk, 0, .72, 0); // 下部は黒
    box(W + .03, .9, L - 1.6, glassM, 0, 2.35, 0); box(W - .2, .8, .06, glassM, 0, 2.25, -half + .06); // 窓帯とフロントガラス
    box(W - .1, .08, L - 1.2, mat(0xdfe3ea), 0, 3.26, 0); // 屋根のエアコン
    box(.9, .16, .04, new THREE.MeshBasicMaterial({ color: 0xffb040 }), 0, 3.0, -half - .01); // 行先表示
  } else {
    const cab = new THREE.Color(color).lerp(new THREE.Color(0xffffff), .15);
    box(W - .1, 2.5, 2.4, mat(cab), 0, 1.85, -half + 1.3); box(W - .3, .9, .06, glassM, 0, 2.5, -half + .12); // 運転席
    box(W - .1, .7, 2.4, dk, 0, .72, -half + 1.3);
    box(W, 3.0, L - 3.0, mat(new THREE.Color(0xe7eaf0).lerp(new THREE.Color(color), opt.cargoTint == null ? .35 : opt.cargoTint)), 0, 2.2, half - (L - 3.0) / 2 - .05); // 荷台
    box(W - .2, .5, L - 2.6, dk, 0, .55, half - (L - 2.6) / 2); // 下の骨組み
  }
  // 灯火
  for (const sx of [-1, 1]) {
    box(.34, .2, .06, headM, sx * .85, bus ? 1.0 : 1.1, -half - .02); box(.3, .22, .06, tailM, sx * .9, bus ? 1.0 : 1.0, half + .02);
    box(.2, .12, .05, amberM, sx * (W / 2 + .0), 3.05, -half + (bus ? .1 : .35));
  }
  const tails = []; for (const sx of [-1, 1]) { const t = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xff2233, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false })); t.position.set(sx * .9, 1.0, half + .1); t.scale.setScalar(1.2); g.add(t); tails.push(t);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xfff1c2, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false })); h.position.set(sx * .85, 1.1, -half - .1); h.scale.setScalar(1.6); g.add(h); }
  for (const x of [-.8, 0, .8]) box(.12, .12, .04, amberM, x, 3.25 - (bus ? .0 : .25), -half + (bus ? .02 : .5)); // 屋根の標識灯
  // 車輪(前1軸、後ろ2軸)
  const wheels = [], tg = new THREE.CylinderGeometry(.5, .5, .32, 16); tg.rotateZ(Math.PI / 2); const tm = tireM(), hubM = mat(0x9aa0ad, { metalness: .8 });
  const hg = new THREE.CylinderGeometry(.26, .26, .34, 10); hg.rotateZ(Math.PI / 2);
  for (const z of [-half + 1.7, half - 3.0, half - 1.7]) for (const sx of [-1, 1]) { const wg = new THREE.Group(); wg.position.set(sx * (W / 2 - .12), .5, z); wg.add(new THREE.Mesh(tg, tm), new THREE.Mesh(hg, hubM)); g.add(wg); wheels.push(wg); }
  const tailPool = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.6, 9), new THREE.MeshBasicMaterial({ map: BEAM, color: 0xff2030, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false }));
  tailPool.rotation.x = -Math.PI / 2; tailPool.position.set(0, .05, half + 4.5); g.add(tailPool);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(9, 22), new THREE.MeshBasicMaterial({ map: BEAM, transparent: true, opacity: opt.beam == null ? .3 : opt.beam, blending: THREE.AdditiveBlending, depthWrite: false }));
  beam.rotation.x = -Math.PI / 2; beam.rotation.z = Math.PI; beam.position.set(0, .05, -half - 11); g.add(beam);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W + .8, L + 1), new THREE.MeshBasicMaterial({ map: BLOB, transparent: true, opacity: .7, depthWrite: false, color: 0x000000 })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .02; g.add(shadow);
  const api = { group: g, wheels, half, len: L, braking: false,
    setBrake(on) { if (on === api.braking) return; api.braking = on; tailM.color.setHex(on ? 0xff2a3a : 0x7c0b17); for (const t of tails) { t.material.opacity = on ? .9 : .45; t.scale.setScalar(on ? 2.2 : 1.2); } },
    setSiren() {}, setFlame() {}, setBeam(o) { beam.visible = o > 0; beam.material.opacity = o; }, setExterior() {} };
  return api;
}

/* パトカー(白と黒のセダン。屋根の赤色灯が点滅する) */
const POLICE = { id: 'police', name: 'パトカー', color: 0xf2f4f8, rim: 0xc4c8d2, spokes: 5, spokeW: .06, steel: true, police: true,
  top: 90, acc: 14.5, brake: 32, han: 8, sta: 8,
  W: 1.78, L: 4.55, wf: 1.32, wr: 1.32, n: 4.4, tumble: .07,
  deck: [[-2.27,.80],[-1.9,.93],[-1.3,.97],[-.9,.96],[.8,.92],[1.5,.86],[2.1,.78],[2.27,.62]],
  wfac: [[-2.27,.9],[-1.4,.99],[0,1],[1.3,1],[2.27,.92]],
  cab: [[-1.28,.95],[-1.0,1.3],[-.75,1.42],[0,1.45],[.45,1.42],[.8,1.25],[1.0,.97]], bpillar: true, lowerBlack: .56,
  heads: [[.6,.66,.2,.07]], tails: [[.62,.72,.5,.13]], mirrorX: .86,
  snd: { cyl: 4, idle: 850, red: 7600, gears: [.19,.32,.46,.62,.8,1], bright: .9, sub: .5, rasp: 2.5, buzz: .2, turbo: 0, burble: .3, pop: 0 } };

const STAT_LABELS = ['最高速', '加速', '操作性', '安定性'];
