// Field-boss silhouettes use layered, reusable canvas paths. The origin is at the feet,
// and the local artwork faces right. Combat geometry stays in the model.
const INK = '#342631';
const TAU = Math.PI * 2;
const PREFIX = 'outdoor-boss:';
const paths = new Map();
const flash = () => '#fff1db';
const normal = color => color;
const clamp = value => Math.max(0, Math.min(1, value));

function path(data) {
  if (!paths.has(data)) paths.set(data, new Path2D(data));
  return paths.get(data);
}

function fill(c, data, color) {
  c.fillStyle = color;
  c.fill(path(data));
}

function stroke(c, data, color, width = 2) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(path(data));
}

function cel(c, f, colors, body, shadow, light) {
  fill(c, body, f(colors[0]));
  if (shadow) fill(c, shadow, f(colors[1]));
  if (light) fill(c, light, f(colors[2]));
  stroke(c, body, INK, 2.6);
}

function oval(c, x, y, rx, ry, color, outline = false) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fillStyle = color;
  c.fill();
  if (outline) {
    c.strokeStyle = INK;
    c.lineWidth = 1.8;
    c.stroke();
  }
}

function ring(c, x, y, rx, ry, color, width = 2) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function line(c, x, y, x2, y2, color, width = 2) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function limb(c, f, data, colors, width) {
  stroke(c, data, INK, width + 4);
  stroke(c, data, f(colors[1]), width);
  stroke(c, data, f(colors[0]), width * .74);
  stroke(c, data, f(colors[2]), width * .20);
}

function eye(c, f, m, x, y, rx, ry, color) {
  const blink = m.kind || m.rage ? 1 : Math.min(1, .14 + Math.abs(m.t % 4.6 - 4.38) * 8);
  oval(c, x, y, rx + 2, ry * blink + 1.5, INK);
  const glow = m.rage ? '#ff4646' : color;
  oval(c, x + 1, y, rx, ry * blink, f(glow));
  if (blink > .4) {
    oval(c, x + rx * .52, y + .6, Math.max(1.4, rx * .43), ry * .69, f('#394054'));
    oval(c, x - rx * .20, y - ry * .37, rx * .32, ry * .27, f('#fff9e9'));
  }
}

const LEAF = ['#71a461', '#355b49', '#c4db8b'];
const ROSE = ['#e785a0', '#a34771', '#ffd6c7'];
const SKIRT = ['#d15584', '#7f375a', '#f6a5a6'];
const WOOD = ['#89664e', '#583e3a', '#c29867'];
const MOSS = ['#779452', '#475f42', '#b1c875'];
const BONE = ['#e4c399', '#9e735c', '#fff0c8'];
const GOLD = ['#f6ae44', '#b65c30', '#ffe7a1'];
const JADE = ['#66917e', '#3c615e', '#a7c9a0'];
const STONE = ['#c88a54', '#885e4c', '#edba76'];
const FOG = ['#91bab8', '#5b7d87', '#d5ece0'];
const POND = ['#677c8a', '#434d69', '#9eb5be'];
const SILVER = ['#b7d9eb', '#688faf', '#f4fbf8'];
const STEEL = ['#7498bb', '#405674', '#cfeaf4'];
const ICE = ['#8ed6e8', '#528faf', '#e3faf9'];

function leaf(c, f, colors = LEAF) {
  cel(c, f, colors,
    'M0 0 Q-15 -12 -2 -34 Q14 -24 12 -13 Q9 -3 0 0Z',
    'M0 0 Q8 -13 -2 -34 Q14 -24 12 -13 Q9 -3 0 0Z',
    'M-1 -31 Q-11 -18 -5 -9 L-1 -21Z');
  stroke(c, 'M0 -2 Q3 -13 -2 -28', f(colors[2]), 1.2);
}

function petal(c, f, colors = ROSE) {
  cel(c, f, colors,
    'M0 0 C-17 -4 -24 -22 -16 -39 Q-10 -54 0 -57 Q10 -54 17 -39 C26 -22 17 -4 0 0Z',
    'M0 0 Q13 -20 0 -57 Q10 -54 17 -39 C26 -22 17 -4 0 0Z',
    'M-3 -52 Q-23 -32 -10 -17 Q-14 -36 -3 -52Z');
}

function rose(c, f) {
  fill(c, 'M-18 4 Q-26 -12 -13 -20 Q-10 -29 1 -25 Q12 -31 16 -21 Q29 -16 20 0 Q16 13 1 16 Q-14 16 -18 4Z', f('#a84f72'));
  stroke(c, 'M-18 4 Q-26 -12 -13 -20 Q-10 -29 1 -25 Q12 -31 16 -21 Q29 -16 20 0 Q16 13 1 16 Q-14 16 -18 4Z', INK);
  fill(c, 'M-19 -9 Q-12 -22 0 -19 Q16 -28 20 -12 Q18 -4 10 -4 Q14 -12 4 -13 Q-6 -16 -10 -7 Q-14 -3 -19 -9Z', f('#ffd0b8'));
  fill(c, 'M-15 -5 Q-11 -18 4 -14 Q16 -11 10 -4 Q1 -1 -6 -7 Q-4 -1 2 2 Q13 5 21 -5 Q14 13 1 12 Q-10 11 -15 -5Z', f('#ed8798'));
  stroke(c, 'M-15 2 Q-8 9 0 8 M-9 -17 Q-2 -21 4 -19', f('#ffe2cc'), 1.6);
}

