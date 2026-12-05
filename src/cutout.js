// Cutout (paper-doll) hero: separate part pictures (face, eyes, mouth, hair, torso, arms, legs)
// from assets/sprites/heroes/cutout-knight/ placed on a small bone skeleton and posed in code
// every frame. Poses are worked out from the same inputs drawToonHero gets (time, stride,
// attacking, skill pose), so there is no per-hero state and any number of heroes can share it.
// Which hair, eyes, mouth, skin and outfit are drawn comes from the hero's look (hero-look.js),
// and the weapon is the hero's tiered class weapon from weapons.js, held in the rig's hand.
// Until the pictures are in (or outside a browser) cutoutReady() is false and toon.js keeps
// drawing the old code-drawn hero.
import {drawWeapon} from './weapons.js';
import {resolveLook} from './hero-look.js';

const DIR = '/assets/sprites/heroes/cutout-knight/';
// A release stamps this module's URL (?v=...); the rig and its pictures reuse that stamp so a new
// release never pairs fresh code with a cached old rig.
const V = new URL(import.meta.url).search;
const D = Math.PI / 180;
let rig = null, ready = false, resolveReady;
// Resolves once every part picture is in, so one-shot drawings (class cards, lobby) can redraw.
export const whenCutoutReady = new Promise(r => {resolveReady = r;});
const raster = new Map(); // art name -> canvas at rig.res
const tinted = new Map(); // `${art}|${colour}|${shade}` -> canvas

function load() {
  if (typeof Image === 'undefined' || typeof document === 'undefined' || typeof fetch === 'undefined') return;
  fetch(`${DIR}rig.json${V}`).then(r => r.json()).then(data => {
    rig = data;
    const names = Object.keys(rig.arts);
    let left = names.length;
    for (const name of names) {
      const art = rig.arts[name], [w, h] = rig.frames[art.frame].size, img = new Image();
      img.onload = () => {
        // SVGs are drawn into a canvas at rig.res so they stay sharp when the hero is scaled up.
        const cv = document.createElement('canvas');cv.width = w * rig.res;cv.height = h * rig.res;
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        raster.set(name, cv);
        if (--left === 0) {ready = true;resolveReady();}
      };
      img.onerror = () => {left = -1;};
      img.src = `${DIR}${art.file}${V}`;
    }
  }).catch(() => {});
}
load();
export const cutoutReady = () => ready;

// Light-grey parts (hair, cloth, scarf, iris) take their colour by multiplying.
function partCanvas(name, colour, shade = 1) {
  const key = `${name}|${colour}|${shade}`;
  let cv = tinted.get(key);
  if (cv) return cv;
  const src = raster.get(name);
  if (!colour && shade === 1) return src;
  cv = document.createElement('canvas');cv.width = src.width;cv.height = src.height;
  const c = cv.getContext('2d');
  c.drawImage(src, 0, 0);
  c.globalCompositeOperation = 'multiply';
  if (colour) {c.fillStyle = colour;c.fillRect(0, 0, cv.width, cv.height);}
  if (shade !== 1) {const v = Math.round(255 * shade);c.fillStyle = `rgb(${v},${v},${v})`;c.fillRect(0, 0, cv.width, cv.height);}
  c.globalCompositeOperation = 'destination-in';
  c.drawImage(src, 0, 0);
  tinted.set(key, cv);
  return cv;
}

const ease = t => 1 - (1 - t) ** 3;
const SWING = .2; // the knight's basic swing time in model.js
// Where a basic swing is: q runs 0..1 over the swing, k is the eased strike after a short wind-up,
// and consecutive swings alternate between an overhead chop and a rising cut. Without the timer
// (party allies only pass `attacking`), the swing simply loops on the clock.
function swingState(time, swing) {
  const left = swing == null ? SWING - (time % SWING) : Math.min(SWING, swing);
  const q = 1 - left / SWING, start = time - q * SWING;
  return {q, k: q < .2 ? 0 : ease(Math.min(1, (q - .2) / .3)), variant: Math.floor(start / .37) % 2};
}
const lerp = (a, b, t) => a + (b - a) * t;
const REST = {armF: -10, armB: 10, hand: 0};
// Ranged classes aim instead of swinging: the weapon's angle in degrees while aiming (0 = the art
// as painted: guns point forward, staffs and bows stand up) and its tilt when held at rest.
const AIM = {gunner: 0, mage: 55, cleric: 45, archer: 4};
const GRIP = {gunner: -80, mage: -50, cleric: -50, archer: -55};
// The face looks a little further toward where the body faces than the head picture is drawn, so
// the head turns with the body instead of twisting at the neck: features shift forward and the far
// eye narrows (rig units, scale).
const TURN = {eyes: 5, eyeScale: .93, mouth: 5.5, hair: 4, hairScale: .96, hood: 4, hoodScale: .96};

