// 背景音樂：全部用 Web Audio 即時合成，不需要音檔，也沒有版權問題。
// 樂器：撥弦（琵琶／古箏感）、笛、嗩吶、鑼、鼓、鈸、木魚、鈴。
// 音階：密室用羽調（小調五聲音階），節慶用宮調（大調五聲音階）。

const STORE_KEY = 'mlab:music';
const readPref = () => { try { return globalThis.localStorage?.getItem(STORE_KEY) !== 'off'; } catch { return true; } };

let enabled = readPref();
let ctx = null; let master; let music; let sfx; let wet; let noiseBuf;
let wanted = null; let playing = null; let timer = null; let nextT = 0; let step = 0; let drone = null; let motif = [];
const listeners = new Set();

// ---------- 公開介面 ----------
export const isMusicOn = () => enabled;
export function onMusicChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function setMusicOn(on) {
  enabled = on;
  try { globalThis.localStorage?.setItem(STORE_KEY, on ? 'on' : 'off'); } catch { /* 無法存檔時仍可使用 */ }
  listeners.forEach((fn) => fn(on));
  if (on) { unlock(); music && ramp(music.gain, 1, .4); } else if (ctx) { ramp(music.gain, 0, .4); run(null); }
}

// 換場景時呼叫；mood 為 null 代表安靜（例如播放影片時）
export function setMood(mood) {
  wanted = mood;
  if (ctx && ctx.state === 'running' && enabled) run(mood);
}

export function playSting(ok) {
  if (!ctx || ctx.state !== 'running' || !enabled) return;
  const t = ctx.currentTime + .02;
  if (ok) {
    [0, 2, 4, 5, 7].forEach((d, i) => pluck(note(D3, GONG, d + 5), t + i * .075, { vol: .16, dur: 1.6, dest: sfx }));
    gong(t + .32, { f: 196, vol: .1, dur: 2.6, dest: sfx });
  } else {
    gong(t, { f: 72, vol: .22, dur: 4, dest: sfx });
    [4, 2, 0].forEach((d, i) => pluck(note(A2, YU, d + 5), t + .15 + i * .22, { vol: .12, dur: 1.8, dest: sfx }));
  }
}

export function initAudio() {
  const go = () => unlock();
  window.addEventListener('pointerdown', go, { passive: true });
  window.addEventListener('keydown', go);
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (enabled) ctx.resume().then(() => { nextT = Math.max(nextT, ctx.currentTime + .05); });
  });
}

// ---------- 引擎 ----------
function unlock() {
  if (!enabled) return;
  if (!ensure()) return;
  const begin = () => run(wanted);
  if (ctx.state === 'running') begin(); else ctx.resume().then(begin).catch(() => {});
}

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18; comp.ratio.value = 4;
  master = ctx.createGain(); master.gain.value = .5;
  master.connect(comp).connect(ctx.destination);
  music = ctx.createGain(); music.gain.value = 1; music.connect(master);
  sfx = ctx.createGain(); sfx.gain.value = .9; sfx.connect(master);
  const verb = ctx.createConvolver(); verb.buffer = impulse(2.8);
  wet = ctx.createGain(); wet.gain.value = .32; wet.connect(verb).connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return true;
}

function impulse(sec) {
  const len = Math.floor(ctx.sampleRate * sec); const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6; }
  return buf;
}

function ramp(param, v, sec) { const t = ctx.currentTime; param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(v, t + sec); }

function run(mood) {
  if (playing === mood && timer) return;
  playing = mood;
  clearInterval(timer); timer = null;
  if (drone) { drone.stop(ctx.currentTime + 1.2); drone = null; }
  const def = mood && moodDef(mood);
  if (!def) return;
  if (def.drone) drone = makeDrone(def.drone, def.droneOpts);
  step = 0; motif = [];
  nextT = ctx.currentTime + .15;
  const tick = () => {
    const eighth = 30 / def.bpm;
    while (nextT < ctx.currentTime + .3) { def.tick(step, nextT, eighth); nextT += eighth; step++; }
  };
  tick();
  timer = setInterval(tick, 60);
}

