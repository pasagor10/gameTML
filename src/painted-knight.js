// The painted knight: the hand-painted part pictures of the user's character lab (chibi-maker
// creator.html, V8) on that page's own skeleton, posed by the game. Attack and skill poses, trails
// and effects are the cutout knight's (cutout.js), so both play the same moves; walking uses the
// page's two-bone leg IK with a stride that matches the ground speed. Sleeves and trousers bend
// at the shoulder, elbow, knee and ankle; armour (pauldron, bracer, greave) only rotates.
// Units are the page's: hips at the origin, shoulders 83 up, head joint 107 up.
import {drawWeapon} from './weapons.js';
import {poseRaw, smear, effect} from './cutout.js';

const DIR = '/assets/sprites/heroes/painted-knight/';
const V = new URL(import.meta.url).search;   // the release stamp, as in cutout.js
const D = Math.PI / 180, TAU = Math.PI * 2;
const Z = .385;                 // screen px per page unit: as tall as the cutout heroes
const K = .82 / Z;              // page units per cutout rig unit, for the shared effects
const ARM = [36, 31], LEG = [49, 45], SHOULDER = [35, -83], NECK = -107, HIP = [24, -2];
const STRIDE = 39;              // a cycle covers 60 px (poseRaw's phase * 1.6): 4 * STRIDE * Z
// Joint positions inside each limb picture (fractions): near end x, y, far end x, y.
const ANCHORS = {upperNear: [.60, .14, .47, .87], upperFar: [.53, .14, .48, .88], foreNear: [.39, .13, .68, .87], foreFar: [.40, .13, .67, .87],
  thigh: [.54, .12, .48, .88], thighFar: [.53, .12, .50, .88], shin: [.50, .146, .48, 1.073], shinFar: [.51, .146, .48, 1.073]};
// Drawn width of each picture in page units; pictures are shrunk to RES px per unit on load, so the
// small hero on the field is not minified tenfold every frame.
const WIDTH = {torso: 102, back: 102, cape: 106, shoulder: 36, shoulderFar: 32, upperNear: 32, upperFar: 32, foreNear: 33, foreFar: 33,
  handNear: 24, handFar: 24, thigh: 37, thighFar: 37, shin: 30, shinFar: 30, foot: 32, footFar: 32, belt: 98, scarf: 64, head: 150, rearHead: 144};
const RES = 2.6;
const pics = new Map();
let ready = false, resolveReady;
export const whenPaintedKnightReady = new Promise(r => {resolveReady = r;});
export const paintedKnightReady = () => ready;

function shrink(img, width) {
  let src = img, w = img.width, h = img.height;
  const goal = Math.min(w, Math.round(width * RES));
  do {                          // halve in steps: one big reduction would skip pixels
    const nw = Math.max(goal, Math.ceil(w / 2)), nh = Math.round(h * nw / w), cv = document.createElement('canvas');
    cv.width = nw;cv.height = nh;
    const c = cv.getContext('2d');c.imageSmoothingQuality = 'high';c.drawImage(src, 0, 0, nw, nh);
    src = cv;w = nw;h = nh;
  } while (w > goal);
  return src;
}
(function load() {
  if (typeof Image === 'undefined' || typeof document === 'undefined') return;
  const names = Object.keys(WIDTH);
  let left = names.length;
  for (const name of names) {
    const img = new Image();
    img.onload = () => {pics.set(name, shrink(img, WIDTH[name]));if (--left === 0) {ready = true;resolveReady();}};
    img.src = `${DIR}${name}.webp${V}`;   // a failed picture leaves the cutout knight in place
  }
})();

