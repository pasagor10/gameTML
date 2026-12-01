// Ported from the old game (../gm/public/sound.js) for TILMO; to be remade later.
// Game audio: procedural lo-fi music (see the music section) and recorded CC0 combat sounds, layered with
// synthesised WebAudio for punch. Sources and licenses: /assets/music/CREDITS.md
//
//   import { sfx, music, setSound, soundOn, unlockAudio } from "./sound.js";
//   sfx("swing")            // one-shot effects, see SFX below
//   music("town"|"dungeon"|"boss"|null)
//
// Browsers only start audio after a user gesture: call unlockAudio() from one
// (the module also listens for the first pointer/key press itself).

import { SfxLimiter } from "./sfx-limit.js";

let ctx = null,
  master,
  sfxBus,
  musicBus,
  reverb,
  noiseBuf,
  enabled = readPref("tilmo-sound", true),
  musicEnabled = readPref("tilmo-music", true),
  mood = null,
  wantMood = null;
let effectLevel = 1;
const MASTER_LEVEL = 0.25;
// Effects (not music) play at half level, including their reverb send; players found them too loud.
const SFX_LEVEL = 0.5;

function readPref(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v === "1";
  } catch {
    return fallback;
  }
}
function writePref(key, on) {
  try {
    localStorage.setItem(key, on ? "1" : "0");
  } catch {}
}

function init() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 4;
  master = ctx.createGain();
  master.gain.value = enabled ? MASTER_LEVEL : 0;
  master.connect(comp).connect(ctx.destination);
  sfxBus = ctx.createGain();
  sfxBus.gain.value = 0.85;
  // Round off harsh highs on every effect: a -7 dB shelf above 3.2 kHz and a soft low-pass at 7 kHz.
  const shelf = ctx.createBiquadFilter(), soft = ctx.createBiquadFilter();
  shelf.type = "highshelf"; shelf.frequency.value = 3200; shelf.gain.value = -7;
  soft.type = "lowpass"; soft.frequency.value = 7000; soft.Q.value = 0.5;
  sfxBus.connect(shelf).connect(soft).connect(master);
  musicBus = ctx.createGain();
  musicBus.gain.value = musicEnabled ? 0.32 : 0;
  musicBus.connect(master);
  // Short synthetic room: decaying stereo noise impulse.
  reverb = ctx.createConvolver();
  const len = Math.floor(ctx.sampleRate * 1.6),
    ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < len; i++)
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
  }
  reverb.buffer = ir;
  const wet = ctx.createGain();
  wet.gain.value = 0.22;
  reverb.connect(wet).connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const n = noiseBuf.getChannelData(0);
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
  loadSamples();
  return true;
}

// ---------- recorded samples ----------
// Each group holds a few takes; one is picked at random per play, with a
// slight pitch wobble so repeats never sound copy-pasted.
const SAMPLES = {
  swing: ["sw-swing1", "sw-swing2", "sw-swing3"],
  slash: ["sw-slash1", "sw-slash2", "sw-slash3"],
  blade: ["hit-blade1", "hit-blade2", "hit-blade3"],
  clang: ["clang1", "clang2", "clang3"],
  thud: ["hit-thud1", "hit-thud2", "hit-thud3"],
  cast: ["cast1", "cast2", "cast3"],
  fire: ["fire1", "fire2", "fire3", "fire4"],
  coin: ["coin1", "coin2"],
};
const buffers = new Map();
function loadSamples() {
  for (const [group, names] of Object.entries(SAMPLES))
    for (const name of names)
      fetch(`/assets/sfx/${name}.mp3?v=1`)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
        .then((data) => ctx.decodeAudioData(data))
        .then((buf) => {
          if (!buffers.has(group)) buffers.set(group, []);
          buffers.get(group).push(buf);
        })
        .catch(() => {}); // synth fallbacks cover a missing take
}
// Plays one take from a group; false when none is loaded yet.
function sample(dest, group, { at = 0, vol = 1, rate = 1, wobble = 0.06 } = {}) {
  const list = buffers.get(group);
  if (!list?.length) return false;
  const src = ctx.createBufferSource(),
    g = ctx.createGain();
  src.buffer = list[Math.floor(Math.random() * list.length)];
  src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * wobble);
  g.gain.value = vol;
  src.connect(g).connect(dest);
  src.start(now() + at);
  return true;
}

export function unlockAudio() {
  if (!init()) return;
  if (ctx.state === "suspended") ctx.resume();
  if (wantMood !== mood) startMusic(wantMood);
}
for (const ev of ["pointerdown", "keydown", "touchstart"])
  window.addEventListener(ev, unlockAudio, { passive: true });