// ---------- 音高 ----------
const A2 = 110; const D3 = 146.83;
const YU = [0, 3, 5, 7, 10]; // 羽調：A C D E G
const GONG = [0, 2, 4, 7, 9]; // 宮調：D E F# A B
function note(root, scale, deg) {
  const oct = Math.floor(deg / 5); const i = ((deg % 5) + 5) % 5;
  return root * 2 ** ((scale[i] + 12 * oct) / 12);
}
const chance = (p) => Math.random() < p;
// 隨機漫步產生一段旋律（長度 len 的格子，null 是休止）
function makeMotif(len, density, lo, hi) {
  let d = Math.floor((lo + hi) / 2); const out = [];
  for (let i = 0; i < len; i++) {
    if (i === 0 || chance(density)) { d = Math.max(lo, Math.min(hi, d + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)])); out.push(d); } else out.push(null);
  }
  return out;
}

// ---------- 樂器 ----------
function send(node, dest, amount) {
  node.connect(dest);
  if (amount) { const s = ctx.createGain(); s.gain.value = amount; node.connect(s); s.connect(wet); }
}
function envGain(t, attack, peak, decay) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + attack + decay);
  return g;
}
function osc(type, f, t, stop) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(stop); return o; }
function noise(t, stop) { const n = ctx.createBufferSource(); n.buffer = noiseBuf; n.loop = true; n.start(t, Math.random() * .5); n.stop(stop); return n; }

function pluck(f, t, { vol = .14, dur = 1.6, dest = music, bright = 3400, verb = .35 } = {}) {
  const end = t + dur + .1; const g = envGain(t, .004, vol, dur);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(bright, t); lp.frequency.exponentialRampToValueAtTime(Math.max(f * 1.5, 300), t + dur * .6);
  [[ 'triangle', 1, 1], ['sine', 2, .32], ['sine', 3.01, .12]].forEach(([type, mul, a]) => {
    const o = osc(type, f * mul * 1.012, t, end); o.frequency.exponentialRampToValueAtTime(f * mul, t + .05);
    const og = ctx.createGain(); og.gain.value = a; o.connect(og).connect(lp);
  });
  lp.connect(g); send(g, dest, verb);
}

function flute(f, t, { vol = .07, dur = 1.2, dest = music } = {}) {
  const end = t + dur + .4;
  const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .12); g.gain.setValueAtTime(vol, t + dur); g.gain.linearRampToValueAtTime(.0001, t + dur + .35);
  const o = osc('sine', f * .985, t, end); o.frequency.linearRampToValueAtTime(f, t + .1);
  const o2 = osc('sine', f * 2, t, end); const o2g = ctx.createGain(); o2g.gain.value = .12; o2.connect(o2g).connect(g);
  const lfo = osc('sine', 5.2, t, end); const lg = ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .007, t + .35); lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
  o.connect(g);
  const n = noise(t, end); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 3; const ng = ctx.createGain(); ng.gain.value = .18; n.connect(bp).connect(ng).connect(g);
  send(g, dest, .45);
}

function suona(f, t, { vol = .045, dur = .5, dest = music } = {}) {
  const end = t + dur + .2;
  const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .04); g.gain.setValueAtTime(vol, t + dur); g.gain.linearRampToValueAtTime(.0001, t + dur + .12);
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = .7;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800;
  const a = osc('sawtooth', f * .94, t, end); a.frequency.exponentialRampToValueAtTime(f, t + .07);
  const b = osc('square', f * .94 * 1.003, t, end); b.frequency.exponentialRampToValueAtTime(f * 1.003, t + .07);
  const bg = ctx.createGain(); bg.gain.value = .5; b.connect(bg).connect(bp); a.connect(bp);
  const lfo = osc('sine', 6.2, t, end); const lg = ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .014, t + .2); lfo.connect(lg); lg.connect(a.frequency); lg.connect(b.frequency);
  bp.connect(lp).connect(g); send(g, dest, .3);
}

function gong(t, { f = 96, vol = .2, dur = 4.5, dest = music } = {}) {
  const ratios = [1, 1.52, 2.17, 2.73, 3.4, 4.1]; const amps = [1, .6, .45, .3, .2, .12];
  ratios.forEach((r, i) => {
    const d = dur * (1 - i * .12); const g = envGain(t, .01, vol * amps[i], d);
    const o = osc('sine', f * r * 1.03, t, t + d + .1); o.frequency.exponentialRampToValueAtTime(f * r, t + .4);
    o.connect(g); send(g, dest, .5);
  });
  const n = noise(t, t + .3); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 5; const ng = envGain(t, .002, vol * .5, .2); n.connect(bp).connect(ng); send(ng, dest, .3);
}