// Bone angles in degrees (clockwise); positive arm angles swing the hand backwards.
// Arm angles past 180 mean the arm went over the top (a slash), not back down.
// Part of a move: 0 before a, 1 after b, eased in between.
const seg = (q, a, b) => ease(Math.max(0, Math.min(1, (q - a) / (b - a))));
// Arm angle for the blade to point straight along the arm (see weapon(): blade angle = hand bone + 70 - 90).
const OUT = 110;
// A spin: which way the knight faces at turn t (one turn per 1), front-right, front-left, back-left, back-right.
const turnAt = t => [{left: false, back: false}, {left: true, back: false}, {left: true, back: true}, {left: false, back: true}][Math.floor(((t % 1) + 1) % 1 * 4)];
// One move per knight skill. q runs 0..1 over the 0.5 s skill pose; P.fx lists effects drawn around the knight.
const MOVES = {
  // Sword Whirl: two full spins with the blade held straight out and a ring of steel around the body.
  whirl({P, set, flex, q}) {
    flex(0, 10);
    const k = Math.sin(q * Math.PI);
    P.turn = turnAt(Math.min(1, q / .9) * 2);
    set('armF', -95, 0, 0);set('hand', OUT);set('armB', 80);P.hips.y -= 2 * k;
    set('legF', -14);set('legB', 14);
    P.fx.push({type: 'ring', y: -34, r: 60, a: k});
  },
  // Dragon Storm: a faster triple spin, crouched low, inside two rings.
  dragonstorm({P, set, flex, q}) {
    flex(0, 10);
    const k = Math.sin(q * Math.PI);
    P.turn = turnAt(Math.min(1, q / .95) * 3);
    set('armF', -80);set('hand', OUT);set('armB', 95);P.hips.y += 3 * k;
    set('legF', -24);set('legB', 24);
    P.fx.push({type: 'ring', y: -30, r: 72, a: k}, {type: 'ring', y: -30, r: 50, a: k * .7});
  },
  // Crescent Wave: a huge overhead slash that throws a moon-shaped wave off the blade.
  wave({P, set, lean, flex, q}) {
    const w = seg(q, 0, .25), k = seg(q, .25, .5);
    flex(lerp(85 * w, 4, k), lerp(30 * w, 25, k));
    P.weaponBehind = w > .3 && k < .3;
    set('armF', lerp(lerp(-10, 110, w), 290, k));set('hand', lerp(lerp(0, 90, w), 140, k));
    set('armB', lerp(lerp(10, -40, w), 50, k));
    lean(lerp(-10 * w, 20, k), lerp(-3 * w, 8, k));
    set('legF', -30 * k, 4 * k);set('legB', 24 * k);
    if (k > 0) P.smear = {from: 110, to: P.armF.r, k, q: q * .9, R: 80};
    if (q > .45) P.fx.push({type: 'crescent', x: 30 + seg(q, .45, 1) * 70, y: -40, r: 42, a: 1 - seg(q, .6, 1)});
  },
  // Judgement: point the sword at the sky, let it glow, then bring it down on the enemy.
  judgement({P, set, lean, flex, q}) {
    const up = seg(q, 0, .25), down = seg(q, .7, .9);
    flex(lerp(lerp(20, 8, up), 60, seg(q, .6, .7)) * (1 - down) + 6 * down, 15);
    set('armF', lerp(lerp(-10, 222, up), 275, down));set('hand', lerp(lerp(0, OUT, up), 140, down));
    set('armB', lerp(10, -150, up) * (1 - down) + 30 * down);
    set('head', -10 * up * (1 - down));P.hips.y -= 4 * up * (1 - down);
    lean(lerp(-4 * up, 14, down), 6 * down);set('legF', -20 * down);set('legB', 16 * down);
    P.weaponBehind = q > .1 && q < .75;
    if (q > .25 && q < .8) P.fx.push({type: 'tipglow', r: 7 + Math.sin(q * 40) * 1.5, a: seg(q, .25, .4)});
    if (down > 0) P.smear = {from: 222, to: P.armF.r, k: down, q: .5 + down * .3, R: 70};
  },
  // Piercing Charge: crouch back, then dash through with the blade thrust out and speed lines behind.
  charge({P, set, lean, flex, q}) {
    const c = seg(q, 0, .2), d = seg(q, .2, .4), r = seg(q, .8, 1);
    flex(lerp(lerp(20, 80, c), 0, d) + 20 * r, lerp(20, 40, d));
    const out = d * (1 - r);
    set('armF', lerp(lerp(-10, 60, c), -95, d));set('hand', OUT);set('armB', lerp(10, 75, d));
    P.hips.x = lerp(-5 * c, 18, out);P.hips.y += lerp(3 * c, 1, d);
    lean(lerp(-8 * c, 24, out));set('legF', lerp(-10 * c, -48, out));set('legB', lerp(10 * c, 44, out));
    set('head', 6 * out);
    if (d > 0) P.fx.push({type: 'speed', a: out});
  },
  // Earth Split: jump with the sword overhead in both hands and stab it into the ground.
  quake({P, set, lean, flex, q}) {
    const jump = seg(q, 0, .3), slam = seg(q, .3, .42);
    flex(lerp(lerp(20, 70, jump), 10, slam), lerp(lerp(20, 70, jump), 10, slam));
    const air = jump * (1 - slam);
    set('armF', lerp(lerp(-10, 100, jump), -40, slam));set('hand', lerp(lerp(0, 120, jump), 150, slam));
    set('armB', lerp(lerp(10, 100, jump), -40, slam));
    P.hips.y += -18 * air + 5 * slam;lean(lerp(-8 * jump, 22, slam), 6 * slam);
    set('legF', lerp(-30 * air, -36, slam), 0, -4 * air);set('legB', lerp(30 * air, 30, slam), 0, -4 * air);
    if (q > .4) P.fx.push({type: 'shock', r: 20 + seg(q, .4, 1) * 70, a: 1 - seg(q, .55, 1)});
  },
  // Blade Rain: twirl the sword above the head like a beacon while light sparkles fall.
  bladerain({P, set, flex, q, time}) {
    flex(40, 30);
    const k = Math.sin(q * Math.PI);
    set('armF', 215);set('hand', OUT + seg(q, .05, .9) * 1080);set('armB', -165);
    P.hips.y -= 5 * Math.abs(Math.sin(q * Math.PI * 2));set('head', -10);
    P.fx.push({type: 'tipglow', r: 6, a: k}, {type: 'sparkles', a: k, t: time});
  },
  // Heaven's Sword: leap up, sword cocked behind the head in both hands, and split the ground.
  heavensword({P, set, lean, flex, q}) {
    const w = seg(q, 0, .32), k = seg(q, .32, .5);
    flex(lerp(90 * w, 4, k), lerp(90 * w, 8, k));
    P.weaponBehind = w > .3 && k < .3;
    const air = w * (1 - k);
    set('armF', lerp(lerp(-10, 100, w), 292, k));set('hand', lerp(lerp(0, 95, w), 140, k));
    set('armB', lerp(lerp(10, 100, w), 285, k));
    P.hips.y += -14 * air + 3 * k;lean(lerp(-12 * w, 26, k), 8 * k);
    set('legF', lerp(-26 * air, -38, k), 0, -3 * air);set('legB', lerp(26 * air, 30, k), 0, -3 * air);
    if (k > 0) P.smear = {from: 100, to: P.armF.r, k, q: q * .9, R: 92};
    if (q > .48) P.fx.push({type: 'burst', x: 52, y: -4, r: 16 + seg(q, .48, .8) * 30, a: 1 - seg(q, .6, 1)});
  },
  // World Splitter: crouch with the blade low behind, then rip a giant rising cut that splits the screen.
  worldsplitter({P, set, lean, flex, q}) {
    const w = seg(q, 0, .3), k = seg(q, .3, .5);
    flex(lerp(55 * w, 4, k), lerp(55 * w, 8, k));
    set('armF', lerp(lerp(-10, 55, w), -150, k));set('hand', lerp(lerp(0, 80, w), 80, k));
    set('armB', lerp(lerp(10, 55, w), -140, k));
    P.hips.y += 5 * w * (1 - k) - 8 * k;lean(lerp(16 * w, -14, k), lerp(-4 * w, 8, k));
    set('legF', lerp(-10 * w, -30, k));set('legB', lerp(14 * w, 26, k));set('head', lerp(6 * w, -10, k));
    if (k > 0) P.smear = {from: 55, to: P.armF.r, k, q: q * .9, R: 96};
    if (q > .45) P.fx.push({type: 'streak', a: 1 - seg(q, .55, 1), w: seg(q, .45, .6)});
  }
};

