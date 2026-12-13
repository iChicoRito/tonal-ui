// engine-core.js — public sound engine: settings, mastering chain, spatial router, primitives and player.
// It holds no sound recipes. Free recipes are in sounds-free.js; premium recipes never ship to the browser.
// ---- settings ----
const settings = { volume: 0.8, pitch: 1, randomPitch: true, variation: 0.04, humanize: true, spatial: "3d", width: 0.7, space: 0.5, muted: false, onVoice: null };
const hu = a => settings.humanize ? 1 + (Math.random() * 2 - 1) * a : 1;
const jt = at => settings.humanize && at > 0 ? Math.max(0, at + (Math.random() - 0.5) * 0.008) : at;
let ctx = null, master = null;
// per-voice state, set by the player while a sound schedules its layers
let VO = null, T0 = 0, R = 1, vi = 0, base = 0, elev = 0, force = null, HALF = false, LOOPL = 0;

// ---- noise: white blended with pink, so textures sound soft rather than hissy ----
let NB = null;
function noiseBuf() {
  if (NB && NB.sampleRate === ctx.sampleRate) return NB;
  const n = ctx.sampleRate * 2; NB = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = NB.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0, sum = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    b0 = .99765 * b0 + w * .0990460; b1 = .96300 * b1 + w * .2965164; b2 = .57000 * b2 + w * 1.0526913;
    d[i] = w * .35 + (b0 + b1 + b2 + w * .1848) * .13; sum += d[i] * d[i];
  }
  const k = .5 / Math.sqrt(sum / n); for (let i = 0; i < n; i++) d[i] *= k;
  return NB;
}

// ---- mastering chain: warmth, de-harsh, saturation, near walls, dark room, glue, limiter ----
function chain(x) {
  const input = x.createGain(), verbIn = x.createGain(), bus = x.createGain();
  let n = input;
  [["lowshelf", 180, 2.5], ["peaking", 420, -1.5, .9], ["highshelf", 6000, -4], ["lowpass", 12000, 0, .5]].forEach(([type, f, g, q]) => {
    const b = x.createBiquadFilter(); b.type = type; b.frequency.value = f; b.gain.value = g; if (q) b.Q.value = q; n.connect(b); n = b;
  });
  const sat = x.createWaveShaper(), cv = new Float32Array(2048);
  for (let i = 0; i < 2048; i++) { const v = i / 2047 * 2 - 1; cv[i] = Math.tanh(v * 1.4) / Math.tanh(1.4); }
  sat.curve = cv; sat.oversample = "2x"; n.connect(sat); sat.connect(bus);
  const er = [];
  [[.013, -.6, .16], [.021, .6, .12]].forEach(([d, p, g]) => {
    const dl = x.createDelay(.05), f = x.createBiquadFilter(), gg = x.createGain(), pn = x.createStereoPanner();
    dl.delayTime.value = d; f.type = "lowpass"; f.frequency.value = 3000; gg.gain.value = g; gg._b = g; pn.pan.value = p;
    sat.connect(dl); dl.connect(f); f.connect(gg); gg.connect(pn); pn.connect(bus); er.push(gg);
  });
  const sr = x.sampleRate, len = Math.floor(sr * 1.3), ir = x.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch); let lp = 0, e = 0;
    for (let i = 0; i < len; i++) {
      const p = i / len, c = .45 * Math.pow(1 - p, 2) + .03;
      lp += ((Math.random() * 2 - 1) - lp) * c;
      d[i] = lp / Math.sqrt(c / (2 - c)) * Math.pow(1 - p, 3.2) * (i < sr * .012 ? i / (sr * .012) : 1); e += d[i] * d[i];
    }
    const k = 1 / Math.sqrt(e); for (let i = 0; i < len; i++) d[i] *= k;
  }
  const verb = x.createConvolver(); verb.normalize = false; verb.buffer = ir;
  const hp = x.createBiquadFilter(), dark = x.createBiquadFilter(), pre = x.createDelay(.05), wet = x.createGain();
  hp.type = "highpass"; hp.frequency.value = 250; dark.type = "lowpass"; dark.frequency.value = 3000; pre.delayTime.value = .01;
  verbIn.connect(hp); hp.connect(dark); dark.connect(pre); pre.connect(verb); verb.connect(wet); wet.connect(bus);
  const comp = x.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.knee.value = 6; comp.attack.value = .003; comp.release.value = .15;
  const lim = x.createDynamicsCompressor(); lim.threshold.value = -2; lim.ratio.value = 20; lim.knee.value = 0; lim.attack.value = .001; lim.release.value = .08;
  const vol = x.createGain(); bus.connect(comp); comp.connect(lim); lim.connect(vol); vol.connect(x.destination);
  return { input, verbIn, wet, vol, er };
}
function ready() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (settings.__dry) { const g = ctx.createGain(); g.connect(ctx.destination); master = { input: g, verbIn: ctx.createGain(), wet: ctx.createGain(), vol: ctx.createGain(), er: [] }; }
    else master = chain(ctx);
  }
  if (ctx.state === "suspended" && !(typeof OfflineAudioContext !== "undefined" && ctx instanceof OfflineAudioContext)) ctx.resume();
  master.vol.gain.value = settings.muted ? 0 : settings.volume;
  master.wet.gain.value = .6 * settings.space;
  master.er.forEach(g => g.gain.value = g._b * Math.min(1, settings.space * 2) * (settings.spatial === "off" ? .5 : 1));
  return ctx;
}