function thornQueen(c, f, m) {
  const slam = m.kind === 'slam' ? m.action : 0;
  const dash = m.kind === 'dash' ? m.action : 0;
  c.translate(0, m.bob * .7 + Math.max(0, dash) * 12);
  c.rotate(dash * -.12);
  // The back leaves frame the flower bell, with the near skirt petals drawn over the stem.
  for (const [x, a, k] of [[-33,-1.18,1.85],[-15,-.78,2.24],[22,1.03,2.15],[35,1.45,1.72]]) {
    c.save(); c.translate(x, -58); c.rotate(a + m.sway * .11); c.scale(k, k);
    leaf(c, f); c.restore();
  }
  cel(c, f, LEAF, 'M-17 -111 Q-28 -70 -48 -46 Q-56 -31 -47 -17 Q-14 -3 14 -10 Q45 -7 54 -32 Q33 -58 18 -108Z',
    'M19 -107 Q33 -58 54 -32 Q45 -7 14 -10 L-9 -24 Q26 -47 7 -80Z',
    'M-19 -92 Q-29 -61 -45 -39 Q-26 -36 -16 -50Z');
  for (const [x, y, a, k] of [[-45,-29,-.61,.93],[42,-27,.60,.95],[-24,-14,-.36,1.08],[22,-11,.34,1.04],[0,-8,.02,1.02]]) {
    c.save(); c.translate(x, y); c.rotate(a + m.sway * .05); c.scale(k, k);
    petal(c, f, x === 0 || Math.abs(x) > 30 ? ROSE : SKIRT); c.restore();
  }
  cel(c, f, LEAF, 'M-15 -153 Q-24 -138 -18 -118 L-10 -88 Q4 -80 18 -89 Q13 -112 30 -140 L23 -154Z',
    'M6 -145 Q5 -122 -5 -105 L-10 -88 Q4 -80 18 -89 Q13 -112 30 -140Z',
    'M-13 -147 Q-22 -129 -10 -116 L-6 -136Z');
  fill(c, 'M-10 -135 Q4 -121 22 -137 Q21 -123 11 -112 L0 -114Z', f('#d75b89'));
  stroke(c, 'M-11 -93 Q8 -86 20 -99 M-12 -97 Q1 -107 17 -105', f('#edc783'), 2.2);

  c.save(); c.translate(0, -154); c.rotate(m.sway * .08 - slam * .07);
  cel(c, f, LEAF, 'M-26 -28 Q-32 -44 -12 -52 Q14 -59 32 -39 L38 -5 Q40 9 29 23 Q28 2 17 0 Q-8 3 -24 21 Q-20 8 -37 10 Q-48 1 -40 -17Z',
    'M2 -51 Q30 -42 23 -15 Q28 2 29 23 Q40 9 38 -5 L32 -39 Q25 -49 2 -51Z',
    'M-37 4 Q-36 -27 -12 -49 Q-28 -46 -35 -32Z');
  cel(c, f, ['#e6d9a3','#a7b981','#fff0ce'], 'M-17 -39 Q4 -48 25 -35 Q36 -27 32 -12 Q30 6 6 10 Q-9 9 -18 -6 Q-25 -21 -17 -39Z',
    'M-18 -6 Q3 7 16 -1 Q28 -7 32 -22 Q35 3 16 8 Q-7 16 -18 -6Z',
    'M-17 -35 Q-9 -42 2 -42 Q-13 -31 -16 -16 Q-22 -22 -17 -35Z');
  eye(c, f, m, 1, -18, 5.3, 7.4, '#8673bc');
  eye(c, f, m, 23, -20, 4.5, 6.1, '#a58bc6');
  stroke(c, 'M11 -5 Q17 -1 21 -6 M-5 -29 Q1 -33 6 -30 M18 -29 L25 -31', f('#734454'), 1.9);
  oval(c, -1, -8, 6, 2.6, f('#e8a496'));
  for (const [x,y,k] of [[-22,-44,.47],[19,-48,.48],[-2,-53,.69]]) {
    c.save(); c.translate(x,y); c.scale(k,k); rose(c,f); c.restore();
  }
  c.restore();

  c.save(); c.translate(-19,-132); c.rotate(-.62 + dash*.9);
  limb(c,f,'M0 0 C-20 10 -7 49 -34 62 Q-44 65 -48 56',LEAF,6);
  fill(c,'M-9 28 l-12 5 14 3 M-22 56 l1 13 -8 -10 M-43 63 l-10 8 4 -11',f('#c7d37b'));
  c.restore();
  c.save(); c.translate(23,-132); c.rotate(-.12 - slam*1.85 + dash*.89);
  limb(c,f,'M0 0 Q15 17 24 33 Q32 47 46 43',LEAF,7);
  fill(c,'M10 14 l13 0 -8 7 M28 36 l-4 12 12 -6',f('#d0df8d'));
  c.translate(43,42); c.rotate(.35);
  limb(c,f,'M0 58 Q-8 -10 1 -92',LEAF,5);
  fill(c,'M0 10 l16 -14 -14 2 M0 -26 l-15 -16 12 4 M-1 41 l-12 -14 10 3',f('#e7d99a'));
  cel(c,f,LEAF,'M0 -79 Q-16 -79 -10 -104 L0 -121 L12 -100 Q17 -88 0 -79Z',
    'M0 -79 Q10 -97 0 -121 L12 -100 Q17 -88 0 -79Z','M-8 -98 L-1 -117 L-2 -98Z');
  c.translate(0,-111); c.scale(.72,.72); rose(c,f);
  c.restore();
}

function mushroom(c, f, x, y, k, color) {
  c.save(); c.translate(x,y); c.scale(k,k);
  cel(c,f,BONE,'M-5 -1 Q-3 -7 -4 -16 L4 -16 L7 -1 Q4 4 -5 -1Z',
    'M2 -14 L4 -16 L7 -1 L2 1Z','M-3 -10 L-2 -3 L0 -3 L-1 -10Z');
  cel(c,f,color,'M-18 -13 Q-14 -32 0 -33 Q14 -31 19 -13 Q6 -4 -18 -13Z',
    'M-18 -13 Q1 -16 19 -13 Q6 -4 -18 -13Z','M-14 -18 Q-9 -29 -1 -30 Q7 -30 10 -24 Q-1 -27 -14 -18Z');
  oval(c,-7,-21,2.8,2,f('#ffecb9')); oval(c,3,-27,2,1.8,f('#ffecb9'));
  c.restore();
}