export const soundOn = () => enabled;
export const musicOn = () => musicEnabled;
export function setSound(on) {
  enabled = on;
  writePref("tilmo-sound", on);
  if (ctx) master.gain.setTargetAtTime(on ? MASTER_LEVEL : 0, ctx.currentTime, 0.05);
}
export function setMusic(on) {
  musicEnabled = on;
  writePref("tilmo-music", on);
  if (ctx) musicBus.gain.setTargetAtTime(on ? 0.32 : 0, ctx.currentTime, 0.3);
}

// ---------- building blocks ----------
const now = () => ctx.currentTime;

function out(bus = sfxBus, wet = 0) {
  const g = ctx.createGain();
  g.gain.value = effectLevel * SFX_LEVEL;
  g.connect(bus);
  if (wet) {
    const s = ctx.createGain();
    s.gain.value = wet;
    g.connect(s).connect(reverb);
  }
  return g;
}

// Pitched voice with attack/decay envelope and optional pitch slide.
function osc(
  dest,
  {
    type = "sine",
    f = 440,
    to = null,
    at = 0,
    dur = 0.2,
    vol = 0.2,
    attack = 0.004,
    detune = 0,
  },
) {
  const t = now() + at,
    o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.detune.value = detune;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
}

// Filtered noise burst; filter frequency can sweep (whooshes, impacts).
function noise(
  dest,
  {
    at = 0,
    dur = 0.2,
    vol = 0.3,
    type = "bandpass",
    f = 1200,
    to = null,
    q = 1,
    attack = 0.005,
  },
) {
  const t = now() + at,
    src = ctx.createBufferSource(),
    filt = ctx.createBiquadFilter(),
    g = ctx.createGain();
  src.buffer = noiseBuf;
  src.loop = true;
  filt.type = type;
  filt.Q.value = q;
  filt.frequency.setValueAtTime(f, t);
  if (to) filt.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filt).connect(g).connect(dest);
  src.start(t, Math.random());
  src.stop(t + dur + 0.05);
}

// Struck metal: inharmonic partials (anvil, sword ring, ching cymbal).
function metal(dest, { f = 900, at = 0, dur = 0.5, vol = 0.12 }) {
  for (const [ratio, v] of [
    [1, 1],
    [2.76, 0.6],
    [5.4, 0.35],
    [8.93, 0.2],
  ])
    osc(dest, { f: f * ratio, at, dur: dur / ratio ** 0.3, vol: vol * v });
}

// Wooden bar (ranat) / plucked string (khim) voice used by music and UI.
function bar(dest, { f, at = 0, dur = 0.6, vol = 0.18 }) {
  osc(dest, { f, at, dur, vol, type: "sine", attack: 0.002 });
  osc(dest, { f: f * 3.9, at, dur: dur * 0.25, vol: vol * 0.25 });
  osc(dest, {
    f: f * 2,
    at,
    dur: dur * 0.5,
    vol: vol * 0.18,
    type: "triangle",
  });
}

const rnd = (a, b) => a + Math.random() * (b - a);
// Spell chimes come from A-minor pentatonic so they sit inside the background music.
const PENTA = [440, 523.25, 587.33, 659.25, 783.99, 880];
const pentaNote = () => PENTA[Math.floor(Math.random() * PENTA.length)];
function chime(dest, { at = 0, vol = 0.03 } = {}) {
  const f = pentaNote() * 2;
  osc(dest, { f, at, dur: 0.22, vol, attack: 0.003 });
  osc(dest, { f: f * 1.5, at: at + 0.03, dur: 0.18, vol: vol * 0.5, attack: 0.003 });
}

