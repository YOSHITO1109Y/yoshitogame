/* 画面まわり: メニュー、HUD、操作入力、音 */
(function () {
  const $ = id => document.getElementById(id), S = G.state, sel = G.sel;
  if (!G.init()) { $('loading').textContent = '3Dを表示できませんでした。ページを再読み込みするか、別のブラウザで開いてください。'; return; }
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  // 解放状態: 全3コースを走り終えると隠しマシン、ハードで1位になるとエクストリーム
  const BASE_IDS = ['city', 'bay', 'mountain']; // 隠しマシンの解放は最初の3コースだけが条件
  const carUnlocked = () => BASE_IDS.every(id => store.get('mbl-done-' + id) === '1');
  const extremeUnlocked = () => store.get('mbl-hardwin') === '1';
  try { const s = JSON.parse(store.get('mbl-sel') || '{}'); if (s.track >= 0 && s.track < TRACKS.length) sel.track = s.track; if (s.car >= 0 && s.car < CARS.length && (!CARS[s.car].hidden || carUnlocked())) sel.car = s.car; if (s.mode === 'attack' || s.mode === 'chase') sel.mode = s.mode; if (G.DIFFS[s.diff] && (s.diff !== 'extreme' || extremeUnlocked())) sel.diff = s.diff; } catch (e) {}
  const save = () => store.set('mbl-sel', JSON.stringify(sel));
  const fmt = t => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };
  const coarse = matchMedia('(pointer:coarse)').matches; if (coarse) document.body.classList.add('touch');

  // ---- メニュー ----
  const MODES = { race: ['レース', 'ライバル7台と競う。難易度を選べる'], attack: ['タイムアタック', '他の車はなし。ゴールまでのタイムだけを競う'], chase: ['カーチェイス', 'パトカーから逃げ切れ。一般車に3回ぶつかると確保される'] }, ml = $('modeList');
  const cl = $('courseList'), kl = $('carList'), dl = $('diffList'), startBtn = $('startBtn');
  cl.innerHTML = TRACKS.map((t, i) => '<button class="card" type="button" data-i="' + i + '"><div class="row"><b>' + t.name + (t.loop ? ' <em class="lapTag">' + t.laps + 'LAP</em>' : '') + '</b><span class="stars">' + '★'.repeat(t.level) + '☆'.repeat(3 - t.level) + '</span></div><small>' + t.sub + '</small></button>').join('');
  let newCar = false;
  function renderCars() {
    kl.innerHTML = CARS.map((c, i) => (c.hidden && !carUnlocked()) ? '' : '<button class="card' + (c.hidden ? ' secret' : '') + '" type="button" data-i="' + i + '"><div class="row"><span class="chip" style="background:#' + c.color.toString(16).padStart(6, '0') + '"></span><b>' + c.name + '</b>' + (c.hidden && newCar ? '<span class="badge">NEW</span>' : '') + '</div><small>' + c.tag + '</small><div class="bars">' +
      c.stats.map((v, j) => '<div>' + STAT_LABELS[j] + '<em><i style="width:' + v * 10 + '%"></i></em></div>').join('') + '</div></button>').join('');
    mark();
  }
  function renderDiffs() {
    dl.innerHTML = Object.keys(G.DIFFS).map(k => { const lock = k === 'extreme' && !extremeUnlocked(); return '<button class="card" type="button" data-k="' + k + '"' + (lock ? ' disabled' : '') + '><b>' + G.DIFFS[k].name + '</b>' + (lock ? '<small>未解放</small>' : '') + '</button>'; }).join('');
    mark();
  }
  ml.innerHTML = Object.keys(MODES).map(k => '<button class="card" type="button" data-k="' + k + '"><b>' + MODES[k][0] + '</b></button>').join('');
  function mark() {
    [...ml.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === sel.mode)); $('modeNote').textContent = MODES[sel.mode][1]; $('diffWrap').hidden = sel.mode !== 'race';
    [...cl.children].forEach((b, i) => b.setAttribute('aria-pressed', i === sel.track));
    [...kl.children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === sel.car));
    [...dl.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === sel.diff));
    const d = G.DIFFS[sel.diff], n = $('diffNote'); if (n) n.textContent = d.note + (extremeUnlocked() ? '' : '　（ハードで1位になるとエクストリームが解放）');
  }
  function ready() { $('loading').textContent = '夜の高速を、全開で。コースとマシンを選んで START。'; startBtn.disabled = false; }
  cl.addEventListener('click', e => {
    const b = e.target.closest('.card'); if (!b) return; const i = +b.dataset.i; if (i === sel.track && G.track) return;
    sel.track = i; save(); mark(); startBtn.disabled = true; $('loading').textContent = 'コースを読み込み中です…';
    setTimeout(() => { G.loadTrack(i); ready(); }, 30);
  });
  kl.addEventListener('click', e => { const b = e.target.closest('.card'); if (!b) return; sel.car = +b.dataset.i; if (newCar && CARS[sel.car].hidden) { newCar = false; renderCars(); } save(); mark(); G.setCar(sel.car); });
  ml.addEventListener('click', e => { const b = e.target.closest('.card'); if (!b) return; sel.mode = b.dataset.k; save(); mark(); });
  dl.addEventListener('click', e => { const b = e.target.closest('.card'); if (!b || b.disabled) return; sel.diff = b.dataset.k; save(); mark(); });
  renderCars(); renderDiffs();
  setTimeout(() => { G.loadTrack(sel.track); G.setCar(sel.car); ready(); }, 30);

  // ---- 音 ----
  let muted = false;
  G.hooks.onBeep = txt => AUDIO.beep(txt === 'GO' ? 880 : 440, txt === 'GO' ? .5 : .2);
  function toggleMute() { muted = !muted; AUDIO.setMuted(muted); $('btnMute').textContent = muted ? '消音中' : '音 M'; }

  // ---- 画面の切替 ----
  const prog = $('prog');
  function enterRace() {
    $('menu').hidden = true; $('result').hidden = true; $('hud').hidden = false; $('touch').hidden = !coarse; $('dash').hidden = S.cam === 0;
    prog.innerHTML = '<i></i>'.repeat(S.prog.length); $('pos').parentElement.style.visibility = sel.mode === 'race' ? '' : 'hidden'; $('chase').hidden = sel.mode !== 'chase'; $('btnRev').hidden = !CARS[sel.car].flame; G.input.rev = 0;
    G.hooks.onFinish = onFinish;
  }
  function enterMenu() { G.toMenu(); $('hud').hidden = true; $('touch').hidden = true; $('dash').hidden = true; $('count').hidden = true; $('result').hidden = true; $('menu').hidden = false; }
  function onFinish(r) {
    const tr = TRACKS[sel.track], key = 'mbl-best-' + tr.id + '-' + CARS[sel.car].id + (sel.mode === 'attack' ? '-ta' : sel.mode === 'chase' ? '-chase' : sel.diff === 'normal' ? '' : '-' + sel.diff); let best = null, newBest = false;
    try { best = parseFloat(localStorage.getItem(key)); if (!(best > 0) || r.time < best) { localStorage.setItem(key, r.time); newBest = true; best = r.time; } } catch (e) {}
    const hadCar = carUnlocked(), hadExt = extremeUnlocked(); if (!r.caught) store.set('mbl-done-' + tr.id, '1');
    if (sel.mode === 'race' && r.rank === 1 && (sel.diff === 'hard' || sel.diff === 'extreme')) store.set('mbl-hardwin', '1');
    let extra = '';
    if (!hadCar && carUnlocked()) { newCar = true; extra += '　隠しマシンが解放された。メニューのMACHINEを見てみよう。'; }
    if (!hadExt && extremeUnlocked()) extra += '　エクストリームモードが解放された。';
    renderCars(); renderDiffs();
    if (sel.mode === 'chase') { $('resRank').innerHTML = r.caught ? '<span style="color:#ff4a5e">BUSTED</span>' : 'ESCAPE'; $('resMsg').textContent = (r.caught ? '確保された。一般車をかわして、もう一度逃げ切ろう。' : 'パトカーを振り切ってゴール。完璧な逃走だ。') + extra; }
    else if (sel.mode === 'attack') { $('resRank').innerHTML = 'GOAL'; $('resMsg').textContent = (newBest ? '自己ベスト更新。' : 'ベストに届かなかった。ラインを磨こう。') + extra; }
    else { $('resRank').innerHTML = r.rank + '<small style="font-size:24px">位 / ' + S.total + '</small>';
      $('resMsg').textContent = (r.rank === 1 ? 'トップでチェッカー。夜の高速はあなたのものだ。' : r.rank <= 3 ? 'あと一歩。次は前に出られる。' : '悔しい。ブレーキングとラインを見直そう。') + extra; }
    $('resTime').textContent = r.caught ? '逃走 ' + fmt(r.time) : fmt(r.time) + (newBest ? '  BEST!' : (best ? '  (ベスト ' + fmt(best) + ')' : ''));
    $('result').hidden = false; $('touch').hidden = true;
  }
  startBtn.addEventListener('click', () => { AUDIO.init(); G.hooks.onFinish = onFinish; G.startRace(); enterRace(); });
  $('again').addEventListener('click', () => { G.hooks.onFinish = onFinish; G.startRace(); enterRace(); });
  $('toMenu').addEventListener('click', enterMenu);
  $('btnQuit').addEventListener('click', enterMenu);
  $('btnMute').addEventListener('click', toggleMute);
  const cam = () => { G.camToggle(); $('dash').hidden = S.cam === 0 || S.mode === 'menu'; };
  $('btnCam').addEventListener('click', cam);

  // ---- 操作 ----
  const K = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'd' };
  addEventListener('keydown', e => {
    if (K[e.code]) { G.input[K[e.code]] = 1; if (S.mode !== 'menu') e.preventDefault(); }
    else if (e.code === 'KeyC' && !e.repeat && S.mode !== 'menu') cam();
    else if (e.code === 'KeyE' && CARS[sel.car].flame && S.mode !== 'menu') { G.input.rev = 1; $('btnRev').classList.add('on'); }
    else if (e.code === 'KeyM' && !e.repeat) toggleMute();
  });
  addEventListener('keyup', e => { if (K[e.code]) G.input[K[e.code]] = 0; if (e.code === 'KeyE') { G.input.rev = 0; $('btnRev').classList.remove('on'); } });
  addEventListener('blur', () => { for (const k in G.input) G.input[k] = 0; });
  { const b = $('btnRev'), on = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} G.input.rev = 1; b.classList.add('on'); }, off = () => { G.input.rev = 0; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, off)); b.addEventListener('contextmenu', e => e.preventDefault()); }
  for (const [id, k] of [['tl', 'tl'], ['tr', 'tr'], ['tgas', 'tg'], ['tbrk', 'tb']]) {
    const b = $(id), on = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} G.input[k] = 1; b.classList.add('on'); }, off = () => { G.input[k] = 0; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, off));
    b.addEventListener('contextmenu', e => e.preventDefault());
  }

  // ---- 毎フレームのHUD更新 ----
  const hits = $('hits'), speed = $('speed'), pos = $('pos'), time = $('time'), gear = document.querySelector('#gear i'), count = $('count'), flash = $('flash'), lapEl = $('lap');
  let lastCount = '';
  let scrapeCD = 0;
  G.hooks.onFrame = dt => {
    const racing = S.mode !== 'menu';
    AUDIO.update(dt, S);
    if (S.hit) AUDIO.bump(true);
    else if (S.scrape && !scrapeCD) { AUDIO.bump(false); scrapeCD = .35; }
    scrapeCD = Math.max(0, scrapeCD - dt);
    if (!racing) return;
    speed.textContent = Math.round(S.speed); gear.style.width = Math.min(100, (S.vFrac || 0) * 100) + '%';
    lapEl.hidden = !S.laps; if (S.laps) lapEl.textContent = 'LAP ' + S.lap + ' / ' + S.laps;
    pos.innerHTML = S.rank + '<small>/' + S.total + '</small>';
    if (sel.mode === 'chase' && S.chase) { const h = S.chase.hits; hits.textContent = '●'.repeat(h) + '○'.repeat(Math.max(0, 3 - h)); $('pgap').textContent = 'パトカー後方 ' + Math.max(0, Math.round(S.chase.gap)) + 'm'; $('chase').classList.toggle('warn', S.chase.gap < 30 || h >= 2); } time.textContent = fmt(S.mode === 'count' ? 0 : S.time);
    if (S.count !== lastCount) { lastCount = S.count; count.textContent = S.count === 'GO' ? 'GO!' : S.count; count.hidden = !S.count; }
    const dots = prog.children;
    S.prog.forEach((p, i) => { const d = dots[i]; if (!d) return; d.style.left = p.p * 100 + '%'; d.style.background = p.c; d.style.zIndex = p.me ? 2 : 1; d.style.transform = p.me ? 'scale(1.5)' : ''; });
    if (S.hit) { S.hit = 0; flash.style.opacity = 1; setTimeout(() => { flash.style.opacity = 0; }, 80); }
  };
})();