function rootKing(c, f, m) {
  const summon = m.kind === 'summon' ? m.action : 0;
  const nova = m.kind === 'nova' ? m.action : 0;
  if (summon) {
    for (const [x,y,k] of [[-83,-6,.72],[67,5,.78],[91,-14,.55]]) {
      c.save(); c.translate(x,y); c.scale(k, k*(.38 + Math.abs(summon)*.86));
      oval(c,0,0,18,4,'#27473d88'); leaf(c,f,MOSS);
      c.rotate(.76); c.scale(.66,.66); leaf(c,f,MOSS); c.restore();
    }
  }
  // Exposed roots bear the trunk. The boughs and shelf fungi sit behind the face opening.
  for (const [angle,x,y,k] of [[.2,-33,-47,1],[-.44,-14,-38,1],[.04,10,-41,1],[-.2,36,-42,-1]]) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(k,1);
    cel(c,f,WOOD,'M-10 -17 Q17 -14 6 13 Q7 37 -14 45 Q-26 50 -46 43 Q-30 37 -21 24 Q-19 1 -10 -17Z',
      'M6 13 Q7 37 -14 45 Q-26 50 -46 43 Q-21 45 -8 25Z','M-11 -9 Q-14 9 -20 27 Q-8 18 -5 0Z');
    stroke(c,'M-21 40 Q-4 29 -4 9',f('#6b4a40'),2.4); c.restore();
  }
  c.translate(0,m.bob - nova*8 + summon*5);
  c.scale(1 + nova*.12, 1 - nova*.05);
  for (const [x,a,sign] of [[-31,-.32,1],[25,.46,-1]]) {
    c.save(); c.translate(x,-143); c.rotate(a+m.sway*.07); c.scale(sign,1);
    cel(c,f,WOOD,'M-18 25 Q-8 -23 -31 -45 L-50 -52 Q-31 -62 -19 -49 Q-25 -62 -22 -72 Q-8 -69 -2 -43 Q12 -24 12 19Z',
      'M-15 14 Q-3 -18 -19 -49 Q-3 -50 5 -26 L12 19Z','M-30 -47 L-49 -51 Q-38 -58 -27 -52 L-19 -45Z');
    mushroom(c,f,-22,-54,.57,ROSE);
    c.restore();
  }
  cel(c,f,WOOD,'M-41 -140 Q-49 -166 -31 -181 L-18 -175 L-11 -186 L5 -176 L15 -180 L29 -158 Q59 -139 44 -88 Q58 -63 53 -41 Q24 -22 2 -30 Q-23 -29 -54 -37 Q-39 -63 -50 -93Z',
    'M17 -178 Q33 -147 34 -119 Q31 -94 34 -64 L53 -41 Q24 -22 2 -30 L-15 -38 Q24 -66 18 -102 L15 -140Z',
    'M-40 -147 Q-46 -162 -31 -177 L-23 -172 Q-38 -153 -31 -123 Q-44 -106 -39 -85 Q-49 -109 -40 -147Z');
  stroke(c,'M-34 -130 Q-43 -91 -31 -70 Q-24 -50 -38 -43 M27 -164 Q43 -140 40 -114 M44 -80 Q36 -62 47 -49 M-20 -165 L-20 -154',f('#4f3d38'),3);
  stroke(c,'M-29 -127 Q-34 -98 -24 -80 M42 -72 Q39 -64 44 -57 M-24 -157 L-23 -145',f('#ceab73'),2);
  cel(c,f,['#503b43','#2e2e3d','#79604e'],'M-23 -132 Q-8 -151 11 -140 Q37 -134 34 -105 Q42 -87 20 -73 Q-8 -72 -21 -93 Q-32 -115 -23 -132Z',
    'M-23 -132 Q-2 -150 13 -139 Q-9 -133 -9 -113 L-3 -92 Q9 -78 20 -73 Q-8 -72 -21 -93 Q-32 -115 -23 -132Z',
    'M29 -114 Q44 -95 26 -79 L19 -79 Q35 -99 29 -114Z');
  for (const [x,y,k] of [[-8,-108,.62],[17,-106,.73]]) {
    oval(c,x,y-7,13,10,m.rage?'#f76a414f':'#f1d77346');
    mushroom(c,f,x,y,k,m.rage?['#f96e52','#bd3b43','#ffcf9b']:GOLD);
    eye(c,f,m,x,y-13,3.1,3.8,'#ffe895');
  }
  // Several tufts overlap like a beard, leaving the hollow mouth visible above.
  stroke(c,'M3 -92 Q13 -96 22 -92',f('#e3bc77'),2.6);
  for (const [x,y,a,k] of [[-33,-85,-.28,.85],[-22,-76,-.24,.96],[-6,-71,-.12,1.08],[11,-73,.08,.97],[26,-78,.32,.8]]) {
    c.save(); c.translate(x,y); c.rotate(Math.PI+a+m.sway*.1); c.scale(k,k); leaf(c,f,MOSS); c.restore();
  }
  mushroom(c,f,-34,-141,.64,ROSE); mushroom(c,f,-27,-128,.39,GOLD);
  for (const side of [-1,1]) {
    c.save(); c.translate(side*36,-115); c.scale(side,1);
    c.rotate(.14 + m.sway*.055 - summon * .84 - nova * 1.12);
    cel(c,f,WOOD,'M-6 -14 Q13 -17 24 2 Q22 19 39 36 L60 43 L55 52 L39 49 Q43 55 33 56 L17 46 Q7 31 3 24 L-8 12Z',
      'M-4 3 Q10 17 13 27 Q20 43 39 49 Q43 55 33 56 L17 46 Q7 31 3 24 L-8 12Z',
      'M0 -12 Q15 -10 20 1 L17 11 Q15 -3 0 -12Z');
    stroke(c,'M14 6 Q16 21 29 32 M32 43 L47 48',f('#bd9964'),2.4);
    c.restore();
  }
  if(nova) ring(c,4,-112,46+Math.abs(nova)*29,27+Math.abs(nova)*13,'#f7e69bb8',2.5);
}

function amberShard(c, f) {
  cel(c, f, GOLD, 'M-14 -17 L1 -26 L19 -9 L11 14 L-7 19 L-19 5Z',
    'M1 -26 L19 -9 L11 14 L-7 19 L2 3Z', 'M-14 -17 L1 -26 L-1 -10 L-12 6 L-19 5Z');
  stroke(c, 'M-11 -6 L0 -15 L9 -6 M1 12 L9 7', f('#fff1ad'), 1.8);
}

function boneTitan(c, f, m) {
  const dash = m.kind === 'dash' ? m.action : 0;
  const meteor = m.kind === 'meteor' ? m.action : 0;
  for (const [x, y, flip] of [[-24,-49,-1],[24,-47,1]]) {
    c.save(); c.translate(x+dash*5,y); c.scale(flip,1); c.rotate(dash*.27*flip);
    limb(c,f,'M-4 0 L6 19 L2 41 L22 43',BONE,13);
    oval(c,8,21,9,8,f(BONE[0]),true);
    stroke(c,'M8 22 L9 27 M11 40 L17 44 M1 36 L5 39',f('#896455'),1.5);
    c.restore();
  }
  c.translate(0, m.bob + dash*12 - meteor*9);
  c.rotate(-dash*.19 + meteor*.08);
  // The open ribcage is built around a single suspended piece of amber.
  limb(c,f,'M-13 -139 Q-19 -119 -12 -101 L-7 -62 L5 -44',BONE,12);
  cel(c,f,BONE,'M-34 -65 Q-23 -70 -11 -58 Q6 -68 22 -68 L38 -53 L25 -37 L9 -43 L-3 -33 L-24 -44Z',
    'M-34 -59 Q-10 -43 9 -50 L38 -53 L25 -37 L9 -43 L-3 -33 L-24 -44Z',
    'M-32 -62 Q-23 -67 -13 -60 L-17 -56Z');
  for (const [x,y,a,k] of [[-32,-123,.19,1],[-32,-107,.22,.97],[-25,-91,.26,.78]]) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(k,k);
    limb(c,f,'M0 0 Q-24 12 -9 25 Q8 40 31 24',BONE,8);
    c.restore();
  }
  c.save(); c.translate(5,-102 + m.sway*2); c.rotate(m.sway*.16);
  const core = 1 + .09*Math.sin(m.t*4) + Math.abs(meteor)*.25;
  c.scale(core, core);
  oval(c,0,0,28,26,m.rage?'#ff733750':'#ffd16f50');
  amberShard(c,f);
  stroke(c,'M-6 6 Q-8 -10 1 -9 Q8 -5 1 1 Q-2 1 0 -3',f('#843f37'),1.8);
  c.restore();

  c.save(); c.translate(0,-143); c.rotate(-meteor*.15 + dash*.18);
  for (const [x,y,side,k] of [[-26,-15,-1,1],[23,-22,1,.85]]) {
    c.save(); c.translate(x,y); c.scale(side*k,k);
    cel(c,f,BONE,'M-6 12 Q36 14 40 -27 Q42 -43 27 -47 Q34 -25 15 -19 Q2 -12 -6 -6Z',
      'M-6 12 Q36 14 40 -27 Q25 -1 6 -4Z','M13 -17 Q29 -23 30 -33 Q29 -20 22 -14Z');
    stroke(c,'M13 -10 Q24 -6 26 0 M23 -18 L32 -13 M29 -27 L36 -23',f('#9e745c'),2);
    c.restore();
  }
  cel(c,f,BONE,'M-30 -12 Q-32 -35 -10 -41 Q14 -48 32 -30 L40 -8 L34 4 L26 6 L24 20 L3 23 L-6 12 L-22 8Z',
    'M-29 -7 Q-7 9 7 2 L18 3 L17 12 L26 6 L24 20 L3 23 L-6 12 L-22 8Z',
    'M-22 -27 Q-16 -42 5 -41 Q-12 -31 -13 -21Z');
  fill(c,'M-15 -22 Q-1 -28 6 -16 L2 -4 L-14 -5 Q-20 -9 -15 -22Z M19 -26 L34 -23 L35 -10 L21 -9Z M13 -5 L18 3 L10 4Z',f('#533942'));
  eye(c,f,m,-4,-15,3.1,5,'#ffd158'); eye(c,f,m,28,-18,3.1,4.4,'#ffd158');
  stroke(c,'M-5 10 Q13 15 35 3 M1 10 L5 20 M11 10 L13 20 M20 8 L22 17 M-8 -34 L-2 -30 L-5 -23',f('#976451'),2);
  c.save(); c.translate(-17,-37); c.scale(.51,.51); amberShard(c,f); c.restore();
  c.restore();

  for (const [x,y,side] of [[-35,-127,-1],[31,-117,1]]) {
    c.save(); c.translate(x,y); c.scale(side,1); c.rotate(-.18 - meteor*1.72 + dash*.81);
    limb(c,f,'M0 0 L11 29 L15 57',BONE,11);
    oval(c,12,29,9,8,f(BONE[0]),true);
    stroke(c,'M8 36 L8 56 M16 34 L19 56',f(BONE[2]),2.3);
    c.save(); c.translate(12,53); c.scale(.78,.78); amberShard(c,f); c.restore();
    for (const dx of [8,16,24]) limb(c,f,dx===8?'M8 58 l-1 12 6 5':dx===16?'M16 59 l1 13 5 2':'M24 58 l1 10 4 1',BONE,4);
    c.restore();
  }
}