// ---- placement: every layer goes through here ----
function route(n, rev, low) {
  const w = settings.width, mode = settings.spatial; let p = 0;
  if (mode !== "off") {
    if (force !== null) p = Math.max(-1, Math.min(1, low ? force * 0.5 : force));
    else if (low) p = base * 0.3;
    else { const o = [0,-.55,.55,-.3,.3,-.8,.8,-.15,.15][vi % 9]; vi++; p = Math.max(-1, Math.min(1, base + o * w)); }
  }
  let out = n;
  if (mode === "3d") {
    const pn = ctx.createPanner(); pn.panningModel = "HRTF"; pn.distanceModel = "inverse"; pn.refDistance = 1;
    const az = p * Math.PI / 2 * 0.95, x = Math.sin(az), z = -Math.cos(az), y = low ? 0 : elev;
    if (pn.positionX) { pn.positionX.value = x; pn.positionY.value = y; pn.positionZ.value = z; } else pn.setPosition(x, y, z);
    n.connect(pn); out = pn;
  } else if (mode === "stereo") { const sp = ctx.createStereoPanner(); sp.pan.value = p; n.connect(sp); out = sp; }
  out.connect(VO);
  if (rev) { const s = ctx.createGain(); s.gain.value = rev * 1.6; n.connect(s); s.connect(master.verbIn); }
  if (settings.onVoice) settings.onVoice(p, low, elev > 0);
}