// Elbows: poses set the arm (shoulder) and blade (hand) angles as if the arm were straight, plus an
// elbow flex in degrees (P.flex, front and back). The forearm bends forward by the flex and the hand
// is turned back by the same amount, so the blade keeps its angle while the elbow moves the fist.
// Legs work the same way: P.knee bends each shin back, P.toe tilts each foot (positive lifts the
// heel), and the feet otherwise stay flat. The hips then sit at whatever height puts the lowest
// heel or toe on the ground, so spread or bent legs crouch the body instead of sinking into the floor.
const THIGH = 17, SHIN = 15, SOLE = 4, HEEL = -7, TOE = 15, KNEE = 6;
const reach = (leg, k, t) => (leg.y || 0) + THIGH * Math.cos(leg.r * D) + SHIN * Math.cos((leg.r + k) * D) +
  Math.max(HEEL * Math.sin(t * D), TOE * Math.sin(t * D)) + SOLE * Math.cos(t * D);
const STAND = reach({r: 0}, KNEE, 0);
function poseFor(o) {
  const P = poseRaw(o), [ff, fb] = P.flex || [20, 20];
  P.foreF = {r: -ff, x: 0, y: 0};P.foreB = {r: -fb, x: 0, y: 0};
  P.hand = {...(P.hand || {r: 0, x: 0, y: 0})};P.hand.r += ff;
  P.legF = P.legF || {r: 0, x: 0, y: 0};P.legB = P.legB || {r: 0, x: 0, y: 0};
  // Without explicit knees, a leg stepped forward bends its knee over the foot like a lunge.
  const lunge = (leg) => KNEE + Math.max(0, -leg.r - 8) * .9;
  const [kF, kB] = P.knee || [lunge(P.legF), lunge(P.legB)], [tF, tB] = P.toe || [0, 0];
  P.hips = {...(P.hips || {r: 0, x: 0, y: 0})};
  const hr = P.hips.r || 0;
  P.shinF = {r: kF, x: 0, y: 0};P.footF = {r: tF - hr - P.legF.r - kF, x: 0, y: 0};
  P.shinB = {r: kB, x: 0, y: 0};P.footB = {r: tB - hr - P.legB.r - kB, x: 0, y: 0};
  P.hips.y = (P.hips.y || 0) + STAND - Math.max(reach(P.legF, kF, tF), reach(P.legB, kB, tB));
  return P;
}