function frond(c, f, m) {
  c.rotate(m.sway*.11);
  stroke(c,'M0 0 Q-3 -35 20 -69 Q26 -84 17 -92 Q10 -96 7 -87',INK,6);
  stroke(c,'M0 0 Q-3 -35 20 -69 Q26 -84 17 -92 Q10 -96 7 -87',f('#bdd780'),3.2);
  for (const [x,y,side,k] of [[2,-19,-1,.68],[5,-25,1,.64],[7,-38,-1,.78],[12,-44,1,.75],[15,-55,-1,.69],[21,-62,1,.62],[23,-72,-1,.51],[24,-78,1,.40]]) {
    c.save(); c.translate(x,y); c.rotate(side*(1.13 - (y+36)*.004)); c.scale(k,k); leaf(c,f,MOSS); c.restore();
  }
}

function hoof(c,f) {
  cel(c,f,JADE,'M-12 -45 L7 -46 L14 -25 L7 -17 L7 -7 L16 -2 L9 4 L-11 3 L-14 -7 L-7 -28Z',
    'M7 -46 L14 -25 L7 -17 L7 -7 L16 -2 L9 4 L2 2 L-1 -25Z',
    'M-9 -41 L-10 -14 L-5 -19 L-4 -42Z');
  stroke(c,'M-10 -3 L1 -3 L2 2 M-5 -29 L1 -24 L-3 -16',f('#a1c4a1'),1.4);
}

function fernStag(c, f, m) {
  const slam = m.kind === 'slam' ? m.action : 0;
  const summon = m.kind === 'summon' ? m.action : 0;
  const lift = 25*slam;
  oval(c,4,2,56+Math.abs(summon)*15,14,'#9ff6c331');
  oval(c,4,2,41,9,'#c0f8da43');
  for (let i=0;i<3;i++) {
    const phase = (m.t*.62+i/3)%1;
    ring(c,4,1,21+phase*(48+Math.abs(summon)*22),6+phase*15,'#a9f5c4'+(phase<.5?'99':'48'),1.8);
  }
  for (const [x,y,k] of [[-34,-11,1],[30,-12,.84]]) {
    c.save(); c.translate(x,y-(x>0?lift*.60:0)); c.scale(k,k); hoof(c,f); c.restore();
  }
  c.translate(0,m.bob*.68-lift*.34);
  c.rotate(-slam*.21);
  c.save(); c.translate(-46,-53); c.rotate(-1.05+m.sway*.12); c.scale(1.18,1.18); leaf(c,f,MOSS); c.restore();
  cel(c,f,JADE,'M-66 -57 Q-69 -77 -46 -91 L-17 -98 Q0 -84 22 -93 L49 -111 Q66 -114 65 -87 Q62 -63 45 -45 Q-6 -26 -49 -42Z',
    'M-66 -57 Q-20 -43 16 -64 L49 -74 L65 -87 Q62 -63 45 -45 Q-6 -26 -49 -42Z',
    'M-61 -64 Q-59 -84 -43 -89 L-17 -96 Q-10 -87 7 -88 Q-27 -80 -46 -71Z');
  fill(c,'M-59 -65 L-45 -80 L-27 -81 L-17 -68 L-31 -65 L-40 -61Z M-12 -83 Q5 -78 29 -87 L19 -73 L3 -69Z',f('#87a458'));
  stroke(c,'M-57 -55 L-44 -52 L-42 -43 M-24 -79 L-14 -66 L-18 -59 M10 -52 L15 -60 L28 -63 M32 -75 L43 -78',f('#45695b'),2.3);
  c.save(); c.translate(34,-102); c.rotate(-.17 - summon*.21 + slam*.15);
  // Far frond, stone mask and near frond read as three separate planes.
  c.save(); c.translate(-24,0); c.rotate(-.52); c.scale(.86,.92); frond(c,f,m); c.restore();
  c.save(); c.translate(4,-6); c.rotate(.28); c.scale(.91,1.03); frond(c,f,m); c.restore();
  cel(c,f,JADE,'M-26 0 L-42 -30 Q-21 -31 -13 -16 L-7 -25 L16 -31 L31 -12 L41 2 L32 14 L17 15 L8 24 L-13 15Z',
    'M-24 -18 L-14 -4 L8 11 L22 8 L41 2 L32 14 L17 15 L8 24 L-13 15 L-26 0Z',
    'M-12 -20 L9 -28 L25 -17 L25 -9 L12 -14 L-6 -9Z');
  stroke(c,'M8 -17 L13 -21 L18 -15 L14 -11Z M13 -11 L13 -4 M21 2 L25 6 L22 11',f('#c5f8ab'),2.1);
  eye(c,f,m,-1,-7,4.5,4.4,'#b3ffa9'); eye(c,f,m,28,-4,3.8,3.7,'#b3ffa9');
  oval(c,34,6,4,2.1,f('#365758'));
  c.restore();
  // Near foreleg rises separately for the stomp; the far legs keep the body grounded.
  for (const [x,y,a] of [[-48,-4,-.05],[47,-1-lift*.55,-slam*.49]]) {
    c.save(); c.translate(x,y); c.rotate(a); hoof(c,f); c.restore();
  }
  if(summon) {
    c.save(); c.translate(-20,-74); c.rotate(-.23); frond(c,f,m); c.restore();
    c.save(); c.translate(15,-83); c.rotate(.54); c.scale(.67,.67); frond(c,f,m); c.restore();
  }
}