// ---- primitives ----
function env(g, t, p, a, d) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(Math.max(p, .0002), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
function tone(f, d, o = {}) {
  if (HALF) return;
  let { type = "sine", v = 0.25, to, at = 0, a = 0.003, lp = 8000, rev = 0.12 } = o;
  v *= hu(.08); lp *= hu(.1); at = jt(at);
  const t = T0 + at, k = R * hu(.003), os = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
  os.type = type; os.frequency.setValueAtTime(f * k, t);
  if (to) os.frequency.exponentialRampToValueAtTime(to * k, t + a + d);
  fl.type = "lowpass"; fl.frequency.value = Math.min(lp, ctx.sampleRate * .45); env(g, t, v, a, d);
  os.connect(fl); fl.connect(g); route(g, rev, f < 300 && (!to || to < 300));
  os.start(t); os.stop(t + a + d + .05);
}
function nz(d, o = {}) {
  if (HALF) return;
  let { v = 0.3, hz = 3000, to, type = "bandpass", q = 1, at = 0, swell = 0, sh = 3, rev = 0.08 } = o;
  v *= hu(.1); hz *= hu(.06); d *= hu(.06); at = jt(at);
  const t = T0 + at, ny = ctx.sampleRate * .45, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(Math.min(hz * R, ny), t);
  if (to) fl.frequency.exponentialRampToValueAtTime(Math.min(to * R, ny), t + d);
  let end;
  if (swell) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(v, .0002), t + d * .45); g.gain.exponentialRampToValueAtTime(.0001, t + d); end = t + d + .02; }
  else { const tc = d / (sh + .5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .0008); g.gain.setTargetAtTime(0, t + .0008, tc); end = t + tc * 6 + .01; }
  s.connect(fl); fl.connect(g); route(g, rev, false); s.start(t, Math.random() * 1.5); s.stop(end);
}
// modal synthesis: a stack of decaying partials at the ratios of a real material; higher partials fade first
function modal(f, parts, { v = .2, at = 0, d = .3, rev = .15, vel = 1 } = {}) {
  if (HALF) return;
  v *= hu(.08); at = jt(at);
  const t = T0 + at, k = R * hu(.003), g = ctx.createGain(); g.gain.value = v; route(g, rev, false);
  parts.forEach(([m, amp, ds], i) => {
    const fr = f * k * m * (i ? hu(.002) : 1); if (fr > ctx.sampleRate * .45) return;
    const o = ctx.createOscillator(), e = ctx.createGain(), dd = d * ds * hu(.05);
    o.frequency.value = fr; env(e, t, amp * (m > 1 ? Math.pow(vel, .6) : 1), .0012, dd);
    o.connect(e); e.connect(g); o.start(t); o.stop(t + dd + .05);
  });
}
const strike = (hz, v, at) => nz(.005, { v, hz, q: .9, at, sh: 7, rev: 0 });
const mar = (f, at = 0, v = .22, d = .3) => { modal(f, [[1,1,1],[3.98,.24,.3],[9.9,.06,.1]], { v: v * 1.1, at, d, rev: .18, vel: v / .2 }); strike(Math.min(f * 2, 5000), v * .25, at); };
const wood = (f, at = 0, v = .24, d = .12) => { modal(f, [[1,1,1],[2.6,.32,.45],[4.3,.12,.22],[6.8,.05,.1]], { v, at, d, rev: .1, vel: v / .2 }); strike(f * 3, v * .3, at); };
const glass = (f, at = 0, v = .12, d = 1.2) => { modal(f, [[1,1,1],[2.41,.35,.6],[4.33,.16,.35],[6.94,.07,.2]], { v: v * 1.2, at, d, rev: .35, vel: v / .1 }); strike(Math.min(f * 4, 9000), v * .15, at); };
const bell = (f, at = 0, v = .14, d = .9) => { modal(f, [[.5,.3,1.5],[1,1,1],[1.0035,.45,.9],[1.19,.38,.8],[1.5,.26,.65],[2,.34,.5],[2.74,.13,.3]], { v: v * .9, at, d, rev: .3, vel: v / .12 }); strike(Math.min(f * 3, 8000), v * .2, at); };
const kal = (f, at = 0, v = .2, d = .5) => { modal(f, [[1,1,1],[5.4,.16,.18],[13.2,.04,.06]], { v: v * 1.1, at, d, rev: .25, vel: v / .18 }); nz(.012, { v: v * .25, hz: 900, type: "lowpass", q: .7, at, sh: 5, rev: 0 }); };
// a click with a small round "tock" under it, so it feels physical instead of a dry tsk
const tick = (at = 0, v = .25, hz = 4500) => { nz(.016, { v, hz, q: 1.4, at, sh: 6, rev: 0 }); const tf = Math.max(280, Math.min(2000, hz * .45)); tone(tf * 1.15, .026, { to: tf, v: v * .25, at, a: .0015, rev: 0 }); };
const thump = (at = 0, v = .45, f = 180) => tone(f, .07, { to: f * .5, v, at, rev: 0 });
const tri = (f, d, at, v, lp) => tone(f, d, { type: "triangle", v, at, lp, rev: .1 });
const th = thump, tk = tick;
const NT = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
const N = n => { const x = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * Math.pow(2, (NT[x[1]] + (x[2] === "#" ? 1 : x[2] === "b" ? -1 : 0) + (x[3] - 4) * 12) / 12); };
const sn = (f, at = 0, v = .18, d = .25) => tone(f, d, { v, at, rev: .15 });
const tr2 = (f, at = 0, v = .16, d = .2) => tone(f, d, { type: "triangle", v, at, lp: 3000, rev: .12 });
const S = (vc, ns, gap = .07, v, d, at = 0) => ns.split(" ").forEach((n, i) => vc(N(n), at + i * gap, v, d));
const Ch = (vc, ns, v, d, st = .012, at = 0) => ns.split(" ").forEach((n, i) => vc(N(n), at + i * st, v, d));
const gl = (f, to, d, v = .2, at = 0, type = "sine", lp = 3000) => tone(f, d, { to, v, at, type, lp });
const sw = (d, a, b, v = .3, at = 0, q = 1.6) => nz(d, { v, hz: a, to: b, q, swell: 1, at });
const cr = (d, a, b, v = .35, at = 0) => nz(d, { v, hz: a, to: b, q: 1.2, sh: 1.5, at });
const air = (d, hz = 1200, v = .25, at = 0) => nz(d, { v, hz, type: "lowpass", q: .7, swell: 1, at, rev: .2 });
const rep = (times, gap, fn) => { for (let i = 0; i < times; i++) fn(i * gap, i); };
// ---- more materials: plucked string, steel tongue, membrane drum, electric piano, singing bowl ----
function pluck(f, at = 0, v = .18, d = .6, bright = .5) {
  if (HALF) return;
  v *= hu(.08); at = jt(at);
  const sr = ctx.sampleRate, fr = f * R * hu(.003), n = Math.floor(sr * d), Nn = Math.max(2, Math.round(sr / fr));
  const b = ctx.createBuffer(1, n, sr), o = b.getChannelData(0), ring = new Float32Array(Nn);
  let lp = 0; for (let i = 0; i < Nn; i++) { lp += ((Math.random() * 2 - 1) - lp) * bright; ring[i] = lp; }
  const norm = 1 / Math.max(.05, Math.sqrt(bright / (2 - bright)) * .577);
  for (let i = 0, k = 0; i < n; i++) { const a = ring[k], c = ring[(k + 1) % Nn]; ring[k] = (a + c) * .4985; o[i] = a * norm; k = (k + 1) % Nn; }
  const t = T0 + at, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b;
  g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + d * .7, d * .08);
  s.connect(g); route(g, .2, fr < 300); s.start(t);
}
const steel = (f, at = 0, v = .1, d = .8) => { modal(f, [[1,1,1],[2.756,.4,.5],[5.404,.15,.25],[8.933,.05,.12]], { v: v * 1.2, at, d, rev: .28, vel: v / .1 }); strike(Math.min(f * 3, 8000), v * .2, at); };
const drum = (f, at = 0, v = .2, d = .2) => { modal(f, [[1,1,1],[1.593,.45,.6],[2.136,.28,.45],[2.296,.22,.35],[2.653,.12,.25]], { v, at, d, rev: .1, vel: v / .2 }); nz(.03, { v: v * .5, hz: f * 2, type: "lowpass", q: .7, at, sh: 4, rev: 0 }); };
const ep = (f, at = 0, v = .14, d = .8) => { modal(f, [[1,1,1],[2,.14,.5],[3,.05,.3]], { v, at, d, rev: .22, vel: v / .14 }); tone(f * 7, .03, { v: v * .07, at, rev: 0 }); };
const bowl = (f, at = 0, v = .07, d = 3) => modal(f, [[1,1,1],[1.004,.6,.95],[2.71,.45,.7],[2.716,.3,.6],[5.15,.2,.45],[8.2,.07,.3]], { v, at, d, rev: .45 });
// ---- seamless loop layers ----
// Each layer lasts two cycles and fades in and out on a window curve; consecutive layers overlap by half.
// Tones use a sin² window (amplitudes sum to one, pitches are snapped so layers stay in phase);
// noise uses a sin window (powers sum to one). HALF is set for the first cycle to start at full level.
function winCurve(peak, pow, half) {
  const n = 512, c = new Float32Array(half ? n / 2 : n);
  for (let i = 0; i < c.length; i++) { const x = half ? .5 + i / (n - 1) : i / (n - 1); c[i] = peak * Math.pow(Math.sin(Math.PI * x), pow); }
  if (half) for (let i = 0; i < 12; i++) c[i] *= i / 12;
  return c;
}
function lfoGain(target, t, len, rate, depth) {
  const a = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
  a.gain.value = 1 - depth / 2; l.frequency.value = rate; lg.gain.value = depth / 2;
  l.connect(lg); lg.connect(a.gain); target.connect(a); l.start(t); l.stop(t + len + .05); return a;
}
function nbed(L, o = {}) {
  L = LOOPL || L;
  const { v = .1, hz = 800, type = "lowpass", q = .7, to, lfo, am, rev = .15 } = o;
  const t = T0, len = HALF ? L : 2 * L, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf(); s.loop = true; s.playbackRate.value = .97 + Math.random() * .06; fl.type = type; fl.Q.value = q;
  const f0 = HALF && to ? Math.sqrt(hz * to) : hz;
  fl.frequency.setValueAtTime(f0 * R, t); if (to) fl.frequency.exponentialRampToValueAtTime(to * R, t + len);
  if (lfo) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = lfo.rate; lg.gain.value = hz * lfo.depth; l.connect(lg); lg.connect(fl.frequency); l.start(t, HALF ? 0 : 0); l.stop(t + len + .05); }
  g.gain.setValueCurveAtTime(winCurve(v, 1, HALF), t, len);
  s.connect(fl); fl.connect(g); route(am ? lfoGain(g, t, len, am.rate, am.depth) : g, rev, false);
  s.start(t, Math.random() * 1.5); s.stop(t + len + .05);
}
function tbed(fs, L, o = {}) {
  L = LOOPL || L;
  const { v = .04, type = "sine", lp = 3000, trem, vib, rev = .3 } = o;
  const t = T0, len = HALF ? L : 2 * L, g = ctx.createGain(), fl = ctx.createBiquadFilter();
  fl.type = "lowpass"; fl.frequency.value = lp; fl.connect(g); g.gain.setValueCurveAtTime(winCurve(v, 2, HALF), t, len);
  // with HALF, oscillators start one cycle "late" in phase terms, which is fine because f·L is a whole number
  fs.forEach(f0 => [[1, type, 1], [1.003, "sine", .5]].forEach(([m, ty, amp]) => {
    const f = Math.max(1, Math.round(f0 * R * m * L)) / L, os = ctx.createOscillator(), og = ctx.createGain();
    os.type = ty; os.frequency.value = f; og.gain.value = amp;
    if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vib.rate; lg.gain.value = vib.depth * m; l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + len + .05); }
    os.connect(og); og.connect(fl); os.start(t); os.stop(t + len + .05);
  }));
  route(trem ? lfoGain(g, t, len, trem.rate, trem.depth) : g, rev, false);
}
// ---- AI textures: breathing orbs, soft pads, voice blips, sparkles, data chatter, risers ----
function orb(f, d, { v = .12, rate = 5, depth = .6, at = 0, rev = .3, type = "sine" } = {}) {
  if (HALF) return;
  v *= hu(.08); at = jt(at);
  const t = T0 + at, o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
  o.type = type; o.frequency.value = f * R * hu(.003); env(g, t, v, Math.min(.08, d * .3), d);
  l.frequency.value = rate * hu(.1); lg.gain.value = v * depth; l.connect(lg); lg.connect(g.gain);
  o.connect(g); route(g, rev, false); o.start(t); l.start(t); o.stop(t + d + .1); l.stop(t + d + .1);
}
function vox(f, d, { from = 500, to = 1800, v = .08, at = 0, q = 6, rev = .15 } = {}) {
  if (HALF) return;
  v *= hu(.08); at = jt(at);
  const t = T0 + at, o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = "sawtooth"; o.frequency.setValueAtTime(f * R, t);
  fl.type = "bandpass"; fl.Q.value = q; fl.frequency.setValueAtTime(from * hu(.05), t); fl.frequency.exponentialRampToValueAtTime(to * hu(.05), t + d);
  env(g, t, v, .01, d); o.connect(fl); fl.connect(g); route(g, rev, false); o.start(t); o.stop(t + d + .05);
}
const pad = (ns, { v = .05, at = 0, a = .12, d = .9, lp = 2200, rev = .35 } = {}) => ns.split(" ").forEach(n => { const f = N(n); [[1, "triangle"], [1.004, "sine"], [.996, "sine"]].forEach(([m, ty]) => tone(f * m, d, { type: ty, v, at, a, lp, rev })); });
const grains = (n, span, { hz = 5000, spread = 3000, v = .1, at = 0, fade = 1 } = {}) => { for (let i = 0; i < n; i++) { const u = Math.random(); nz(.006, { v: v * (fade ? 1 - i / (n * 1.3) : .6 + .4 * u), hz: hz + u * spread, q: 3, at: at + i / n * span + u * span / n * .5, sh: 7, rev: .1 }); } };
const PENT = [0, 2, 4, 7, 9, 12];
const sparkle = (n, span, { root = "E7", v = .035, at = 0 } = {}) => { const f0 = N(root); for (let i = 0; i < n; i++) glass(f0 * Math.pow(2, PENT[Math.floor(Math.random() * PENT.length)] / 12), at + i * span / n + Math.random() * .01, v, .4); };
const chatter = (n, gap, { root = "A5", v = .05, at = 0, type = "square", lp = 2500 } = {}) => { const sc = [0, 3, 5, 7, 10, 12, 15], f0 = N(root); for (let i = 0; i < n; i++) tone(f0 * Math.pow(2, sc[Math.floor(Math.random() * sc.length)] / 12), gap * .7, { type, v, at: at + i * gap, lp, rev: .08 }); };
const riser = (d, { from = 200, to = 1600, v = .12, at = 0 } = {}) => { air(d, 1500, v * 1.2, at); gl(from, to, d, v * .6, at, "sine", 3000); };
const sq = (f, at = 0, v = .06, d = .1) => tone(f, d, { type: "square", v, at, lp: 2600, rev: .08 });
const saw = (f, at = 0, v = .05, d = .15) => tone(f, d, { type: "sawtooth", v, at, lp: 1800, rev: .12 });