function drum(t, { vol = .3, f0 = 150, f1 = 52, dest = music } = {}) {
  const g = envGain(t, .003, vol, .45); const o = osc('sine', f0, t, t + .6); o.frequency.exponentialRampToValueAtTime(f1, t + .16); o.connect(g); send(g, dest, .15);
  const n = noise(t, t + .15); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; const ng = envGain(t, .002, vol * .35, .1); n.connect(lp).connect(ng); send(ng, dest, .1);
}

function cymbal(t, { vol = .05, dur = 1, dest = music } = {}) {
  const n = noise(t, t + dur + .1); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5200;
  const g = envGain(t, .002, vol, dur); n.connect(hp).connect(g); send(g, dest, .25);
}

function woodblock(t, { f = 820, vol = .1, dest = music } = {}) {
  const g = envGain(t, .001, vol, .08); const o = osc('sine', f, t, t + .15); o.connect(g);
  const o2 = osc('sine', f * 1.48, t, t + .1); const g2 = envGain(t, .001, vol * .3, .04); o2.connect(g2); send(g2, dest, .2);
  send(g, dest, .25);
}

function bell(f, t, { vol = .05, dest = music } = {}) {
  [1, 2.76, 5.4].forEach((r, i) => { const g = envGain(t, .002, vol / (i + 1), 1.2 / (i + 1)); osc('sine', f * r, t, t + 1.4).connect(g); send(g, dest, .4); });
}

function makeDrone(freqs, { type = 'triangle', cutoff = 480, vol = .08 } = {}) {
  const t = ctx.currentTime;
  const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + 3);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cutoff;
  const lfo = ctx.createOscillator(); lfo.frequency.value = .06; const lg = ctx.createGain(); lg.gain.value = cutoff * .45; lfo.connect(lg).connect(lp.frequency); lfo.start();
  const oscs = freqs.map((f, i) => { const o = ctx.createOscillator(); o.type = i ? 'sine' : type; o.frequency.value = f; o.detune.value = i % 2 ? 5 : -5; o.connect(lp); o.start(); return o; });
  lp.connect(g); send(g, music, .4);
  return { stop(at) { const n = ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(.0001, at); [...oscs, lfo].forEach((o) => o.stop(at + .05)); } };
}

// ---------- 曲風 ----------
// tick(step, time, eighth)：每個八分音符呼叫一次；8 步為一小節
function motifPlayer(root, scale, { every = 32, len = 16, density = .3, lo = 5, hi = 11, play }) {
  return (step, t) => {
    if (step % every === 0) motif = makeMotif(len, density, lo, hi);
    const d = motif[step % len];
    if (d !== null && d !== undefined) play(note(root, scale, d), t);
  };
}