function shale(c, f) {
  cel(c,f,STONE,'M-34 -13 L-20 -35 L13 -38 L34 -19 L38 7 L24 24 L-19 24 L-37 8Z',
    'M-36 4 L-11 9 L12 4 L38 -4 L38 7 L24 24 L-19 24 L-37 8Z',
    'M-34 -13 L-20 -35 L13 -38 L34 -19 L4 -22 L-13 -16Z');
  stroke(c,'M-33 -14 L-14 -10 L8 -16 L32 -16 M-34 -3 L-17 -1 L5 -6 L33 -7 M-30 12 L-10 16 L17 13 L35 4',f('#9a694f'),2.3);
  stroke(c,'M-28 -11 L-15 -7 L2 -11 M-22 3 L-11 5 L8 0',f('#f4c781'),1.8);
}

function insect(c, f, x, y, angle) {
  c.save(); c.translate(x,y); c.rotate(angle);
  oval(c,-3,-1,4.8,2.6,f('#fff3bb7a')); oval(c,4,-3,4.8,2.6,f('#fff3bb7a'));
  oval(c,0,1,2.4,5.3,f('#713b37'));
  stroke(c,'M-1 -3 L-4 -7 M1 -3 L3 -8 M-1 0 L-5 3 M1 1 L5 4',f('#713b37'),1.1);
  c.restore();
}

function nest(c, f) {
  oval(c,0,1,18,8,f('#6d4c39'),true);
  oval(c,-5,-5,4.8,6.6,f('#e3dcc0'),true); oval(c,4,-6,4.5,7,f('#e5efcb'),true);
  stroke(c,'M-17 0 Q-4 12 15 3 M-15 -3 Q-5 4 17 -1 M-12 4 Q2 3 16 7 M-14 -3 L-20 -7 M11 1 L22 -4',
    f('#c7a76b'),2);
  oval(c,2,-7,1.2,1.3,f('#a68467'));
}

function cliffGolem(c, f, m) {
  const slam=m.kind==='slam'?m.action:0, meteor=m.kind==='meteor'?m.action:0;
  for (const [x,y,k,angle] of [[-34,-16,.78,-.17],[31,-16,.86,.17]]) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(k,k); shale(c,f); c.restore();
  }
  c.translate(0,m.bob + slam*8 - meteor*8);
  c.rotate(-meteor*.12 + slam*.12);
  // Long sandstone shelves build the low, wide torso; the face lives inside a fault.
  for (const [x,y,sx,sy,a] of [[-9,-41,1.31,.73,-.12],[1,-66,1.57,.79,.08],[-1,-93,1.82,.91,-.07],[4,-122,1.38,.78,.06]]) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(sx,sy); shale(c,f); c.restore();
  }
  cel(c,f,STONE,'M-30 -142 L-17 -175 L9 -186 L34 -176 L39 -157 L25 -130 L-8 -129Z',
    'M-24 -152 L-11 -141 L15 -144 L39 -157 L25 -130 L-8 -129 L-30 -142Z',
    'M-17 -175 L9 -186 L34 -176 L12 -174 L-6 -165 L-22 -164Z');
  fill(c,'M-19 -154 L-4 -160 L9 -156 L30 -165 L30 -152 L21 -146 L2 -148 L-12 -145Z',f('#64433f'));
  eye(c,f,m,-5,-153,4,4.2,'#ffe784'); eye(c,f,m,22,-157,4.9,4.3,'#ffe784');
  stroke(c,'M-11 -136 L5 -137 L18 -140 M8 -104 L5 -95 L17 -88 L14 -75 L22 -69',f('#704d43'),2.7);
  c.save(); c.translate(9,-112); c.scale(.53,.53); amberShard(c,f); c.restore();
  for (const [x,y,side] of [[-58,-112,-1],[52,-110,1]]) {
    c.save(); c.translate(x,y); c.scale(side,1);
    // One fist cocks for a slam; meteor lifts both fists above the shoulders.
    let reach=.30+m.sway*.045;
    if(slam>0)reach-=slam*(side>0?2.86:.55);
    if(slam<0)reach+=slam*(side>0?1.0:.26);
    if(meteor>0)reach-=meteor*3.15;
    if(meteor<0)reach+=meteor*1.21;
    c.rotate(reach);
    c.save(); c.scale(.77,.75); shale(c,f); c.restore();
    c.save(); c.translate(7,-25); c.scale(.77,.77); nest(c,f); c.restore();
    limb(c,f,'M0 11 L9 42',STONE,23);
    c.translate(12,52); c.scale(1.42,1.42);
    amberShard(c,f);
    insect(c,f,-5,-2,-.66); insect(c,f,7,5,.58);
    stroke(c,'M-14 -13 L-5 -18 M8 14 L13 6',f('#fff1b5'),1.8);
    c.restore();
  }
}

function lily(c, f) {
  cel(c,f,JADE,'M4 -2 L27 -14 Q16 -28 -4 -24 Q-30 -22 -32 -7 Q-33 10 -4 12 Q22 13 29 -3Z',
    'M-31 -1 Q-3 10 29 -3 Q22 13 -4 12 Q-27 10 -31 -1Z',
    'M-28 -9 Q-23 -22 -4 -23 Q-13 -16 -12 -11Z');
  stroke(c,'M4 -2 L-24 -8 M2 -3 L-12 -18 M4 -2 L-7 5',f('#b1cfad'),1.5);
}

