// jcack, the drunkard: chibi big-head brawler, ported from the user's ชมเดือน v17 prototype.
// Drawn in its own 8-direction projection (parts are depth-sorted by facing angle).
const DIR_ANGLE = {e: 0, se: Math.PI / 4, s: Math.PI / 2, sw: Math.PI * 3 / 4, w: Math.PI, nw: -Math.PI * 3 / 4, n: -Math.PI / 2, ne: -Math.PI / 4};
const INK = '#25202a';

export const JCACK_SCALE = .62;
// Paths are all constant strings, so build each Path2D once (and skip drawing where Path2D is missing, e.g. tests).
const PATHS = new Map();
const path = d => {if (typeof Path2D !== 'function') return null;let p = PATHS.get(d);if (!p) {p = new Path2D(d);PATHS.set(d, p);}return p;};

export function drawJcack(g, o) {
  const {time = 0, phase = 0, moving = false, direction = 'se', pose = null, attacking = false, accent = '#ffd56a', tier = 0} = o;
  const a = DIR_ANGLE[direction] ?? Math.PI / 4;
  const s = Math.cos(a), f = Math.sin(a), rear = f < -.35, w = moving ? Math.sin(phase) : 0;
  const q = pose ? 1 - pose.life / pose.max : 0, pk = pose?.kind;
  const hug = pk === 'hug' ? Math.sin(q * Math.PI) : attacking && !pk ? .6 : 0;
  const open = attacking || !!pk;
  g.save();
  g.lineJoin = 'round';g.lineCap = 'round';
  const grad = (y1, y2, ...cs) => {const z = g.createLinearGradient(0, y1, 0, y2);cs.forEach((v, i) => z.addColorStop(i / (cs.length - 1), v));return z;};
  const P = (d, col, stroke = INK, l = 2.8) => {const p = path(d);if (!p) return;if (col) {g.fillStyle = col;g.fill(p);}if (stroke) {g.strokeStyle = stroke;g.lineWidth = l;g.stroke(p);}};
  const E = (x, y, rx, ry, col, stroke = INK, l = 2.8) => {g.beginPath();g.ellipse(x, y, rx, ry, 0, 0, 7);g.fillStyle = col;g.fill();if (stroke) {g.strokeStyle = stroke;g.lineWidth = l;g.stroke();}};
  const at = (x, y, fn) => {g.save();g.translate(x, y);fn();g.restore();};
  const skin = grad(-30, 35, '#ffe3bb', '#ffc29c', '#d78069'), shirt = grad(-45, 40, '#319c80', '#176956', '#123b39'), pants = grad(-20, 30, '#d9c2a4', '#92745e');
  const bob = moving ? -Math.abs(w) * 2.2 : Math.sin(time * 3) * .65;
  g.translate(0, bob);
  if (pk === 'hug' || pk === 'throw') g.rotate(.1 * Math.sin(q * Math.PI) * (s < 0 ? -1 : 1));
  const parts = [];
  const add = (u, v, z, fn) => parts.push({d: -u * s + v * f, fn: () => at(u * f + v * s, (-u * s + v * f) * .46 - z, fn)});
  // Legs: beige shorts, dark sneakers with white soles.
  for (const k of [-1, 1]) add(k * 15, k * w * 6, 8, () => {
    P('M-15 -34 Q0 -40 15 -34 L13 -5 Q0 3 -13 -5Z', pants);
    P('M-12 -22 L8 -24 L10 -12 L-10 -10Z', '#b89a80', INK, 1.5);
    P('M-14 -5 Q0 -10 12 -4 Q22 4 15 10 L-14 10 Q-20 5 -14 -5Z', grad(-8, 12, '#514b53', '#24232c'));
    P('M-17 6 Q0 11 17 5 L15 12 L-14 12Z', '#e9ded0', INK, 1.6);
  });
  // Backpack.
  add(0, -23, 62, () => {
    P('M-28 -30 Q0 -42 28 -30 L32 24 Q0 36 -32 24Z', grad(-30, 30, '#b88049', '#65432d'));
    P('M-24 -18 Q0 -25 24 -18 L23 7 Q0 15 -23 7Z', '#c49a61');
    P('M-21 15 L21 15 L20 25 L-20 25Z', '#815b3c');
    P('M-20 -20 L-20 22 M20 -20 L20 22', null, '#e0b47b', 2);
    P('M-6 -5 L6 -5 L6 3 L-6 3Z', '#d9b56b');
    P('M-24 11 Q0 16 24 11', null, '#543c2d', 2);
  });
  // Body: green zig-zag jersey with the belly peeking out underneath.
  const BODY = 'M-31 -38 Q0 -48 31 -38 Q43 -21 39 12 Q37 35 0 38 Q-37 35 -39 12 Q-43 -21 -31 -38Z';
  add(0, 0, 55, () => {
    P(BODY, shirt);
    g.save();if (path(BODY)) g.clip(path(BODY));
    for (let i = -50; i < 50; i += 22) P(`M-45 ${i} L-15 ${i + 12} L-4 ${i + 4} L14 ${i + 19} L45 ${i + 7} L45 ${i + 19} L10 ${i + 30} L-18 ${i + 20} L-45 ${i + 12}Z`, '#123f40', null);
    g.restore();
    if (!rear) {
      P('M-25 -39 L-3 -22 L-12 -12 L-33 -31Z', '#4eb89a');
      P('M25 -39 L3 -22 L12 -12 L33 -31Z', '#4eb89a');
      P('M-34 22 Q0 32 34 22 L29 34 Q0 44 -29 34Z', skin);
      P('M-4 33 Q0 36 3 32', null, '#a65f50', 1.8);
    }
    P('M-30 11 Q-18 16 -10 12 M18 -5 Q28 1 31 10', null, '#124c43', 2);
  });
  // Camera on its strap.
  if (!rear) add(0, 24, 62, () => {
    P('M-24 -32 L-13 8 M24 -32 L13 8', null, '#473b35', 6);
    P('M-23 -9 L-12 -9 L-8 -15 L8 -15 L13 -9 L23 -9 L25 17 L-24 17Z', grad(-15, 17, '#747681', '#292a32'));
    P('M-20 -7 L-10 -7 L-10 -2 L-20 -2Z', '#ddd9cd', null);
    E(4, 5, 15, 15, '#171b24');
    E(4, 5, 11, 11, grad(-8, 17, '#799caa', '#203c58', '#101a2c'), '#aaa9a9', 2);
    E(0, 0, 4, 4, '#c6f5ff', null);
  });
  // Arms. The right one (k=1) holds the foaming beer mug.
  const mugHand = s > .3 ? -1 : 1; // the mug stays in the hand nearest the camera
  for (const k of [-1, 1]) add(k * (25 - hug * 6), k * w * 4, 55 + hug * 4, () => {
    const sx = Math.sign(k * f || k * s || k);
    let rot = sx * hug * .95;
    if (pk === 'throw' && k === mugHand) rot = q < .5 ? -sx * 2.5 : sx * .7;
    g.translate(0, -22);g.rotate(rot);g.translate(0, 22);
    P('M-15 -25 Q-4 -33 10 -26 Q16 -19 14 -5 Q0 2 -14 -5Z', shirt);
    P('M-13 -7 Q-18 5 -12 18 Q-4 28 7 22 Q18 16 13 5 L11 -7Z', skin);
    P('M-7 13 Q-2 9 4 14', null, '#bd7764', 1.8);
    if (k === mugHand) at(s * 7, 21, () => mug(P, grad, tier, accent));
  });
  if (hug || pk === 'throw') parts.slice(-2).forEach(p => p.d += 80);
  parts.sort((x, y) => x.d - y.d).forEach(p => p.fn());
  // Neck, then the big chibi head.
  at(0, -91, () => {P('M-12 -13 Q0 -18 12 -13 L13 5 Q0 14 -13 5Z', skin, INK, 2);if (!rear) P('M-12 3 Q0 12 12 3', null, '#b97960', 1.5);});
  at(s * 2, -130, () => {g.scale(.88, .88);jcackHead(g, a, open);});
  g.restore();
}