// ---- sounds: each has a measured loudness gain and a play(x, out, time, pitchRatio) ----
const library = {}, SOUNDS = {};
function addSounds(rows, gains) {
  for (const c in rows) {
    library[c] = rows[c];
    for (const s of rows[c]) {
      const key = c + "." + s[0], fn = s[5];
      SOUNDS[key] = { gain: gains[key] || 1, loop: s[6] || 0, play: (x, o, t, r) => { VO = o; T0 = t; R = r; LOOPL = s[6] || 0; try { fn(); } finally { LOOPL = 0; } } };
    }
  }
}
// for code outside this file that schedules layers itself (playKey): one gain into the chain, fresh voice state
function begin(gain, pitch) {
  const x = ready(), g = x.createGain(); g.gain.value = gain; g.connect(master.input);
  VO = g; T0 = x.currentTime + 0.005; R = pitch; vi = 0; base = 0; elev = 0;
  return x;
}
const setForce = v => { force = v; };
// offline rendering: use this context (an OfflineAudioContext) instead of a live one
function renderInto(x) { ctx = x; master = chain(x); }
// the post-limiter volume node, for pre-rendered previews that are already mastered
function output() { const x = ready(); return { ctx: x, node: master.vol }; }

// ---- player ----
function voice(key, { pitch = 1, pan = null } = {}) {
  const s = SOUNDS[key]; if (!s) return null;
  const x = ready(), g = x.createGain(); g.gain.value = s.gain; g.connect(master.input);
  vi = 0; base = (Math.random() * 2 - 1) * 0.25 * settings.width; elev = key.startsWith("notification.") ? 0.35 : 0; force = pan;
  try { s.play(x, g, x.currentTime + 0.005, settings.pitch * pitch); } finally { force = null; }
  return pitch;
}
function playSound(key, pan = null) {
  const j = settings.randomPitch ? 1 + (Math.random() * 2 - 1) * settings.variation : 1;
  const r = voice(key, { pitch: j, pan });
  return r === null ? null : Math.round(1200 * Math.log2(j));
}
function playSynth(spec = {}) {
  const { kind = "mar", freq = 523.25, dur = 0.35, level = 0.22, bright = 0.5, to, type = "sine", q = 1.4, pan = null, gain = 2.2 } = spec;
  begin(gain, settings.pitch);
  setForce(pan);
  try {
    if (kind === "mar") mar(freq, 0, level, dur);
    else if (kind === "wood") wood(freq, 0, level, dur);
    else if (kind === "glass") glass(freq, 0, level * 0.65, dur);
    else if (kind === "bell") bell(freq, 0, level * 0.7, dur);
    else if (kind === "kal") kal(freq, 0, level, dur);
    else if (kind === "pluck") pluck(freq, 0, level, dur, bright);
    else if (kind === "steel") steel(freq, 0, level * 0.55, dur);
    else if (kind === "drum") drum(freq, 0, level, dur);
    else if (kind === "ep") ep(freq, 0, level * 0.75, dur);
    else if (kind === "bowl") bowl(freq, 0, level * 0.45, Math.max(0.8, dur));
    else if (kind === "tick") tick(0, level, freq);
    else if (kind === "thump") thump(0, level * 1.4, freq);
    else if (kind === "tone") tone(freq, dur, { type, v: level, to, lp: 1500 + bright * 8500 });
    else if (kind === "nz") nz(dur, { v: level, hz: freq, to, type: type === "sine" ? "bandpass" : type, q, swell: 1 });
    else if (kind === "orb") orb(freq, dur, { v: level * 0.7, rate: 4 + bright * 8 });
    else if (kind === "vox") vox(freq, dur, { v: level * 0.5, from: 450, to: 900 + bright * 1600, q: 5 });
    else if (kind === "sparkle") sparkle(5, dur, { root: "E6", v: level * 0.22 });
    else if (kind === "riser") riser(dur, { from: Math.max(120, freq * 0.4), to: Math.max(400, freq * 2), v: level * 0.6 });
  } finally {
    setForce(null);
  }
}
// loops: each running loop is a stop function, so code loops and preview loops stop the same way
const loops = new Map(); let loopN = 0;
const addLoop = stop => { loops.set(++loopN, stop); return loopN; };
// schedule one cycle ahead at a time, with fresh variation every cycle, until stopped
function playLoop(key) {
  const s = SOUNDS[key]; if (!s || !s.loop) return null;
  const x = ready(), bus = x.createGain(); bus.gain.value = s.gain; bus.connect(master.input);
  let next = x.currentTime + .05; const r = settings.pitch;
  // the first cycle plays only the second half of each bed layer, so the loop starts at full level
  const cycle = (t, half) => { vi = 0; base = 0; elev = 0; force = null; HALF = half; try { s.play(x, bus, t, r); } finally { HALF = false; } };
  cycle(next, true);
  const pump = () => { while (next < x.currentTime + .5) { cycle(next, false); next += s.loop; } };
  pump(); const iv = setInterval(pump, 120);
  return addLoop(() => {
    clearInterval(iv);
    bus.gain.setTargetAtTime(0, x.currentTime, .08); setTimeout(() => { try { bus.disconnect(); } catch (e) {} }, 2000);
  });
}
function stopLoop(id) { const stop = loops.get(id); if (!stop) return; loops.delete(id); stop(); }
const stopAllLoops = () => [...loops.keys()].forEach(stopLoop);
function testSpatial() {
  const x = ready(), g = x.createGain(); g.gain.value = 1.4; g.connect(master.input);
  VO = g; T0 = x.currentTime + 0.005; R = settings.pitch; elev = 0;
  const fw = Math.max(settings.width, 0.6);
  force = -fw; mar(784, 0, .22, .35);
  force = fw; mar(784, .45, .22, .35);
  force = null;
}