function mistFiend(c, f, m) {
  const aura = m.kind==='nova'?m.action:0, summon=m.kind==='summon'?m.action:0;
  c.translate(0,-8+m.bob*1.75-aura*12);
  c.scale(1+aura*.19,1-aura*.09);
  // The ghost dissolves into overlapping flat mist ribbons behind the lily mantle.
  for (const [x,y,k,a] of [[-31,-8,1.02,-.07],[12,-3,.8,.09],[24,-18,.69,-.13]]) {
    c.save(); c.translate(x+m.sway*7,y); c.rotate(a); c.scale(k,k);
    c.globalAlpha *= .68;
    fill(c,'M50 -31 Q24 -9 9 -11 Q-4 -14 -19 -3 Q-45 14 -81 3 Q-61 1 -57 -7 Q-72 -7 -82 -17 Q-63 -9 -47 -20 Q-34 -32 -5 -27 Q19 -24 31 -46Z',f('#98c9be'));
    stroke(c,'M-71 -4 Q-48 6 -25 -8 Q-7 -20 9 -15 M-60 -16 Q-47 -19 -34 -23',f('#def0db'),1.7);
    c.restore();
  }
  cel(c,f,FOG,'M-49 -107 Q-31 -130 9 -124 Q53 -126 61 -89 Q75 -57 47 -34 Q37 -27 14 -25 Q-8 -27 -21 -16 Q-40 -4 -63 -11 Q-48 -21 -58 -26 Q-73 -27 -87 -24 Q-71 -43 -46 -42 Q-65 -67 -49 -107Z',
    'M-45 -63 Q-23 -46 2 -52 Q39 -46 59 -76 Q62 -53 47 -34 Q37 -27 14 -25 Q-8 -27 -21 -16 Q-40 -4 -63 -11 Q-41 -23 -52 -35 Q-37 -43 -45 -63Z',
    'M-55 -88 Q-44 -118 -11 -121 Q-36 -105 -34 -93 Q-25 -78 -34 -62 Q-46 -65 -55 -88Z');
  c.save(); c.translate(-33,-85); c.rotate(-.42 + summon*.48);
  limb(c,f,'M0 0 Q-21 9 -29 35 Q-42 45 -49 36',FOG,10); c.restore();
  c.save(); c.translate(43,-76); c.rotate(.20-summon*1.15+aura*.48);
  cel(c,f,FOG,'M0 -11 Q18 -15 31 5 Q39 15 52 9 Q48 28 31 27 Q13 25 5 16Z',
    'M5 8 Q35 25 52 9 Q48 28 31 27 Q13 25 5 16Z','M4 -10 Q19 -10 28 6 L20 3Z');
  c.restore();
  for (const [x,y,a,k] of [[-30,-104,-.60,1.02],[4,-116,.1,1.12],[39,-105,.63,.87]]) {
    c.save(); c.translate(x,y); c.rotate(a+m.sway*.06); c.scale(k,k); lily(c,f); c.restore();
  }
  cel(c,f,POND,'M-31 -87 Q-9 -104 24 -93 Q52 -82 46 -59 Q43 -42 19 -46 Q3 -39 -14 -44 Q-32 -47 -39 -62 Q-44 -74 -31 -87Z',
    'M-35 -69 Q-17 -51 1 -57 Q30 -48 46 -68 Q50 -53 38 -47 Q26 -42 19 -46 Q3 -39 -14 -44 Q-32 -47 -39 -62Z',
    'M-32 -82 Q-15 -98 4 -94 Q-18 -87 -26 -75 L-33 -70Z');
  eye(c,f,m,3,-72,7.2,6,'#e4fffc'); eye(c,f,m,31,-72,6.3,5.4,'#e4fffc');
  stroke(c,'M6 -54 Q14 -60 24 -55 M-28 -59 Q-14 -54 -9 -58 M28 -49 Q40 -50 47 -59',f('#c8efdb'),1.8);
  c.save(); c.translate(14,-115); c.rotate(-.07 + m.sway*.12 + aura*.30 - summon*.17);
  limb(c,f,'M0 0 C0 -48 61 -67 61 -21',JADE,5);
  oval(c,61,-20,15,13,'#d1f8bd74');
  cel(c,f,GOLD,'M55 -26 L66 -26 L73 -18 L70 -7 L60 -3 L50 -12 L50 -19Z',
    'M50 -13 L60 -10 L73 -18 L70 -7 L60 -3Z','M55 -25 L65 -25 L61 -17 L52 -15Z');
  oval(c,60,-16,4.4,5.1,f('#fff4c1'));
  c.restore();
  if(summon) {
    for(const [x,y,k] of [[-68,-14,.44],[56,2,.52],[79,-16,.32]]) {
      c.save(); c.translate(x,y); c.scale(k,k); lily(c,f); mushroom(c,f,0,-9,1,GOLD); c.restore();
    }
  }
  if(aura) ring(c,11,-60,43+Math.abs(aura)*39,25+Math.abs(aura)*14,'#d7fbf6b8',2.6);
}

function greave(c,f) {
  cel(c,f,STEEL,'M-13 -64 L13 -62 L15 -41 L10 -30 L9 -11 L23 -7 L26 2 L-11 3 L-17 -7 L-8 -38Z',
    'M5 -57 L15 -41 L10 -30 L9 -11 L23 -7 L26 2 L10 2 L-2 -10 L3 -38Z',
    'M-11 -60 L-3 -59 L-5 -36 L-11 -22 L-9 -43Z');
  stroke(c,'M-8 -24 L7 -25 M-9 -10 L5 -10 M5 -5 L15 -4',f('#d1f5fd'),1.8);
  cel(c,f,SILVER,'M-14 -42 L0 -49 L14 -42 L10 -29 L1 -22 L-9 -31Z',
    'M0 -49 L14 -42 L10 -29 L1 -22 L5 -36Z','M-14 -42 L0 -49 L-5 -37 L-12 -35Z');
}

function blizzardKnight(c,f,m) {
  const dash=m.kind==='dash'?m.action:0, meteor=m.kind==='meteor'?m.action:0;
  for(const [x,y,a,k] of [[-22,-3,.09,.85],[23,0,-.08,1]]) {
    c.save(); c.translate(x+dash*(x>0?15:-8),y); c.rotate(a-dash*.19); c.scale(k,k); greave(c,f); c.restore();
  }
  c.translate(0,m.bob + dash*15 - meteor*6); c.rotate(dash*.29-meteor*.08);
  c.save(); c.translate(-19,-129); c.rotate(m.sway*.13+dash*.14);
  const cape = ['#53759e','#3d4669','#87b7ce'];
  cel(c,f,cape,'M12 -7 Q-13 -15 -28 4 Q-42 56 -81 69 L-64 73 L-91 89 L-72 93 L-83 111 L-64 110 L-53 95 L-50 110 Q-4 98 11 66 L35 2Z',
    'M16 0 Q4 52 -21 69 Q-45 87 -83 111 L-64 110 L-53 95 L-50 110 Q-4 98 11 66 L35 2Z',
    'M12 -6 Q-13 -15 -28 4 Q-42 56 -81 69 L-64 73 Q-40 53 -31 39 L-21 16Z');
  stroke(c,'M-34 56 Q-50 80 -75 90 M-20 42 Q-17 62 -45 85 M-36 95 L-33 91 L-38 88',f('#a4ccdf'),1.8);
  c.restore();

  cel(c,f,STEEL,'M-33 -127 L-20 -149 L26 -150 L39 -132 L32 -106 L22 -77 L31 -62 L18 -51 L1 -60 L-11 -55 L-32 -70 L-24 -96Z',
    'M7 -143 L39 -132 L32 -106 L22 -77 L31 -62 L18 -51 L1 -60 L-3 -81 L3 -103Z',
    'M-31 -125 L-20 -149 L11 -148 L-4 -135 L-15 -104 L-24 -104Z');
  cel(c,f,SILVER,'M-28 -129 L-15 -145 L24 -146 L36 -131 L29 -105 L6 -91 L-13 -102 L-24 -116Z',
    'M6 -141 L36 -131 L29 -105 L6 -91 L5 -110 L20 -124Z','M-25 -128 L-15 -145 L24 -146 L15 -138 L-5 -132 L-17 -118Z');
  stroke(c,'M-10 -129 L3 -118 L19 -128 M3 -118 L6 -105 M-16 -97 Q1 -84 21 -94 M-19 -86 Q1 -72 22 -84 M-22 -76 Q0 -64 24 -74',f('#a8dcf0'),2);
  for (const [x,y,side] of [[-29,-128,-1],[35,-128,1]]) {
    c.save(); c.translate(x,y); c.scale(side,1); c.rotate(.38 + dash*.2 - meteor*1.04);
    limb(c,f,'M0 2 Q14 18 9 34 L21 43',STEEL,11);
    cel(c,f,SILVER,'M-10 -4 L-6 -20 L17 -25 L25 -6 L16 8 L2 12Z',
      'M17 -25 L25 -6 L16 8 L2 12 L7 0Z','M-6 -20 L17 -25 L10 -16 L-4 -9Z');
    oval(c,19,40,8.5,8,f(SILVER[0]),true);
    if(side>0) {
      c.translate(21,41); c.rotate(-.64 - dash*.26 - meteor*.20);
      limb(c,f,'M-46 0 L47 0',STEEL,5);
      cel(c,f,ICE,'M32 0 L58 -18 L115 -6 L133 0 L93 11 L58 18Z',
        'M32 0 L133 0 L93 11 L58 18Z','M35 -2 L58 -18 L115 -6 L62 -9Z');
      stroke(c,'M59 -17 L74 0 L59 16 M71 0 L113 -4',f('#f1fcff'),1.7);
      stroke(c,'M-42 4 L-26 1 M-24 4 L-9 1',f('#e1edf6'),1.5);
    }
    c.restore();
  }
  c.save(); c.translate(4,-154); c.rotate(dash*.18-meteor*.16);
  cel(c,f,SILVER,'M-27 -14 Q-27 -36 -6 -44 L5 -58 L15 -49 L14 -42 Q37 -36 42 -13 L30 8 L9 16 L-15 9Z',
    'M7 -44 Q34 -39 42 -13 L30 8 L9 16 L-2 10 L14 0 L18 -21Z',
    'M-25 -18 Q-25 -36 -6 -44 L5 -58 L9 -50 L0 -38 L-11 -29 L-17 -17Z');
  fill(c,'M-10 -16 L8 -25 L35 -22 L37 -12 L28 -10 L13 -12 L5 -5 L-7 -7Z',f('#324562'));
  const visor=m.rage?'#ff525a':'#abf4ff';
  stroke(c,'M-4 -13 L8 -19 L32 -17',f(visor),m.kind?3.8:2.8+Math.sin(m.t*4)*.75);
  stroke(c,'M2 -36 L1 -26 M25 -7 L20 0 M30 -5 L25 3 M7 2 L6 8',f('#7ca3c3'),1.9);
  c.restore();
}