// ---------- effects ----------
const SFX = {
  // Hero attacks: soft whooshes and casts, kept low so a crowd of swings never gets shrill.
  swing() {
    const d = out(sfxBus, 0.06), pitch = rnd(0.92, 1.1);
    if (sample(d, "swing", { vol: 0.5, rate: pitch })) return;
    noise(d, { dur: 0.16, vol: 0.16, type: "lowpass", f: 900 * pitch, to: 2400 * pitch, q: 0.5, attack: 0.04 });
  },
  slash() {
    const d = out(sfxBus, 0.15), pitch = rnd(0.94, 1.06);
    if (!sample(d, "slash", { vol: 0.55, rate: pitch }))
      noise(d, { dur: 0.24, vol: 0.2, type: "lowpass", f: 700 * pitch, to: 2600, q: 0.5, attack: 0.05 });
    osc(d, { f: 140 * pitch, to: 60, at: 0.04, dur: 0.22, vol: 0.14 });
  },
  arrow(at = 0) {
    if (typeof at !== "number") at = 0;
    const d = out(sfxBus, 0.06), pitch = rnd(0.95, 1.06);
    osc(d, { type: "triangle", f: 330 * pitch, to: 180, at, dur: 0.12, vol: 0.1, attack: 0.003 });
    noise(d, { at: at + 0.02, dur: 0.14, vol: 0.1, type: "lowpass", f: 1400 * pitch, to: 2600, q: 0.5, attack: 0.03 });
  },
  volley() {
    for (let i = 0; i < 3; i++) SFX.arrow(i * 0.065);
  },
  cast() {
    const d = out(sfxBus, 0.25), pitch = rnd(0.97, 1.05);
    if (sample(d, "cast", { vol: 0.4, rate: pitch })) return;
    osc(d, { f: 520 * pitch, to: 880 * pitch, dur: 0.18, vol: 0.06, attack: 0.03 });
  },
  spell() {
    const d = out(sfxBus, 0.3);
    sample(d, "fire", { vol: 0.45, rate: 0.9 });
    osc(d, { f: 170, to: 60, at: 0.04, dur: 0.35, vol: 0.14 });
    chime(d, { at: 0.02, vol: 0.035 });
  },
  // Priest: a bright bell over the cast swell.
  holy() {
    const d = out(sfxBus, 0.35), pitch = rnd(0.98, 1.04);
    sample(d, "cast", { vol: 0.35, rate: 1.35 * pitch });
    [1046, 1568].forEach((f, i) => osc(d, { f: f * pitch, at: i * 0.05, dur: 0.5, vol: 0.04, attack: 0.005 }));
  },
  smite() {
    const d = out(sfxBus, 0.45);
    sample(d, "cast", { vol: 0.45, rate: 1.1 });
    osc(d, { f: 170, to: 60, at: 0.06, dur: 0.35, vol: 0.16 });
    [784, 1175, 1568].forEach((f, i) => osc(d, { f, at: i * 0.045, dur: 0.5, vol: 0.035, attack: 0.005 }));
  },
  // Contact: monsters getting hit. The style is chosen in /hit-sounds.html (HIT_STYLES below).
  hit(arg = {}) {
    (HIT_STYLES[hitStyle] || HIT_STYLES.pop).play(out(sfxBus), rnd(0.94, 1.06), arg);
  },
  // A compact double knock. No ringing tail, so it stays legible in a crowd.
  crit() {
    const d = out(sfxBus), p = rnd(0.95, 1.06);
    for (const [at, strength] of [[0, 1], [0.049, 0.73]]) {
      noise(d, { at, dur: 0.027, vol: 0.26 * strength, f: 1450 * p, to: 640 * p, q: 1.25, attack: 0.001 });
      osc(d, { at, type: "triangle", f: 320 * p, to: 128 * p, dur: 0.041, vol: 0.18 * strength, attack: 0.001 });
      osc(d, { at, f: 910 * p, to: 550 * p, dur: 0.02, vol: 0.05 * strength, attack: 0.001 });
    }
  },
  hurt() {
    const d = out(sfxBus, 0.05);
    osc(d, { f: 110, to: 55, dur: 0.2, vol: 0.3 });
    noise(d, { dur: 0.12, vol: 0.18, f: 700, to: 250, type: "lowpass" });
  },
  // Monster defeated: no voice groans (players disliked the recorded "die" takes) — a short, bright
  // reward sound picked in /hit-sounds.html (KILL_STYLES).
  kill() {
    (KILL_STYLES[killStyle] || KILL_STYLES.poof).play(out(sfxBus, 0.2), rnd(0.96, 1.05));
  },
  bossDown() {
    const d = out(sfxBus, 0.6);
    osc(d, { f: 80, to: 30, dur: 1.2, vol: 0.45 });
    noise(d, { dur: 1.3, vol: 0.5, f: 1200, to: 120, type: "lowpass" });
    [523, 659, 784, 1047].forEach((f, i) =>
      bar(d, { f, at: 0.5 + i * 0.12, dur: 1, vol: 0.14 }),
    );
  },
  slam() {
    const d = out(sfxBus, 0.4);
    osc(d, { f: 70, to: 28, dur: 0.7, vol: 0.7 });
    noise(d, { dur: 0.6, vol: 0.55, f: 600, to: 80, type: "lowpass" });
  },
  // Boss appears / world boss / rage: no animal roar (the slowed recording sounded like a cow).
  // The style is chosen in /hit-sounds.html (BOSS_STYLES).
  roar() {
    (BOSS_STYLES[bossStyle] || BOSS_STYLES.drum).play(out(sfxBus, 0.45));
  },
  // Movement.
  step() {
    const d = out(sfxBus);
    noise(d, { dur: 0.06, vol: 0.12, f: rnd(700, 1100), q: 2.5 });
    osc(d, { f: rnd(90, 110), to: 60, dur: 0.05, vol: 0.08 });
  },
  jump() {
    const d = out(sfxBus);
    noise(d, { dur: 0.14, vol: 0.16, f: 600, to: 2400, q: 1.5, attack: 0.02 });
  },
  land() {
    const d = out(sfxBus);
    osc(d, { f: 120, to: 55, dur: 0.1, vol: 0.25 });
    noise(d, { dur: 0.08, vol: 0.18, f: 700, type: "lowpass" });
  },
  // Rewards and UI.
  coin() {
    const d = out(sfxBus, 0.2);
    if (sample(d, "coin", { vol: 0.6, rate: rnd(1, 1.15) })) return;
    osc(d, { f: 1568, dur: 0.12, vol: 0.08 });
    osc(d, { f: 2093, at: 0.07, dur: 0.3, vol: 0.08 });
  },
  levelUp() {
    const d = out(sfxBus, 0.5);
    [523, 659, 784, 1047, 1319].forEach((f, i) =>
      bar(d, { f, at: i * 0.08, dur: 0.9, vol: 0.16 }),
    );
    noise(d, { at: 0.3, dur: 0.8, vol: 0.12, f: 6000, type: "highpass" });
  },
  click() {
    bar(out(sfxBus, 0.05), { f: rnd(780, 820), dur: 0.12, vol: 0.09 });
  },
  open() {
    const d = out(sfxBus, 0.15);
    bar(d, { f: 587, dur: 0.25, vol: 0.1 });
    bar(d, { f: 880, at: 0.06, dur: 0.3, vol: 0.08 });
  },
  close() {
    const d = out(sfxBus, 0.1);
    bar(d, { f: 784, dur: 0.2, vol: 0.08 });
    bar(d, { f: 523, at: 0.05, dur: 0.25, vol: 0.08 });
  },
  talk() {
    const d = out(sfxBus, 0.1);
    for (let i = 0; i < 3; i++)
      bar(d, { f: rnd(500, 700), at: i * 0.07, dur: 0.1, vol: 0.06 });
  },
  portal() {
    const d = out(sfxBus, 0.7);
    noise(d, { dur: 1.2, vol: 0.35, f: 300, to: 3000, q: 0.8, attack: 0.4 });
    for (let i = 0; i < 6; i++)
      osc(d, { f: 392 * 1.335 ** (i % 4), at: i * 0.1, dur: 0.8, vol: 0.05 });
  },
  clear() {
    const d = out(sfxBus, 0.4);
    [392, 523, 659, 784].forEach((f, i) =>
      bar(d, { f, at: i * 0.11, dur: 0.7, vol: 0.15 }),
    );
    metal(d, { f: 2400, at: 0.45, dur: 0.8, vol: 0.04 });
  },
  death() {
    const d = out(sfxBus, 0.5);
    [392, 349, 311, 262].forEach((f, i) =>
      bar(d, { f, at: i * 0.22, dur: 0.9, vol: 0.13 }),
    );
    osc(d, { f: 98, to: 49, at: 0.2, dur: 1.4, vol: 0.25 });
  },
  potion() {
    const d = out(sfxBus, 0.2);
    for (let i = 0; i < 4; i++)
      osc(d, {
        f: rnd(500, 900),
        to: rnd(900, 1400),
        at: i * 0.05,
        dur: 0.08,
        vol: 0.06,
      });
    bar(d, { f: 1047, at: 0.25, dur: 0.5, vol: 0.08 });
  },
  // Loot by rarity; equip and forge.
  loot(rarity = "common") {
    const d = out(sfxBus, 0.5),
      notes = {
        common: [659, 784],
        rare: [587, 784, 988],
        epic: [523, 659, 784, 1047],
        legendary: [523, 659, 784, 1047, 1319, 1568],
        divine: [659, 988, 1319, 1568, 1976, 2637],
      }[rarity] || [659, 784];
    notes.forEach((f, i) => bar(d, { f, at: i * 0.09, dur: 0.8, vol: 0.13 }));
    if (rarity === "epic" || rarity === "legendary")
      noise(d, { at: 0.2, dur: 1.2, vol: 0.14, f: 7000, type: "highpass" });
    if (rarity === "legendary")
      osc(d, { f: 131, dur: 1.6, vol: 0.2, attack: 0.3 });
  },
  equip() {
    const d = out(sfxBus, 0.15);
    noise(d, { dur: 0.08, vol: 0.25, f: 2500, q: 2 });
    metal(d, { f: 1100, at: 0.03, dur: 0.3, vol: 0.05 });
  },
  buy() {
    SFX.coin();
    bar(out(sfxBus, 0.1), { f: 1319, at: 0.12, dur: 0.3, vol: 0.07 });
  },
  forgeOk() {
    const d = out(sfxBus, 0.4);
    metal(d, { f: 620, dur: 0.6, vol: 0.12 });
    metal(d, { f: 620, at: 0.22, dur: 0.6, vol: 0.12 });
    [784, 988, 1175, 1568].forEach((f, i) =>
      bar(d, { f, at: 0.45 + i * 0.07, dur: 0.7, vol: 0.12 }),
    );
  },
  forgeFail() {
    const d = out(sfxBus, 0.3);
    metal(d, { f: 620, dur: 0.6, vol: 0.12 });
    noise(d, {
      at: 0.2,
      dur: 0.4,
      vol: 0.4,
      f: 2000,
      to: 300,
      type: "lowpass",
    });
    osc(d, { type: "sawtooth", f: 160, to: 90, at: 0.2, dur: 0.4, vol: 0.06 });
  },
  material() {
    const d = out(sfxBus, 0.3);
    metal(d, { f: 1800, dur: 0.5, vol: 0.05 });
    bar(d, { f: 988, at: 0.08, dur: 0.5, vol: 0.1 });
  },
  // TILMO gunner: short punchy shot (no recorded gun take in the CC0 pack).
  shot(arg = {}) {
    const d = out(sfxBus, 0.04), pitch = rnd(0.94, 1.08) * (arg.heavy ? 0.75 : 1);
    osc(d, { type: "triangle", f: 880 * pitch, to: 330 * pitch, dur: 0.08, vol: 0.07, attack: 0.002 });
    noise(d, { dur: 0.06, vol: 0.14, type: "lowpass", f: 1800 * pitch, to: 500, q: 0.4, attack: 0.002 });
    if (arg.heavy) osc(d, { f: 110, to: 50, dur: 0.18, vol: 0.14 });
  },
  hazard() {
    const d = out(sfxBus, 0.3);
    osc(d, { type: "square", f: 880, dur: 0.08, vol: 0.03 });
    osc(d, { type: "square", f: 880, at: 0.14, dur: 0.08, vol: 0.03 });
  },
};