// ---- keyboard strikes: a tiny impulse rings a bank of tuned resonators (keycap, plate, case) ----
let IMP = null;
function impulseBuf() {
  if (IMP && IMP.sampleRate === ctx.sampleRate) return IMP;
  const n = Math.floor(ctx.sampleRate * .004); IMP = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = IMP.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5);
  return IMP;
}
function strikeBank(at, modes, { level = 1, fmul = 1, qmul = 1, damp = 8000, hard = 1, jit = .03, rev = .04 }) {
  if (HALF) return;
  const t = T0 + at, src = ctx.createBufferSource(), sum = ctx.createGain(), lp = ctx.createBiquadFilter();
  src.buffer = impulseBuf(); src.playbackRate.value = hard;
  lp.type = "lowpass"; lp.frequency.value = Math.min(damp, ctx.sampleRate * .45); lp.Q.value = .5;
  sum.gain.value = level; sum.connect(lp);
  for (const [f, q, g] of modes) {
    const bp = ctx.createBiquadFilter(), gg = ctx.createGain(), fr = f * fmul * R * (1 + (Math.random() * 2 - 1) * jit);
    if (fr > ctx.sampleRate * .45) continue;
    bp.type = "bandpass"; bp.frequency.value = fr; bp.Q.value = q * qmul;
    gg.gain.value = g * (1 + (Math.random() * 2 - 1) * .15) * Math.sqrt(q * qmul) * 1.4;
    src.connect(bp); bp.connect(gg); gg.connect(sum);
  }
  const dry = ctx.createGain(); dry.gain.value = .05 * level; src.connect(dry); dry.connect(lp);
  route(lp, rev, false); src.start(t); src.stop(t + .01);
}

export {
  settings, library, SOUNDS, addSounds, begin, setForce, renderInto, output, addLoop,
  playSound, playSynth, playLoop, stopLoop, stopAllLoops, testSpatial, nbed, tbed, strikeBank,
  hu, jt, noiseBuf, env, tone, nz, modal, strike, mar, wood, glass, bell, kal, tick, thump, tri, th, tk, NT, N, sn, tr2, S, Ch, gl, sw, cr, air, rep, pluck, steel, drum, ep, bowl, orb, vox, pad, grains, PENT, sparkle, chatter, riser, sq, saw
};