function iceWing(c,f) {
  cel(c,f,ICE,'M7 7 Q-10 -36 -57 -54 L-99 -58 L-80 -38 L-107 -28 L-77 -20 L-86 -2 L-57 -8 L-57 12 L-38 9 L-24 25Z',
    'M-91 -44 Q-46 -37 -19 0 L7 7 L-24 25 L-38 9 L-57 12 L-57 -8 L-86 -2 L-63 -23 L-107 -28Z',
    'M-99 -58 L-57 -54 Q-10 -36 7 7 L-28 -18 L-45 -34 L-65 -43Z');
  fill(c,'M-79 -19 L-64 -35 L-45 -21 L-57 -8Z M-55 8 L-44 -10 L-36 1 L-38 9Z M-22 18 L-27 -7 L-7 5Z',f('#b0eaed'));
  stroke(c,'M-84 -48 Q-55 -44 -27 -18 L1 5 M-84 -6 L-51 -23 M-56 11 L-39 -12 M-24 23 L-24 -7',f('#e0fafa'),1.7);
}

function glacierDragon(c,f,m) {
  const nova=m.kind==='nova'?m.action:0, meteor=m.kind==='meteor'?m.action:0;
  c.translate(0,m.bob - meteor*12);
  // A looping tail, broad split wings and a narrow upright neck give it three distinct tiers.
  c.save(); c.translate(-29,-31); c.rotate(m.sway*.13);
  cel(c,f,ICE,'M19 -18 Q-19 -34 -48 -12 Q-76 5 -79 -23 Q-65 -55 -95 -65 Q-87 -50 -104 -32 Q-130 4 -91 23 Q-57 38 -28 16 Q-2 10 25 20Z',
    'M-95 -65 Q-76 -52 -79 -23 Q-76 5 -48 -12 Q-19 -34 19 -18 L25 20 Q-2 10 -28 16 Q-57 38 -91 23 Q-106 18 -111 7 Q-84 22 -58 12 Q-41 -6 4 -2Z',
    'M-103 -30 Q-111 -12 -103 -3 Q-104 -17 -94 -31 L-90 -48Z');
  stroke(c,'M-91 0 L-80 1 L-75 7 M-68 5 L-57 5 L-54 12 M-55 -2 L-43 0 L-40 8 M-36 -12 L-27 -9',f('#e8ffff'),2.2);
  c.restore();
  c.save(); c.translate(6,-84); c.scale(-.79,.85); c.rotate(-.48 + m.sway*.10 + meteor*.76-nova*.35); iceWing(c,f); c.restore();

  cel(c,f,ICE,'M-41 -65 Q-41 -88 -14 -99 Q6 -108 9 -144 L27 -153 L49 -142 Q55 -110 41 -89 Q30 -79 34 -58 Q41 -48 29 -23 Q-12 -5 -41 -33Z',
    'M27 -153 L49 -142 Q55 -110 41 -89 Q30 -79 34 -58 Q41 -48 29 -23 Q5 -12 -18 -20 Q12 -42 5 -60 Q32 -88 31 -117Z',
    'M-39 -59 Q-39 -88 -14 -99 Q6 -108 9 -144 L23 -151 Q11 -109 2 -98 Q-27 -81 -28 -65Z');
  fill(c,'M25 -138 Q41 -142 43 -122 Q46 -105 36 -89 Q19 -75 20 -54 Q16 -38 3 -35 Q-5 -49 1 -65 Q18 -87 23 -108Z',f('#c4eff0'));
  stroke(c,'M24 -119 L42 -118 M22 -106 L40 -102 M17 -92 L32 -86 M12 -79 L23 -72 M4 -66 L20 -57 M1 -52 L17 -46',f('#6babc2'),2.1);
  cel(c,f,ICE,'M-35 -72 L-44 -96 L-32 -93 L-31 -111 L-18 -106 L-11 -132 L0 -126 L10 -151 L19 -149 L13 -114Z',
    'M-35 -72 L13 -114 L19 -149 L6 -129Z','M-44 -96 L-39 -92 L-34 -77 L-35 -88Z');
  c.save(); c.translate(-16,-74); c.rotate(.16 + m.sway*.12 + meteor*.60 - nova*.43); iceWing(c,f); c.restore();

  c.save(); c.translate(32,-139); c.rotate(-meteor*.34 + nova*.32);
  cel(c,f,ICE,'M-29 -7 L-39 -36 L-21 -29 L-18 -52 L-7 -43 L0 -64 L7 -43 L24 -37 L34 -21 L59 -13 L65 0 L53 11 L34 10 L27 22 L9 20 L-7 10Z',
    'M-29 -7 L-6 -9 L18 5 L37 0 L65 0 L53 11 L34 10 L27 22 L9 20 L-7 10Z',
    'M-34 -30 L-20 -24 L-17 -46 L-8 -31 L0 -57 L6 -37 L24 -37 L33 -24 L15 -29 L-6 -20Z');
  fill(c,'M13 -22 L33 -19 L43 -12 L34 -6 L14 -10 L8 -16Z',f('#558fa9'));
  eye(c,f,m,25,-14,5.1,5.5,'#a6f3fc');
  oval(c,54,-4,4,2.6,f('#517c9a'));
  stroke(c,'M22 6 L34 3 L49 6 L59 1 M-15 -15 L-7 -12 M2 -26 L7 -22',f('#416983'),2.1);
  fill(c,'M36 5 L43 7 L39 13Z M48 5 L53 5 L50 11Z',f('#f3ffff'));
  for (let i=0;i<4;i++) {
    const p=(m.t*(nova?1.75:.65)+i/4)%1;
    oval(c,58+p*(nova?52:24),7+p*9,3+p*10,2+p*5,
      nova?'#bcfafa88':'#c3f6f75a');
  }
  c.restore();
  limb(c,f,'M15 -47 Q33 -32 29 -19 L47 -11',ICE,10);
  stroke(c,'M39 -9 L42 -4 M45 -11 L50 -5 M49 -13 L55 -9',f('#e0ffff'),2.2);
}

