/* コース。曲率(カーブのきつさ)の並びから中心線を作り、道路・壁・街並みを生成する。
   s = コース上の進んだ距離(m)、lat = 中心から右へのずれ(m)。曲率が正なら左カーブ */
const DS = 2, HALF = 7.5, LIM = 6.1, LANES = [-4, 0, 4], START_S = 40;
const R = r => 1 / r;
const TRACKS = [
  { id: 'city', name: 'ベイシティ・ループ', sub: '都心を囲む環状線。S字とタイトなコーナーが続く', level: 2, seed: 11, theme: 'city',
    segs: [[300,0],[220,R(260)],[200,-R(200)],[220,R(180)],[240,0],[240,-R(150)],[260,R(150)],[200,-R(130)],[240,0],[300,R(220)],[260,-R(220)],[180,R(120)],[200,0],[240,-R(190)],[220,R(190)],[260,0],[240,R(260)],[220,-R(160)],[360,0],[180,R(140)],[200,-R(140)],[320,0],[300,0]],
    sky: ['#04050d', '#1b1033', '#6a2a55'], fog: 0x150e2a, lamp: 0xffb050 },
  { id: 'bay', name: 'ベイブリッジ・ライン', sub: '海沿いを貫く長い直線と巨大な吊り橋。最高速の勝負', level: 1, seed: 23, theme: 'bay', bridge: [1900, 4700],
    segs: [[600,0],[500,R(700)],[300,0],[500,-R(600)],[400,0],[260,R(320)],[260,-R(320)],[500,0],[500,R(900)],[600,0],[400,-R(420)],[500,0],[300,R(500)],[400,0]],
    sky: ['#03060f', '#0b1c3a', '#2a5f86'], fog: 0x0a1830, lamp: 0xffd890 },
  { id: 'mountain', name: '山岳トンネル・ライン', sub: '山あいの高速道。トンネルとヘアピンのような連続カーブ', level: 3, seed: 37, theme: 'mountain', tunnels: [[900, 1500], [3000, 3700]],
    segs: [[250,0],[200,-R(130)],[220,R(110)],[180,-R(90)],[260,0],[200,R(160)],[260,-R(140)],[240,R(100)],[220,-R(100)],[300,0],[240,R(120)],[200,-R(120)],[200,R(80)],[220,-R(110)],[300,0],[240,R(150)],[300,-R(180)],[300,0]],
    sky: ['#03050c', '#101a33', '#35304f'], fog: 0x0d1428, lamp: 0xffa24a },
  { id: 'harbor', name: 'ハーバー・ツイスト', sub: 'コンテナとクレーンが並ぶ湾岸エリア。中速コーナーが連続する', level: 2, seed: 51, theme: 'harbor',
    segs: [[300,0],[260,R(320)],[240,-R(280)],[300,0],[300,R(200)],[200,-R(240)],[240,R(240)],[260,0],[300,-R(260)],[300,R(220)],[400,0],[260,R(180)],[240,-R(180)],[300,0],[300,R(300)],[300,0]],
    sky: ['#05060f', '#2a1238', '#a2503f'], fog: 0x24122c, lamp: 0xffd070 },
  { id: 'coast', name: 'コースト・ハイウェイ', sub: '夕焼けの海沿いを走る、ゆるやかな長い高速コーナー', level: 1, seed: 63, theme: 'bay', bridge: [-9999, -9999],
    segs: [[500,0],[600,R(800)],[400,0],[500,-R(700)],[300,R(500)],[300,-R(500)],[500,0],[600,R(650)],[400,-R(600)],[500,0],[400,R(900)],[400,0]],
    sky: ['#06070f', '#3a1a45', '#e0724a'], fog: 0x2a1a38, lamp: 0xffc070 },
  { id: 'circuit', name: 'シティ・サーキット', sub: '都心を一周する周回コース。3周のレース', level: 2, seed: 77, theme: 'city', loop: true, laps: 3, tunnels: [[1650, 2200], [2750, 3350]],
    segs: [[350,0],[160,-R(260)],[160,R(260)],[200,0],[723,R(230)],[250,0],[200,-R(200)],[200,R(200)],[462,0],[858,R(274)],[200,0]],
    sky: ['#04050d', '#14123a', '#3d3a78'], fog: 0x10102c, lamp: 0xffb050 }
];