export function poseRaw({time, moving, phase, attacking, pose, swing, job, hideWeapon}) {
  const P = {};
  const set = (b, r = 0, x = 0, y = 0) => {P[b] = {r, x, y};};
  const flex = (f, b = f) => {P.flex = [f, b];};
  if (moving) {
    // Human gait: each thigh sweeps back through stance with the foot planted (heel strike, flat,
    // push-off onto the toe) and swings forward with the knee folded so the foot clears the ground.
    // A cycle covers about 60 world units, so the planted foot keeps pace with the ground. The hips
    // dip at double support and rise over the passing leg (from the leg geometry in poseFor), and
    // the arms swing against the legs, elbows bending more on the forward swing.
    const p = phase * 1.6, A = 26, TAU = Math.PI * 2;
    const leg = (a) => {
      const u = ((a % TAU) + TAU) % TAU, swing = u > Math.PI;
      const knee = KNEE + (swing ? 54 * Math.pow(Math.sin(u - Math.PI), 1.3) : 5 * Math.sin(u));
      const toe = swing ? lerp(28, -12, ease((u - Math.PI) / Math.PI)) :
        u < .25 * Math.PI ? -12 * (1 - u / (.25 * Math.PI)) : 30 * seg(u / Math.PI, .62, 1);
      return {r: -A * Math.cos(u), knee, toe};
    };
    const F = leg(p), B = leg(p + Math.PI), c = Math.cos(p), s = Math.sin(p);
    set('legF', F.r);set('legB', B.r);P.knee = [F.knee, B.knee];P.toe = [F.toe, B.toe];
    set('hips');
    set('torso', 5 + Math.abs(s) * 1.5);set('head', -2 - Math.abs(s) * 1.5);
    set('armF', 2 + 14 * c);set('armB', 4 - 26 * c);
    set('tail', 36 + Math.sin(p * 2) * 10);
    flex(24 + 14 * Math.max(0, -c), 16 + 30 * Math.max(0, c));
  } else {
    const s = Math.sin(time * 2.6);
    set('hips', 0, 0, s * 0.9);set('torso', s * .6);set('head', -s * 1.2);
    set('armF', REST.armF + s * 3);set('armB', REST.armB - s * 3);set('tail', 10 + Math.sin(time * 2.6 + 1) * 6);flex(22, 18);
    if (job === 'novice') {
      set('legF', -11);
      set('legB', 12);
      flex(29, 24);
      if (hideWeapon) {set('armF', -3 + s * 2);set('armB', 5 - s * 2);flex(8, 10);}
    }
  }
  const q = pose ? 1 - pose.life / pose.max : 0, kind = pose?.kind;
  const lean = (r, x = 0) => {P.torso.r += r;P.hips.x = (P.hips.x || 0) + x;};
  // Knight skills each have their own move (MOVES below); other skill poses fall back to their kind.
  if (pose?.skill && MOVES[pose.skill]) {P.fx = [];MOVES[pose.skill]({P, set, lean, flex, q, time});P.skill = pose.skill;return P;}
  if (kind === 'slash') {
    // Wind-up behind, then over the top and down in front.
    const w = q < .3 ? ease(q / .3) : 1, k = q < .3 ? 0 : ease(Math.min(1, (q - .3) / .3));
    set('armF', lerp(lerp(-10, 100, w), 265, k));set('hand', lerp(lerp(0, 150, w), 145, k));
    set('armB', lerp(-25, 35, k));lean(lerp(-8, 14, k), lerp(-3, 7, k));
    set('legF', lerp(-6, -28, k));set('legB', lerp(6, 22, k));
  } else if (kind === 'raise') {
    const k = Math.sin(q * Math.PI);
    set('armF', 205);set('hand', 95);set('armB', -175);P.hips.y -= 4 * k;set('head', -6);
  } else if (kind === 'spin') {
    set('armF', 265);set('hand', 105);set('armB', 90);lean(4);
  } else if (kind === 'thrust') {
    set('armF', 270);set('hand', 110);set('armB', 40);lean(14, 8);set('legF', -30);set('legB', 24);
  } else if (kind === 'recoil') {
    const k = Math.sin(q * Math.PI);
    set('armF', 30 * k - 10);set('armB', 30 * k + 10);lean(-14 * k, -5 * k);set('head', -12 * k);
  } else if (kind === 'hug') {
    const k = Math.sin(q * Math.PI);
    set('armF', -70 - 20 * k);set('hand', 60);set('armB', -60 - 20 * k);lean(10 * k);
  } else if (kind === 'throw') {
    if (q < .5) {set('armF', 150);set('hand', 160);lean(-6);} else {set('armF', 260);set('hand', 120);lean(10, 4);}
  } else if (attacking && AIM[job] !== undefined) {
    // Aim the weapon at the target with a small kick each shot; archers draw the string to the chest.
    const s = swingState(time, swing), k = Math.sin(s.q * Math.PI);
    P.aim = AIM[job];
    set('armF', -84 + 6 * k);
    if (job === 'archer') {set('armB', -72 - 6 * k);flex(6, 115);}
    else if (job === 'gunner') {set('armB', -62);flex(8, 50);}
    else {set('armB', 25 - 30 * k);flex(12, 30);}
    lean(job === 'gunner' ? -5 * k : 6 * k, job === 'gunner' ? -2 * k : 1.5 * k);
    set('legF', -16);set('legB', 14);
  } else if (attacking) {
    const s = swingState(time, swing);
    if (s.variant === 0) {
      // Overhead chop: cock the blade back, then whip it over the top and lunge in.
      const w = ease(Math.min(1, s.q / .2)), k = s.k;
      set('armF', lerp(lerp(-10, 120, w), 282, k));set('hand', lerp(lerp(0, 80, w), 138, k));
      set('armB', lerp(lerp(10, -35, w), 45, k));
      lean(lerp(-9 * w, 18, k), lerp(-3 * w, 8, k));P.hips.y += lerp(1.5 * w, -1.5, k);
      set('legF', lerp(-4 * w, -30, k), lerp(0, 4, k));set('legB', lerp(4 * w, 24, k));
      flex(lerp(80 * w, 6, k), lerp(30 * w, 25, k));
      P.weaponBehind = w > .3 && k < .3;
      P.smear = {from: 120, to: P.armF.r, k, q: s.q};
    } else {
      // Rising cut: crouch with the blade low behind, then rip it up through the front.
      const w = ease(Math.min(1, s.q / .2)), k = s.k;
      set('armF', lerp(lerp(-10, 45, w), -150, k));set('hand', lerp(lerp(0, 75, w), 80, k));
      set('armB', lerp(lerp(10, 40, w), -40, k));
      lean(lerp(12 * w, -12, k), lerp(-2 * w, 6, k));P.hips.y += lerp(3 * w, -3.5, k);
      set('legF', lerp(-6 * w, -26, k), lerp(0, 4, k));set('legB', lerp(8 * w, 18, k));
      set('head', lerp(4 * w, -8, k));
      flex(lerp(65 * w, 8, k), lerp(20 * w, 30, k));
      P.smear = {from: 45, to: P.armF.r, k, q: s.q};
    }
  }
  return P;
}

