// D:/Personal Files/Projects/WebApps/tonal-ui-sounds/web/src/lib/engine-core.js
const settings = {
	volume: .8,
	pitch: 1,
	randomPitch: true,
	variation: .04,
	humanize: true,
	spatial: "3d",
	width: .7,
	space: .5,
	muted: false,
	onVoice: null
};
const hu = (a) => settings.humanize ? 1 + (Math.random() * 2 - 1) * a : 1;
const jt = (at) => settings.humanize && at > 0 ? Math.max(0, at + (Math.random() - .5) * .008) : at;
let ctx = null;
let master = null;
let VO = null;
let T0 = 0;
let R = 1;
let vi = 0;
let base = 0;
let elev = 0;
let force = null;
let NB = null;
function noiseBuf() {
	if (NB && NB.sampleRate === ctx.sampleRate) return NB;
	const n = ctx.sampleRate * 2;
	NB = ctx.createBuffer(1, n, ctx.sampleRate);
	const d = NB.getChannelData(0);
	let b0 = 0, b1 = 0, b2 = 0, sum = 0;
	for (let i = 0; i < n; i++) {
		const w = Math.random() * 2 - 1;
		b0 = .99765 * b0 + w * .099046;
		b1 = .963 * b1 + w * .2965164;
		b2 = .57 * b2 + w * 1.0526913;
		d[i] = w * .35 + (b0 + b1 + b2 + w * .1848) * .13;
		sum += d[i] * d[i];
	}
	const k = .5 / Math.sqrt(sum / n);
	for (let i = 0; i < n; i++) d[i] *= k;
	return NB;
}
function chain(x) {
	const input = x.createGain(), verbIn = x.createGain(), bus = x.createGain();
	let n = input;
	[
		[
			"lowshelf",
			180,
			2.5
		],
		[
			"peaking",
			420,
			-1.5,
			.9
		],
		[
			"highshelf",
			6e3,
			-4
		],
		[
			"lowpass",
			12e3,
			0,
			.5
		]
	].forEach(([type, f, g, q]) => {
		const b = x.createBiquadFilter();
		b.type = type;
		b.frequency.value = f;
		b.gain.value = g;
		if (q) b.Q.value = q;
		n.connect(b);
		n = b;
	});
	const sat = x.createWaveShaper(), cv = /* @__PURE__ */ new Float32Array(2048);
	for (let i = 0; i < 2048; i++) {
		const v = i / 2047 * 2 - 1;
		cv[i] = Math.tanh(v * 1.4) / Math.tanh(1.4);
	}
	sat.curve = cv;
	sat.oversample = "2x";
	n.connect(sat);
	sat.connect(bus);
	const er = [];
	[[
		.013,
		-.6,
		.16
	], [
		.021,
		.6,
		.12
	]].forEach(([d, p, g]) => {
		const dl = x.createDelay(.05), f = x.createBiquadFilter(), gg = x.createGain(), pn = x.createStereoPanner();
		dl.delayTime.value = d;
		f.type = "lowpass";
		f.frequency.value = 3e3;
		gg.gain.value = g;
		gg._b = g;
		pn.pan.value = p;
		sat.connect(dl);
		dl.connect(f);
		f.connect(gg);
		gg.connect(pn);
		pn.connect(bus);
		er.push(gg);
	});
	const sr = x.sampleRate, len = Math.floor(sr * 1.3), ir = x.createBuffer(2, len, sr);
	for (let ch = 0; ch < 2; ch++) {
		const d = ir.getChannelData(ch);
		let lp = 0, e = 0;
		for (let i = 0; i < len; i++) {
			const p = i / len, c = .45 * Math.pow(1 - p, 2) + .03;
			lp += (Math.random() * 2 - 1 - lp) * c;
			d[i] = lp / Math.sqrt(c / (2 - c)) * Math.pow(1 - p, 3.2) * (i < sr * .012 ? i / (sr * .012) : 1);
			e += d[i] * d[i];
		}
		const k = 1 / Math.sqrt(e);
		for (let i = 0; i < len; i++) d[i] *= k;
	}
	const verb = x.createConvolver();
	verb.normalize = false;
	verb.buffer = ir;
	const hp = x.createBiquadFilter(), dark = x.createBiquadFilter(), pre = x.createDelay(.05), wet = x.createGain();
	hp.type = "highpass";
	hp.frequency.value = 250;
	dark.type = "lowpass";
	dark.frequency.value = 3e3;
	pre.delayTime.value = .01;
	verbIn.connect(hp);
	hp.connect(dark);
	dark.connect(pre);
	pre.connect(verb);
	verb.connect(wet);
	wet.connect(bus);
	const comp = x.createDynamicsCompressor();
	comp.threshold.value = -20;
	comp.ratio.value = 3;
	comp.knee.value = 6;
	comp.attack.value = .003;
	comp.release.value = .15;
	const lim = x.createDynamicsCompressor();
	lim.threshold.value = -2;
	lim.ratio.value = 20;
	lim.knee.value = 0;
	lim.attack.value = .001;
	lim.release.value = .08;
	const vol = x.createGain();
	bus.connect(comp);
	comp.connect(lim);
	lim.connect(vol);
	vol.connect(x.destination);
	return {
		input,
		verbIn,
		wet,
		vol,
		er
	};
}
function ready() {
	if (!ctx) {
		ctx = new (window.AudioContext || window.webkitAudioContext)();
		if (settings.__dry) {
			const g = ctx.createGain();
			g.connect(ctx.destination);
			master = {
				input: g,
				verbIn: ctx.createGain(),
				wet: ctx.createGain(),
				vol: ctx.createGain(),
				er: []
			};
		} else master = chain(ctx);
	}
	if (ctx.state === "suspended" && !(typeof OfflineAudioContext !== "undefined" && ctx instanceof OfflineAudioContext)) ctx.resume();
	master.vol.gain.value = settings.muted ? 0 : settings.volume;
	master.wet.gain.value = .6 * settings.space;
	master.er.forEach((g) => g.gain.value = g._b * Math.min(1, settings.space * 2) * (settings.spatial === "off" ? .5 : 1));
	return ctx;
}
function route(n, rev, low) {
	const w = settings.width, mode = settings.spatial;
	let p = 0;
	if (mode !== "off") {
		if (force !== null) p = Math.max(-1, Math.min(1, low ? force * .5 : force));
		else if (low) p = base * .3;
		else {
			const o = [
				0,
				-.55,
				.55,
				-.3,
				.3,
				-.8,
				.8,
				-.15,
				.15
			][vi % 9];
			vi++;
			p = Math.max(-1, Math.min(1, base + o * w));
		}
	}
	let out = n;
	if (mode === "3d") {
		const pn = ctx.createPanner();
		pn.panningModel = "HRTF";
		pn.distanceModel = "inverse";
		pn.refDistance = 1;
		const az = p * Math.PI / 2 * .95, x = Math.sin(az), z = -Math.cos(az), y = low ? 0 : elev;
		if (pn.positionX) {
			pn.positionX.value = x;
			pn.positionY.value = y;
			pn.positionZ.value = z;
		} else pn.setPosition(x, y, z);
		n.connect(pn);
		out = pn;
	} else if (mode === "stereo") {
		const sp = ctx.createStereoPanner();
		sp.pan.value = p;
		n.connect(sp);
		out = sp;
	}
	out.connect(VO);
	if (rev) {
		const s = ctx.createGain();
		s.gain.value = rev * 1.6;
		n.connect(s);
		s.connect(master.verbIn);
	}
	if (settings.onVoice) settings.onVoice(p, low, elev > 0);
}
function env(g, t, p, a, d) {
	g.gain.setValueAtTime(0, t);
	g.gain.linearRampToValueAtTime(Math.max(p, 2e-4), t + a);
	g.gain.exponentialRampToValueAtTime(1e-4, t + a + d);
}
function tone(f, d, o = {}) {
	let { type = "sine", v = .25, to, at = 0, a = .003, lp = 8e3, rev = .12 } = o;
	v *= hu(.08);
	lp *= hu(.1);
	at = jt(at);
	const t = T0 + at, k = R * hu(.003), os = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
	os.type = type;
	os.frequency.setValueAtTime(f * k, t);
	if (to) os.frequency.exponentialRampToValueAtTime(to * k, t + a + d);
	fl.type = "lowpass";
	fl.frequency.value = Math.min(lp, ctx.sampleRate * .45);
	env(g, t, v, a, d);
	os.connect(fl);
	fl.connect(g);
	route(g, rev, f < 300 && (!to || to < 300));
	os.start(t);
	os.stop(t + a + d + .05);
}
function nz(d, o = {}) {
	let { v = .3, hz = 3e3, to, type = "bandpass", q = 1, at = 0, swell = 0, sh = 3, rev = .08 } = o;
	v *= hu(.1);
	hz *= hu(.06);
	d *= hu(.06);
	at = jt(at);
	const t = T0 + at, ny = ctx.sampleRate * .45, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
	s.buffer = noiseBuf();
	fl.type = type;
	fl.Q.value = q;
	fl.frequency.setValueAtTime(Math.min(hz * R, ny), t);
	if (to) fl.frequency.exponentialRampToValueAtTime(Math.min(to * R, ny), t + d);
	let end;
	if (swell) {
		g.gain.setValueAtTime(1e-4, t);
		g.gain.exponentialRampToValueAtTime(Math.max(v, 2e-4), t + d * .45);
		g.gain.exponentialRampToValueAtTime(1e-4, t + d);
		end = t + d + .02;
	} else {
		const tc = d / (sh + .5);
		g.gain.setValueAtTime(0, t);
		g.gain.linearRampToValueAtTime(v, t + 8e-4);
		g.gain.setTargetAtTime(0, t + 8e-4, tc);
		end = t + tc * 6 + .01;
	}
	s.connect(fl);
	fl.connect(g);
	route(g, rev, false);
	s.start(t, Math.random() * 1.5);
	s.stop(end);
}
function modal(f, parts, { v = .2, at = 0, d = .3, rev = .15, vel = 1 } = {}) {
	v *= hu(.08);
	at = jt(at);
	const t = T0 + at, k = R * hu(.003), g = ctx.createGain();
	g.gain.value = v;
	route(g, rev, false);
	parts.forEach(([m, amp, ds], i) => {
		const fr = f * k * m * (i ? hu(.002) : 1);
		if (fr > ctx.sampleRate * .45) return;
		const o = ctx.createOscillator(), e = ctx.createGain(), dd = d * ds * hu(.05);
		o.frequency.value = fr;
		env(e, t, amp * (m > 1 ? Math.pow(vel, .6) : 1), .0012, dd);
		o.connect(e);
		e.connect(g);
		o.start(t);
		o.stop(t + dd + .05);
	});
}
const strike = (hz, v, at) => nz(.005, {
	v,
	hz,
	q: .9,
	at,
	sh: 7,
	rev: 0
});
const mar = (f, at = 0, v = .22, d = .3) => {
	modal(f, [
		[
			1,
			1,
			1
		],
		[
			3.98,
			.24,
			.3
		],
		[
			9.9,
			.06,
			.1
		]
	], {
		v: v * 1.1,
		at,
		d,
		rev: .18,
		vel: v / .2
	});
	strike(Math.min(f * 2, 5e3), v * .25, at);
};
const wood = (f, at = 0, v = .24, d = .12) => {
	modal(f, [
		[
			1,
			1,
			1
		],
		[
			2.6,
			.32,
			.45
		],
		[
			4.3,
			.12,
			.22
		],
		[
			6.8,
			.05,
			.1
		]
	], {
		v,
		at,
		d,
		rev: .1,
		vel: v / .2
	});
	strike(f * 3, v * .3, at);
};
const glass = (f, at = 0, v = .12, d = 1.2) => {
	modal(f, [
		[
			1,
			1,
			1
		],
		[
			2.41,
			.35,
			.6
		],
		[
			4.33,
			.16,
			.35
		],
		[
			6.94,
			.07,
			.2
		]
	], {
		v: v * 1.2,
		at,
		d,
		rev: .35,
		vel: v / .1
	});
	strike(Math.min(f * 4, 9e3), v * .15, at);
};
const bell = (f, at = 0, v = .14, d = .9) => {
	modal(f, [
		[
			.5,
			.3,
			1.5
		],
		[
			1,
			1,
			1
		],
		[
			1.0035,
			.45,
			.9
		],
		[
			1.19,
			.38,
			.8
		],
		[
			1.5,
			.26,
			.65
		],
		[
			2,
			.34,
			.5
		],
		[
			2.74,
			.13,
			.3
		]
	], {
		v: v * .9,
		at,
		d,
		rev: .3,
		vel: v / .12
	});
	strike(Math.min(f * 3, 8e3), v * .2, at);
};
const kal = (f, at = 0, v = .2, d = .5) => {
	modal(f, [
		[
			1,
			1,
			1
		],
		[
			5.4,
			.16,
			.18
		],
		[
			13.2,
			.04,
			.06
		]
	], {
		v: v * 1.1,
		at,
		d,
		rev: .25,
		vel: v / .18
	});
	nz(.012, {
		v: v * .25,
		hz: 900,
		type: "lowpass",
		q: .7,
		at,
		sh: 5,
		rev: 0
	});
};
const tick = (at = 0, v = .25, hz = 4500) => {
	nz(.016, {
		v,
		hz,
		q: 1.4,
		at,
		sh: 6,
		rev: 0
	});
	const tf = Math.max(280, Math.min(2e3, hz * .45));
	tone(tf * 1.15, .026, {
		to: tf,
		v: v * .25,
		at,
		a: .0015,
		rev: 0
	});
};
const thump = (at = 0, v = .45, f = 180) => tone(f, .07, {
	to: f * .5,
	v,
	at,
	rev: 0
});
const th = thump;
const tk = tick;
const NT = {
	C: -9,
	D: -7,
	E: -5,
	F: -4,
	G: -2,
	A: 0,
	B: 2
};
const N = (n) => {
	const x = /^([A-G])([#b]?)(\d)$/.exec(n);
	return 440 * Math.pow(2, (NT[x[1]] + (x[2] === "#" ? 1 : x[2] === "b" ? -1 : 0) + (x[3] - 4) * 12) / 12);
};
const sn = (f, at = 0, v = .18, d = .25) => tone(f, d, {
	v,
	at,
	rev: .15
});
const tr2 = (f, at = 0, v = .16, d = .2) => tone(f, d, {
	type: "triangle",
	v,
	at,
	lp: 3e3,
	rev: .12
});
const gl = (f, to, d, v = .2, at = 0, type = "sine", lp = 3e3) => tone(f, d, {
	to,
	v,
	at,
	type,
	lp
});
const sw = (d, a, b, v = .3, at = 0, q = 1.6) => nz(d, {
	v,
	hz: a,
	to: b,
	q,
	swell: 1,
	at
});
const air = (d, hz = 1200, v = .25, at = 0) => nz(d, {
	v,
	hz,
	type: "lowpass",
	q: .7,
	swell: 1,
	at,
	rev: .2
});
function pluck(f, at = 0, v = .18, d = .6, bright = .5) {
	v *= hu(.08);
	at = jt(at);
	const sr = ctx.sampleRate, fr = f * R * hu(.003), n = Math.floor(sr * d), Nn = Math.max(2, Math.round(sr / fr));
	const b = ctx.createBuffer(1, n, sr), o = b.getChannelData(0), ring = new Float32Array(Nn);
	let lp = 0;
	for (let i = 0; i < Nn; i++) {
		lp += (Math.random() * 2 - 1 - lp) * bright;
		ring[i] = lp;
	}
	const norm = 1 / Math.max(.05, Math.sqrt(bright / (2 - bright)) * .577);
	for (let i = 0, k = 0; i < n; i++) {
		const a = ring[k], c = ring[(k + 1) % Nn];
		ring[k] = (a + c) * .4985;
		o[i] = a * norm;
		k = (k + 1) % Nn;
	}
	const t = T0 + at, s = ctx.createBufferSource(), g = ctx.createGain();
	s.buffer = b;
	g.gain.setValueAtTime(v, t);
	g.gain.setTargetAtTime(0, t + d * .7, d * .08);
	s.connect(g);
	route(g, .2, fr < 300);
	s.start(t);
}
const steel = (f, at = 0, v = .1, d = .8) => {
	modal(f, [
		[
			1,
			1,
			1
		],
		[
			2.756,
			.4,
			.5
		],
		[
			5.404,
			.15,
			.25
		],
		[
			8.933,
			.05,
			.12
		]
	], {
		v: v * 1.2,
		at,
		d,
		rev: .28,
		vel: v / .1
	});
	strike(Math.min(f * 3, 8e3), v * .2, at);
};
const drum = (f, at = 0, v = .2, d = .2) => {
	modal(f, [
		[
			1,
			1,
			1
		],
		[
			1.593,
			.45,
			.6
		],
		[
			2.136,
			.28,
			.45
		],
		[
			2.296,
			.22,
			.35
		],
		[
			2.653,
			.12,
			.25
		]
	], {
		v,
		at,
		d,
		rev: .1,
		vel: v / .2
	});
	nz(.03, {
		v: v * .5,
		hz: f * 2,
		type: "lowpass",
		q: .7,
		at,
		sh: 4,
		rev: 0
	});
};
const ep = (f, at = 0, v = .14, d = .8) => {
	modal(f, [
		[
			1,
			1,
			1
		],
		[
			2,
			.14,
			.5
		],
		[
			3,
			.05,
			.3
		]
	], {
		v,
		at,
		d,
		rev: .22,
		vel: v / .14
	});
	tone(f * 7, .03, {
		v: v * .07,
		at,
		rev: 0
	});
};
const bowl = (f, at = 0, v = .07, d = 3) => modal(f, [
	[
		1,
		1,
		1
	],
	[
		1.004,
		.6,
		.95
	],
	[
		2.71,
		.45,
		.7
	],
	[
		2.716,
		.3,
		.6
	],
	[
		5.15,
		.2,
		.45
	],
	[
		8.2,
		.07,
		.3
	]
], {
	v,
	at,
	d,
	rev: .45
});
function orb(f, d, { v = .12, rate = 5, depth = .6, at = 0, rev = .3, type = "sine" } = {}) {
	v *= hu(.08);
	at = jt(at);
	const t = T0 + at, o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
	o.type = type;
	o.frequency.value = f * R * hu(.003);
	env(g, t, v, Math.min(.08, d * .3), d);
	l.frequency.value = rate * hu(.1);
	lg.gain.value = v * depth;
	l.connect(lg);
	lg.connect(g.gain);
	o.connect(g);
	route(g, rev, false);
	o.start(t);
	l.start(t);
	o.stop(t + d + .1);
	l.stop(t + d + .1);
}
function vox(f, d, { from = 500, to = 1800, v = .08, at = 0, q = 6, rev = .15 } = {}) {
	v *= hu(.08);
	at = jt(at);
	const t = T0 + at, o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
	o.type = "sawtooth";
	o.frequency.setValueAtTime(f * R, t);
	fl.type = "bandpass";
	fl.Q.value = q;
	fl.frequency.setValueAtTime(from * hu(.05), t);
	fl.frequency.exponentialRampToValueAtTime(to * hu(.05), t + d);
	env(g, t, v, .01, d);
	o.connect(fl);
	fl.connect(g);
	route(g, rev, false);
	o.start(t);
	o.stop(t + d + .05);
}
const grains = (n, span, { hz = 5e3, spread = 3e3, v = .1, at = 0, fade = 1 } = {}) => {
	for (let i = 0; i < n; i++) {
		const u = Math.random();
		nz(.006, {
			v: v * (fade ? 1 - i / (n * 1.3) : .6 + .4 * u),
			hz: hz + u * spread,
			q: 3,
			at: at + i / n * span + u * span / n * .5,
			sh: 7,
			rev: .1
		});
	}
};
const PENT = [
	0,
	2,
	4,
	7,
	9,
	12
];
const sparkle = (n, span, { root = "E7", v = .035, at = 0 } = {}) => {
	const f0 = N(root);
	for (let i = 0; i < n; i++) glass(f0 * Math.pow(2, PENT[Math.floor(Math.random() * PENT.length)] / 12), at + i * span / n + Math.random() * .01, v, .4);
};
const chatter = (n, gap, { root = "A5", v = .05, at = 0, type = "square", lp = 2500 } = {}) => {
	const sc = [
		0,
		3,
		5,
		7,
		10,
		12,
		15
	], f0 = N(root);
	for (let i = 0; i < n; i++) tone(f0 * Math.pow(2, sc[Math.floor(Math.random() * sc.length)] / 12), gap * .7, {
		type,
		v,
		at: at + i * gap,
		lp,
		rev: .08
	});
};
const sq = (f, at = 0, v = .06, d = .1) => tone(f, d, {
	type: "square",
	v,
	at,
	lp: 2600,
	rev: .08
});
const saw = (f, at = 0, v = .05, d = .15) => tone(f, d, {
	type: "sawtooth",
	v,
	at,
	lp: 1800,
	rev: .12
});
const library = {};
const SOUNDS = {};
function addSounds(rows, gains) {
	for (const c in rows) {
		library[c] = rows[c];
		for (const s of rows[c]) {
			const key = c + "." + s[0], fn = s[5];
			SOUNDS[key] = {
				gain: gains[key] || 1,
				loop: s[6] || 0,
				play: (x, o, t, r) => {
					VO = o;
					T0 = t;
					R = r;
					s[6];
					try {
						fn();
					} finally {}
				}
			};
		}
	}
}
function begin(gain, pitch) {
	const x = ready(), g = x.createGain();
	g.gain.value = gain;
	g.connect(master.input);
	VO = g;
	T0 = x.currentTime + .005;
	R = pitch;
	vi = 0;
	base = 0;
	elev = 0;
	return x;
}
const setForce = (v) => {
	force = v;
};
function voice(key, { pitch = 1, pan = null } = {}) {
	const s = SOUNDS[key];
	if (!s) return null;
	const x = ready(), g = x.createGain();
	g.gain.value = s.gain;
	g.connect(master.input);
	vi = 0;
	base = (Math.random() * 2 - 1) * .25 * settings.width;
	elev = key.startsWith("notification.") ? .35 : 0;
	force = pan;
	try {
		s.play(x, g, x.currentTime + .005, settings.pitch * pitch);
	} finally {
		force = null;
	}
	return pitch;
}
function playSound(key, pan = null) {
	const j = settings.randomPitch ? 1 + (Math.random() * 2 - 1) * settings.variation : 1;
	return voice(key, {
		pitch: j,
		pan
	}) === null ? null : Math.round(1200 * Math.log2(j));
}
let IMP = null;
function impulseBuf() {
	if (IMP && IMP.sampleRate === ctx.sampleRate) return IMP;
	const n = Math.floor(ctx.sampleRate * .004);
	IMP = ctx.createBuffer(1, n, ctx.sampleRate);
	const d = IMP.getChannelData(0);
	for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5);
	return IMP;
}
function strikeBank(at, modes, { level = 1, fmul = 1, qmul = 1, damp = 8e3, hard = 1, jit = .03, rev = .04 }) {
	const t = T0 + at, src = ctx.createBufferSource(), sum = ctx.createGain(), lp = ctx.createBiquadFilter();
	src.buffer = impulseBuf();
	src.playbackRate.value = hard;
	lp.type = "lowpass";
	lp.frequency.value = Math.min(damp, ctx.sampleRate * .45);
	lp.Q.value = .5;
	sum.gain.value = level;
	sum.connect(lp);
	for (const [f, q, g] of modes) {
		const bp = ctx.createBiquadFilter(), gg = ctx.createGain(), fr = f * fmul * R * (1 + (Math.random() * 2 - 1) * jit);
		if (fr > ctx.sampleRate * .45) continue;
		bp.type = "bandpass";
		bp.frequency.value = fr;
		bp.Q.value = q * qmul;
		gg.gain.value = g * (1 + (Math.random() * 2 - 1) * .15) * Math.sqrt(q * qmul) * 1.4;
		src.connect(bp);
		bp.connect(gg);
		gg.connect(sum);
	}
	const dry = ctx.createGain();
	dry.gain.value = .05 * level;
	src.connect(dry);
	dry.connect(lp);
	route(lp, rev, false);
	src.start(t);
	src.stop(t + .01);
}
// entry.js
const hash = (s) => {
	let h = 0x811c9dc5;
	for (let i = 0; i < s.length; i++) {
		h ^= s.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return (h >>> 0) % 0x7ffffffe + 1;
};
const rng = (seed) => {
	let s = seed;
	return () => (s = s * 16807 % 0x7fffffff) / 0x7fffffff;
};
const SC = {
	maj: [
		0,
		2,
		4,
		5,
		7,
		9,
		11
	],
	min: [
		0,
		2,
		3,
		5,
		7,
		8,
		10
	],
	pent: [
		0,
		2,
		4,
		7,
		9
	],
	mpent: [
		0,
		3,
		5,
		7,
		10
	],
	dor: [
		0,
		2,
		3,
		5,
		7,
		9,
		10
	],
	lyd: [
		0,
		2,
		4,
		6,
		7,
		9,
		11
	],
	mix: [
		0,
		2,
		4,
		5,
		7,
		9,
		10
	],
	hira: [
		0,
		2,
		3,
		7,
		8
	],
	whole: [
		0,
		2,
		4,
		6,
		8,
		10
	],
	blues: [
		0,
		3,
		5,
		6,
		7,
		10
	]
};
const VC = {
	mar,
	wood,
	glass,
	bell,
	kal,
	steel,
	ep,
	pluck,
	sn,
	tr2,
	drum,
	sq,
	saw,
	bowl
};
const VWORD = {
	mar: "marimba",
	wood: "wood",
	glass: "glass",
	bell: "bell",
	kal: "kalimba",
	steel: "steel",
	ep: "piano",
	pluck: "string",
	sn: "tone",
	tr2: "soft tone",
	drum: "drum",
	sq: "chip",
	saw: "synth",
	bowl: "bowl"
};
const TEX = {
	rain: (at) => grains(10, .4, {
		hz: 2500,
		spread: 3e3,
		v: .05,
		at,
		fade: 0
	}),
	wind: (at) => air(.4, 700, .08, at),
	water: (at) => {
		gl(1200, 2e3, .04, .1, at);
		glass(N("E6"), at + .03, .03, .3);
	},
	chirp: (at) => {
		gl(2500, 3800, .05, .05, at);
		gl(2600, 3900, .05, .04, at + .08);
	},
	purr: (at) => orb(N("A2"), .5, {
		v: .06,
		rate: 25,
		depth: .8,
		at,
		type: "triangle"
	}),
	sleigh: (at) => grains(8, .3, {
		hz: 6e3,
		spread: 3e3,
		v: .12,
		at
	}),
	glitch: (at) => {
		chatter(4, .02, {
			root: "C6",
			v: .03,
			type: "square",
			at
		});
		grains(4, .08, {
			hz: 3e3,
			spread: 5e3,
			v: .08,
			at
		});
	},
	scifi: (at) => vox(N("C3"), .2, {
		from: 400,
		to: 2500,
		v: .04,
		at
	}),
	pop: (at) => gl(300, 900, .05, .12, at),
	whistle: (at) => orb(N("E7"), .25, {
		v: .04,
		rate: 9,
		depth: .3,
		at
	}),
	shutter: (at) => {
		nz(.02, {
			v: .3,
			hz: 3e3,
			q: .8,
			sh: 5,
			at
		});
		th(at, .15, 240);
	}
};
const TUSE = {
	p: "Success or confirmation",
	n: "Error or failure",
	a: "Needs attention",
	t: "Taps and selections",
	s: "Starting something",
	x: "Stopping or closing",
	i: "Neutral update",
	b: "Big moment",
	m: "Movement or change",
	g: "Gentle cue",
	k: "Tiny interaction",
	l: "Ringtone",
	r: "Alarm"
};
const TICON = {
	p: "ti-circle-check",
	n: "ti-circle-x",
	a: "ti-alert-circle",
	t: "ti-hand-click",
	s: "ti-player-play",
	x: "ti-player-stop",
	i: "ti-info-circle",
	b: "ti-sparkles",
	m: "ti-arrows-right-left",
	g: "ti-feather",
	k: "ti-point",
	l: "ti-music",
	r: "ti-alarm"
};
const TWORD = {
	p: "rising",
	n: "falling",
	a: "pulsing",
	t: "tapped",
	s: "sweeping",
	x: "closing",
	i: "light",
	b: "full",
	m: "moving",
	g: "gentle",
	k: "tiny",
	l: "melodic",
	r: "escalating"
};
function plan(key, P, t, salt = 0) {
	const r = rng(hash(key + "#" + salt)), pick = (a) => a[Math.floor(r() * a.length)], btw = (a, b) => a + r() * (b - a);
	const scName = Array.isArray(P.sc) ? pick(P.sc) : P.sc || "maj", sc = SC[scName];
	const root = N(P.root || "C6") * Math.pow(2, (Math.floor(r() * 5) - 2) * (P.drift || 0) / 12);
	const fq = (deg, oct = 0) => {
		const n = sc.length, o = Math.floor(deg / n);
		return root * Math.pow(2, (sc[(deg % n + n) % n] + 12 * (o + oct)) / 12);
	};
	const vn = t === "n" && P.dark ? P.dark : pick(P.v), gap = btw(...P.gap || [.05, .09]), ops = [];
	const note = (deg, at, v, d, oct = 0, w = vn) => {
		const f = fq(deg, oct);
		ops.push(() => VC[w](f, at, v, d));
	};
	const d0 = Math.floor(r() * 3);
	let end = 0, word = TWORD[t];
	switch (t) {
		case "p": {
			const n = 2 + Math.floor(r() * 3);
			let d = d0;
			for (let i = 0; i < n; i++) {
				note(d, i * gap);
				d += 1 + Math.floor(r() * 2);
			}
			end = n * gap;
			break;
		}
		case "n": {
			const n = 2 + Math.floor(r() * 2);
			let d = d0 + 4;
			for (let i = 0; i < n; i++) {
				note(d, i * gap * 1.3, void 0, void 0, -1);
				d -= 1 + Math.floor(r() * 2);
			}
			end = n * gap * 1.3;
			break;
		}
		case "a": {
			const n = 2 + Math.floor(r() * 3), a = d0 + 3, b = a + (r() < .5 ? 0 : 2);
			for (let i = 0; i < n; i++) note(i % 2 ? b : a, i * gap * 1.6);
			end = n * gap * 1.6;
			break;
		}
		case "t": {
			const dg = Math.floor(r() * 8), oc = Math.floor(r() * 2) - (r() < .3 ? 1 : 0);
			note(dg, 0, void 0, btw(.05, .12), oc);
			if (r() < .35) note(dg + 2, btw(.04, .07), void 0, .06, oc);
			const hz = btw(2500, 7e3), v = btw(.06, .16);
			ops.push(() => tk(0, v, hz));
			end = .05;
			break;
		}
		case "s": {
			const a = fq(d0, -1), b = fq(d0 + 4, -1), dur = btw(.1, .25);
			ops.push(() => gl(a, b, dur, .08));
			note(d0 + 4, dur * .8);
			end = dur;
			break;
		}
		case "x": {
			const m = Math.floor(r() * 4), dg = Math.floor(r() * 6) + 2, f = btw(120, 220);
			if (m === 0) {
				note(dg, 0);
				const a = fq(dg, -1), b = fq(dg - 4, -1);
				ops.push(() => {
					gl(a, b, .15, .07, .05);
					th(.12, .18, f);
				});
			} else if (m === 1) {
				note(dg, 0);
				note(dg - 2 - Math.floor(r() * 2), gap * 1.2);
				ops.push(() => th(gap * 1.2, .16, f));
			} else if (m === 2) {
				const a = fq(dg, 0), b = a * btw(.45, .7), hz = btw(2500, 5e3);
				ops.push(() => {
					gl(a, b, btw(.1, .2), .09);
					tk(0, .1, hz);
				});
			} else {
				note(dg, 0, void 0, .15);
				note(dg - 7, gap, void 0, .2, 0, "wood");
			}
			end = .15;
			break;
		}
		case "i":
			note(d0 + 2, 0);
			if (r() < .5) note(d0 + 4, gap);
			end = gap;
			break;
		case "b": {
			const st = btw(.02, .05), degs = [
				d0,
				d0 + 2,
				d0 + 4
			].concat(r() < .5 ? [d0 + 7] : []);
			degs.forEach((d, i) => note(d, i * st));
			if (r() < .5) {
				const f = btw(110, 170);
				ops.push(() => th(0, .28, f));
			}
			if (r() < .5) {
				const at = degs.length * st + .05;
				ops.push(() => sparkle(4, .35, {
					v: .02,
					at
				}));
			}
			end = degs.length * st;
			break;
		}
		case "m": {
			const up = r() < .5, a = btw(500, 1200), b = btw(2200, 4e3), dur = btw(.1, .22);
			ops.push(() => up ? sw(dur, a, b, .14) : sw(dur, b, a, .14));
			const hz = btw(3e3, 5e3);
			ops.push(() => tk(dur * .9, .1, hz));
			if (r() < .5) note(d0 + (up ? 5 : 1), dur * .8, void 0, void 0, 0);
			end = dur;
			break;
		}
		case "g": {
			const dg = Math.floor(r() * 8);
			note(dg, 0, void 0, btw(.6, 1.2), r() < .3 ? -1 : 0);
			if (r() < .45) note(dg + 2 + Math.floor(r() * 3), btw(.08, .2), void 0, btw(.5, 1));
			end = .3;
			break;
		}
		case "k": {
			const m = Math.floor(r() * 5), kv = pick([
				"wood",
				"drum",
				"sn",
				"kal",
				"glass",
				"steel",
				"mar",
				vn
			]), dg = Math.floor(r() * 10), oc = Math.floor(r() * 3) - 1, hz = btw(2500, 8e3);
			if (m === 0) {
				const v = btw(.06, .14);
				ops.push(() => tk(0, v, hz));
				note(dg, .004, void 0, btw(.03, .06), oc, kv);
			} else if (m === 1) {
				const g2 = btw(.025, .06);
				note(dg, 0, void 0, .04, oc, kv);
				note(dg + 1 + Math.floor(r() * 3), g2, void 0, .04, oc, kv);
			} else if (m === 2) {
				note(dg, 0, void 0, btw(.04, .08), oc, r() < .5 ? "drum" : "wood");
				const q = btw(.5, 3);
				ops.push(() => nz(.012, {
					v: .12,
					hz,
					q,
					sh: 6,
					rev: 0
				}));
			} else if (m === 3) {
				const f = fq(dg, oc), ratio = btw(1.15, 1.6) * (r() < .5 ? 1 : .625);
				ops.push(() => gl(f, f * ratio, btw(.03, .06), .1));
			} else {
				note(dg, 0, void 0, .05, oc, kv);
				const f = fq(dg, oc + 1) * 1.5;
				ops.push(() => sn(f, .02, .03, .04));
			}
			word = "tiny";
			end = .03;
			break;
		}
		case "l": {
			const motifN = 4 + Math.floor(r() * 3), rh = [
				.18,
				.24,
				.36,
				.48
			], ds = [], ts = [];
			let d = d0 + 2, tt = 0;
			for (let i = 0; i < motifN; i++) {
				ds.push(d);
				ts.push(tt);
				tt += pick(rh);
				d += Math.floor(r() * 5) - 2;
			}
			const len = tt + .3, bassW = pick([
				"ep",
				"pluck",
				"mar"
			]);
			for (let rep = 0; rep < 2; rep++) {
				ds.forEach((dd, i) => note(rep && i >= motifN - 2 ? dd + 2 : dd, rep * len + ts[i], void 0, .5));
				note(ds[0] - 7, rep * len, void 0, 1.2, 0, bassW);
			}
			end = 2 * len;
			break;
		}
		case "r": {
			const motif = [
				d0 + 4,
				d0 + 6,
				d0 + 4
			].slice(0, 2 + Math.floor(r() * 2)), per = btw(.45, .6);
			for (let k = 0; k < 4; k++) motif.forEach((dd, i) => note(dd, k * per + i * .1, void 0, .2));
			end = 4 * per;
			break;
		}
	}
	const A = P.acc || {};
	if (!"tklr".includes(t)) {
		if (r() < (A.tick || 0)) {
			const hz = btw(3e3, 6e3);
			ops.push(() => tk(0, .12, hz));
		}
		if (r() < (A.thump || 0)) {
			const f = btw(120, 240);
			ops.push(() => th(0, .18, f));
		}
		if (r() < (A.air || 0)) {
			const hz = btw(800, 3e3);
			ops.push(() => air(.25, hz, .06));
		}
		if (r() < (A.sparkle || 0)) {
			const at = end;
			ops.push(() => sparkle(3, .25, {
				v: .02,
				at
			}));
		}
		if (r() < (A.grains || 0)) ops.push(() => grains(5, .2, {
			hz: 3e3,
			spread: 3e3,
			v: .06
		}));
		if (r() < (A.chatter || 0)) ops.push(() => chatter(4, .03, {
			root: "A5",
			v: .025,
			type: "sine"
		}));
		if (r() < (A.vox || 0)) {
			const f = fq(d0, -2);
			ops.push(() => vox(f, .18, {
				from: 500,
				to: 2e3,
				v: .04
			}));
		}
		if (r() < (A.orb || 0)) {
			const f = fq(d0, -1);
			ops.push(() => orb(f, .4, {
				v: .04,
				rate: 8,
				depth: .5
			}));
		}
	}
	if (P.tex && r() < (P.texp || .5)) {
		const tx = TEX[pick(P.tex)];
		ops.push(() => tx(0));
	}
	return {
		fn: () => ops.forEach((o) => o()),
		desc: (word + " " + VWORD[vn]).replace(/^./, (c) => c.toUpperCase())
	};
}
const slug = (s) => s.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const SALT = {
	"pos.order-ready": 1,
	"pos.split-check": 1,
	"pos.order-picked-up": 1
};
const POS = {
	P: {
		v: [
			"steel",
			"sn",
			"wood"
		],
		sc: "mix",
		root: "A6",
		acc: {
			tick: .4,
			thump: .2
		}
	},
	I: "Barcode scan|t;Scan failed|n;Item added|p;Item voided|x;Price check|i;Quantity changed|k;Discount applied|p;Coupon scanned|t;Loyalty card|p;Subtotal|i;Total due|a;Card inserted|s;Card tapped|t;Chip read|i;Payment approved|b;Payment declined|n;Signature needed|a;PIN entered|k;Cash drawer open|s;Cash drawer closed|x;Change due|i;Receipt printed|p;Receipt emailed|p;Refund processed|m;Exchange|m;Gift receipt|g;Order sent to kitchen|s;Order ready|a;Order picked up|p;Table opened|s;Table closed|x;Split check|m;Tip selected|t;Kiosk welcome|g;Kiosk timeout|a;Self-checkout help|a;Weigh item|g;Unexpected item|n;Bag added|k;Age check|a;Manager override|a;Shift opened|s;Shift closed|x;End of day report|b;Low paper|a;Printer offline|n;Network restored|p;Offline mode|n;Sales synced|m;Thank you, come again|g"
};
const rows = {};
rows.pos = POS.I.split(";").map((s) => {
	const [name, t] = s.split("|"), id = slug(name), key = "pos." + id, p = plan(key, POS.P, t, SALT[key] || 0);
	return [
		id,
		name,
		p.desc,
		TUSE[t],
		TICON[t],
		p.fn
	];
});
const KB = {
	"oil-king": {
		t: "linear",
		b: "Gateron",
		n: "Oil King",
		d: "Factory-lubed heavy linear, deep and smooth",
		modes: [
			[
				1300,
				6,
				1
			],
			[
				2200,
				7,
				.6
			],
			[
				700,
				5,
				.65
			]
		],
		kase: [
			240,
			7,
			.85
		],
		damp: 5500,
		top: .38
	},
	"boba-u4t": {
		t: "tactile",
		b: "Gazzew",
		n: "Boba U4T",
		d: "Sharp, strong tactile with a deep thock",
		modes: [
			[
				1150,
				6,
				1
			],
			[
				1900,
				7,
				.55
			],
			[
				600,
				5,
				.75
			]
		],
		kase: [
			220,
			8,
			.95
		],
		damp: 5500,
		bump: 1,
		bumpHz: 1800,
		level: 1.1,
		top: .65
	}
};
const KK = {
	key: {
		f: 1,
		l: 1,
		q: 1,
		stab: 0,
		hollow: 0,
		hf: 1,
		hard: 1,
		rel: .09
	},
	shift: {
		f: .88,
		l: .85,
		q: 1.1,
		stab: .1,
		hollow: .3,
		hf: .92,
		hard: .75,
		rel: .24
	},
	back: {
		f: .95,
		l: 1,
		q: 1.05,
		stab: .1,
		hollow: .2,
		hf: 1.08,
		hard: 1.3,
		rel: .055
	},
	enter: {
		f: .76,
		l: 1.25,
		q: 1.3,
		stab: .24,
		hollow: .6,
		hf: .68,
		hard: 1.05,
		rel: .15
	},
	space: {
		f: .6,
		l: 1.25,
		q: 1.35,
		stab: .32,
		hollow: .8,
		hf: .58,
		hard: 1,
		rel: .12,
		double: 1
	}
};
function stabRattle(at, amt, r, damp = 9e3) {
	const n = 2 + Math.floor(Math.random() * 3);
	for (let i = 0; i < n; i++) strikeBank(at + .002 + Math.random() * .012, [
		[
			3e3 * r(.1),
			14,
			1
		],
		[
			4600 * r(.1),
			18,
			.6
		],
		[
			2100 * r(.1),
			10,
			.4
		]
	], {
		level: amt * (1 - i / (n + 1)),
		damp,
		hard: 1.6,
		rev: .02
	});
}
function kb(id, kind, pan = 0, mode = "auto") {
	const P = KB[id], K = KK[kind], r = (a) => 1 + (Math.random() * 2 - 1) * a;
	if (!P || !K) return;
	setForce(pan * settings.width);
	try {
		const lvl = (P.level || 1) * K.l, damp = P.damp, vel = r(.15), modes = P.modes.concat([P.kase]);
		if (K.hollow) modes.push([
			P.kase[0] * K.hf,
			P.kase[1] * 2.2,
			K.hollow
		]);
		if (mode !== "up") {
			const travel = P.bump ? .012 : .004;
			if (P.bump) strikeBank(0, [[
				P.bumpHz || 1500,
				3,
				1
			], [
				(P.bumpHz || 1500) * .53,
				3,
				.6
			]], {
				level: P.bump * lvl * .5 * vel,
				damp: 4e3,
				hard: .6,
				rev: .02
			});
			strikeBank(travel, modes, {
				level: lvl * vel,
				fmul: K.f,
				qmul: K.q,
				damp,
				hard: (.9 + vel * .3) * K.hard
			});
			if (K.double) strikeBank(travel + .003 + Math.random() * .004, modes, {
				level: lvl * .55 * vel,
				fmul: K.f * 1.03,
				qmul: K.q,
				damp: damp * .8
			});
			if (K.stab) stabRattle(travel, K.stab * lvl * (P.stab ?? 1), r, Math.min(9e3, damp * 1.1));
		}
		if (mode !== "down") {
			const at = mode === "up" ? 0 : K.rel * r(.2), up = r(.2);
			strikeBank(at, P.modes.map(([f, q, g]) => [
				f * 1.22,
				q * .8,
				g
			]), {
				level: (P.level || 1) * P.top * .6 * up,
				fmul: K.f,
				damp: damp * 1.1,
				hard: 1.3
			});
			if (K.stab) stabRattle(at, K.stab * .4 * (P.stab ?? 1), r, Math.min(9e3, damp * 1.1));
		}
	} finally {
		setForce(null);
	}
}
const KIND = [
	[
		"key",
		"Key",
		"Letter keys",
		"ti-keyboard"
	],
	[
		"space",
		"Space",
		"Space bar",
		"ti-space"
	],
	[
		"enter",
		"Enter",
		"Enter or return",
		"ti-corner-down-left"
	],
	[
		"back",
		"Backspace",
		"Deleting text",
		"ti-backspace"
	],
	[
		"shift",
		"Shift",
		"Modifier keys",
		"ti-arrow-big-up"
	]
];
const swRows = (id) => KIND.map(([k, kn, use, ic]) => [
	id + "-" + k,
	KB[id].n + " · " + kn,
	KB[id].d,
	use,
	ic,
	() => kb(id, k)
]);
rows.keyboard = swRows("oil-king");
rows.switch2 = swRows("boba-u4t");
const GAINS = {
	"pos.barcode-scan": 27.2,
	"pos.scan-failed": 4.628,
	"pos.item-added": 1.389,
	"pos.item-voided": 2.643,
	"pos.price-check": 1.939,
	"pos.quantity-changed": 3.778,
	"pos.discount-applied": 1.379,
	"pos.coupon-scanned": 13.833,
	"pos.loyalty-card": 1.345,
	"pos.subtotal": 10.674,
	"pos.total-due": .966,
	"pos.card-inserted": .803,
	"pos.card-tapped": 5.203,
	"pos.chip-read": 2.343,
	"pos.payment-approved": .805,
	"pos.payment-declined": 3.824,
	"pos.signature-needed": .958,
	"pos.pin-entered": 12.954,
	"pos.cash-drawer-open": .768,
	"pos.cash-drawer-closed": 2.767,
	"pos.change-due": .758,
	"pos.receipt-printed": .892,
	"pos.receipt-emailed": 1.361,
	"pos.refund-processed": 1.662,
	"pos.exchange": 14.037,
	"pos.gift-receipt": 2.589,
	"pos.order-sent-to-kitchen": 1.727,
	"pos.order-ready": .712,
	"pos.order-picked-up": 1.182,
	"pos.table-opened": .769,
	"pos.table-closed": 3.133,
	"pos.split-check": 13.524,
	"pos.tip-selected": 2.019,
	"pos.kiosk-welcome": 2.263,
	"pos.kiosk-timeout": 2.07,
	"pos.self-checkout-help": 1.696,
	"pos.weigh-item": .368,
	"pos.unexpected-item": 2.018,
	"pos.bag-added": 13.029,
	"pos.age-check": .578,
	"pos.manager-override": 2.01,
	"pos.shift-opened": 1.268,
	"pos.shift-closed": 2.954,
	"pos.end-of-day-report": .632,
	"pos.low-paper": .691,
	"pos.printer-offline": 2.289,
	"pos.network-restored": 1.697,
	"pos.offline-mode": 2.518,
	"pos.sales-synced": .771,
	"pos.thank-you-come-again": .81,
	"keyboard.oil-king-key": 17.364,
	"keyboard.oil-king-space": 7.282,
	"keyboard.oil-king-enter": 14.617,
	"keyboard.oil-king-back": 16.407,
	"keyboard.oil-king-shift": 22.228,
	"switch2.boba-u4t-key": 9.34,
	"switch2.boba-u4t-space": 8.28,
	"switch2.boba-u4t-enter": 8.297,
	"switch2.boba-u4t-back": 10.003,
	"switch2.boba-u4t-shift": 12.762
};
addSounds(rows, GAINS);
const SOUNDS_LIST = Object.keys(rows).flatMap((c) => rows[c].map((s) => ({
	key: c + "." + s[0],
	name: s[1],
	desc: s[2],
	use: s[3]
})));
const KEY_CAT = {
	"oil-king": "keyboard.",
	"boba-u4t": "switch2."
};
function playKey(sw, kind, pan = 0, mode = "auto") {
	const key = KEY_CAT[sw] + sw + "-" + kind, g = GAINS[key];
	if (!KEY_CAT[sw] || g === void 0) return;
	const j = settings.randomPitch ? 1 + (Math.random() * 2 - 1) * Math.min(settings.variation, .02) : 1;
	begin(g, settings.pitch * j);
	try {
		kb(sw, kind, pan, mode);
	} finally {
		setForce(null);
	}
}
const playKeyUp = (sw, kind, pan = 0) => playKey(sw, kind, pan, "up");
export { playKey, playKeyUp, playSound, settings, SOUNDS_LIST as sounds };
