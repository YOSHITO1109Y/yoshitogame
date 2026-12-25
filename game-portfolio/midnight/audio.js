/* サウンド: 車ごとの回転数からエンジン音を合成し、変速、ターボ、ポップ音、タイヤ鳴き、風切り音、トンネルの反響を重ねる */
const AUDIO = (() => {
  let c = null, A = null, muted = false, duck = 0, boost = 0, prevThr = 0, popT = 0, curSnd = null;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function curve(k) { const n = 256, a = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; a[i] = Math.tanh(x * k) / Math.tanh(k); } return a; }
  function makeIR(sec) { const n = c.sampleRate * sec | 0, b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.6) * (i < c.sampleRate * .03 ? 1 : .8); } } return b; }
  function noiseBuf(sec) { const n = c.sampleRate * sec | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }

  function init() {
    if (A) { try { c.resume(); } catch (e) {} return true; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; c = new C();
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 6; comp.connect(c.destination);
      const dry = c.createGain(), wet = c.createGain(), conv = c.createConvolver(), bus = c.createGain(); conv.buffer = makeIR(2.4);
      dry.connect(comp); wet.gain.value = .06; wet.connect(comp); conv.connect(wet); bus.connect(dry); bus.connect(conv);
      const nb = noiseBuf(2), noise = (type, f, q) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(bus); s.start(); return { fl, g }; };
      // エンジン本体
      const mix = c.createGain(), osc = (type, g0) => { const o = c.createOscillator(); o.type = type; const g = c.createGain(); g.gain.value = g0; o.connect(g); g.connect(mix); o.start(); return { o, g }; };
      const o1 = osc('sawtooth', .5), o2 = osc('square', .22), o3 = osc('triangle', .5), o4 = osc('sawtooth', .2);
      const sh = c.createWaveShaper(); sh.curve = curve(2.5); sh.oversample = '2x';
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.1; const amp = c.createGain(); amp.gain.value = 0;
      mix.connect(sh); sh.connect(lp); lp.connect(amp); amp.connect(bus);
      const lfo = c.createOscillator(), lfoG = c.createGain(); lfo.frequency.value = 20; lfoG.gain.value = 0; lfo.connect(lfoG); lfoG.connect(amp.gain); lfo.start();
      const intake = noise('bandpass', 900, .8), wind = noise('lowpass', 700, .5), tire = noise('bandpass', 1700, 5);
      const tw = c.createOscillator(); tw.type = 'sine'; const twG = c.createGain(); twG.gain.value = 0; tw.connect(twG); twG.connect(bus); tw.start();
      // パトカーのサイレン(ウーと上下する音)
      const so = c.createOscillator(); so.type = 'sawtooth'; const sf = c.createBiquadFilter(); sf.type = 'bandpass'; sf.frequency.value = 1100; sf.Q.value = .9; const sg = c.createGain(); sg.gain.value = 0; so.connect(sf); sf.connect(sg); sg.connect(bus); so.start();
      A = { so, sf, sg, comp, dry, wet, bus, mix, o1, o2, o3, o4, sh, lp, amp, lfo, lfoG, intake, wind, tire, tw, twG, nb };
      return true;
    } catch (e) { A = null; return false; }
  }
  function burst(f, q, dur, gain, type) {
    if (!A || muted) return; try { const t = c.currentTime, s = c.createBufferSource(); s.buffer = A.nb; const fl = c.createBiquadFilter(); fl.type = type || 'bandpass'; fl.frequency.value = f; fl.Q.value = q;
      const g = c.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(fl); fl.connect(g); g.connect(A.bus); s.start(t, Math.random()); s.stop(t + dur + .05); } catch (e) {}
  }
  function thump(f, dur, gain) {
    if (!A || muted) return; try { const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .45, t + dur); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(A.bus); o.start(t); o.stop(t + dur + .02); } catch (e) {}
  }
  function beep(freq, d) {
    if (!A || muted) return; try { const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.value = freq; g.gain.setValueAtTime(.12, t); g.gain.setTargetAtTime(0, t + d * .7, .03); o.connect(g); g.connect(A.comp); o.start(t); o.stop(t + d); } catch (e) {}
  }
  function bump(strong) { thump(strong ? 90 : 120, .25, strong ? .5 : .25); burst(260, 1, .3, strong ? .5 : .25, 'lowpass'); }

  /* S: 状態 { mode, rpm, thr, brk, speed, vFrac, slip, tunnel, shift, snd } */
  function update(dt, S) {
    if (!A) return; const t = c.currentTime, sp = S.snd; if (!sp) return;
    const active = !muted && (S.mode === 'count' || S.mode === 'race' || S.mode === 'done');
    const rn = clamp((S.rpm - sp.idle) / (sp.red - sp.idle), 0, 1.05), f = S.rpm / 60 * sp.cyl / 2, thr = (S.thr || S.rev) ? 1 : 0;
    if (curSnd !== sp) { curSnd = sp; A.o3.g.gain.value = sp.sub; A.o4.g.gain.value = sp.buzz; A.o2.g.gain.value = .12 + sp.rasp * .05; A.sh.curve = curve(sp.rasp); }
    const T = (p, v, tc) => p.setTargetAtTime(v, t, tc || .03);
    T(A.o1.o.frequency, f, .02); T(A.o2.o.frequency, f * 2, .02); T(A.o3.o.frequency, f * .5, .02); T(A.o4.o.frequency, f * (sp.det || 1.006), .02);
    T(A.lp.frequency, (650 + rn * 2800 + thr * 1000) * sp.bright, .04);
    // 変速: 一瞬アクセルを抜いたように音を落とし、ターボ車はブローオフ、NA車は軽いポップ音
    if (S.shift) {
      if (S.shift > 0) { duck = .13; burst(180, 1.2, .1, .1, 'lowpass'); if (sp.turbo > 0 && boost > .45) burst(3400, .8, .5, .12 * sp.turbo); else if (sp.pop > 0 && rn > .6) burst(900, 2, .06, .09 * sp.pop); }
      else { duck = .05; thump(110, .12, .08); if (sp.pop > .3 && rn > .35) { burst(850, 2, .07, .2 * sp.pop); setTimeout(() => burst(700, 2, .06, .14 * sp.pop), 60); } }
    }
    duck = Math.max(0, duck - dt);
    // 空ぶかしのパンパン音(マフラーの破裂音): 低い「ドン」と鋭い「パン」を重ねる。トンネルでは反響する
    if (S.pop && active) { burst(480 + Math.random() * 700, 2.4, .08, .5 + Math.random() * .3, 'bandpass'); thump(150 + Math.random() * 60, .12, .4); if (Math.random() < .4) burst(2600, 1.2, .05, .3, 'highpass'); }
    // アクセルを戻した時のブローオフとアフターファイア
    if (prevThr > .5 && !thr && rn > .5) { if (sp.turbo > 0 && boost > .4) burst(3200, .8, .55, .16 * sp.turbo); popT = .5; }
    prevThr = thr; popT = Math.max(0, popT - dt);
    if (popT > 0 && sp.pop > .3 && Math.random() < dt * 14 * sp.pop) burst(750 + Math.random() * 300, 2, .06, .12 * sp.pop);
    boost += ((thr * clamp((rn - .25) * 1.6, 0, 1)) - boost) * Math.min(1, dt * (thr ? 2 : 5));
    // 音量と質感
    const base = active ? (.085 + .075 * thr + .05 * rn) * (sp.vol || 1) * (S.rev ? 1.3 : 1) * (duck > 0 ? .18 : 1) : 0;
    T(A.amp.gain, base, duck > 0 ? .012 : .05);
    A.lfo.frequency.setTargetAtTime(Math.max(8, f * .5), t, .05); T(A.lfoG.gain, base * sp.burble * (1 - rn * .75), .05);
    T(A.intake.fl.frequency, 500 + rn * 1600, .06); T(A.intake.g.gain, active ? thr * .05 * rn * rn + .004 : 0, .08);
    T(A.tw.frequency, 1700 + boost * 3600, .05); T(A.twG.gain, active ? sp.turbo * boost * .018 : 0, .08);
    const wv = clamp(S.vFrac || 0, 0, 1.1); T(A.wind.g.gain, active ? wv * wv * (S.tunnel ? .1 : .06) : 0, .1); T(A.wind.fl.frequency, 400 + wv * 900, .1);
    T(A.tire.g.gain, active ? clamp(S.slip || 0, 0, 1) * .05 : 0, .06);
    // サイレン: 近いほど大きく、遠いと小さくこもる
    const sv = clamp(S.siren || 0, 0, 1), ph = (S.sirenT || 0) * .85 % 1, tri = ph < .5 ? ph * 2 : 2 - ph * 2;
    T(A.so.frequency, 650 + 650 * tri, .02); T(A.sf.frequency, 900 + 700 * sv, .1); T(A.sg.gain, active ? sv * sv * .075 : 0, .1);
    // トンネルの中は反響を強くして、直接音を少し下げる
    T(A.wet.gain, S.tunnel ? .7 * (sp.echo || 1) : .05, .12); T(A.dry.gain, S.tunnel ? .78 : 1, .12);
  }
  function setMuted(m) { muted = m; }
  return { init, update, beep, bump, setMuted, get ready() { return !!A; } };
})();