const smooth = t => {t = Math.max(0, Math.min(1, t));return t * t * (3 - 2 * t);};
// A point of a limb hanging from (0,0) to (0,len), turned toward the next bone near the far end and
// back toward the parent near the near end.
export function meshBend(X, Y, len, dist, prox) {
  let t = dist * smooth((Y - len * .65) / (len * .48)) * .7, c = Math.cos(t), s = Math.sin(t);
  [X, Y] = [X * c - (Y - len) * s, len + X * s + (Y - len) * c];
  t = -prox * smooth((len * .38 - Y) / (len * .48)) * .5;c = Math.cos(t);s = Math.sin(t);
  return [X * c - Y * s, X * s + Y * c];
}
// Draws a picture as horizontal strips, each a parallelogram through its bent corner points. Strips
// overlap a little, so no seam shows; unlike clipped triangles this stays cheap with a raid on screen.
function strips(c, im, sy, sh, rows, point) {
  const pts = rows.map(v => [point(0, v), point(1, v)]), w = im.width;
  for (let i = 0; i < rows.length - 1; i++) {
    const [a, b] = pts[i], [d, e] = pts[i + 1], h = (rows[i + 1] - rows[i]) * sh, y = sy + rows[i] * sh, over = i < rows.length - 2 ? Math.min(h * .35, sh * .05) : 0;
    const ux = (b[0] - a[0] + e[0] - d[0]) / (2 * w), uy = (b[1] - a[1] + e[1] - d[1]) / (2 * w);
    const vx = (d[0] + e[0] - a[0] - b[0]) / (2 * h), vy = (d[1] + e[1] - a[1] - b[1]) / (2 * h);
    c.save();c.transform(ux, uy, vx, vy, (a[0] + b[0]) / 2 - ux * w / 2, (a[1] + b[1]) / 2 - uy * w / 2);
    c.drawImage(im, 0, y, w, h + over, 0, 0, w, h + over);c.restore();
  }
}
const LIMB_ROWS = [0, .12, .24, .36, .58, .68, .78, .88, 1], CUFF_ROWS = [0, .3, .6, 1];
function bone(c, k, len, width, dist = 0, prox = 0) {
  const a = ANCHORS[k], im = pics.get(k);
  let W = width, H = len / (a[3] - a[1]);
  const dx = (a[2] - a[0]) * W, dy = (a[3] - a[1]) * H, angle = Math.atan2(dx, dy), fit = len / Math.hypot(dx, dy);
  W *= fit;H *= fit;
  if (Math.abs(dist) < .12 && Math.abs(prox) < .12) {c.save();c.rotate(angle);c.drawImage(im, -a[0] * W, -a[1] * H, W, H);c.restore();return;}
  const cos = Math.cos(angle), sin = Math.sin(angle);
  strips(c, im, 0, im.height, LIMB_ROWS, (u, v) => {
    const x = (u - a[0]) * W, y = (v - a[1]) * H;return meshBend(x * cos - y * sin, x * sin + y * cos, len, dist, prox);});
}
// The foot picture's lower part (the shoe); its cuff turns back toward the shin while the sole stays put.
function shoe(c, k, rel) {
  const im = pics.get(k), crop = .53, x0 = -11, y0 = -10, w = 32, h = 19, sy = im.height * crop;
  if (Math.abs(rel) < .12) {c.drawImage(im, 0, sy, im.width, im.height - sy, x0, y0, w, h);return;}
  strips(c, im, sy, im.height - sy, CUFF_ROWS, (u, v) => {
    const x = x0 + u * w, y = y0 + v * h, t = -rel * smooth((y0 + h * .55 - y) / (h * .55)) * .85, cs = Math.cos(t), s = Math.sin(t);
    return [x * cs - y * s, x * s + y * cs];});
}
// Dark cloth under a limb, so no joint angle opens a gap.
function under(c, l1, l2, b, w) {
  const x = -Math.sin(b) * l2, y = l1 + Math.cos(b) * l2;
  c.lineWidth = w;c.lineCap = 'round';c.lineJoin = 'round';c.strokeStyle = '#34365a';
  c.beginPath();c.moveTo(0, 0);c.lineTo(0, l1 * .76);c.quadraticCurveTo(0, l1, x * .25, l1 + (y - l1) * .25);c.lineTo(x, y);c.stroke();
}
// Two-bone IK: thigh and knee angles that put the ankle at (tx, ty) from the hip.
export function solveLeg(tx, ty, f = 0) {
  const [l1, l2] = LEG, d = Math.hypot(tx, ty) || .001, r = Math.max(Math.abs(l1 - l2) + .1, Math.min(l1 + l2 - .4, d));
  tx *= r / d;ty *= r / d;
  const b = Math.acos(Math.max(-1, Math.min(1, (r * r - l1 * l1 - l2 * l2) / (2 * l1 * l2))));
  return {a: Math.atan2(-tx, ty) - Math.atan2(l2 * Math.sin(b), l1 + l2 * Math.cos(b)), b, f};
}
// Planted half of the cycle: the foot goes back at ground speed; the other half swings it forward.
function gait(cycle) {
  const q = ((cycle % 1) + 1) % 1, base = 84;
  if (q < .5) return solveLeg(STRIDE * (1 - 4 * q), base);
  const u = (q - .5) * 2;
  return solveLeg(-STRIDE + 2 * STRIDE * smooth(u), base - 22 * Math.sin(Math.PI * u), -.22 * Math.sin(TAU * u));
}
// How far below the hips the lowest corner of a sole is.
export function soleY(p, far) {
  const y = HIP[1] + (far ? -2 : 2) + Math.cos(p.a) * LEG[0] + Math.cos(p.a + p.b) * LEG[1];
  return y + Math.max(-11 * Math.sin(p.f), 21 * Math.sin(p.f)) + 9 * Math.cos(p.f);
}
// The game's pose in this skeleton's terms (radians; legs as thigh a, knee b, foot f against the ground).
export function paintedPose(o) {
  const P = poseRaw(o), zero = {r: 0, x: 0, y: 0}, [ff, fb] = P.flex || [20, 20], hips = P.hips || zero;
  const busy = o.pose || o.attacking;
  const leg = (l = zero, i) => {const k = P.knee ? P.knee[i] : 3 + Math.max(0, -l.r - 8) * .9;return {a: l.r * D, b: k * D, f: (P.toe ? P.toe[i] : 0) * D};};
  const cycle = o.phase * 1.6 / TAU, run = o.moving && !o.pose;
  const near = run ? gait(cycle) : leg(busy ? P.legF : {r: 1.5}, 0), far = run ? gait(cycle + .5) : leg(busy ? P.legB : {r: -2.5}, 1);
  return {P, near, far, turn: P.turn, hop: busy ? Math.min(0, hips.y || 0) * K : 0, shift: (hips.x || 0) * K,
    breath: busy || o.moving ? 0 : Math.sin(o.time * 2.6) * 1.2, lean: ((hips.r || 0) + (P.torso?.r || 0)) * D, head: (P.head?.r || 0) * D,
    nearArm: {a: (P.armF?.r || 0) * D, b: -ff * D}, farArm: {a: (P.armB?.r || 0) * D, b: -fb * D}, hand: (P.hand?.r || 0) + ff};
}