// A stable number per character, so each one keeps its own blink rhythm: an explicit blinkSeed
// (a name or id) when the caller has one, otherwise the look and class it is drawn with.
const seeds = new Map();
function blinkSeed(o, look) {
  const key = o.blinkSeed !== undefined ? String(o.blinkSeed)
    : [o.job, look.hair, look.hairColour, look.eyeColour, look.eyes, look.skin, look.outfit, look.outfitColour].join('|');
  let h = seeds.get(key);
  if (h === undefined) {
    h = 2166136261;
    for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
    h >>>= 0;
    if (seeds.size > 500) seeds.clear();
    seeds.set(key, h);
  }
  return h;
}

// Blink for a moment every 2.8-4.6 s, at a point of the cycle and a pace of the character's own;
// about a third of the characters sometimes blink twice.
export function blinking(time, seed) {
  const period = 2.8 + (seed % 1000) / 1000 * 1.8, at = ((seed >>> 10) % 1000) / 1000 * period;
  const cycle = Math.floor((time + at) / period), t = (time + at) - cycle * period;
  if (t > period - .12) return true;
  const twice = (seed >>> 20) % 3 === 0 && (cycle + (seed >>> 22)) % 2 === 0;
  return twice && t > period - .36 && t < period - .24;
}

function face(o, look) {
  const {pose, attacking, time, back} = o;
  if (back) return {eyes: null, mouth: null};
  const kind = pose?.kind;
  if (pose?.skill && MOVES[pose.skill]) return {eyes: 'focus', mouth: 'open'};
  if (kind === 'recoil') return {eyes: 'wince', mouth: 'open'};
  if (kind === 'raise') return {eyes: 'happy', mouth: 'open'};
  if (kind || attacking) return {eyes: 'focus', mouth: attacking && !kind ? 'open' : 'flat'};
  return {eyes: blinking(time, blinkSeed(o, look)) ? 'closed' : look.eyes, mouth: look.mouth};
}