function moodDef(mood) {
  const [base, flavor] = mood.split(':');
  if (base === 'lab') {
    const mel = motifPlayer(A2, YU, { density: .28, play: (f, t) => pluck(f, t, { vol: .1, dur: 2.2 }) });
    return {
      bpm: 58, drone: [55, 82.41], droneOpts: { vol: .07 },
      tick(s, t) {
        if (s % 2 === 0) mel(s / 2, t);
        if (s % 16 === 0) woodblock(t, { vol: .045, f: 700 });
        if (s % 64 === 0) gong(t, { f: 84, vol: .07, dur: 5 });
        if (s % 64 === 44) { pluck(A2, t, { vol: .06, dur: 3 }); pluck(A2 * 2 ** (6 / 12), t + .02, { vol: .05, dur: 3 }); }
      },
    };
  }
  if (base === 'question') {
    const mel = motifPlayer(A2, YU, { density: .2, lo: 6, hi: 12, play: (f, t) => pluck(f, t, { vol: .07, dur: 2.4, bright: 2200 }) });
    return {
      bpm: 72, drone: [55, 82.41, 110], droneOpts: { vol: .06, cutoff: 360 },
      tick(s, t) {
        if (s % 2 === 0) woodblock(t, { vol: .028, f: s % 4 === 0 ? 860 : 720 });
        if (s % 2 === 0) mel(s / 2, t);
        if (s % 64 === 0) gong(t, { f: 80, vol: .06, dur: 5 });
      },
    };
  }
  if (base === 'event') {
    const drumPat = [1, 0, 0, 1, 0, 0, 1, 0];
    return {
      bpm: 126, drone: [55, 110], droneOpts: { type: 'sawtooth', vol: .035, cutoff: 300 },
      tick(s, t) {
        if (drumPat[s % 8]) drum(t, { vol: .28 });
        woodblock(t, { vol: s % 2 ? .025 : .045, f: 900 });
        if (s % 16 === 0) cymbal(t, { vol: .05, dur: 1.2 });
        if (s % 32 === 0) gong(t, { f: 90, vol: .09, dur: 3 });
        const deg = [5, 5, 6, 5, 7, 5, 6, 8][s % 8] + (Math.floor(s / 32) % 2);
        pluck(note(A2, YU, deg), t, { vol: .06, dur: .5, verb: .15 });
      },
    };
  }
  if (base === 'festival') {
    if (flavor === 'temple') {
      const drumPat = [1, 0, 1, 0, 1, 1, 0, 1];
      const mel = motifPlayer(D3, GONG, { every: 16, len: 8, density: .75, lo: 7, hi: 12, play: (f, t) => suona(f, t, { dur: .32 }) });
      return {
        bpm: 104, drone: [73.42, 110], droneOpts: { vol: .04 },
        tick(s, t) {
          if (drumPat[s % 8]) drum(t, { vol: .24, f0: 170 });
          if (s % 4 === 2) cymbal(t, { vol: .05, dur: .5 });
          if (s % 16 === 0) gong(t, { f: 130, vol: .1, dur: 2.2 });
          mel(s, t);
        },
      };
    }
    if (flavor === 'river') {
      const mel = motifPlayer(D3, GONG, { every: 16, len: 8, density: .6, lo: 5, hi: 11, play: (f, t) => flute(f, t, { dur: .5, vol: .06 }) });
      return {
        bpm: 92, drone: [73.42, 110], droneOpts: { vol: .05 },
        tick(s, t) {
          if (s % 2 === 0) drum(t, { vol: s % 8 === 0 ? .26 : .16, f0: 120 });
          pluck(note(D3, GONG, [0, 2, 4, 5, 7, 5, 4, 2][s % 8] + 5), t, { vol: .06, dur: .9 });
          if (s % 2 === 0) mel(s / 2, t);
        },
      };
    }
    if (flavor === 'solemn') {
      const mel = motifPlayer(D3, YU, { every: 16, len: 8, density: .5, lo: 5, hi: 10, play: (f, t) => flute(f, t, { dur: 1.6, vol: .055 }) });
      return {
        bpm: 54, drone: [73.42, 110], droneOpts: { vol: .06, cutoff: 380 },
        tick(s, t) {
          if (s % 2 === 0) mel(s / 2, t);
          if (s % 32 === 0) gong(t, { f: 92, vol: .07, dur: 5 });
          if (s % 16 === 8) woodblock(t, { vol: .035, f: 640 });
        },
      };
    }
    if (flavor === 'harvest') {
      const drumPat = [1, 0, 0, 1, 0, 0, 1, 0];
      const mel = motifPlayer(D3, GONG, { every: 16, len: 8, density: .65, lo: 5, hi: 10, play: (f, t) => flute(f, t, { dur: .55, vol: .06 }) });
      return {
        bpm: 98, drone: [73.42, 110], droneOpts: { vol: .045 },
        tick(s, t) {
          if (drumPat[s % 8]) drum(t, { vol: .26, f0: 130, f1: 60 });
          if (s % 2 === 1) bell(note(D3, GONG, 12), t, { vol: .025 });
          if (s % 2 === 0) mel(s / 2, t);
        },
      };
    }
    // lantern：明亮的撥弦與笛
    const mel = motifPlayer(D3, GONG, { every: 16, len: 8, density: .55, lo: 7, hi: 12, play: (f, t) => flute(f, t, { dur: .7, vol: .055 }) });
    return {
      bpm: 84, drone: [73.42, 110], droneOpts: { vol: .045 },
      tick(s, t) {
        pluck(note(D3, GONG, [5, 7, 9, 7, 10, 9, 7, 9][s % 8] - (Math.floor(s / 16) % 2) * 2), t, { vol: .055, dur: 1.1 });
        if (s % 4 === 0) woodblock(t, { vol: .03, f: 980 });
        if (s % 2 === 0) mel(s / 2, t);
        if (s % 32 === 0) bell(note(D3, GONG, 14), t, { vol: .03 });
      },
    };
  }
  return null;
}