const designs = {
  meadow: {draw:thornQueen,color:'#ffa8b4',spread:76,height:202,petals:true},
  forest: {draw:rootKing,color:'#f5e198',spread:87,height:203},
  valley: {draw:boneTitan,color:'#ffcb67',spread:70,height:193},
  fern: {draw:fernStag,color:'#b6f8ad',spread:87,height:188},
  amber: {draw:cliffGolem,color:'#ffd38d',spread:94,height:186},
  mist: {draw:mistFiend,color:'#dcf5df',spread:87,height:149},
  snow: {draw:blizzardKnight,color:'#d9f5ff',spread:82,height:208,snow:true},
  glacier: {draw:glacierDragon,color:'#b7edff',spread:106,height:196,snow:true},
};

function designFor(enemy) {
  const key=enemy.outdoorBoss;
  if(typeof key!=='string'||!key.startsWith(PREFIX))return null;
  const field=key.slice(PREFIX.length);
  return Object.hasOwn(designs,field)?designs[field]:null;
}

export function hasOutdoorBossArt(enemy) {
  return !!designFor(enemy);
}

function particles(c, design, m, berserk) {
  c.save();
  const speed=berserk?1.4:m.rage?.83:.47;
  const alpha=c.globalAlpha;
  const color=m.rage?'#ff8059':design.color;
  for(let i=0;i<(berserk?14:8);i++){
    const p=(m.t*speed+i*.137)%1;
    const x=Math.sin(m.t*.60+i*2.39)*design.spread*(.58+p*.53);
    const y=m.rage?-p*design.height:(p-1)*design.height;
    c.globalAlpha=alpha*(.33+.59*Math.sin(Math.PI*p));
    if(design.petals&&!m.rage){
      c.save();
      c.translate(x,y); c.rotate(m.t+i*1.2);
      fill(c,'M-3 1 Q-4 -3 0 -3 Q5 -3 4 0 Q1 4 -3 1Z',color);
      stroke(c,'M-1 0 L2 -1','#fff0cc',.75);
      c.restore();
    }else if(design.snow&&!m.rage&&i%2===0){
      line(c,x,y-3.8,x,y+3.8,color,1.1);
      line(c,x-3.2,y-2,x+3.2,y+2,color,1.1);
      line(c,x-3.2,y+2,x+3.2,y-2,color,1.1);
    }else{
      oval(c,x,y,i%2?2.4:3.2,i%2?1.7:2.2,color);
    }
  }
  c.restore();
}

function moveCue(c, m, color, width) {
  if(!m.kind)return;
  const power=Math.abs(m.action);
  c.save();
  c.globalAlpha *= .28+.54*power;
  if(m.kind==='slam'){
    ring(c,11,5,23+width*power,7+power*14,color,2.8);
    ring(c,11,5,16+width*power*.74,4+power*10,color,1.2);
  }else if(m.kind==='dash'){
    c.translate(-20,-40);
    stroke(c,'M-45 0 L13 0 M-38 13 L6 13 M-35 -10 L-6 -10',color,2.4);
  }else if(m.kind==='meteor'){
    c.translate(0,-118);
    for(const [x,y,k] of [[-73,-14,.7],[60,-57,.92],[85,-28,.56]]){
      c.save(); c.translate(x,y+(1-power)*10); c.scale(k,k);
      fill(c,'M0 -13 L8 0 L0 11 L-8 0Z',color);
      stroke(c,'M-1 -14 L7 -33 M5 -11 L12 -21',color,2); c.restore();
    }
  }else if(m.kind==='nova'){
    ring(c,0,-67,20+width*power,10+power*31,color,2.2);
  }else if(m.kind==='summon'){
    for(const x of [-.78,.82])ring(c,width*x,-5,12+20*power,4+6*power,color,2.2);
  }
  c.restore();
}

export function drawOutdoorBoss(c, enemy, time, facing=enemy.walkFacing||1) {
  const design=designFor(enemy);
  if(!design)return false;
  const scale=enemy.artScale??1;
  const rage=Boolean(enemy.rage||enemy.berserk), berserk=Boolean(enemy.berserk);
  const warn=enemy.warn, attack=enemy.artAttack, elapsed=attack?time-attack.at:Infinity;
  const releasing=!warn&&elapsed>=0&&elapsed<.38;
  const duration=warn?.duration??({summon:.9,nova:.9,meteor:1.25}[warn?.kind]??1.1);
  const kind=warn?.kind??(releasing?attack.kind:null);
  const action=warn?.kind ? .38+.62*clamp(1-warn.t/duration) : releasing ? -(1-elapsed/.38) : 0;
  const t=time+(enemy.id??0)*.37;
  const m={t,bob:Math.sin(t*2.05)*2.2,sway:Math.sin(t*1.61),kind,action,rage};
  const color=rage?'#ff795a':design.color;

  c.save();
  c.translate(enemy.x,enemy.y);
  c.lineCap='round'; c.lineJoin='round';
  const r=enemy.r??35;
  oval(c,0,3,r*1.36,r*.44,'#2826335b');
  if(enemy.slow>0)oval(c,0,4,r*1.29,r*.38,'#9fe0ff56');
  const halo=r*(berserk?2.36:1.76);
  ring(c,0,4,halo,halo*.29,rage?'#ff654eb0':color+'8a',berserk?3.4:2);
  if(berserk)ring(c,0,5,halo+7+Math.sin(t*7)*3,halo*.38,'#ffbb637e',2);
  c.scale(facing<0?-scale:scale,scale);
  if(rage)c.translate(Math.sin(t*39)*(berserk?3.2:1.7),0);
  if(berserk)c.scale(1.08,1.08);
  design.draw(c,enemy.flash>0?flash:normal,m);
  moveCue(c,m,color,design.spread);
  particles(c,design,m,berserk);
  c.restore();
  return true;
}