// Blade trail: a crescent swept by the sword tip from where the strike began to where the arm is
// now, thickest at the leading edge, fading out over the follow-through.
export function smear(c, at, {from, to, k, q, R = 64}, tint) {
  if (k <= 0 || q > .85) return;
  const fade = q < .55 ? 1 : 1 - (q - .55) / .3, n = 16;
  const shape = (outer, inner) => {
    c.beginPath();
    for (let i = 0; i <= n; i++) {const a = (90 + lerp(from, to, i / n)) * D;c.lineTo(at.x + Math.cos(a) * R * outer, at.y + Math.sin(a) * R * outer);}
    for (let i = n; i >= 0; i--) {const t = i / n, a = (90 + lerp(from, to, t)) * D, r = R * (outer - inner * t);c.lineTo(at.x + Math.cos(a) * r, at.y + Math.sin(a) * r);}
    c.closePath();c.fill();
  };
  c.save();
  c.globalAlpha *= .55 * fade;c.fillStyle = tint || '#9fd8ff';shape(1.06, .62);
  c.globalAlpha /= .55;c.globalAlpha *= .9;c.fillStyle = '#ffffff';shape(1, .3);
  c.restore();
}

// Draw a hero with its feet at (0,0) in the caller's space, `size` px per rig unit.
// o: drawToonHero's options plus phase, left, back, `look` (a hero-look.js code or resolveLook()
// result), `scarf` colour and `job` (whose tiered weapon is held).
export function drawCutoutHero(c, o) {
  const {size, tier = 0, plus = 0, time = 0, attacking = false, job = 'knight'} = o;
  const look = typeof o.look === 'object' && o.look ? o.look : resolveLook(o.look, o.appearance);
  // Each class wears its own outfit; novices wear the one picked in the creator.
  const outfit = (!look.outfitOverride && rig.slots.outfit['job-' + job]) || rig.slots.outfit[look.outfit] || rig.slots.outfit.onesie, hair = rig.slots.hair[look.hair] || rig.slots.hair.tousled;
  const colours = {hair: look.hairColour, eyes: look.eyeColour, cloth: (outfit.sleeve ? null : o.armorColour) || (look.custom ? look.outfitColour : outfit.cloth || look.outfitColour), skin: look.skin,
    pants: outfit.pants || look.outfitColour, scarf: o.scarf || '#e0574a'};
  const P = poseFor(o), f = face(o, look);
  const novice = job === 'novice';
  const frontierOutfit = Boolean(outfit.sleeve);
  const headScale = (look.headScale || 1) * (frontierOutfit ? .86 : novice ? .94 : 1);
  // A spinning skill turns the knight round: mirror against the facing it started with.
  const left = P.turn ? P.turn.left !== o.left : o.left, back = P.turn ? P.turn.back : o.back;
  if (P.turn && back) {f.eyes = null;f.mouth = null;}
  const world = {};
  for (const [name, parent, bx, by] of rig.bones) {
    const p = P[name] || {r: 0, x: 0, y: 0}, par = parent ? world[parent] : {x: 0, y: 0, r: 0};
    // A wider hip stance leaves room for both boots at the sprite's normal scale.
    const hipOffset = novice && (name === 'legF' || name === 'legB') ? Math.sign(bx) * 2 : 0;
    const lx = bx + hipOffset + (p.x || 0), ly = by + (p.y || 0), cr = Math.cos(par.r * D), sr = Math.sin(par.r * D);
    world[name] = {x: par.x + lx * cr - ly * sr, y: par.y + lx * sr + ly * cr, r: par.r + (p.r || 0)};
  }
  c.save();c.scale(left ? -size : size, size);
  // Landing squash: wider and shorter, feet stay on the ground.
  if (P.squash) c.scale(1 + P.squash * .035, 1 - P.squash * .035);
  const part = (name, bone, rot = 0, shade = 1, dx = 0, sx = 1, underBrim = false) => {
    const art = rig.arts[name], fr = rig.frames[art.frame], b = world[bone];
    c.save();c.translate(b.x, b.y);c.rotate((b.r + rot) * D);
    if (bone === 'head') c.scale(headScale, headScale);
    if (underBrim) {
      // Leather-cap brim is at y=-42 in head space. Keep the temples and bangs below it.
      c.beginPath();c.rect(-29, -43, 68, 51);c.clip();
    }
    if (novice && name === 'foot') c.scale(1.08, 1);
    if (dx || sx !== 1) {c.translate(dx, 0);c.scale(sx, 1);}
    c.drawImage(partCanvas(name, art.tint ? colours[art.tint] : null, shade), -fr.pivot[0], -fr.pivot[1], fr.size[0], fr.size[1]);
    c.restore();
  };
  // The hero's own tiered weapon replaces the rig's sword picture.
  const weapon = () => {
    const b = world.hand;
    c.save();c.translate(b.x, b.y);c.rotate((P.aim !== undefined ? P.aim : b.r + 70 + (GRIP[job] || 0)) * D);c.scale(1 / size, 1 / size);
    // The bow is painted bending left; mirror it so its limbs bend toward the target, string at the chest.
    if (job === 'archer') c.scale(-1, 1);
    drawWeapon(c, job, tier, time, {attacking, plus,element:o.element});c.restore();
  };
  if (P.fx) for (const e of P.fx) effect(c, e, world, colours.scarf, true);
  // Equipped helmets replace decorative hoods; bands and crowns still show hair.
  const cosmeticHat = rig.slots.headwear[look.hat];
  const wearHelmet = o.drawHelmet && !cosmeticHat?.showHair;
  const hw = wearHelmet ? rig.slots.headwear.hair : cosmeticHat || rig.slots.headwear[outfit.headwear];
  const closedHelmet = wearHelmet && [1, 2, 4].includes(o.helmet);
  const showHair = !closedHelmet && (hw.showHair || (!hw.front && !hw.back));
  // A sword raised overhead goes behind the big chibi head instead of across the face.
  const behindHead = back || P.weaponBehind;
  if (behindHead && !o.hideWeapon) weapon();
  // Things worn on the back (a quiver) are behind the body, or on top of it when seen from behind.
  if (outfit.back && !back) for (const art of outfit.back) part(art, 'torso');
  if (!back) {
    if (showHair) part(hair.back, 'head');
    if (hw.back) part(hw.back, 'head');
  }
  part(outfit.sleeve || 'upper', 'armB', 0, .78);part(outfit.cuff || 'fore', 'foreB', 0, .78);part(outfit.glove || 'fist', 'foreB', 0, .86);
  if (outfit.pauldron) part(outfit.pauldron, 'armB', 0, .82);
  const leg = (side, shade = 1) => {
    part(outfit.boot || 'foot', 'foot' + side, 0, shade < 1 ? .8 : 1);part(outfit.shin || 'shin', 'shin' + side, 0, shade < 1 ? .8 : 1);part('thigh', 'leg' + side, 0, shade);
  };
  leg('B', .78);
  const scarf = outfit.scarf !== false;
  if (!back && scarf) part('scarf-tail', 'tail');
  leg('F');
  if (frontierOutfit) part('frontier-neck', 'head', 0, .94);
  if (o.drawArmor && !frontierOutfit) {
    const body = world.torso;
    c.save();c.translate(body.x, body.y);c.rotate(body.r * D);
    c.translate(0, 32);c.scale(1.58, 2.3);
    o.drawArmor(c, o.armor, time, back);
    c.restore();
  } else {
    for (const art of (back && outfit.torsoBack || outfit.torso)) part(art, 'torso');
  }
  if (outfit.back && back) for (const art of outfit.back) part(art, 'torso');
  if ((!o.drawArmor || frontierOutfit) && outfit.belt !== false) part('belt', 'torso');
  if (scarf) part('scarf', 'torso');
  if (!(back && closedHelmet)) part('face', 'head');
  // From behind the hood's back covers its face rim and only the ears stick out.
  if (back) {
    if (showHair) {
      part(hair.back, 'head');
      if (hair.backShine) part(hair.backShine, 'head');
    }
    if (hw.front && !showHair) part(hw.front, 'head');
    if (hw.back) part(hw.back, 'head');
    if (scarf) part('scarf-tail', 'tail');
  } else {
    // The fringe, gloss and shadow share the face's three-quarter turn. The rear silhouette stays at the neck.
    if (showHair && hair.shade) part(hair.shade, 'head', 0, 1, TURN.hair, TURN.hairScale);
    const eyes = rig.slots.eyes[f.eyes] || {};
    for (const layer of ['base', 'iris', 'shine']) if (eyes[layer]) part(eyes[layer], 'head', 0, 1, TURN.eyes, TURN.eyeScale);
    part((rig.slots.mouth[f.mouth] || rig.slots.mouth.smile).art, 'head', 0, 1, TURN.mouth);
    const leatherBrim = Boolean(wearHelmet && o.helmet === 1);
    if (showHair || leatherBrim) {
      part(hair.front, 'head', 0, 1, TURN.hair, TURN.hairScale, leatherBrim);
      if (hair.shine) part(hair.shine, 'head', 0, 1, TURN.hair, TURN.hairScale, leatherBrim);
    }
    // Like the eyes and mouth, the visible rim turns toward the near side.
    // The back shell stays anchored at the neck.
    if (hw.front) part(hw.front, 'head', 0, 1, TURN.hood, TURN.hoodScale);
    if (hw.trim) part(hw.trim, 'head', 0, 1, TURN.hood, TURN.hoodScale);
  }
  if (wearHelmet) {
    const head = world.head;
    c.save();c.translate(head.x, head.y);c.rotate(head.r * D);
    c.scale(headScale, headScale);
    c.translate(back ? 0 : TURN.hood, 47);c.scale(1.93, 1.86);
    o.drawHelmet(c, o.helmet, time, Math.sin(time * 7) * 6, back);
    c.restore();
  }
  // The trail follows the arm in world space, so it stays on the blade while the body leans.
  if (P.smear) {const lean = world.armF.r - P.armF.r;smear(c, world.armF, {...P.smear, from: P.smear.from + lean, to: P.smear.to + lean}, colours.scarf);}
  if (!behindHead && !o.hideWeapon) weapon();
  part(outfit.sleeve || 'upper', 'armF');part(outfit.cuff || 'fore', 'foreF');part(outfit.glove || 'fist', 'foreF');
  if (outfit.pauldron) part(outfit.pauldron, 'armF');
  if (P.fx) for (const e of P.fx) effect(c, e, world, colours.scarf, false);
  c.restore();
}