function mug(P, grad, tier, accent) {
  P('M14 -14 Q35 -18 34 0 Q32 15 14 10 L14 4 Q25 8 26 -1 Q26 -8 14 -6Z', '#e8d9c4');
  P('M-17 -20 L17 -20 L14 22 Q0 29 -14 22Z', grad(-20, 25, '#fff0b6', '#dba24c'));
  P('M-12 -13 L12 -13 L10 18 Q0 23 -10 18Z', grad(-13, 20, '#ffdc5b', '#e38a0d'), null);
  if (tier >= 1) P('M-16 0 L16 0 L15.6 5 L-15.6 5Z', accent, INK, 1.4);
  if (tier >= 3) P('M-15 21 Q0 28 15 21 L14 25 Q0 32 -14 25Z', '#f2c94c', INK, 1.4);
  P('M-10 -11 L-7 15', null, '#fff7ca', 3);
  P('M-18 -18 C-28 -30 -12 -38 -7 -29 C-2 -42 13 -36 14 -28 C27 -32 29 -16 17 -15 L9 -9 L3 -16 L-5 -11 L-11 -18Z', '#fff8e8', INK, 2);
}

// Messy black hair, sunglasses, stubble. a = facing angle; open = laughing mouth.
function jcackHead(g, a, open) {
  const f = Math.sin(a), s = Math.cos(a), rear = f < -.38, profile = Math.abs(s) > .78 && !rear, ink = '#28232d';
  const P = (d, c, l = 2.5, st = ink) => {const p = path(d);if (!p) return;if (c) {g.fillStyle = c;g.fill(p);}if (l) {g.strokeStyle = st;g.lineWidth = l;g.stroke(p);}};
  const E = (x, y, rx, ry, c, l = 2) => {g.beginPath();g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);g.fillStyle = c;g.fill();if (l) {g.strokeStyle = ink;g.lineWidth = l;g.stroke();}};
  const G = (x, y, X, Y, ...c) => {const r = g.createLinearGradient(x, y, X, Y);c.forEach((v, i) => r.addColorStop(i / (c.length - 1), v));return r;};
  const skin = G(-30, -35, 35, 42, '#fff0cd', '#ffc49e', '#d68a72'), hair = G(-30, -50, 35, 35, '#51404a', '#29252e', '#14141b');
  g.save();if (s < 0) g.scale(-1, 1);const q = Math.abs(s);
  P('M-13 30 Q-14 43 -14 48 Q0 52 14 48 L13 30Z', skin, 2);
  if (rear) {
    P('M-47 -8 Q-55 -22 -50 -35 L-56 -38 L-36 -49 L-40 -55 L-20 -57 L-22 -64 L-3 -59 L8 -66 L20 -58 L34 -60 L35 -52 L48 -49 Q58 -30 49 -4 L43 22 Q31 39 17 40 L13 45 L-13 45 L-18 40 Q-42 35 -47 -8Z', hair, 3);
    E(-45, 12, 8, 12, skin);if (q < .8) E(45, 12, 8, 12, skin);
    P('M-35 24 Q-16 42 0 35 Q17 42 35 24 L25 40 Q0 48 -25 40Z', '#292630', 1.5);
    for (let i = 0; i < 6; i++) P(`M${-34 + i * 11} ${-35 + Math.abs(i - 2) * 3} Q${-25 + i * 9} -10 ${-25 + i * 10} 24`, null, 1.6, '#ffffff18');
    P('M-34 -35 Q-14 -53 15 -47 Q-7 -40 -25 -25Z', '#ffffff20', 0);
    if (q > .55) P('M31 0 L47 4', null, 4);
  } else if (profile) {
    P('M-39 -30 Q-14 -55 21 -42 Q43 -35 44 -12 L45 -2 L54 7 Q56 12 44 15 L43 25 Q37 42 13 44 Q-19 47 -35 26 Q-49 4 -39 -30Z', skin, 3);
    P('M-43 12 Q-54 -5 -49 -23 L-57 -20 L-49 -35 L-55 -37 L-35 -48 L-40 -54 L-20 -57 L-22 -64 L-3 -59 L8 -66 L20 -57 L34 -59 L34 -51 L47 -49 Q56 -35 47 -23 L40 -12 L29 -23 L18 -13 L8 -26 L-2 -11 L-13 -17 L-22 14 L-31 23Z', hair, 3);
    E(-19, 9, 11, 15, skin);P('M-22 3 Q-10 -3 -15 12 L-20 16', null, 2, '#b97561');
    P('M-35 -30 Q-15 -48 10 -43 M-30 -20 Q-15 -35 0 -35', null, 3, '#77717a');
    P('M-15 -1 L19 -6', null, 5);
    P('M16 -12 Q33 -17 44 -9 L42 9 Q29 19 18 8Z', G(15, -15, 42, 12, '#626673', '#151721'), 3);
    P('M22 -9 L31 -11 L23 5Z', '#b4b7c2', 0);
    E(29, 19, 7, 4, '#ee9b8a', 0);
    if (open) {P('M28 25 Q40 25 44 22 Q42 36 30 33Z', '#8a2f36', 2);P('M31 31 Q37 34 41 30', null, 0);}
    else P('M30 27 Q39 30 44 24', null, 2.5, '#884b49');
    for (let i = 0; i < 5; i++) P(`M${13 + i * 5} ${36 - Math.abs(i - 2)} l1 3`, null, 1.3, '#9d7468');
  } else {
    P('M-46 -22 Q-42 -50 0 -49 Q42 -50 46 -22 L49 8 Q45 38 17 44 Q0 50 -17 44 Q-45 38 -49 8Z', skin, 3);
    E(-47, 8, 8, 12, skin);E(47, 8, 8, 12, skin);
    P('M-48 4 Q-56 -10 -53 -24 L-61 -19 Q-58 -35 -39 -44 L-47 -48 Q-29 -58 -15 -55 L-22 -65 Q-4 -66 9 -57 L7 -69 Q24 -64 31 -53 L40 -59 L43 -47 L54 -48 Q61 -32 49 -5 L40 -19 L31 -13 L24 -30 L10 -18 L5 -34 L-12 -20 L-9 -36 Q-28 -20 -39 -14Z', hair, 3);
    P('M-43 -35 Q-27 -52 -11 -53 L-24 -43 L-36 -29Z', '#92717a66', 0);
    P('M-12 -49 Q3 -59 19 -50 L5 -46 L-5 -38Z', '#92717a55', 0);
    P('M20 -49 Q37 -46 43 -34 L32 -39 L25 -35Z', '#92717a44', 0);
    g.save();g.translate(q * 12, 0);g.scale(1 - q * .25, 1);
    P('M-44 -3 L44 -3', null, 5);
    for (const k of [-1, 1]) {
      const x = k * 22;
      P(`M${x - 18} -10 Q${x} -15 ${x + 18} -10 L${x + 15} 10 Q${x} 22 ${x - 15} 10Z`, G(x, -12, x, 17, '#565966', '#151721'), 3);
      P(`M${x - 13} -8 l9 -2 l-9 15Z`, '#a6a9b5', 0);
      E(k * 29, 20, 8, 4, '#ee9b8a', 0);
    }
    P('M-3 9 Q5 14 0 17', null, 1.8, '#b87966');
    if (open) {P('M-13 22 Q0 26 14 21 Q11 38 0 38 Q-11 38 -13 22Z', '#8a2f36', 3);P('M-7 33 Q0 29 7 33 Q0 38 -7 33Z', '#e57c7c', 0);P('M-10 23 Q0 26 11 22 L10 26 Q0 28 -9 26Z', '#fff', 0);}
    else P('M-11 25 Q0 31 13 23', null, 3, '#884b49');
    for (let i = -3; i <= 3; i++) P(`M${i * 4} ${39 - Math.abs(i)} l1 3`, null, 1.2, '#a77b6d');
    g.restore();
  }
  g.restore();
}
