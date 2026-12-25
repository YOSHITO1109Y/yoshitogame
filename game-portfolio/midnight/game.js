/* レース本体: 世界の管理、車の物理、ライバルAI、交通、カメラ */
const G = window.G = { input: { l: 0, r: 0, u: 0, d: 0, tl: 0, tr: 0, tg: 0, tb: 0, rev: 0 }, hooks: {}, sel: { track: 0, car: 0, diff: 'normal', mode: 'race' },
  state: { mode: 'menu', rank: 1, total: 8, time: 0, speed: 0, thr: 0, hit: 0, cam: 0, prog: [] } };
(function () {
  const stage = document.getElementById('stage');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .2, 700);
  const tmp = {}, V = new THREE.Vector3(), W = new THREE.Vector3();
  let renderer, T = null, player = null, racers = [], traffic = [], mode = 'menu';
  let camLat = 0, raceT = 0, cdT = 0, finished = 0, shake = 0, orbit = 0, doneT = 0, camMode = 0, camInit = true, hitCD = 0, last = 0;
  /* 難易度: rv=ライバルの最高速の倍率(topは固定値)、skill=走りの上手さ、gap=一般車の間隔(nullは一般車なし) */
  const DIFFS = G.DIFFS = {
    easy: { name: 'イージー', note: '一般車なし。ライバルは遅め', rv: .88, skill: -.06, gap: null },
    normal: { name: 'ノーマル', note: '標準の難しさ', rv: 1, skill: 0, gap: [75, 140] },
    hard: { name: 'ハード', note: 'ライバルが速く、一般車も多い', rv: 1.03, skill: .02, gap: [55, 105] },
    extreme: { name: 'エクストリーム', note: 'ライバルが最高時速370km。隠しマシンが必須', top: 102.8, acc: 19, brake: 34, skill: -.06, gap: [75, 140] }
  };
  const input = G.input, S = G.state, rr = (a, b) => a + Math.random() * (b - a);

  // 光: 薄い空の光(上は青、下は暗い路面色)、月明かり、街灯のオレンジの回り込み、ヘッドライト
  scene.add(new THREE.HemisphereLight(0x7f95e0, 0x1a1a26, .62));
  const moonL = new THREE.DirectionalLight(0x8fa6e8, .55); moonL.position.set(-3, 6, 2); scene.add(moonL);
  const lampL = new THREE.DirectionalLight(0xff9a48, .42); lampL.position.set(4, 3, -2); scene.add(lampL);
  const spot = new THREE.SpotLight(0xfff0c8, 2.6, 130, .46, .6, 1); scene.add(spot, spot.target);
  const spot2 = new THREE.SpotLight(0xdfe8ff, 1.2, 60, .8, .8, 1.4); scene.add(spot2, spot2.target); // 手前を照らす広い光

  /* 画面効果: 光のにじみ(ブルーム)、コントラスト、色味、周辺減光。重いと自動で切る */
  let composer = null, bloom = null, grade = null, fxOn = true, fxSlow = 0, fxFrames = 0;
  G.fxAuto = true;
  function setupFX(w, h) {
    if (composer || !THREE.EffectComposer || !THREE.UnrealBloomPass || !THREE.ShaderPass) return;
    try {
      const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); rt.samples = 4;
      composer = new THREE.EffectComposer(renderer, rt);
      composer.addPass(new THREE.RenderPass(scene, camera));
      bloom = new THREE.UnrealBloomPass(new THREE.Vector2(w, h), .5, .5, .9); composer.addPass(bloom);
      grade = new THREE.ShaderPass({
        uniforms: { tDiffuse: { value: null }, aspect: { value: 1 }, amt: { value: 1 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D tDiffuse; uniform float aspect; uniform float amt; varying vec2 vUv;' +
          'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }' +
          'void main(){ vec2 d = vUv - .5; float r2 = dot(d * vec2(aspect, 1.0), d * vec2(aspect, 1.0));' +
          ' vec2 o = d * r2 * .0045; vec3 c = vec3(texture2D(tDiffuse, vUv - o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv + o).b);' +
          ' c = max(c, 0.0); c = c / (1.0 + c * .12);' + // ハイライトをやわらかく丸める
          ' c = mix(c, c * c * (3.0 - 2.0 * c), .32 * amt);' + // コントラスト
          ' float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, 1.12);' + // 彩度
          ' c *= mix(vec3(.94, .98, 1.08), vec3(1.06, 1.0, .94), smoothstep(.0, .6, l));' + // 影は青く、光は暖かく
          ' c *= 1.0 - smoothstep(.15, .62, r2) * .55 * amt;' + // 周辺減光
          ' c += (hash(vUv * 1000.0) - .5) / 255.0;' + // 縞を消す微細なノイズ
          ' gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }'
      });
      composer.addPass(grade);
      composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h);
    } catch (e) { composer = null; }
  }

  /* バックミラー(一人称のみ): 後ろ向きカメラを小さな画像に描き、左右反転して画面上のミラー枠に重ねる */
  const mirror = { rt: null, cam: new THREE.PerspectiveCamera(34, 3.4, .3, 600), scn: new THREE.Scene(), oc: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), mat: null, el: null, tex: null };
  function setupMirror() {
    if (mirror.rt) return;
    mirror.rt = new THREE.WebGLRenderTarget(512, 160, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat });
    mirror.mat = new THREE.ShaderMaterial({
      uniforms: { t: { value: mirror.rt.texture } }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = vec2(1.0 - uv.x, uv.y); gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; c = c / (1.0 + c * .12); c = mix(c, c * c * (3.0 - 2.0 * c), .3);' +
        ' vec2 d = vUv - .5; c *= 1.0 - smoothstep(.2, .75, dot(d, d) * 2.2) * .5; gl_FragColor = vec4(c * vec3(.95, .98, 1.0), 1.0); }'
    });
    mirror.scn.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mirror.mat));
    mirror.el = document.getElementById('mirror');
  }
  function renderMirror() {
    const el = mirror.el; if (!el || mode === 'menu' || camMode !== 1) { if (el && !el.hidden) el.hidden = true; return; }
    if (el.hidden) el.hidden = false;
    const r = el.getBoundingClientRect(), st = stage.getBoundingClientRect(); if (r.width < 8) return;
    const g = player.m.group; g.updateMatrixWorld(true);
    V.set(0, 1.28, .1); g.localToWorld(V); mirror.cam.position.copy(V);
    W.set(0, 1.18, 40); g.localToWorld(W); mirror.cam.lookAt(W); mirror.cam.aspect = r.width / r.height; mirror.cam.updateProjectionMatrix();
    const sky = T.sky.position.clone(); T.sky.position.copy(V);
    g.visible = false; renderer.setRenderTarget(mirror.rt); renderer.clear(); renderer.render(scene, mirror.cam); renderer.setRenderTarget(null); g.visible = true;
    T.sky.position.copy(sky);
    const x = r.left - st.left, y = st.bottom - r.bottom;
    renderer.autoClear = false; renderer.setScissorTest(true); renderer.setViewport(x, y, r.width, r.height); renderer.setScissor(x, y, r.width, r.height);
    renderer.render(mirror.scn, mirror.oc);
    renderer.setScissorTest(false); renderer.setViewport(0, 0, st.width, st.height); renderer.autoClear = true;
  }
  G.debug = { step: dt => { update(dt); updateCamera(dt); }, get player() { return player; }, get racers() { return racers; }, get traffic() { return traffic; } };
  /* 車体に映り込む夜の街の光。ナトリウム灯、ネオン、地平線の明かり */
  function makeEnv() {
    try {
      const es = new THREE.Scene(); es.background = new THREE.Color(0x05070f);
      const bx = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); es.add(m); };
      for (let i = -4; i <= 4; i++) { bx(3, .5, 1.2, 0xa8743a, i * 16, 26, -16); bx(3, .5, 1.2, 0xa8743a, i * 16, 26, 16); }
      bx(120, 3, 1, 0x0d2a36, 0, 16, -70); bx(1, 16, 140, 0x8a2a58, -70, 14, 0); bx(1, 16, 140, 0x2f4590, 70, 14, 0); bx(200, 10, 1, 0x3d1d3a, 0, 3, -95); bx(5, 5, 1, 0x6c7388, -40, 70, -120);
      const pm = new THREE.PMREMGenerator(renderer); window.CAR_ENV = pm.fromScene(es, .25, .1, 400).texture; pm.dispose();
    } catch (e) { window.CAR_ENV = null; }
  }
  G.init = function () {
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { return false; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer:coarse)').matches ? 1.5 : 2)); stage.appendChild(renderer.domElement); makeEnv();
    addEventListener('resize', resize); resize(); setupFX(stage.clientWidth, stage.clientHeight); resize();
    requestAnimationFrame(frame); return true;
  };
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); if (grade) grade.uniforms.aspect.value = w / h; }
  }

  function mkRacer(spec, isP, color) {
    const m = spec.heavy ? buildHeavy(spec.heavy, color != null ? color : 0xdfe3ea, { beam: .3 }) : buildCar(color != null ? Object.assign({}, spec, { color }) : spec, { beam: isP ? .5 : .4 });
    m.group.rotation.order = 'YXZ'; scene.add(m.group);
    return { spec, m, isP, tr: false, s: 0, x: 0, v: 0, vx: 0, yaw: 0, pitch: 0, roll: 0, thr: 0, brk: 0, steer: 0, steerS: 0, push: 0, fin: false, time: 0, rank: 0, hl: spec.hl || 2.2, hw: spec.hw || .975, gear: 0, shiftT: 0, shiftEvt: 0, flameT: 0, rev: false, popEvt: 0, rpm: spec.snd.idle, skill: .92, tx: 0, laneT: 0, pref: 0, col: '#fff' };
  }
  function rmRacer(r) { scene.remove(r.m.group); r.m.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  function clearCars() { racers.concat(traffic).forEach(rmRacer); racers = []; traffic = []; }
  function place(r, dt) {
    T.pos(r.s, r.x, tmp); const g = r.m.group; g.position.set(tmp.x, 0, tmp.z); g.rotation.set(r.pitch, tmp.h - r.yaw, r.roll);
    const spin = r.v * dt / .384; for (const w of r.m.wheels) w.rotation.x -= spin;
  }

  G.loadTrack = function (i) {
    G.sel.track = i;
    if (T) { scene.remove(T.group, T.sky); T.dispose(); }
    T = buildTrack(TRACKS[i]); G.track = T; scene.add(T.group, T.sky);
    scene.background = T.bg; scene.fog = new THREE.Fog(T.def.fog, 35, 340);
    if (mode === 'menu') mkPreview();
  };
  function mkPreview() {
    clearCars(); player = mkRacer(CARS[G.sel.car], true); player.s = START_S + 2; racers = [player]; place(player, 0);
  }
  G.setCar = function (i) { G.sel.car = i; if (mode === 'menu' && T) mkPreview(); };
  G.camToggle = function () { camMode ^= 1; S.cam = camMode; camInit = true; };

  G.toMenu = function () { mode = S.mode = 'menu'; mkPreview(); camInit = true; };
  G.startRace = function () {
    clearCars(); raceT = 0; cdT = 0; finished = 0; shake = 0; doneT = 0; camInit = true;
    player = mkRacer(CARS[G.sel.car], true); player.col = '#ff9f2e';
    const mdl = G.sel.mode, D = mdl === 'chase' ? { gap: [50, 95] } : (DIFFS[G.sel.diff] || DIFFS.normal); chaseHits = 0; caught = false;
    racers = [player];
    if (mdl === 'race') {
      const pool = CARS.filter((c, i) => !c.hidden && i !== G.sel.car), bag = [];
      while (bag.length < 7) bag.push(...pool.slice().sort(() => Math.random() - .5));
      const slots = []; for (let j = 0; j < 4; j++) { slots.push([START_S - 3 - 10 * j, -2.2], [START_S - 3 - 10 * j, 2.2]); }
      const rcol = ['#3fd0ff', '#ff4a5e', '#b78cff', '#4be08a', '#ffe14a', '#ff7ad9', '#9fb2c8'], paints = [0xe8ecf4, 0x2f3340, 0xffd23a, 0x27c27a, 0xff5fa8, 0x30c8ff, 0xc23030];
      const mine = 4; let k = 0, seen = {};
      for (let sl = 0; sl < 8; sl++) {
        if (sl === mine) continue; const base = bag[k], dup = seen[base.id]++ || (seen[base.id] = 1, 0);
        const spec = D.top ? Object.assign({}, base, { top: D.top, acc: D.acc, brake: D.brake }) : Object.assign({}, base, { top: base.top * D.rv });
        const r = mkRacer(spec, false, dup ? paints[(k * 3) % paints.length] : null);
        r.skill = .9 + Math.random() * .06 + (T.def.level - 2) * .01 + D.skill; r.col = rcol[k % rcol.length]; r.pref = LANES[(Math.random() * 3) | 0];
        r.ext = !!D.top; racers.push(r); r.s = slots[sl][0]; r.x = slots[sl][1]; k++;
      }
      player.s = slots[mine][0]; player.x = slots[mine][1];
    } else if (mdl === 'attack') { player.s = START_S - 3; player.x = 0; }
    else { // カーチェイス: 後ろからパトカーが2台追ってくる
      player.s = START_S - 3; player.x = 0;
      [[START_S - 34, -4], [START_S - 40, 4]].forEach((p, k) => { const r = mkRacer(POLICE, false); r.police = true; r.skill = .95; r.col = '#ff3b4a'; r.pref = LANES[k * 2]; r.s = p[0]; r.x = p[1]; racers.push(r); });
    }
    S.total = racers.filter(r => !r.police).length; S.chase = { hits: 0, gap: 999 };
    for (const r of racers) { r.tx = r.x; r.brk = 1; }
    // 一般車
    const cols = [0xdfe3ea, 0x9aa0aa, 0x2a2d36, 0x1d2a4d, 0x6b2431, 0xc9c4a8]; let s = 170;
    while (D.gap && mdl !== 'attack' && s < T.Lfin - 120) {
      s += rr(D.gap[0], D.gap[1]) * (T.loop ? 1.6 : 1); const rn = Math.random(), hv = rn < .13 ? HEAVY[0] : rn < .21 ? HEAVY[1] : null;
      const hcols = [0xdfe3ea, 0xc9a22c, 0x2f6fb8, 0xb8452f, 0x3f8a5a, 0x8a8f9c], t = hv ? mkRacer(hv, false, hcols[(Math.random() * hcols.length) | 0]) : mkRacer(CARS[(Math.random() * 5) | 0], false, cols[(Math.random() * cols.length) | 0]);
      t.tr = true; t.s = s; t.x = LANES[(Math.random() * 3) | 0]; t.v = hv ? rr(hv.v[0], hv.v[1]) : rr(22, 30); t.m.setBeam(hv ? .25 : .3); traffic.push(t); if (hv) s += 8;
    }
    S.prog = progState(); mode = S.mode = 'count'; S.rank = S.total; S.time = 0;
  };

  let chaseHits = 0, caught = false;
  const progState = () => racers.map(r => ({ p: Math.min(1, Math.max(0, (r.s - START_S) / (T.Lfin - START_S))), c: r.col, me: r.isP }));
  function stepRacer(r, dt) {
    const sp = r.spec; let a;
    if (r.brk > 0) a = -sp.brake * r.brk - .0006 * r.v * r.v;
    else if (r.thr > 0) a = r.shiftT > 0 ? -.8 : sp.acc * (1 - Math.pow(r.v / sp.top, 1.7)); // 変速中は駆動力が抜ける
    else a = -(1.2 + .0007 * r.v * r.v);
    r.v = Math.max(0, r.v + a * dt);
    const auth = (5.5 + sp.han * .55) * (1 - .2 * Math.min(1, r.v / sp.top)), gripT = Math.min(1, r.v / 10);
    r.vx += (r.steer * auth * gripT - r.vx) * Math.min(1, dt * (7 + sp.han * .4));
    r.push = T.k(r.s) * r.v * r.v * .13 * (1.1 - sp.sta * .03);
    r.x += (r.vx + r.push) * dt;
    if (Math.abs(r.x) > LIM) {
      const sd = Math.sign(r.x); r.x = sd * LIM;
      if (r.vx * sd > 0 || r.push * sd > 0) { r.vx = 0; r.v *= 1 - 1.1 * dt; if (r.isP) { shake = Math.max(shake, .3); S.scrape = 1; } }
    }
    r.s += r.v * dt;
    const tw = Math.atan2(r.vx + r.push, Math.max(r.v, 10)) * 1.4;
    r.yaw += (Math.max(-.4, Math.min(.4, tw)) - r.yaw) * Math.min(1, dt * 8);
    r.pitch += ((r.brk > 0 ? -.03 : r.thr > 0 ? .012 : 0) - r.pitch) * Math.min(1, dt * 6);
    r.roll += (Math.max(-.05, Math.min(.05, (r.vx + r.push) * .006)) - r.roll) * Math.min(1, dt * 6);
  }

  /* MTのように回転数を計算し、レッドゾーン手前でシフトアップ、減速でシフトダウンする */
  function gearbox(r, dt) {
    const sn = r.spec.snd, g = sn.gears, n = g.length, vm = i => r.spec.top * 1.04 * g[i];
    r.shiftT = Math.max(0, r.shiftT - dt);
    if (r.shiftT <= 0) {
      if (r.gear < n - 1 && r.v > vm(r.gear) * .94 && r.thr > 0) { r.gear++; r.shiftT = .16; r.shiftEvt = 1; }
      else if (r.gear > 0 && r.v < vm(r.gear - 1) * .72) { r.gear--; r.shiftT = .1; r.shiftEvt = -1; }
    }
    const f = r.v / vm(r.gear) * (r.gear === n - 1 ? .8 : 1); let rpm = sn.idle + (sn.red - sn.idle) * Math.min(1.03, f);
    if (r.thr > 0 && r.gear === 0 && f < .4) rpm = Math.max(rpm, sn.idle + (sn.red - sn.idle) * .45); // 発進はクラッチが滑って回転が高い
    if (mode === 'count' && r.isP && (input.u || input.tg)) rpm = Math.max(rpm, sn.idle + (sn.red - sn.idle) * .6);
    // 空ぶかし(隠しマシン専用): 走りは変えず、回転数だけを吹け上がらせて火を噴く
    r.rev = r.isP && mode !== 'menu' && !!input.rev && !!r.spec.flame;
    if (r.rev) { rpm = sn.idle + (sn.red - sn.idle) * (.9 + .1 * (Math.sin(performance.now() * .075) > 0 ? 1 : 0)); if (Math.random() < dt * 15) { r.flameT = .08 + Math.random() * .07; r.popEvt = 1; } }
    r.flameT = Math.max(0, r.flameT - dt);
    if (r.m.setFlame) r.m.setFlame(r.flameT > 0 ? 1 : r.rev ? .22 : 0);
    r.rpm += (rpm - r.rpm) * Math.min(1, dt * (r.rev ? 40 : r.shiftT > 0 ? 30 : 16));
  }

  function ai(r, dt, all) {
    const sp = r.spec; let km = 0;
    for (const d of [15, 45, 85, 130]) km = Math.max(km, Math.abs(T.k(r.s + d)));
    let vt = Math.min(sp.top * r.skill, Math.sqrt(46 / Math.max(km, 1e-4)) * (.9 + .1 * r.skill));
    if (r.police) { const gap = player.s - r.s; // 遅れたら全力で追い、近づいたら少しだけ速く走る。普通に走れば逃げ切れる速さ
      vt = Math.min(gap > 150 ? 84 : 77, gap < 12 ? player.v + gap * .4 - 2 : 99, Math.sqrt(46 / Math.max(km, 1e-4)) * (.9 + .1 * r.skill)); }
    if (!r.isP && !r.ext && !r.police) { const gap = r.s - player.s; if (gap > 140) vt *= .92; else if (gap < -140) vt *= 1.06; }
    if (r.fin) vt = Math.min(vt, 22);
    let brk = 0; r.laneT -= dt;
    for (const o of all) { if (o === r || (r.police && o.isP)) continue; const ds = o.s - r.s - (o.hl - 2.2);
      if (ds > 0 && ds < 28 && Math.abs(o.x - r.x) < 2.6 && o.v < r.v - 2) { brk = Math.max(brk, ds < 14 ? 1 : .5); if (ds < 22) vt = Math.min(vt, o.v); } }
    if (r.laneT <= 0) {
      r.laneT = .35; let best = 1e9;
      for (const lx of LANES) { let c = Math.abs(lx - r.x) * 1.2 + (lx === r.pref ? 0 : .8) + (r.police ? Math.abs(lx - player.x) * 2.2 : 0);
        for (const o of all) { if (o === r || (r.police && o.isP)) continue; const ds = o.s - r.s - (o.hl - 2.2); if (ds > -6 && ds < 90 && Math.abs(o.x - lx) < 2.6 && o.v < r.v + 6) c += (90 - ds) / 90 * 14; }
        if (c < best) { best = c; r.tx = lx; } }
    }
    r.thr = r.v < vt ? 1 : 0; const over = r.v - vt;
    r.brk = Math.max(brk, over > 2 ? Math.min(1, over / 12 + .25) : 0);
    const gripT = Math.max(.1, Math.min(1, r.v / 10)), auth = (5.5 + sp.han * .55) * (1 - .2 * Math.min(1, r.v / sp.top));
    const vd = Math.max(-4.5, Math.min(4.5, (r.tx - r.x) * 1.3));
    r.steer = Math.max(-1, Math.min(1, (vd - r.push) / (auth * gripT)));
  }

  function collide(a, b) {
    const LC = a.hl + b.hl, WC = a.hw + b.hw, ds = b.s - a.s, dx = b.x - a.x; if (Math.abs(ds) >= LC || Math.abs(dx) >= WC) return;
    const rear = ds > 0 ? a : b, front = ds > 0 ? b : a;
    if (Math.abs(ds) / LC > Math.abs(dx) / WC) {
      if (!rear.tr) { rear.s = front.s - LC; rear.v = Math.max(front.v * .8, rear.v * .6); rear.vx += (rear.x <= front.x ? -1 : 1) * 2.5; }
      else front.s = Math.max(front.s, rear.s + LC);
    } else { const sg = dx >= 0 ? 1 : -1; if (!a.tr) { a.x -= sg * .2; a.vx -= sg * 1.5; } if (!b.tr) { b.x += sg * .2; b.vx += sg * 1.5; } }
    if ((a.isP || b.isP) && hitCD <= 0) { shake = Math.max(shake, .8); hitCD = .5; S.hit = 1;
      if (G.sel.mode === 'chase' && mode === 'race' && (a.tr || b.tr)) { chaseHits++; S.chase.hits = chaseHits; } }
  }

  function update(dt) {
    hitCD -= dt; shake *= Math.exp(-dt * 4); orbit += dt * .35; S.scrape = 0;
    if (mode === 'menu') { place(player, dt); S.rpm = player.spec.snd.idle; S.snd = player.spec.snd; S.shift = 0; S.tunnel = false; S.siren = 0; return; }
    if (mode === 'count') {
      cdT += dt; for (const r of racers) gearbox(r, dt); for (const r of racers) { r.brk = 1; r.thr = 0; r.steer = 0; }
      const n = 3 - Math.floor(cdT);
      if (S.count !== (cdT < 3 ? String(n) : 'GO')) { S.count = cdT < 3 ? String(n) : 'GO'; if (G.hooks.onBeep) G.hooks.onBeep(S.count); }
      if (cdT >= 3) { mode = S.mode = 'race'; raceT = 0; for (const r of racers) r.brk = 0; }
    }
    if (mode === 'race' || mode === 'done') {
      raceT += dt; const all = racers.concat(traffic);
      for (const r of racers) {
        if (r.isP && mode === 'race' && !G.debug.aiPlayer) {
          const st = Math.max(-1, Math.min(1, (input.r + input.tr) - (input.l + input.tl)));
          r.steerS += (st - r.steerS) * Math.min(1, dt * 10); r.steer = r.steerS;
          r.thr = (input.u || input.tg) ? 1 : 0; r.brk = (input.d || input.tb) ? 1 : 0;
        } else ai(r, dt, all);
      }
      for (const t of traffic) { t.s += t.v * dt; t.thr = 0; }
      for (const r of racers) { stepRacer(r, dt); gearbox(r, dt); }
      for (const r of racers) { for (const t of traffic) collide(r, t); }
      for (let i = 0; i < racers.length; i++) for (let j = i + 1; j < racers.length; j++) collide(racers[i], racers[j]);
      for (const r of racers) {
        r.s = Math.min(r.s, T.Lfin + 300);
        if (!r.police && !r.fin && r.s >= T.Lfin) { r.fin = true; r.time = raceT; r.rank = ++finished; if (r.isP) { mode = S.mode = 'done'; doneT = 0; r.skill = .6; r.pref = 0; } }
      }
    }
    if (G.sel.mode === 'chase' && mode === 'race') {
      let gap = 999; for (const r of racers) if (r.police) { const d = player.s - r.s; if (d < gap) gap = d; if (raceT > 3 && d < 4.8 && d > -3 && Math.abs(r.x - player.x) < 2.6) caught = true; }
      S.chase.gap = gap; if (chaseHits >= 3) caught = true;
      if (caught) { mode = S.mode = 'done'; doneT = 0; shake = 1; S.hit = 1; player.fin = true; player.caught = true; player.rank = 0; player.time = raceT; for (const r of racers) { r.fin = true; r.skill = .6; r.pref = 0; } }
    }
    if (mode === 'done') { doneT += dt; if (doneT > 1.6 && G.hooks.onFinish) { const f = G.hooks.onFinish; G.hooks.onFinish = null; f({ rank: player.rank, time: player.time, caught: !!player.caught }); } }
    let nearest = 1e9; for (const r of racers) if (r.police) { r.m.setSiren(raceT + (mode === 'count' ? cdT : 0)); nearest = Math.min(nearest, Math.abs(r.s - player.s)); }
    S.siren = nearest < 1e9 && mode !== 'menu' ? Math.max(0, 1 - nearest / 320) : 0; S.sirenT = raceT + cdT;
    for (const r of racers) { r.m.setBrake(r.brk > 0 && r.v > .5 || (mode === 'count')); place(r, dt); }
    for (const t of traffic) { t.m.setBrake(false); if (Math.abs(t.s - player.s) < 400) { t.m.group.visible = true; place(t, dt); } else t.m.group.visible = false; }
    // HUD用の状態
    const rank = r => 1 + racers.filter(o => !o.police && o !== r && ((o.fin && !r.fin) || (o.fin && r.fin && o.rank < r.rank) || (!o.fin && !r.fin && o.s > r.s))).length;
    S.rank = rank(player); S.time = Math.min(raceT, player.fin ? player.time : raceT); S.speed = player.v * 3.6; S.thr = player.thr ? 1 : 0; S.vFrac = player.v / player.spec.top;
    S.prog = progState(); S.laps = T.loop ? T.laps : 0; S.lap = T.loop ? Math.max(1, Math.min(T.laps, Math.floor((player.s - START_S) / T.L) + 1)) : 0;
    const pl = player; S.rpm = pl.rpm; S.snd = pl.spec.snd; S.brk = pl.brk > 0 ? 1 : 0; S.tunnel = T.inTunnel(pl.s); S.shift = pl.shiftEvt; pl.shiftEvt = 0; S.rev = pl.rev ? 1 : 0; S.pop = pl.popEvt; pl.popEvt = 0; if (S.pop) shake = Math.max(shake, .12);
    S.slip = pl.v > 25 ? Math.max(0, Math.min(1, (Math.abs(pl.vx + pl.push) - 5) / 4)) : 0;
    S.count = mode === 'count' ? S.count : (raceT < .9 && mode === 'race' ? 'GO' : '');
  }

  function updateCamera(dt) {
    const p = player, k = 1 - Math.exp(-dt * 9), portrait = camera.aspect < 1;
    camera.fov = (portrait ? 72 : 60) + (mode === 'menu' ? 0 : Math.min(1, p.v / 84) * 12); camera.updateProjectionMatrix();
    p.m.setExterior(camMode === 0 || mode === 'menu');
    if (mode === 'menu') {
      const dbg = G.debug.menuCam, c = p.m.group.position, a = dbg ? dbg[2] : orbit + .8, d = dbg ? dbg[0] : portrait ? 9.5 : 7.2;
      if (dbg) { camera.position.set(c.x + Math.sin(a) * d, dbg[1], c.z + Math.cos(a) * d); camera.lookAt(c.x, dbg[3], c.z); camInit = true; return; }
      camera.position.set(c.x + Math.sin(a) * d, portrait ? 3.4 : 2.3, c.z + Math.cos(a) * d); camera.lookAt(c.x, portrait ? -1.6 : .8, c.z); camInit = true; return;
    }
    if (camMode === 0) {
      const back = (portrait ? 11.5 : 9.2) + p.v * .012;
      if (camInit) camLat = p.x * .8; else camLat += (p.x * .8 - camLat) * k;
      T.pos(p.s - back, camLat, tmp); camera.position.set(tmp.x, (portrait ? 4.2 : 3.2) + p.v * .01, tmp.z);
      T.pos(p.s + 16, p.x * .9, tmp); W.set(tmp.x, 1.2, tmp.z);
    } else {
      p.m.group.updateMatrixWorld(true);
      V.set(.34, 1.2, .3); p.m.group.localToWorld(V); camera.position.copy(V);
      W.set(.2, 1.0, -30); p.m.group.localToWorld(W);
    }
    camInit = false;
    if (shake > .01) camera.position.add(V.set((Math.random() - .5) * shake * .3, (Math.random() - .5) * shake * .3, (Math.random() - .5) * shake * .3));
    camera.lookAt(W);
    // 車のヘッドライトの光
    const g = p.m.group; g.updateMatrixWorld(true); V.set(0, .8, -2); g.localToWorld(V); spot.position.copy(V);
    W.set(0, 0, -34); g.localToWorld(W); spot.target.position.copy(W);
    V.set(0, .7, -2.4); g.localToWorld(V); spot2.position.copy(V); W.set(0, 0, -9); g.localToWorld(W); spot2.target.position.copy(W);
  }

  function frame(now) {
    spot.visible = spot2.visible = mode !== 'menu'; // メニューでは車の近くを強く照らさない
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (!T || !player) return;
    update(dt); updateCamera(dt); T.sky.position.copy(camera.position);
    if (G.hooks.onFrame) G.hooks.onFrame(dt);
    if (composer && fxOn) composer.render(); else renderer.render(scene, camera);
    if (!mirror.rt) setupMirror(); renderMirror();
    // 重い端末では画面効果を自動で切る(最初の数秒の平均で判断)
    if (G.fxAuto && fxOn && composer && mode !== 'menu' && ++fxFrames > 20) { fxSlow += dt > .036 ? 1 : 0; if (fxFrames > 100) { if (fxSlow > 55) { fxOn = false; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); resize(); } fxFrames = -1e9; } }
  }
})();