// Play an effect. Rapid repeats of the same effect are thinned so crowds of
// hits don't clip; gap is the minimum spacing in seconds.
// Monster-hit styles, each a different character. Kept as data so the listening page can audition them.
export const HIT_STYLES = {
  pop: { name: "ป๊อก (ฟองสบู่น่ารัก)", play(d, p) {
    osc(d, { f: 420 * p, to: 950 * p, dur: 0.05, vol: 0.09, attack: 0.002 });
    osc(d, { f: 950 * p, to: 700 * p, at: 0.03, dur: 0.05, vol: 0.03, attack: 0.002 });
  } },
  punch: { name: "ตุบ (หมัดนุ่ม ๆ)", play(d, p) {
    noise(d, { dur: 0.07, vol: 0.22, type: "lowpass", f: 600 * p, to: 200, q: 0.7, attack: 0.002 });
    osc(d, { f: 150 * p, to: 70, dur: 0.08, vol: 0.12, attack: 0.002 });
  } },
  slap: { name: "แปะ (การ์ตูน)", play(d, p) {
    noise(d, { dur: 0.045, vol: 0.2, type: "bandpass", f: 1300 * p, q: 1.4, attack: 0.001 });
    osc(d, { f: 340 * p, to: 200, dur: 0.04, vol: 0.05, attack: 0.001 });
  } },
  squish: { name: "บึ๋ง (เด้ง ๆ เหมือนสไลม์)", play(d, p) {
    osc(d, { f: 300 * p, to: 140 * p, dur: 0.09, vol: 0.1, attack: 0.003 });
    osc(d, { type: "triangle", f: 600 * p, to: 260 * p, dur: 0.07, vol: 0.03, attack: 0.003 });
  } },
  wood: { name: "ก๊อก (ไม้เคาะ)", play(d, p) {
    osc(d, { type: "triangle", f: 880 * p, to: 760 * p, dur: 0.05, vol: 0.08, attack: 0.001 });
    osc(d, { f: 1760 * p, dur: 0.02, vol: 0.02, attack: 0.001 });
  } },
  retro: { name: "ติ๊ก (เกม 8-bit)", play(d, p) {
    osc(d, { type: "square", f: 660 * p, to: 330 * p, dur: 0.035, vol: 0.025, attack: 0.001 });
  } },
  real: { name: "ตึ้บ (เสียงจริง เบา ๆ)", play(d, p) {
    if (!sample(d, "thud", { vol: 0.35, rate: p })) noise(d, { dur: 0.06, vol: 0.15, type: "lowpass", f: 700, attack: 0.002 });
  } },
  quiet: { name: "แทบไม่มีเสียง", play(d, p) {
    noise(d, { dur: 0.03, vol: 0.05, type: "lowpass", f: 900 * p, attack: 0.002 });
  } },
};
export const KILL_STYLES = {
  sparkle: { name: "วิ้ง (ประกายสลายตัว)", play(d, p) {
    noise(d, { dur: 0.18, vol: 0.08, type: "lowpass", f: 1800 * p, to: 400, q: 0.4, attack: 0.01 });
    osc(d, { f: 1046 * p, at: 0.03, dur: 0.18, vol: 0.05, attack: 0.003 });
    osc(d, { f: 1568 * p, at: 0.08, dur: 0.22, vol: 0.035, attack: 0.003 });
  } },
  poof: { name: "ฟุ้บ (ควันจาง ๆ)", play(d, p) {
    noise(d, { dur: 0.22, vol: 0.14, type: "lowpass", f: 1200 * p, to: 250, q: 0.5, attack: 0.015 });
    osc(d, { f: 220 * p, to: 110, dur: 0.12, vol: 0.06, attack: 0.004 });
  } },
  bubble: { name: "ป๊อป ๆ (ฟองแตก)", play(d, p) {
    [0, 0.05].forEach((at, i) => osc(d, { f: (500 + i * 250) * p, to: (1100 + i * 300) * p, at, dur: 0.05, vol: 0.07, attack: 0.002 }));
  } },
  chime: { name: "ติ๊ง (ได้รางวัล)", play(d, p) {
    [784, 1175].forEach((f, i) => osc(d, { f: f * p, at: i * 0.06, dur: 0.25, vol: 0.045, attack: 0.003 }));
  } },
  quiet: { name: "เงียบ ๆ (แทบไม่มีเสียง)", play(d, p) {
    noise(d, { dur: 0.08, vol: 0.04, type: "lowpass", f: 900 * p, attack: 0.01 });
  } },
};
// Boss entrance sounds: drums, a gong or a dark magic swell — never a voice.
function boom(d, at, vol = 0.5, f = 90) {
  osc(d, { f, to: 38, at, dur: 0.55, vol, attack: 0.004 });
  noise(d, { at, dur: 0.25, vol: vol * 0.5, type: "lowpass", f: 500, to: 120, q: 0.5, attack: 0.004 });
}
export const BOSS_STYLES = {
  drum: { name: "ตูม ตูม (กลองศึก)", play(d) {
    boom(d, 0, 0.5);boom(d, 0.28, 0.4, 80);boom(d, 0.7, 0.55, 70);
  } },
  gong: { name: "ก้อง (ฆ้องใหญ่)", play(d) {
    boom(d, 0, 0.35, 70);
    metal(d, { f: 160, dur: 2.2, vol: 0.09 });
    metal(d, { f: 240, at: 0.01, dur: 1.6, vol: 0.04 });
  } },
  magic: { name: "วูบ (พลังมืดก่อตัว)", play(d) {
    noise(d, { dur: 1.1, vol: 0.18, type: "bandpass", f: 200, to: 1600, q: 1.2, attack: 0.7 });
    osc(d, { f: 55, dur: 1.4, vol: 0.25, attack: 0.6 });
    [220, 261.6, 329.6].forEach((f, i) => osc(d, { f, at: 0.5 + i * 0.06, dur: 1, vol: 0.04, attack: 0.2 }));
    boom(d, 1.0, 0.45, 75);
  } },
  thunder: { name: "เปรี้ยง (ฟ้าผ่า)", play(d) {
    noise(d, { dur: 0.08, vol: 0.3, type: "highpass", f: 2000, attack: 0.002 });
    noise(d, { at: 0.05, dur: 1.4, vol: 0.35, type: "lowpass", f: 900, to: 90, q: 0.4, attack: 0.02 });
    osc(d, { f: 60, to: 30, at: 0.05, dur: 1.2, vol: 0.3 });
  } },
};
let bossStyle = (() => { try { return localStorage.getItem("tilmo-boss-style") || "drum"; } catch { return "drum"; } })();
export const getBossStyle = () => bossStyle;
export function setBossStyle(name) {
  if (!BOSS_STYLES[name]) return false;
  bossStyle = name;
  try { localStorage.setItem("tilmo-boss-style", name); } catch {}
  return true;
}
let killStyle = (() => { try { return localStorage.getItem("tilmo-kill-style") || "poof"; } catch { return "poof"; } })();
export const getKillStyle = () => killStyle;
export function setKillStyle(name) {
  if (!KILL_STYLES[name]) return false;
  killStyle = name;
  try { localStorage.setItem("tilmo-kill-style", name); } catch {}
  return true;
}
let hitStyle = (() => { try { return localStorage.getItem("tilmo-hit-style") || "pop"; } catch { return "pop"; } })();
export const getHitStyle = () => hitStyle;
export function setHitStyle(name) {
  if (!HIT_STYLES[name]) return false;
  hitStyle = name;
  try { localStorage.setItem("tilmo-hit-style", name); } catch {}
  return true;
}