// Feet at (0,0); the same options as drawCutoutHero, minus the look (this knight is one painted character).
export function drawPaintedKnight(c, o) {
  const {tier = 0, plus = 0, time = 0, attacking = false} = o;
  const q = paintedPose(o), P = q.P, left = q.turn ? q.turn.left !== o.left : o.left, back = q.turn ? q.turn.back : o.back;
  const pic = (k, x, y, w, h, flip) => {if (flip) {c.save();c.scale(-1, 1);c.drawImage(pics.get(k), -x - w, y, w, h);c.restore();} else c.drawImage(pics.get(k), x, y, w, h);};
  const hipsY = -Math.max(soleY(q.near, false), soleY(q.far, true)) + q.hop;
  // Where the sword arm is, in the body's own frame and then in hero space, for weapon and effects.
  const spot = (x, y) => ({x: q.shift + x * Math.cos(q.lean) - y * Math.sin(q.lean), y: hipsY + q.breath + x * Math.sin(q.lean) + y * Math.cos(q.lean)});
  const a = q.nearArm.a, ab = a + q.nearArm.b, sx = -SHOULDER[0], sy = SHOULDER[1];
  const hand = spot(sx - Math.sin(a) * ARM[0] - Math.sin(ab) * ARM[1], sy + Math.cos(a) * ARM[0] + Math.cos(ab) * ARM[1]), sh = spot(sx, sy);
  const deg = q.lean / D, world = {hand: {x: hand.x / K, y: hand.y / K, r: deg + ab / D + q.hand}, armF: {x: sh.x / K, y: sh.y / K, r: deg + a / D}};
  const tint = o.scarf || '#e0574a';
  const inRig = fn => {c.save();c.scale(K, K);fn();c.restore();};
  const weapon = () => {c.save();c.translate(hand.x, hand.y);c.rotate((world.hand.r + 70) * D);c.scale(1 / Z, 1 / Z);drawWeapon(c, 'knight', tier, time, {attacking, plus});c.restore();};
  const body = fn => {c.save();c.translate(q.shift, hipsY + q.breath);c.rotate(q.lean);fn();c.restore();};
  const leg = (far, p) => {
    const id = far ? 'Far' : '';
    c.save();c.translate(q.shift + (far ? 1 : -1) * HIP[0], hipsY + HIP[1] + (far ? -2 : 2));c.rotate(p.a);
    under(c, LEG[0], LEG[1] - 5, p.b, 19);
    c.save();c.translate(0, LEG[0]);c.rotate(p.b);
    c.save();c.translate(0, LEG[1]);c.rotate(p.f - p.a - p.b);shoe(c, 'foot' + id, p.f - p.a - p.b);c.restore();
    bone(c, 'shin' + id, LEG[1], 30);c.restore();
    bone(c, 'thigh' + id, LEG[0], 37, p.b, p.a * .5);c.restore();
  };
  const arm = (far, p) => {
    const id = far ? 'Far' : 'Near', x = (far ? 1 : -1) * SHOULDER[0], y = SHOULDER[1] + (far ? 2 : 0);
    c.save();c.translate(x, y);c.rotate(p.a);
    under(c, ARM[0], ARM[1], p.b, 16);
    bone(c, 'upper' + id, ARM[0], 32, p.b, Math.sin(p.a));
    c.translate(0, ARM[0]);c.rotate(p.b);bone(c, 'fore' + id, ARM[1], 33);
    c.translate(0, ARM[1]);pic('hand' + id, -12, -5, 24, 24);c.restore();
    c.save();c.translate(x, y);c.rotate(Math.max(-.24, Math.min(.24, Math.sin(p.a) * .24)));
    if (far) pic('shoulderFar', -16.6, -13, 32, 30, true);else pic('shoulder', -18.7, -13, 36, 33);c.restore();
  };
  c.save();c.scale(left ? -Z : Z, Z);
  if (P.fx) inRig(() => {for (const e of P.fx) effect(c, e, world, tint, true);});
  // A sword raised overhead, or seen from behind, is behind the body.
  const behind = back || P.weaponBehind;
  if (behind) weapon();
  leg(true, q.far);leg(false, q.near);
  body(() => {
    arm(true, q.farArm);
    // Cloth between the hips and the tunic.
    c.fillStyle = '#26374c';c.beginPath();c.roundRect(-32, -25, 64, 35, 12);c.fill();
    if (back) {pic('back', -51, -113, 102, 140, true);pic('cape', -53, -114, 106, 146, true);}
    else {
      pic('torso', -51, -113, 102, 140);pic('belt', -49, -39, 98, 36);
      const s = pics.get('scarf');c.drawImage(s, 0, 0, s.width, s.height * .57, -32, -111, 64, 23);
    }
  });
  // A raised sword arm passes in front of the big head, or it would vanish behind it.
  const over = !behind && Math.cos(a) * ARM[0] + Math.cos(ab) * ARM[1] < -10, swordArm = () => {if (!behind) weapon();body(() => arm(false, q.nearArm));};
  if (!over) swordArm();
  body(() => {
    c.translate(0, NECK);c.rotate(q.head + Math.sin(time * 2.2) * .018);
    c.fillStyle = '#e6b594';c.beginPath();c.roundRect(-12, -10, 24, 22, 8);c.fill();
    if (back) pic('rearHead', -72, -124, 144, 133, true);else pic('head', -75, -125, 150, 134);
  });
  if (over) swordArm();
  inRig(() => {
    if (P.smear) smear(c, world.armF, {...P.smear, from: P.smear.from + deg, to: P.smear.to + deg}, tint);
    if (P.fx) for (const e of P.fx) effect(c, e, world, tint, false);
  });
  c.restore();
}