// Skill effects in rig space (forward is +x, feet at 0).
// `behind` is the pass drawn before the body: only rings have a part there (their far half).
export function effect(c, e, world, tint, behind) {
  if (!(e.a > 0) || (behind && e.type !== 'ring')) return;
  const glow = tint || '#9fd8ff';
  c.save();c.globalAlpha *= Math.min(1, e.a);
  if (e.type === 'ring') {
    // A flattened ring of steel around the body, brighter at the front.
    const [a0, a1] = behind ? [Math.PI, Math.PI * 2] : [0, Math.PI];
    c.lineWidth = 6;c.strokeStyle = glow;c.globalAlpha *= .6;
    c.beginPath();c.ellipse(0, e.y, e.r, e.r * .42, 0, a0, a1);c.stroke();
    c.lineWidth = 2.5;c.strokeStyle = '#ffffff';c.globalAlpha /= behind ? 1.2 : .6;
    c.beginPath();c.ellipse(0, e.y, e.r, e.r * .42, 0, a0, a1);c.stroke();
  } else if (e.type === 'crescent') {
    // The flying moon wave.
    c.translate(e.x, e.y);c.fillStyle = glow;c.globalAlpha *= .7;
    c.beginPath();c.arc(0, 0, e.r, -1.35, 1.35);c.arc(-e.r * .45, 0, e.r * .85, 1.1, -1.1, true);c.closePath();c.fill();
    c.fillStyle = '#ffffff';c.globalAlpha /= .7;
    c.beginPath();c.arc(0, 0, e.r * .92, -1.2, 1.2);c.arc(-e.r * .3, 0, e.r * .8, 1.05, -1.05, true);c.closePath();c.fill();
  } else if (e.type === 'tipglow' || e.type === 'sparkles') {
    // Light gathering at the sword tip (blade angle = hand bone - 20 degrees, about 44 units long).
    const h = world.hand, a = (h.r - 20) * D, x = h.x + Math.cos(a) * 44, y = h.y + Math.sin(a) * 44;
    if (e.type === 'tipglow') {
      const g = c.createRadialGradient(x, y, 0, x, y, e.r * 2);g.addColorStop(0, '#ffffff');g.addColorStop(.35, glow);g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;c.beginPath();c.arc(x, y, e.r * 2, 0, Math.PI * 2);c.fill();
    } else {
      c.fillStyle = '#ffffff';
      for (let i = 0; i < 7; i++) {const sx = x + Math.sin(i * 2.4) * 34, sy = y + ((e.t * 90 + i * 23) % 80);const r = 1.6 + (i % 3);
        c.beginPath();c.moveTo(sx, sy - r * 2);c.lineTo(sx + r * .6, sy);c.lineTo(sx, sy + r * 2);c.lineTo(sx - r * .6, sy);c.closePath();c.fill();}
    }
  } else if (e.type === 'speed') {
    // Speed lines streaming behind the dash.
    c.strokeStyle = '#ffffff';c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {const y = -10 - i * 11, x = -24 - (i % 2) * 12;c.lineWidth = 2.5 - (i % 3) * .5;
      c.beginPath();c.moveTo(x, y);c.lineTo(x - 30 - (i * 7) % 18, y);c.stroke();}
  } else if (e.type === 'shock') {
    // Ground shockwave with cracks.
    c.strokeStyle = glow;c.lineWidth = 5;c.beginPath();c.ellipse(26, 0, e.r, e.r * .32, 0, 0, Math.PI * 2);c.stroke();
    c.strokeStyle = '#3a2a2a';c.lineWidth = 2.4;c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {const a = i / 6 * Math.PI * 2 + .3, l = Math.min(e.r, 40);
      c.beginPath();c.moveTo(26, 0);c.lineTo(26 + Math.cos(a) * l * .5, Math.sin(a) * l * .16 + 2);c.lineTo(26 + Math.cos(a + .2) * l, Math.sin(a + .2) * l * .32);c.stroke();}
  } else if (e.type === 'burst') {
    // Star-shaped impact flash.
    c.translate(e.x, e.y);c.fillStyle = glow;
    c.beginPath();for (let i = 0; i < 16; i++) {const r = i % 2 ? e.r * .4 : e.r, a = i / 16 * Math.PI * 2;c.lineTo(Math.cos(a) * r, Math.sin(a) * r * .7);}c.closePath();c.fill();
    c.fillStyle = '#ffffff';c.beginPath();c.ellipse(0, 0, e.r * .35, e.r * .25, 0, 0, Math.PI * 2);c.fill();
  } else if (e.type === 'streak') {
    // A long diagonal split line across the screen.
    c.translate(10, -40);c.rotate(-.5);const L = 150 * e.w;
    c.fillStyle = glow;c.globalAlpha *= .6;c.beginPath();c.ellipse(0, 0, L, 7, 0, 0, Math.PI * 2);c.fill();
    c.fillStyle = '#ffffff';c.globalAlpha /= .6;c.beginPath();c.ellipse(0, 0, L, 2.6, 0, 0, Math.PI * 2);c.fill();
  }
  c.restore();
}

export const drawCutoutKnight = drawCutoutHero;