// Combat effects are budgeted (src/sfx-limit.js) so a screen full of monsters stays a soft patter.
const limiter = new SfxLimiter();
export function sfx(name, arg, gap = 0.03) {
  if (!enabled || !SFX[name] || !init()) return;
  if (ctx.state === "suspended") return;
  const level = limiter.allow(name, ctx.currentTime, gap);
  if (!level) return;
  try {
    effectLevel = Math.max(0, Math.min(1, arg?.volume ?? 1)) * level;
    SFX[name](arg);
  } catch {} finally {
    effectLevel = 1;
  }
}

// ---------- music ----------
// Procedural soundtrack. Town stays gentle; the field and boss use a brighter,
// more defined beat so combat has a different pace from exploring the city.
export const SONGS = {
  // chords as semitones above A2 (110 Hz); melody notes are scale degrees picked per bar.
  town:  { bpm: 68, gain: 0.9, kick: 0, hat: 0.35, cut: 1500, swing: 0.6,
           chords: [[8, 12, 15, 19], [7, 10, 14, 17], [5, 8, 12, 15], [3, 7, 10, 14]],   // Fmaj7 Em7 Dm7 Cmaj7
           scale: [3, 5, 7, 10, 12, 15, 17] },
  field: { bpm: 106, gain: 0.83, kick: 1, hat: 0.78, cut: 2600, swing: 0.54, drive: 1,
           chords: [[0, 3, 7, 10, 14], [8, 12, 15, 19], [3, 7, 10, 14], [10, 14, 17, 21]], // Am9 Fmaj7 Cmaj7 G6
           scale: [0, 3, 5, 7, 10, 12, 15] },
  boss:  { bpm: 126, gain: 0.8, kick: 1, hat: 0.95, cut: 3100, swing: 0.5, drive: 2,
           chords: [[5, 8, 12, 15, 19], [1, 5, 8, 12], [10, 13, 17, 20], [7, 11, 14, 17]], // Dm9 Bbmaj7 Gm7 E7
           scale: [5, 8, 10, 12, 15, 17, 20] },
};
const TRACKS = SONGS, FADE = 1.6, AHEAD = 1.6, A2 = 110;
const hz = (semi) => A2 * 2 ** (semi / 12);
let song = null, songTimer = 0;
// Kept for the entry flow: nothing needs downloading any more.
export function prepareMusic() { return Promise.resolve(); }