const MAT = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, metalness: 0, side: THREE.DoubleSide }, o || {}));
function inst(geo, mat, list) {
  const m = new THREE.InstancedMesh(geo, mat, list.length), d = new THREE.Object3D();
  list.forEach((p, i) => {
    d.position.set(p.x, p.y, p.z); d.rotation.set(0, p.ry || 0, 0); d.scale.set(p.sx || 1, p.sy || 1, p.sz || 1);
    d.updateMatrix(); m.setMatrixAt(i, d.matrix);
  });
  m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; return m;
}
function glowPoints(list, color, size) {
  if (!list.length) return new THREE.Group();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ map: GLOW, color, size, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
}
function winTex() {
  const t = canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#090c1b'; g.fillRect(0, 0, w, h);
    const cols = 8, rows = 16, cw = w / cols, ch = h / rows, pal = ['#ffd98a', '#ffe9b8', '#9fdcff', '#ffb4d6'];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (Math.random() < .42) {
      g.fillStyle = pal[Math.random() < .8 ? (Math.random() < .5 ? 0 : 1) : (Math.random() < .7 ? 2 : 3)];
      g.globalAlpha = .55 + Math.random() * .45; g.fillRect(c * cw + 3, r * ch + 4, cw - 6, ch - 8);
    }
    g.globalAlpha = 1;
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

function buildTrack(def) {
  let seed = def.seed;
  const rand = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rr = (a, b) => a + rand() * (b - a);
  const BL = 50, sm = t => t * t * (3 - 2 * t), st = []; let acc = 0;
  for (const [l, k] of def.segs) { st.push([acc, acc + l, k]); acc += l; }
  const loop = !!def.loop, laps = loop ? def.laps : 1, L = acc, Lfin = loop ? START_S + laps * L : L - 60;
  const kf = s => {
    if (s <= 0 || s >= L) return 0;
    let j = 0; while (j < st.length - 1 && s >= st[j][1]) j++;
    const sg = st[j], prev = j ? st[j - 1][2] : 0, t = s - sg[0];
    return t < BL ? prev + (sg[2] - prev) * sm(t / BL) : sg[2];
  };
  const N = loop ? Math.round(L / DS) + 3 : Math.ceil((L + 300) / DS) + 2, NE = loop ? Math.round(L / DS) : N - 1;
  const PX = new Float32Array(N), PZ = new Float32Array(N), PH = new Float32Array(N), PK = new Float32Array(N);
  let h = 0, x = 0, z = 0;
  for (let i = 0; i < N; i++) {
    const k = kf(i * DS); PX[i] = x; PZ[i] = z; PH[i] = h; PK[i] = k;
    const hm = h + k * DS / 2; x += -Math.sin(hm) * DS; z += -Math.cos(hm) * DS; h += k * DS;
  }
  if (loop) { // 周回コース: 最後が最初にぴったりつながるように、わずかなずれを全体にならして消す
    const ex = PX[NE], ez = PZ[NE], eh = PH[NE] - Math.PI * 2;
    for (let i = 0; i < N; i++) { const f = Math.min(1, i / NE); PX[i] -= ex * f; PZ[i] -= ez * f; PH[i] -= eh * f; }
    PX[NE + 1] = PX[1]; PZ[NE + 1] = PZ[1]; PH[NE + 1] = PH[1] + Math.PI * 2; PK[NE + 1] = PK[1]; PX[NE + 2] = PX[2]; PZ[NE + 2] = PZ[2]; PH[NE + 2] = PH[2] + Math.PI * 2;
  }
  const T = { def, L, Lfin, N, loop, laps, group: new THREE.Group() };
  const group = T.group;
  T.pos = (s, lat, o) => {
    if (loop) s = ((s % L) + L) % L; const f = Math.max(0, Math.min(N - 1.001, s / DS)), i = f | 0, t = f - i;
    const px = PX[i] + (PX[i + 1] - PX[i]) * t, pz = PZ[i] + (PZ[i + 1] - PZ[i]) * t, hh = PH[i] + (PH[i + 1] - PH[i]) * t;
    o.x = px + Math.cos(hh) * lat; o.z = pz - Math.sin(hh) * lat; o.h = hh; return o;
  };
  T.k = s => { if (loop) s = ((s % L) + L) % L; return PK[Math.max(0, Math.min(N - 1, Math.round(s / DS)))]; };
  T.inTunnel = s => { if (loop) s = ((s % L) + L) % L; return (def.tunnels || []).some(t => s > t[0] && s < t[1]); };
  // 道路中心線までの最短距離。建物・山・コンテナが道路にめり込まないよう、置く前に測る
  const pathPts = []; for (let i = 0; i < N; i += 3) pathPts.push(PX[i], PZ[i]);
  const clr = (x, z) => { let m = 1e9; for (let i = 0; i < pathPts.length; i += 2) { const d = (pathPts[i] - x) * (pathPts[i] - x) + (pathPts[i + 1] - z) * (pathPts[i + 1] - z); if (d < m) m = d; } return Math.sqrt(m); };
  const iOf = s => Math.max(0, Math.min(NE, Math.round(s / DS)));
  const tmp = {};
  const at = (s, lat, y, ex) => { T.pos(s, lat, tmp); return Object.assign({}, ex, { x: tmp.x, y: y, z: tmp.z, ry: tmp.h + ((ex && ex.dry) || 0) }); };

  function ribbon(offs, i0, i1, vScale, mat, uRep) {
    const m = offs.length, n = i1 - i0 + 1, pos = new Float32Array(n * m * 3), uv = new Float32Array(n * m * 2), idx = [], o = {};
    for (let a = 0; a < n; a++) for (let j = 0; j < m; j++) {
      const s = (i0 + a) * DS; T.pos(s, offs[j][0], o); const k = a * m + j;
      pos[k * 3] = o.x; pos[k * 3 + 1] = offs[j][1]; pos[k * 3 + 2] = o.z; uv[k * 2] = j / (m - 1) * (uRep || 1); uv[k * 2 + 1] = s / vScale;
    }
    for (let a = 0; a < n - 1; a++) for (let j = 0; j < m - 1; j++) { const A = a * m + j, B = A + 1, C = A + m, D = C + 1; idx.push(A, B, C, B, D, C); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const me = new THREE.Mesh(g, mat); me.frustumCulled = false; group.add(me); return me;
  }

  // 空と星
  T.bg = canvasTex(4, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, def.sky[0]); gr.addColorStop(.38, def.sky[1]); gr.addColorStop(.5, def.sky[2]); gr.addColorStop(1, def.sky[2]);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  T.sky = new THREE.Group();
  { const sp = []; for (let i = 0; i < 500; i++) { const a = rand() * Math.PI * 2, e = .12 + rand() * 1.2, r = 380; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    const stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .85 }));
    stars.frustumCulled = false; T.sky.add(stars);
    const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xdfe8ff, fog: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    moon.scale.set(46, 46, 1); moon.position.set(-140, 190, -300); T.sky.add(moon); }

  // 路面・壁・地面
  const roadTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#262a33'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) { g.fillStyle = 'rgba(' + (i % 2 ? '255,255,255' : '0,0,0') + ',' + (.03 + Math.random() * .05) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    const X = x => (x + HALF) / (2 * HALF) * w;
    g.fillStyle = '#c3c9dc'; g.fillRect(X(-6.7) - 3, 0, 6, h); g.fillRect(X(6.7) - 3, 0, 6, h);
    g.fillStyle = '#a9b0c6'; for (const lx of [-2, 2]) g.fillRect(X(lx) - 2.5, 0, 5, h * .33);
  });
  roadTex.wrapT = THREE.RepeatWrapping;
  ribbon([[-HALF, 0], [HALF, 0]], 0, NE, 12, MAT(0xffffff, { map: roadTex, roughness: .5, metalness: .22, envMap: window.CAR_ENV || null, envMapIntensity: .55 }));
  const wallM = MAT(0x8a91ab, { roughness: .8 });
  ribbon([[-HALF, 0], [-HALF, .9], [-HALF - .3, .9]], 0, NE, 8, wallM);
  ribbon([[HALF, 0], [HALF, .9], [HALF + .3, .9]], 0, NE, 8, wallM);
  const groundC = def.theme === 'mountain' ? 0x0a140f : 0x0b0d16;
  ribbon([[-HALF - .3, -.7], [-300, -.7]], 0, NE, 40, MAT(groundC));
  if (def.theme !== 'bay') ribbon([[HALF + .3, -.7], [300, -.7]], 0, NE, 40, MAT(groundC));
  // 反射板
  { const l = []; for (let s = 10; s < (loop ? L : L + 200); s += 8) for (const sd of [-1, 1]) l.push(at(s, sd * (HALF - .1), .75));
    group.add(inst(new THREE.BoxGeometry(.1, .14, .1), new THREE.MeshBasicMaterial({ color: 0xffb347 }), l)); }
  // スタートライン・ゴール
  { const chk = canvasTex(64, 8, (g, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#111'; g.fillRect(i * 4, j * 4, 4, 4); } });
    const cm = new THREE.MeshBasicMaterial({ map: chk, side: THREE.DoubleSide });
    ribbon([[-6.9, .03], [6.9, .03]], iOf(START_S - 1), iOf(START_S + 1), 40, cm);
    if (!loop) ribbon([[-6.9, .03], [6.9, .03]], iOf(Lfin), iOf(Lfin + 3), 40, cm);
    const gate = new THREE.Group(), p = T.pos(loop ? START_S : Lfin, 0, {}); gate.position.set(p.x, 0, p.z); gate.rotation.y = p.h;
    for (const sd of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 9, 1), MAT(0x9aa3bd)); m.position.set(sd * 8.6, 4.5, 0); gate.add(m); }
    const ban = new THREE.Mesh(new THREE.BoxGeometry(17.4, 2.2, .4), new THREE.MeshBasicMaterial({ map: chk })); ban.material.map.repeat.set(1, 1); ban.position.set(0, 8, 0); gate.add(ban);
    gate.add(glowPoints([-8.6, 9.2, 0, 8.6, 9.2, 0], 0xffffff, 6)); group.add(gate); }

  function buildTunnels() {
  const tm = MAT(0x59606e, { emissive: 0x161a24 }), rock = MAT(0x1d2a25, { flatShading: true });
  for (const [a, b] of def.tunnels) {
    ribbon([[-HALF, 0], [-HALF, 6.5], [HALF, 6.5], [HALF, 0]], iOf(a), iOf(b), 10, tm);
    ribbon([[-70, -2], [-16, 13], [0, 15], [16, 13], [70, -2]], iOf(a), iOf(b), 20, rock);
    const lt = [], pl = [], pts = [];
    for (let s = a + 6; s < b; s += 9) for (const lx of [-3.2, 3.2]) { lt.push(at(s, lx, 6.35)); T.pos(s, lx, tmp); pts.push(tmp.x, 6.2, tmp.z); }
    for (let s = a + 10; s < b; s += 18) pl.push(at(s, 0, .05, { sx: 1.4, sz: 1.4 }));
    group.add(inst(new THREE.BoxGeometry(.5, .12, 3.4), new THREE.MeshBasicMaterial({ color: 0xffb060 }), lt));
    const pg = new THREE.PlaneGeometry(14, 14); pg.rotateX(-Math.PI / 2);
    group.add(inst(pg, new THREE.MeshBasicMaterial({ map: GLOW, color: 0xffa24a, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }), pl));
    group.add(glowPoints(pts, 0xffa860, 6));
  }
  }
  // 街灯(光だまり付き)
  function lamps(step, sides, skip) {
    const poles = [], heads = [], pools = [], pts = [];
    for (let s = 30; s < L; s += step) { if (skip && skip(s)) continue;
      for (const sd of sides) { const ph = s + (sd > 0 ? step / 2 : 0);
        poles.push(at(ph, sd * 8.6, 4.6)); heads.push(at(ph, sd * 6.2, 9.2)); pools.push(at(ph, sd * 3.2, .05, { sx: 1.3, sz: 1.3 }));
        T.pos(ph, sd * 6.2, tmp); pts.push(tmp.x, 9.1, tmp.z); } }
    group.add(inst(new THREE.CylinderGeometry(.09, .13, 9.2, 6), MAT(0x4a5068), poles));
    group.add(inst(new THREE.BoxGeometry(1.2, .16, .5), new THREE.MeshBasicMaterial({ color: def.lamp }), heads));
    const pg = new THREE.PlaneGeometry(13, 13); pg.rotateX(-Math.PI / 2);
    group.add(inst(pg, new THREE.MeshBasicMaterial({ map: GLOW, color: def.lamp, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false }), pools));
    group.add(glowPoints(pts, def.lamp, 7));
  }
  // ビル群
  function buildings(o) {
    const mat = new THREE.MeshBasicMaterial({ map: winTex(), color: 0xd0d5ea }), vs = [], red = [];
    for (let v = 0; v < 6; v++) { const w = 12 + rand() * 14, d = 12 + rand() * 14, hh = o.h0 + rand() * (o.h1 - o.h0), g = new THREE.BoxGeometry(w, hh, d), uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w + d) / 20, uv.getY(i) * hh / 20); vs.push({ g, hh, w, d, list: [] }); }
    for (let s = o.s0; s < o.s1; s += o.step * (.7 + rand() * .6)) for (const sd of o.sides) {
      if (T.inTunnel(s)) continue; const v = vs[(rand() * 6) | 0], sy = .7 + rand() * .7, fr = Math.hypot(v.w, v.d) / 2;
      const lat = sd * (Math.max(o.lat0, fr + 14) + rand() * (o.lat1 - o.lat0));
      const p = at(s, lat, v.hh * sy / 2 - 1, { dry: rand() < .5 ? 0 : Math.PI / 2, sy });
      if (clr(p.x, p.z) < fr + 10) continue;
      v.list.push(p); if (v.hh * sy > 50) red.push(p.x, v.hh * sy, p.z);
    }
    for (const v of vs) if (v.list.length) group.add(inst(v.g, mat, v.list));
    group.add(glowPoints(red, 0xff3040, 6));
  }

  if (def.theme === 'city') {
    lamps(48, [-1, 1], s => T.inTunnel(s) || T.inTunnel(s + 40));
    buildings({ s0: 0, s1: loop ? L : L + 100, step: 20, sides: [-1, 1], lat0: 16, lat1: 44, h0: 22, h1: 70 });
    buildings({ s0: 0, s1: loop ? L : L + 100, step: 60, sides: [-1, 1], lat0: 90, lat1: 220, h0: 50, h1: 130 });
  } else if (def.theme === 'harbor') {
    lamps(60, [-1, 1]);
    const cl = [], cols = [0xb8452f, 0x2f6fb8, 0xc9a22c, 0x3f8a5a, 0x8a8f9c, 0xd8d8d0], cmat = new THREE.MeshStandardMaterial({ roughness: .8 });
    for (let s = 40; s < L + 60; s += 13) for (const sd of [-1, 1]) { if (rand() < .25) continue; const lat = sd * rr(16, 40), n = 1 + ((rand() * 4) | 0);
      const c0 = at(s, lat, 0); if (clr(c0.x, c0.z) < 13) continue; const ry = rand() < .5 ? 0 : Math.PI / 2;
      for (let k = 0; k < n; k++) cl.push(at(s, lat, 1.3 + k * 2.6, { c: cols[(rand() * 6) | 0], dry: ry })); }
    const cm = inst(new THREE.BoxGeometry(2.4, 2.6, 12), cmat, cl); cl.forEach((p, i) => cm.setColorAt(i, new THREE.Color(p.c))); group.add(cm);
    const cmt = MAT(0xb0b6c8);
    for (let s = 400; s < L - 200; s += 520) for (const sd of [-1, 1]) {
      const p0 = at(s, sd * 60, 0); if (clr(p0.x, p0.z) < 40) continue;
      const cg = new THREE.Group(); cg.position.set(p0.x, 0, p0.z); cg.rotation.y = p0.ry;
      for (const lx of [-8, 8]) for (const lz of [-6, 6]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 36, 1.2), cmt); m.position.set(lx, 18, lz); cg.add(m); }
      const b = new THREE.Mesh(new THREE.BoxGeometry(60, 1.6, 14), cmt); b.position.set(0, 36, 0); cg.add(b);
      cg.add(glowPoints([-8, 38, -6, 8, 38, 6, 30, 37.4, 0, -30, 37.4, 0], 0xff3040, 7)); group.add(cg); }
    buildings({ s0: 0, s1: L + 100, step: 70, sides: [-1, 1], lat0: 110, lat1: 260, h0: 30, h1: 90 });
  } else if (def.theme === 'bay') {
    const wt = canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#0a1a2e'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(' + (rand() < .5 ? '255,210,140' : '120,200,255') + ',' + (.15 + rand() * .4) + ')'; g.fillRect(rand() * w, rand() * h, 1 + rand() * 2, 3 + rand() * 12); } });
    wt.wrapS = wt.wrapT = THREE.RepeatWrapping;
    ribbon([[HALF + .3, -1.2], [420, -1.2]], 0, NE, 60, new THREE.MeshBasicMaterial({ map: wt, color: 0xb0c8e8, side: THREE.DoubleSide }), 14);
    lamps(54, [-1], s => s > def.bridge[0] - 100 && s < def.bridge[1] + 100);
    buildings({ s0: 0, s1: loop ? L : L + 100, step: 55, sides: [-1], lat0: 140, lat1: 300, h0: 40, h1: 120 });
    buildings({ s0: 0, s1: loop ? L : L + 100, step: 55, sides: [1], lat0: 230, lat1: 380, h0: 40, h1: 120 });
    // コンテナヤード(左側)
    const cl = [], cols = [0xb8452f, 0x2f6fb8, 0xc9a22c, 0x3f8a5a, 0x8a8f9c], cmat = new THREE.MeshStandardMaterial({ roughness: .8 });
    for (let s = 60; s < def.bridge[0] - 80; s += 14) { if (rand() < .3) continue; const lat = -(rr(20, 44)), n = 1 + ((rand() * 3) | 0);
      const c0 = at(s, lat, 0); if (clr(c0.x, c0.z) < 16) continue;
      for (let k = 0; k < n; k++) cl.push(at(s, lat, 1.3 + k * 2.6, { c: cols[(rand() * 5) | 0] })); }
    const cm = inst(new THREE.BoxGeometry(2.4, 2.6, 12), cmat, cl); cl.forEach((p, i) => cm.setColorAt(i, new THREE.Color(p.c))); group.add(cm);
    for (const s of [700, 1500]) { const cg = new THREE.Group(), p = T.pos(s, 0, {}); cg.position.set(p.x, 0, p.z); cg.rotation.y = p.h; const cmt = MAT(0xb0b6c8);
      for (const lx of [-50, -80]) for (const lz of [-7, 7]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 34, 1.2), cmt); m.position.set(lx, 17, lz); cg.add(m); }
      const b = new THREE.Mesh(new THREE.BoxGeometry(34, 1.6, 16), cmt); b.position.set(-65, 34, 0); cg.add(b);
      const bm = new THREE.Mesh(new THREE.BoxGeometry(60, 1.2, 1.4), cmt); bm.position.set(-30, 36, 0); cg.add(bm);
      cg.add(glowPoints([-50, 36, -7, -50, 36, 7, -80, 36, 0, -2, 36.8, 0], 0xff3040, 7)); group.add(cg); }
    // 吊り橋の主塔とケーブル
    const bt = MAT(0xaab2cc, { roughness: .6 }), cab = new THREE.MeshBasicMaterial({ color: 0x9aa6c8 }), cabs = [];
    for (let s = def.bridge[0] + 120; s < def.bridge[1] - 100; s += 420) {
      const g = new THREE.Group(), p = T.pos(s, 0, {}); g.position.set(p.x, 0, p.z); g.rotation.y = p.h;
      const tl = [];
      for (const sd of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.8, 44, 1.8), bt); m.position.set(sd * 11, 22, 0); g.add(m);
        for (let y = 3; y < 44; y += 4) tl.push(sd * 11, y, 1.1);
        for (let t = 1; t <= 9; t++) for (const dir of [-1, 1]) { // ケーブルは道路のカーブに沿わせる
          let pa = null;
          for (let i = 0; i <= 10; i++) { const f = i / 10; T.pos(s + dir * t * 22 * f, sd * (11 - 2.8 * f), tmp);
            const pb = new THREE.Vector3(tmp.x, 1.2 + 41.8 * Math.pow(1 - f, 1.1), tmp.z); if (pa) cabs.push([pa, pb]); pa = pb; } } }
      for (const y of [43, 30]) { const m = new THREE.Mesh(new THREE.BoxGeometry(24, 1.8, 1.8), bt); m.position.set(0, y, 0); g.add(m); }
      g.add(glowPoints(tl, 0xfff0d0, 3.5)); g.add(glowPoints([-11, 45, 0, 11, 45, 0], 0xff3040, 8)); group.add(g);
    }
    { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.1, .1, 1), cab, cabs.length), d = new THREE.Object3D(), z = new THREE.Vector3(0, 0, 1);
      cabs.forEach(([a, b], i) => { const dv = b.clone().sub(a), len = dv.length(); d.position.copy(a).add(b).multiplyScalar(.5); d.quaternion.setFromUnitVectors(z, dv.normalize()); d.scale.set(1, 1, len); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
      im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; group.add(im); }
  } else { // mountain
    const hl = [];
    for (let s = -50; s < L + 150; s += 30) for (const sd of [-1, 1]) {
      let rad = rr(25, 70); const hh = rr(40, 110), lat = sd * (rad + 14 + rr(0, 40)), c0 = at(s, lat, 0), room = clr(c0.x, c0.z) - 12;
      if (room < 16) continue; rad = Math.min(rad, room); // 道路に近すぎる山は小さくする
      hl.push(at(s, lat, hh / 2 - 6, { dry: rr(0, 6), sx: rad, sy: hh, sz: rad })); }
    group.add(inst(new THREE.ConeGeometry(1, 1, 7), MAT(0x16281f, { flatShading: true, side: THREE.FrontSide }), hl));
    lamps(96, [1], s => def.tunnels.some(t => s > t[0] - 60 && s < t[1] + 60));
  }
  if (def.tunnels) buildTunnels();
  // 高速道路の標識(緑の案内板)。門型の標識と、路側の出口予告
  function buildSigns() {
    const SG = {
      city: [['← 新宿・渋谷', '羽田空港 →', '次の出口 1km'], ['← 都心環状線', '湾岸線 →', '出口 500m'], ['← 銀座', '品川・横浜 →', 'JCT 2km']],
      bay: [['← 横浜方面', '千葉方面 →', '次の出口 2km'], ['← ベイブリッジ', '東京港 →', '出口 1km'], ['← 空港', '本牧 →', 'PA 3km']],
      mountain: [['← 長野方面', '甲府方面 →', '次の出口 3km'], ['← 山岳トンネル', '峠の駅 →', '出口 1km'], ['← 温泉', '高原 →', 'PA 4km']],
      harbor: [['← 大黒埠頭', '東京港 →', '次の出口 1km'], ['← 湾岸線', '本牧 →', '出口 500m'], ['← コンテナ埠頭', '横浜 →', 'JCT 2km']],
      coast: [['← 海ほたる', '木更津 →', '次の出口 2km'], ['← 湾岸線', '千葉 →', '出口 1km'], ['← 海沿いPA', '館山 →', 'PA 3km']]
    }[def.theme] || [];
    const board = (a, b, c, w) => canvasTex(w, 160, (g, W, H) => {
      g.fillStyle = '#0b5a3c'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e8f0ea'; g.lineWidth = 6; g.strokeRect(6, 6, W - 12, H - 12);
      g.fillStyle = '#f2f6f0'; g.textBaseline = 'middle'; g.font = '700 ' + (w > 300 ? 46 : 34) + 'px "Noto Sans JP",sans-serif';
      if (w > 300) { g.textAlign = 'center'; g.fillText(a, W / 2, H * .36); g.font = '700 30px "Noto Sans JP",sans-serif'; g.fillStyle = '#ffe14d'; g.fillText(c, W / 2, H * .75); }
      else { g.textAlign = 'center'; g.fillText(a, W / 2, H * .35); g.fillStyle = '#ffe14d'; g.font = '700 26px "Noto Sans JP",sans-serif'; g.fillText(c, W / 2, H * .75); }
    });
    const steel = MAT(0x3c4254, { roughness: .8 }), light = new THREE.MeshBasicMaterial({ color: 0xfff0c8 });
    const step = def.loop ? 560 : 700; let n = 0;
    for (let s = 260; s < (loop ? L - 60 : Lfin - 200); s += step, n++) {
      if (T.inTunnel(s) || T.inTunnel(s - 80) || T.inTunnel(s + 80) || Math.abs(T.k(s)) > .004) continue;
      const tx = SG[n % SG.length], p = T.pos(s, 0, {}), gr = new THREE.Group(); gr.position.set(p.x, 0, p.z); gr.rotation.y = p.h;
      if (n % 2 === 0) { // 門型: 左右に板を吊る
        const HW = HALF + 1.0;
        for (const sd of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.5, 7.4, .5), steel); m.position.set(sd * HW, 3.7, 0); gr.add(m); }
        const bm = new THREE.Mesh(new THREE.BoxGeometry(HW * 2 + .5, .5, .5), steel); bm.position.set(0, 7.3, 0); gr.add(bm);
        [[tx[0], tx[2], -HW / 2 - .2], [tx[1], tx[2], HW / 2 + .2]].forEach(([t, c, x], k) => {
          const mm = new THREE.MeshBasicMaterial({ map: board(t, '', k ? '出口 ' + c.replace(/^.*?(\d.*)$/, '$1') : c, 480), color: 0xbfc8c0 });
          const pl = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.5), mm); pl.position.set(x, 5.7, .3); gr.add(pl);
          const back = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.5), MAT(0x0a3b28)); back.position.set(x, 5.7, .26); back.rotation.y = Math.PI; gr.add(back); });
        gr.add(glowPoints([-HW / 2 - 3, 7.0, .6, -HW / 2 + 2, 7.0, .6, HW / 2 + 2.5, 7.0, .6, HW / 2 - 3, 7.0, .6], 0xfff0c8, 3));
      } else { // 路側の板: 右側に1枚
        const x = HALF + 2.2, pole = new THREE.Mesh(new THREE.BoxGeometry(.25, 5, .25), steel); pole.position.set(x + 1, 2.5, 0); gr.add(pole);
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.4), new THREE.MeshBasicMaterial({ map: board(tx[1], '', tx[2], 280), color: 0xbfc8c0 })); pl.position.set(x + 1, 5.4, .2); gr.add(pl);
        const back = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.4), MAT(0x0a3b28)); back.position.set(x + 1, 5.4, .16); back.rotation.y = Math.PI; gr.add(back);
      }
      group.add(gr);
    }
  }
  buildSigns();
  T.dispose = () => group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && !Array.isArray(o.material)) o.material.dispose(); });
  return T;
}