function voice(dest, { f, t, dur, vol, type = "sine", attack = 0.02, release = 0.4, detune = 0 }) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = f; o.detune.value = detune;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(vol * 0.45, t + attack + dur * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + release);
  o.connect(g).connect(dest); o.start(t); o.stop(t + dur + release + 0.05);
}
// Electric-piano-ish: sine fundamental, quiet octave and a soft bell partial.
function keys(dest, f, t, dur, vol) {
  voice(dest, { f, t, dur, vol, attack: 0.012, release: 0.6 });
  voice(dest, { f: f * 2, t, dur: dur * 0.5, vol: vol * 0.18, attack: 0.01, release: 0.3, detune: 4 });
  voice(dest, { f: f * 4.02, t, dur: 0.12, vol: vol * 0.05, attack: 0.004, release: 0.15 });
}
function hit(dest, t, { dur, vol, type = "highpass", f = 7000, q = 0.7 }) {
  const src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(fl).connect(g).connect(dest); src.start(t, Math.random() * 0.9); src.stop(t + dur + 0.05);
}
function kick(dest, t, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  o.connect(g).connect(dest); o.start(t); o.stop(t + 0.4);
}

// One bar of the song, starting at t (4 beats).
function playBar(S, bar, t) {
  const cfg = S.cfg, beat = 60 / cfg.bpm, chord = cfg.chords[bar % cfg.chords.length], d = S.bus;
  const eighth = (n) => t + beat * (Math.floor(n / 2) + (n % 2 ? cfg.swing : 0));
  // Chord: lightly strummed, held for the bar.
  chord.forEach((semi, i) => keys(d, hz(semi + 12), t + i * 0.025 + Math.random() * 0.01, beat * 3.6, 0.05));
  // Bass: root on 1, fifth or root again on the "and" of 3.
  voice(d, { f: hz(chord[0] - 12), t, dur: beat * 1.6, vol: 0.16, attack: 0.03, release: 0.3 });
  voice(d, { f: hz(chord[0] - 12 + (bar % 2 ? 7 : 0)), t: eighth(5), dur: beat * 1.2, vol: 0.12, attack: 0.03, release: 0.3 });
  if (cfg.drive) {
    const rhythm = cfg.drive === 2 ? [0, 2, 3, 5, 6] : [0, 3, 4, 7];
    for (const [i, n] of rhythm.entries())
      keys(d, hz(chord[i % chord.length] + 12), eighth(n), beat * 0.33, i === 0 ? 0.053 : 0.032);
  }
  // Melody: a few slow notes from the scale, sometimes resting for a whole bar.
  if (bar % 4 !== 3 && Math.random() < 0.8) {
    const picks = [0, 3, 4, 6].filter(() => Math.random() < 0.55);
    for (const n of picks)
      keys(d, hz(cfg.scale[Math.floor(Math.random() * cfg.scale.length)] + 24), eighth(n) + Math.random() * 0.02, beat * 0.9, 0.035);
  }
  // Drums: soft kick, brushed hats on the swung eighths, a quiet rim on 2 and 4.
  for (let n = 0; n < 8; n++) {
    if (cfg.hat && (n % 2 === 0 || Math.random() < 0.5)) hit(d, eighth(n), { dur: 0.05, vol: 0.022 * cfg.hat * (n % 2 ? 0.6 : 1) });
  }
  if (cfg.kick) {
    kick(d, t, 0.22);
    kick(d, eighth(cfg.drive === 2 ? 4 : 5), 0.17);
    if (cfg.drive === 2) kick(d, eighth(7), 0.11);
  }
  for (const b of [1, 3]) hit(d, t + beat * b, { dur: 0.12, vol: cfg.kick ? 0.035 : 0.018, type: "bandpass", f: 1800, q: 1.2 });
  // Vinyl crackle.
  for (let i = 0; i < 6; i++) if (Math.random() < 0.5) hit(d, t + Math.random() * beat * 4, { dur: 0.008, vol: 0.01 + Math.random() * 0.012, f: 3000 });
}

function scheduleSong() {
  const S = song;
  if (!S || !ctx || ctx.state === "suspended" || !musicEnabled) return;
  const barLen = (60 / S.cfg.bpm) * 4;
  if (S.next < now()) S.next = now() + 0.05; // after a hidden tab or a pause, rejoin on time
  while (S.next < now() + AHEAD) { playBar(S, S.bar++, S.next); S.next += barLen; }
}

function startMusic(name) {
  const previous = song;
  song = null;
  mood = name;
  if (previous) {
    const g = previous.out.gain;
    g.cancelScheduledValues(now()); g.setValueAtTime(g.value, now()); g.linearRampToValueAtTime(0, now() + FADE);
    setTimeout(() => previous.out.disconnect(), (FADE + AHEAD + 0.5) * 1000);
  }
  const cfg = SONGS[name];
  if (!cfg || !ctx) return;
  // Everything in a song shares one warm low-pass and a touch of reverb.
  const bus = ctx.createBiquadFilter(), out = ctx.createGain(), wet = ctx.createGain();
  bus.type = "lowpass"; bus.frequency.value = cfg.cut; bus.Q.value = 0.4;
  out.gain.setValueAtTime(0, now()); out.gain.linearRampToValueAtTime(cfg.gain, now() + FADE);
  wet.gain.value = 0.35;
  bus.connect(out).connect(musicBus); out.connect(wet).connect(reverb);
  song = { cfg, bus, out, bar: 0, next: now() + 0.1 };
  scheduleSong();
  if (!songTimer) songTimer = setInterval(scheduleSong, 250);
}

// Switch area music; repeated snapshots leave the current song playing.
export function music(name) {
  wantMood = Object.hasOwn(TRACKS, name) ? name : null;
  if (ctx && ctx.state !== "suspended" && wantMood !== mood)
    startMusic(wantMood);
}
