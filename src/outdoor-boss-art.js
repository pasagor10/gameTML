// Field-boss silhouettes use layered, reusable canvas paths. The origin is at the feet,
// and the local artwork faces right. Combat geometry stays in the model.
const INK = '#342631';
const TAU = Math.PI * 2;
const PREFIX = 'outdoor-boss:';
const paths = new Map();
const normal = color => color;
const clamp = value => Math.max(0, Math.min(1, value));

// Mix a source-atop style tint into each opaque body colour, retaining all cel
// tones, the alpha of translucent details and the dark outlines.
const tintSteps = Array.from({length:8},()=>new Map());

function bodyPalette(flash,rageColors) {
  const step = Math.round(clamp(flash/.12)*7);
  if(!step)return rageColors?color=>rageColors[color]??color:normal;
  const mix = step*.05;
  const cache = tintSteps[step];
  return base=>{
    const color=rageColors?.[base]??base;
    if(!cache.has(color)){
      const rgb = parseInt(color.slice(1,7),16);
      const r = Math.round((rgb>>>16)*(1-mix)+255*mix);
      const g = Math.round((rgb>>>8&255)*(1-mix)+250*mix);
      const b = Math.round((rgb&255)*(1-mix)+241*mix);
      cache.set(color,'#'+(0x1000000+(r<<16)+(g<<8)+b).toString(16).slice(1)+color.slice(7));
    }
    return cache.get(color);
  };
}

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
  if(slam||dash)chargeAt(c,m,0,-8,slam?'#ffbdc7':'#faffb3',35);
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
    if(summon)chargeAt(c,m,46,49,'#d6e7a0',24);
    c.restore();
  }
  if(nova)chargeAt(c,m,9,-110,'#ffe4a7',39);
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
  if(meteor)chargeAt(c,m,1,-1,'#ffcd83',34);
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
  if(dash)chargeAt(c,m,29,-14,'#ffc881',29);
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

function stagLeg(c,f,x,y,gait,offset,raise=0,front=false) {
  const phase=gait.phase+offset;
  const stride=Math.cos(phase)*gait.strength;
  const lift=Math.max(0,Math.sin(phase))*gait.strength*12+raise;
  const kneeX=x+(front?-4:8)+stride*5+raise*.27;
  const kneeY=y+23-lift*.36;
  const footX=x+stride*12+raise*.57;
  const footY=y+48-lift;
  for(const [a,b,dx,dy,width] of [[x,y,kneeX,kneeY,front?1:1.18],[kneeX,kneeY,footX,footY,.7]]){
    const h=Math.hypot(dx-a,dy-b);
    c.save();c.translate(a,b);c.rotate(Math.atan2(a-dx,dy-b));c.scale(width,h/23);
    cel(c,f,JADE,'M-8 -3 L8 -3 L9 11 L5 23 L-5 24 L-9 11Z',
      'M3 -3 L8 -3 L9 11 L5 23 L0 21 L4 10Z','M-7 -1 L-4 0 L-5 16 L-8 10Z');
    c.restore();
  }
  oval(c,kneeX,kneeY,6,5,f(JADE[0]),true);
  oval(c,kneeX-1.5,kneeY-1.5,2.7,1.6,f(JADE[2]));
  c.save();c.translate(footX,footY);c.rotate(-lift*.022);
  cel(c,f,JADE,'M-6 -5 L5 -5 Q8 -3 10 1 L14 3 L12 9 L-8 9 L-10 4Z',
    'M-9 4 L4 4 L14 3 L12 9 L-8 9Z','M-5 -4 L5 -4 L8 1 L-7 2Z');
  stroke(c,'M6 5 L7 8 M-6 5 L-6 7',f('#c2d5a8'),1.4);
  c.restore();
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
  const gait=m.gait;
  stagLeg(c,f,-34,-58,gait,0,0);
  stagLeg(c,f,33,-57,gait,Math.PI,Math.max(0,lift*.90),true);
  c.translate(0,m.bob*.68-lift*.29-Math.abs(Math.sin(gait.phase))*gait.strength*3);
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
  stagLeg(c,f,-48,-55,gait,Math.PI,0);
  stagLeg(c,f,47,-55,gait,0,Math.max(0,lift),true);
  if(slam)chargeAt(c,m,47+lift*.52,-10-lift,'#baf9ad',23);
  if(summon) {
    c.save(); c.translate(-20,-74); c.rotate(-.23); frond(c,f,m); c.restore();
    c.save(); c.translate(15,-83); c.rotate(.54); c.scale(.67,.67); frond(c,f,m);
    chargeAt(c,m,18,-63,'#b6f8a0',26); c.restore();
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
    if(meteor||(slam&&side>0))chargeAt(c,m,1,-2,'#ffd390',26);
    c.restore();
  }
}

function lily(c, f) {
  cel(c,f,JADE,'M4 -2 L27 -14 Q16 -28 -4 -24 Q-30 -22 -32 -7 Q-33 10 -4 12 Q22 13 29 -3Z',
    'M-31 -1 Q-3 10 29 -3 Q22 13 -4 12 Q-27 10 -31 -1Z',
    'M-28 -9 Q-23 -22 -4 -23 Q-13 -16 -12 -11Z');
  stroke(c,'M4 -2 L-24 -8 M2 -3 L-12 -18 M4 -2 L-7 5',f('#b1cfad'),1.5);
}

function mistFiend(c,f,m) {
  const nova=m.kind==='nova'?m.action:0, summon=m.kind==='summon'?m.action:0;
  c.translate(0,-4+m.bob*1.65-nova*18+summon*8);
  c.scale(1+nova*.07,1+nova*.10);
  // Twisting fog around a taller hood. The body narrows to a drifting tail at the ground.
  for(const [x,y,k,a] of [[-28,-12,1.04,-.06],[13,-3,.81,.12],[11,-42,.63,-.19]]){
    c.save();c.translate(x+m.sway*7,y);c.rotate(a);c.scale(k,k);c.globalAlpha*=.66;
    fill(c,'M50 -31 Q24 -9 9 -11 Q-4 -14 -19 -3 Q-45 14 -81 3 Q-61 1 -57 -7 Q-72 -7 -82 -17 Q-63 -9 -47 -20 Q-34 -32 -5 -27 Q19 -24 31 -46Z',f('#98c9be'));
    stroke(c,'M-71 -4 Q-48 6 -25 -8 Q-7 -20 9 -15 M-60 -16 Q-47 -19 -34 -23',f('#def0db'),1.7);
    c.restore();
  }
  c.save();c.translate(-29,-115);c.rotate(-.23+summon*.78-nova*.82);
  limb(c,f,'M4 -9 Q-29 6 -39 35 L-63 53 L-77 55',POND,14);
  fill(c,'M-73 48 Q-91 43 -93 47 L-76 57 L-96 58 L-98 64 L-72 62 L-85 72 L-82 79 L-62 57Z',f('#8daea9'));
  stroke(c,'M-93 47 L-76 57 L-98 64 M-85 72 L-71 63',INK,2);
  c.restore();

  cel(c,f,FOG,'M-57 -115 Q-51 -153 -24 -167 Q7 -182 37 -153 Q66 -130 62 -96 Q80 -70 57 -52 Q37 -34 10 -31 Q-2 -26 -16 -11 Q-35 5 -74 -4 Q-43 -16 -52 -29 Q-67 -39 -91 -33 Q-84 -52 -62 -51 Q-74 -75 -57 -115Z',
    'M-55 -97 Q-38 -71 -11 -69 Q15 -53 43 -69 Q59 -80 62 -96 Q80 -70 57 -52 Q37 -34 10 -31 Q-2 -26 -16 -11 Q-35 5 -74 -4 Q-40 -16 -36 -35 Q-53 -53 -55 -97Z',
    'M-55 -112 Q-51 -150 -24 -167 Q3 -178 16 -170 Q-20 -161 -35 -138 Q-41 -120 -36 -102 L-42 -80 Q-57 -91 -55 -112Z');
  stroke(c,'M-61 -45 Q-28 -49 -12 -32 Q6 -22 -14 -14 M-30 -64 Q-20 -59 -17 -47 M26 -42 Q47 -53 50 -66',f('#d2eee0'),2);
  for(const [x,y,a,k] of [[-45,-130,-.52,1.05],[-9,-151,.18,1.18],[33,-135,.56,.94]]){
    c.save();c.translate(x,y);c.rotate(a+m.sway*.07-nova*.12);c.scale(k,k);lily(c,f);c.restore();
  }
  c.save();c.translate(2,-111);c.rotate(nova*.14-summon*.13);
  cel(c,f,POND,'M-34 -23 L-18 -37 Q10 -45 37 -25 Q56 -11 52 10 Q48 30 22 35 Q2 38 -20 25 Q-40 16 -43 -1Z',
    'M-42 2 Q-29 10 -11 16 Q14 24 27 8 Q49 -1 53 -10 Q57 9 44 23 Q29 37 9 35 Q-12 34 -29 21Z',
    'M-33 -24 Q-12 -45 7 -39 Q-12 -32 -28 -13 L-38 1Z');
  fill(c,'M-28 -15 L-5 -11 L5 -2 Q-13 8 -27 -5Z M18 -4 L42 -18 L42 -6 Q33 3 20 2Z',f(m.rage?'#ff5685':'#f0fff0'));
  stroke(c,'M-30 -17 L2 -6 M15 -5 L44 -19',INK,4);
  stroke(c,'M-15 -9 L-14 -3 M32 -10 L32 -4','#526373',2.6);

  c.save();c.translate(5,13);c.scale(1,1+Math.abs(nova)*.65);
  fill(c,'M-31 -6 Q-12 -4 -4 -7 Q8 2 18 -6 L36 -14 Q43 12 19 18 Q-4 26 -25 10Z',f('#312739'));
  stroke(c,'M-31 -6 Q-12 -4 -4 -7 Q8 2 18 -6 L36 -14 Q43 12 19 18 Q-4 26 -25 10Z',INK,2.3);
  fill(c,'M-21 9 Q1 17 18 7 L29 3 Q23 16 4 19 Q-12 17 -21 9Z',f(m.rage?'#ff7e8f':'#c2d798'));
  for(const [x,y,flip,k] of [[-23,-4,1,.8],[-6,-3,1,1],[11,-3,1,.86],[26,-8,1,.78],[2,16,-1,.53],[19,12,-1,.62]]){
    c.save();c.translate(x,y);c.scale(k,k*flip);
    fill(c,'M-4 0 L4 -1 L0 9Z',f('#eaf6d1'));c.restore();
  }
  if(nova)chargeAt(c,m,8,4,'#e3ffe6',33);
  c.restore();c.restore();

  c.save();c.translate(12,-154);c.rotate(-.05+m.sway*.13+nova*.27-summon*.21);
  limb(c,f,'M0 0 C4 -46 65 -65 66 -25',JADE,6);
  light(c,66,-20,20,m.rage?'#fcb3a8':'#e2f9a2',1);
  cel(c,f,GOLD,'M59 -29 L71 -29 L79 -21 L75 -7 L64 -2 L53 -12 L53 -22Z',
    'M53 -13 L64 -11 L79 -21 L75 -7 L64 -2Z','M59 -28 L69 -28 L66 -19 L55 -16Z');
  oval(c,64,-16,5,6,f('#fff4c1'));c.restore();

  c.save();c.translate(40,-109);c.rotate(.32-summon*1.16-nova*.58);
  limb(c,f,'M0 0 Q31 18 33 45 Q43 62 69 60',FOG,16);
  cel(c,f,FOG,'M59 48 Q75 48 81 57 L102 47 L103 52 L84 64 L106 60 L108 66 L84 73 L104 74 L102 81 L76 79 L67 89 L60 87 L65 76 Q51 70 51 60Z',
    'M52 62 Q72 66 84 64 L106 60 L108 66 L84 73 L104 74 L102 81 L76 79 L67 89 L60 87 L65 76 Q51 70 51 60Z',
    'M58 49 Q74 48 80 56 L74 61 L67 56Z');
  if(summon)chargeAt(c,m,81,64,'#adeac6',27);
  c.restore();
  if(summon){
    for(const [x,y,k] of [[-78,-14,.48],[59,-1,.58],[90,-23,.38]]){
      c.save();c.translate(x,y);c.scale(k,k);lily(c,f);mushroom(c,f,0,-9,1,GOLD);c.restore();
    }
  }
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
      if(dash||meteor)chargeAt(c,m,111,-1,'#a6eeff',27);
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
  c.save(); c.translate(-16,-74); c.rotate(.16 + m.sway*.12 + meteor*.60 - nova*.43); iceWing(c,f);
  if(meteor)chargeAt(c,m,-57,-31,'#c5f8ff',35); c.restore();

  c.save(); c.translate(32,-139); c.rotate(-meteor*.34 + nova*.32);
  cel(c,f,ICE,'M-29 -7 L-39 -36 L-21 -29 L-18 -52 L-7 -43 L0 -64 L7 -43 L24 -37 L34 -21 L59 -13 L65 0 L53 11 L34 10 L27 22 L9 20 L-7 10Z',
    'M-29 -7 L-6 -9 L18 5 L37 0 L65 0 L53 11 L34 10 L27 22 L9 20 L-7 10Z',
    'M-34 -30 L-20 -24 L-17 -46 L-8 -31 L0 -57 L6 -37 L24 -37 L33 -24 L15 -29 L-6 -20Z');
  fill(c,'M13 -22 L33 -19 L43 -12 L34 -6 L14 -10 L8 -16Z',f('#558fa9'));
  eye(c,f,m,25,-14,5.1,5.5,'#a6f3fc');
  oval(c,54,-4,4,2.6,f('#517c9a'));
  stroke(c,'M22 6 L34 3 L49 6 L59 1 M-15 -15 L-7 -12 M2 -26 L7 -22',f('#416983'),2.1);
  fill(c,'M36 5 L43 7 L39 13Z M48 5 L53 5 L50 11Z',f('#f3ffff'));
  if(nova)chargeAt(c,m,52,9,'#b5ffff',34);
  for (let i=0;i<4;i++) {
    const p=(m.t*(nova?1.75:.65)+i/4)%1;
    oval(c,58+p*(nova?52:24),7+p*9,3+p*10,2+p*5,
      nova?'#bcfafa88':'#c3f6f75a');
  }
  c.restore();
  limb(c,f,'M15 -47 Q33 -32 29 -19 L47 -11',ICE,10);
  stroke(c,'M39 -9 L42 -4 M45 -11 L50 -5 M49 -13 L55 -9',f('#e0ffff'),2.2);
}

const STORM = ['#516f91','#384360','#8bb8c7'];
const BRASS = ['#e4ba63','#9c683e','#ffeea8'];
const FLAME = ['#f1a054','#ab4247','#ffe1a0'];
const COAL = ['#50404c','#292437','#806071'];
const BASALT = ['#54424b','#32252f','#85636a'];
const LAVA = ['#f87845','#b73737','#ffc964'];
const ASH_ROBE = ['#5e485c','#352c45','#987684'];
const MOON = ['#c0d8bf','#638e8c','#f3f1c1'];
const PRISM = ['#a393d8','#5d61a1','#e1ccf9'];
const OPAL = ['#d4c0ed','#7476af','#fbf0ef'];

const ROC_WING_TIP = [-176,-74];

function stormWing(c,f) {
  cel(c,f,STORM,
    'M18 4 Q0 -29 -28 -43 Q-62 -61 -97 -62 Q-130 -65 -158 -65 L-183 -84 Q-178 -57 -158 -42 L-130 -32 L-165 -36 L-174 -41 Q-164 -14 -131 -6 L-110 -4 L-146 4 Q-125 25 -98 21 L-79 16 L-106 32 Q-89 47 -64 37 L-47 25 L-69 48 Q-50 54 -31 40 Q-5 40 18 4Z',
    'M-178 -69 Q-149 -41 -126 -39 L-145 -31 L-113 -15 L-134 -9 L-101 7 L-119 14 L-88 20 L-91 30 L-64 41 L-69 48 Q-50 54 -31 40 Q-5 40 18 4 Q-22 16 -52 -1 Q-105 -20 -145 -46Z',
    'M-183 -84 L-158 -65 Q-130 -65 -97 -62 Q-62 -61 -28 -43 Q0 -29 18 4 Q-16 -21 -50 -34 Q-82 -47 -118 -47 Q-157 -46 -183 -84Z');
  fill(c,'M-145 -39 Q-111 -31 -67 -21 L-52 -4 Q-95 -7 -121 -19Z M-113 -2 Q-91 1 -70 7 L-59 18 Q-90 21 -113 13Z M-85 22 Q-71 19 -61 20 L-46 32 Q-67 40 -85 31Z',f('#698caa'));
  stroke(c,'M-176 -74 L-160 -60 L-145 -58 L-151 -52 L-121 -45 L-126 -39 L-95 -31 M-168 -38 L-151 -25 L-137 -22 L-142 -17 L-113 -11 M-142 6 L-127 12 L-112 9 L-116 16 L-93 12 M-99 33 L-86 35 L-77 30 L-79 35 L-58 26 M-65 47 L-54 43 L-46 43 L-35 34',
    f('#a3dfff'),5);
  stroke(c,'M-176 -74 L-160 -60 L-145 -58 L-151 -52 L-121 -45 L-126 -39 L-95 -31 M-168 -38 L-151 -25 L-137 -22 L-142 -17 L-113 -11 M-142 6 L-127 12 L-112 9 L-116 16 L-93 12 M-99 33 L-86 35 L-77 30 L-79 35 L-58 26 M-65 47 L-54 43 L-46 43 L-35 34',
    f('#f6fcff'),1.65);
  stroke(c,'M-159 -51 Q-133 -37 -103 -38 Q-64 -37 -36 -12 M-122 -19 Q-104 -14 -87 -14 Q-59 -13 -43 4 M-78 26 Q-55 19 -39 19 M-52 37 L-32 24 L-20 23',f('#9abccf'),1.8);
}

function wingPoint(x,y,sx,sy,angle,[u,v]) {
  return {x:x+sx*(u*Math.cos(angle)-v*Math.sin(angle)),y:y+sy*(u*Math.sin(angle)+v*Math.cos(angle))};
}

function lightningArc(c,from,to,time,bow,color,power) {
  const alpha=c.globalAlpha;
  c.beginPath();
  c.moveTo(from.x,from.y);
  for(let i=1;i<12;i++){
    const t=i/12;
    const jitter=Math.sin((i*2.89+Math.floor(time*24))*1.71)*(7+power*6);
    c.lineTo(from.x+(to.x-from.x)*t,from.y+(to.y-from.y)*t-Math.sin(t*Math.PI)*bow+jitter);
  }
  c.lineTo(to.x,to.y);
  c.globalAlpha=alpha*.24;
  c.strokeStyle=color;c.lineWidth=9+power*6;c.stroke();
  c.globalAlpha=alpha*.86;
  c.lineWidth=3.1+power*1.7;c.stroke();
  c.globalAlpha=alpha;
  c.strokeStyle='#fff8d0';c.lineWidth=1.4;c.stroke();
}

function stormEye(c,f,m,x,y,k) {
  const color=m.rage?'#ff956f':'#befaff';
  light(c,x,y,k*2.0,color,.95);
  oval(c,x,y,k,k*.78,f(color),true);
  oval(c,x+k*.30,y,k*.38,k*.58,f('#fbffff'));
}

function thunderRoc(c,f,m) {
  const dash=m.kind==='dash'?m.action:0, meteor=m.kind==='meteor'?m.action:0;
  const power=Math.abs(m.action), beat=Math.sin(m.t*3.5)*.12;
  const nearAngle=.14+beat+dash*.74-meteor*.64;
  const farAngle=-.21-beat+dash*.47-meteor*.67;
  const near=wingPoint(-30,-109,1.08,1.03,nearAngle,ROC_WING_TIP);
  const far=wingPoint(24,-118,-.85,.93,farAngle,ROC_WING_TIP);
  const voltage=m.rage?'#ffbe77':'#8de9ff';
  const crest={x:21,y:-220};
  c.translate(0,-7+m.bob-meteor*7);
  // Connect real wing-tip positions so the charge follows the wings through a flap.
  c.save();
  c.globalAlpha*=m.kind ? .92 : .66+.24*Math.sin(m.t*11);
  lightningArc(c,near,far,m.t,43+power*20,voltage,power);
  c.restore();
  c.save();c.translate(24,-118);c.scale(-.85,.93);c.rotate(farAngle);stormWing(c,f);c.restore();
  c.save();c.translate(-25,-86);c.rotate(-.32+dash*.26);
  for(const [x,k] of [[-16,1.25],[6,1.1],[24,.90]]) {
    c.save();c.translate(x,0);c.rotate(2.36+x*.012);c.scale(k,k);leaf(c,f,STORM);c.restore();
  }
  c.restore();
  c.save();c.translate(-6,-114);c.scale(1.22,1.12);
  cel(c,f,STORM,'M-46 9 Q-62 -27 -31 -45 Q6 -70 43 -36 Q71 -6 48 27 Q21 59 -17 48 Q-35 43 -46 9Z',
    'M-46 9 Q-22 30 4 20 Q38 9 43 -36 Q71 -6 48 27 Q21 59 -17 48 Q-35 43 -46 9Z',
    'M-48 -3 Q-50 -33 -24 -48 Q-1 -62 19 -52 Q-15 -45 -29 -19Z');
  fill(c,'M-5 -12 Q20 -39 47 -21 Q57 -7 44 17 Q29 40 11 42 Q-2 39 -11 19Z',f('#c2dce1'));
  stroke(c,'M-4 9 Q9 18 21 8 M8 21 Q22 29 33 15 M12 33 Q24 37 30 27',f('#789cac'),2.3);
  c.restore();
  c.save();c.translate(-30,-109);c.scale(1.08,1.03);c.rotate(nearAngle);stormWing(c,f);c.restore();
  light(c,near.x,near.y,19+power*12,voltage,1.12);
  light(c,far.x,far.y,19+power*12,voltage,.98);
  if(meteor) {
    lightningArc(c,near,crest,m.t+.11,19,voltage,power);
    lightningArc(c,crest,far,m.t+.27,24,voltage,power);
    chargeAt(c,m,near.x,near.y,voltage,42);
    chargeAt(c,m,far.x,far.y,voltage,42);
  }

  c.save();c.translate(16,-147);c.rotate(-meteor*.23+dash*.22);
  cel(c,f,STORM,'M-32 -3 Q-40 -23 -26 -46 L-39 -75 L-15 -65 L-17 -88 L0 -72 L12 -97 L20 -72 L47 -85 L39 -59 Q56 -49 59 -24 Q56 3 30 17 Q-1 29 -20 11Z',
    'M-32 -3 Q-15 11 7 1 L37 -4 L59 -24 Q56 3 30 17 Q-1 29 -20 11Z',
    'M-31 -12 Q-40 -28 -26 -46 L-39 -75 L-15 -65 L-17 -88 L0 -72 L12 -97 L20 -72 L47 -85 L39 -59 Q10 -65 -10 -46 Q-25 -31 -31 -12Z');
  fill(c,'M-36 -71 L-14 -62 L-16 -83 L0 -69 L12 -92 L19 -68 L42 -80 L37 -58 L16 -52 L-4 -55 L-21 -49Z',f('#e8bd61'));
  stroke(c,'M-32 -69 L-22 -60 L-14 -61 L-8 -57 M-14 -80 L-3 -68 L0 -64 M12 -90 L8 -77 L13 -76 L9 -64 M38 -77 L31 -65 L21 -58',f('#dcfbf1'),2.3);
  const spark={x:12+Math.sin(m.t*9)*5,y:-100};
  lightningArc(c,{x:-20,y:-73},spark,m.t+.16,8,voltage,power);
  lightningArc(c,spark,{x:44,y:-78},m.t,8,voltage,power);
  stormEye(c,f,m,27,-37,8.2);stormEye(c,f,m,47,-38,5.2);
  stroke(c,'M15 -46 L29 -43 M41 -44 L53 -50',INK,3.6);
  cel(c,f,BRASS,'M31 -28 Q56 -38 78 -23 L70 -5 L52 8 L55 -5 L38 -6Z',
    'M38 -6 L55 -5 L52 8 L70 -5 L78 -23 L61 -20Z','M34 -26 Q51 -36 71 -24 L51 -27Z');
  if(dash)chargeAt(c,m,71,-20,voltage,37);
  c.restore();

  for(const [x,y,a] of [[-17,-62,-.11],[32,-59,.16]]){
    c.save();c.translate(x,y);c.rotate(a+dash*.31);
    limb(c,f,'M0 0 L-4 25 L15 31 M-4 25 L-22 33',BRASS,8);
    stroke(c,'M-22 33 L-18 37 M15 31 L20 34 M-2 28 L4 38',f('#fff0c0'),2.7);
    c.restore();
  }
}

function flameTail(c,f) {
  cel(c,f,FLAME,'M0 0 Q-23 -11 -14 -36 Q-4 -57 8 -68 Q21 -80 12 -100 Q32 -91 35 -73 L45 -86 Q52 -67 43 -52 Q56 -47 45 -26 Q39 -6 21 -1Z',
    'M0 0 Q-23 -11 -14 -36 Q-4 -57 8 -68 Q5 -43 14 -38 Q25 -39 29 -53 L43 -52 Q56 -47 45 -26 Q39 -6 21 -1Z',
    'M-7 -21 Q-10 -36 12 -60 Q11 -36 22 -28 Q32 -34 34 -48 Q43 -28 28 -14Z');
  fill(c,'M12 -100 Q32 -91 35 -73 L45 -86 Q52 -67 45 -58 L34 -60 Q31 -68 25 -69 Q27 -80 12 -100Z',f('#574753'));
  stroke(c,'M22 -88 Q28 -82 30 -76 M44 -77 L45 -68',f('#ac7770'),1.9);
}

function cinderFox(c,f,m) {
  const dash=m.kind==='dash'?m.action:0, summon=m.kind==='summon'?m.action:0;
  const tailWind=m.sway*.13+dash*.60-summon*.31;
  for(const [x,y,a,k] of [[-34,-68,-1.20,.92],[-38,-73,-.86,1.11],[-32,-74,-.43,1.17],[-31,-68,-.05,1],[-44,-62,-1.56,.82]]){
    c.save();c.translate(x,y);c.rotate(a+tailWind);c.scale(k,k);flameTail(c,f);c.restore();
  }
  if(summon){
    for(const [x,y,k] of [[-87,-55,.32],[50,-42,.36],[85,-66,.26]]){
      c.save();c.translate(x,y+m.sway*8);c.scale(k,k);flameTail(c,f);c.restore();
    }
  }
  for(const x of [-38,29]){
    c.save();c.translate(x,-40);c.rotate(.15-dash*.43);
    limb(c,f,'M0 0 L-7 18 L1 34 L14 34',COAL,10);c.restore();
  }
  c.translate(0,m.bob+dash*8-summon*5);
  cel(c,f,FLAME,'M-62 -52 Q-64 -76 -44 -94 Q-30 -108 -6 -88 Q16 -74 37 -87 L55 -64 Q46 -42 20 -34 Q3 -31 -19 -38 L-43 -32Z',
    'M-62 -52 Q-31 -46 -16 -52 Q3 -50 27 -60 L55 -64 Q46 -42 20 -34 Q3 -31 -19 -38 L-43 -32Z',
    'M-59 -56 Q-62 -81 -44 -94 Q-33 -106 -17 -95 Q-34 -92 -44 -71Z');
  fill(c,'M6 -69 L23 -77 L39 -74 L45 -60 Q35 -45 12 -39 Q19 -54 6 -69Z',f('#ffe2a2'));
  for(const [x,y,a] of [[-37,-44,-.12],[40,-53,.09]]){
    c.save();c.translate(x,y);c.rotate(a+dash*(x>0?.77:-.68));
    limb(c,f,'M0 0 Q-4 14 -12 23 L-5 38 L9 39',FLAME,13);
    limb(c,f,'M-11 23 L-5 38 L9 39',COAL,8);
    oval(c,8,38,8,4,f(COAL[0]),true);
    c.restore();
  }
  c.save();c.translate(31,-81);c.rotate(-.10+dash*.24-summon*.32);
  cel(c,f,FLAME,'M-35 -19 L-39 -63 L-17 -57 L-6 -44 L11 -55 L20 -74 L39 -53 L40 -26 Q49 -10 66 -3 L61 12 L43 17 L16 13 L4 20 L-17 10Z',
    'M-35 -19 Q-15 -7 3 0 Q21 19 46 4 L66 -3 L61 12 L43 17 L16 13 L4 20 L-17 10Z',
    'M-35 -57 L-17 -53 L-5 -43 L11 -55 L20 -71 L25 -65 L20 -48 Q0 -34 -13 -29Z');
  fill(c,'M-32 -51 L-19 -48 L-14 -30 L-24 -34Z M21 -61 L32 -50 L34 -35 L23 -43Z',f('#674351'));
  fill(c,'M-14 -22 Q2 -42 22 -32 L40 -24 L51 -12 L60 -9 L53 0 L22 -1 L11 4 L-10 -4Z',f('#463b4b'));
  fill(c,'M-9 -1 Q18 10 43 2 L61 0 L57 10 L43 15 L14 12Z',f('#fff0b3'));
  eye(c,f,m,22,-18,6.8,5.2,'#ffd077');eye(c,f,m,40,-17,4.9,4,'#f5ad6f');
  stroke(c,'M13 -29 L25 -25 M35 -26 L44 -31 M42 7 L51 7 L61 3',INK,2.5);
  oval(c,61,-2,6,4,f('#463442'));
  if(dash)chargeAt(c,m,62,1,'#ffcb66',27);
  if(summon)chargeAt(c,m,22,-35,'#ffad62',31);
  c.restore();
}

function basaltPlate(c,f) {
  cel(c,f,BASALT,'M-34 -17 L-18 -32 L1 -27 L20 -33 L35 -14 L28 9 L11 23 L-12 20 L-30 11Z',
    'M-29 4 L-8 9 L8 3 L29 -7 L28 9 L11 23 L-12 20 L-30 11Z',
    'M-34 -17 L-18 -32 L1 -27 L20 -33 L35 -14 L18 -19 L-3 -14 L-15 -20Z');
  stroke(c,'M-26 -11 L-16 -8 L-9 -15 L1 -13 L9 -19 M-8 19 L-4 8 L7 5 L11 -6 L23 -8',f('#7e493f'),2.4);
  stroke(c,'M-20 -20 L-14 -24 L-6 -20',f('#a27a6d'),1.6);
}

function magmaGiant(c,f,m) {
  const slam=m.kind==='slam'?m.action:0, meteor=m.kind==='meteor'?m.action:0;
  for(const [x,y,k,a] of [[-34,-33,1,.20],[31,-22,.96,-.18]]){
    c.save();c.translate(x,y);c.rotate(a+slam*.13);
    limb(c,f,'M0 -19 L-2 11 L13 23',LAVA,23);
    c.translate(3,1);c.scale(k,.91);basaltPlate(c,f);c.restore();
  }
  c.translate(0,m.bob+slam*11-meteor*6);
  // Molten underbody shows through a split shell, including a single bright belly.
  cel(c,f,LAVA,'M-54 -108 Q-60 -153 -32 -167 Q5 -182 37 -154 L54 -129 L44 -102 Q60 -73 32 -52 Q16 -31 -9 -38 Q-44 -37 -52 -64Z',
    'M-52 -91 Q-33 -70 -15 -71 Q8 -57 28 -80 L44 -102 Q60 -73 32 -52 Q16 -31 -9 -38 Q-44 -37 -52 -64Z',
    'M-53 -108 Q-57 -148 -32 -167 Q5 -182 37 -154 Q11 -162 -15 -152 Q-40 -139 -41 -100Z');
  oval(c,5,-88,33,31,f('#ffbe58'));
  oval(c,8,-90,25,22,f('#ffdc81'));
  stroke(c,'M-17 -77 Q3 -101 26 -82 M-22 -88 Q-8 -109 12 -108 M-3 -61 L13 -66 L29 -79',f('#fff1af'),2.4);
  for(const [x,y,a,k] of [[-38,-116,-.29,1.05],[38,-127,.44,.85],[-25,-65,.50,.75],[24,-54,-.42,.65]]){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);basaltPlate(c,f);c.restore();
  }
  c.save();c.translate(10,-151);c.rotate(-meteor*.15+slam*.12);
  for(const [x,side,k] of [[-25,-1,1],[28,1,.91]]){
    c.save();c.translate(x,-3);c.scale(side*k,k);
    cel(c,f,BASALT,'M-7 9 Q11 7 15 -8 L25 -46 L38 -51 L35 -28 Q33 0 20 14 L7 20Z',
      'M5 8 Q21 4 35 -28 Q33 0 20 14 L7 20Z','M15 -8 L25 -46 L38 -51 L30 -41 L25 -18Z');
    stroke(c,'M19 -18 L26 -10 L23 -1',f('#fa9a59'),2.7);c.restore();
  }
  cel(c,f,BASALT,'M-38 -14 L-23 -35 L-6 -43 L18 -38 L36 -33 L45 -11 L34 14 L11 25 L-14 22 L-31 10Z',
    'M-37 -8 L-14 4 L8 0 L19 7 L45 -11 L34 14 L11 25 L-14 22 L-31 10Z',
    'M-36 -16 L-23 -35 L-6 -43 L18 -38 L36 -33 L21 -27 L-2 -29 L-20 -23Z');
  fill(c,'M-24 -13 L-7 -18 L2 -7 L-4 -2 L-19 -3Z M17 -10 L35 -21 L35 -11 L25 -5 L19 -5Z',f(m.rage?'#ff5247':'#ffcf73'));
  fill(c,'M-10 8 L4 8 L12 13 L29 5 L24 15 L10 20 L-1 15 L-11 14Z',f('#f17048'));
  stroke(c,'M-1 -39 L-5 -30 L4 -26 L0 -18 M-26 1 L-21 7 L-24 15',f('#fd8d4e'),2.7);
  c.restore();

  for(const [x,y,side,k] of [[-56,-115,-1,.86],[48,-121,1,1.12]]){
    c.save();c.translate(x,y);c.scale(side*k,k);
    const hammer=side>0?2.7:.45;
    c.rotate(.22-(slam>0?slam*hammer:slam*-.83)-(meteor>0?meteor*2.74:meteor*-.97));
    limb(c,f,'M0 0 L14 23 L18 56',LAVA,20);
    c.translate(20,62);basaltPlate(c,f);
    stroke(c,'M-26 -16 L-12 -9 L-4 -13 L7 -1 L0 8 L14 13 L17 19 M17 -21 L21 -13 L31 -14',f('#ff9c58'),3.7);
    stroke(c,'M-9 12 Q-10 24 -19 30 M8 21 Q8 34 2 37',f('#ff834c'),3.5);
    if(side>0){
      c.save();c.translate(-8,-39);
      for(const [x,y] of [[0,0],[-11,4],[-22,2],[-32,8],[-38,19]])ring(c,x,y,6,4.2,f('#ae887b'),2);
      stroke(c,'M-40 24 L-44 28 M-37 26 L-38 32',f('#ae887b'),2.2);c.restore();
    }
    if(meteor||(slam&&side>0))chargeAt(c,m,6,0,'#ffc65e',38);
    c.restore();
  }
}

function ruinPillar(c,f) {
  cel(c,f,['#aa8070','#644a56','#d6ac8e'],'M-16 -33 L9 -35 L15 -28 L14 15 L22 22 L19 29 L-21 24 L-20 18 L-14 13Z',
    'M-16 -31 L-6 -26 L-3 19 L-20 18 L-14 13Z M14 15 L22 22 L19 29 L-21 24 L6 21Z',
    'M-16 -33 L9 -35 L15 -28 L-2 -26Z');
  stroke(c,'M-8 -23 L-5 13 M2 -22 L4 14 M9 -23 L10 14 M-11 17 L12 20',f('#d6a68b'),1.7);
  stroke(c,'M14 -14 L5 -11 L7 -6 L-2 -3',f('#e18963'),2.2);
}

function ashEmperor(c,f,m) {
  const summon=m.kind==='summon'?m.action:0, nova=m.kind==='nova'?m.action:0;
  c.translate(0,-9+m.bob*1.38-nova*11+summon*9);
  for(const [x,y,a,k,z] of [[-72,-88,-.34,.82,1],[67,-109,.40,.73,2],[-87,-35,.14,.65,3],[87,-39,-.32,.68,4]]){
    const drift=Math.sin(m.t*1.5+z)*5;
    c.save();c.translate(x*(1+summon*.30),y+drift-nova*12);c.rotate(a+m.sway*.10+summon*.45);c.scale(k,k);
    ruinPillar(c,f);
    if(summon)chargeAt(c,m,0,-12,'#ffac7e',23);
    c.restore();
  }
  c.save();c.rotate(m.sway*.08+nova*.12);
  cel(c,f,ASH_ROBE,'M-28 -144 Q-62 -141 -67 -95 Q-71 -55 -92 -28 L-78 -15 L-59 -26 L-53 -7 L-25 -19 L1 -6 L26 -21 L48 -10 L62 -18 Q46 -48 52 -85 Q55 -111 25 -146Z',
    'M-63 -104 Q-53 -69 -34 -73 Q-39 -27 1 -6 L26 -21 L48 -10 L62 -18 Q46 -48 52 -85 Q55 -111 25 -146 L-13 -98Z',
    'M-66 -106 Q-59 -143 -28 -144 L5 -136 Q-41 -126 -48 -93 L-57 -62 L-79 -33Z');
  stroke(c,'M-61 -91 Q-54 -72 -59 -57 Q-59 -44 -76 -25 M-34 -60 Q-36 -34 -49 -14 M34 -95 Q26 -67 37 -45 L49 -17',
    f('#c0796c'),2.2);
  c.restore();
  cel(c,f,ASH_ROBE,'M-37 -130 L-19 -150 L24 -148 L46 -123 L31 -88 Q19 -63 45 -33 L29 -17 L4 -25 L-17 -13 L-42 -28 Q-27 -66 -36 -83Z',
    'M13 -144 L46 -123 L31 -88 Q19 -63 45 -33 L29 -17 L4 -25 L1 -43 L14 -77 L8 -103Z',
    'M-37 -130 L-19 -150 L24 -148 L-5 -141 L-19 -129 L-17 -107 L-33 -112Z');
  stroke(c,'M-23 -120 L3 -108 L26 -127 M3 -105 L9 -81 L-5 -64 L-3 -42 M-27 -31 L-16 -26 L4 -34 L25 -27',
    f('#e58d77'),3);
  fill(c,'M6 -103 L16 -91 L7 -75 L-2 -86Z',f('#ffac77'));
  if(nova)chargeAt(c,m,7,-91,'#ff9b78',37);
  c.save();c.translate(4,-140);c.rotate(nova*.12-summon*.16);
  cel(c,f,['#d3b89a','#896e70','#fce8c6'],'M-23 -10 Q-30 -29 -12 -41 L10 -46 Q28 -44 35 -27 L31 -6 L23 4 L14 18 L-4 16 L-5 7 L-16 3Z',
    'M-23 -10 Q-11 1 1 -6 L18 4 L31 -6 L23 4 L14 18 L-4 16 L-5 7 L-16 3Z',
    'M-21 -22 Q-18 -38 -2 -42 L13 -44 L4 -37 L-10 -23Z');
  fill(c,'M-13 -23 L1 -20 L4 -12 L-8 -7 L-16 -13Z M15 -17 L30 -26 L27 -15 L22 -11 L14 -12Z M8 -8 L11 -1 L4 0Z',f('#503e53'));
  eye(c,f,m,-6,-17,3.3,4.3,'#ffc891');eye(c,f,m,22,-19,3.3,4,'#ffc891');
  stroke(c,'M0 7 L7 10 L17 7 M4 8 L4 15 M10 9 L11 15',f('#806265'),1.9);
  cel(c,f,BRASS,'M-23 -26 L-33 -46 L-20 -43 L-18 -65 L-6 -61 L-3 -46 L6 -50 L11 -58 L20 -47 L36 -53 L27 -35 L5 -39Z',
    'M-23 -26 L-23 -37 L-7 -44 L5 -39 L27 -43 L36 -53 L27 -35 L5 -39Z',
    'M-33 -46 L-20 -43 L-18 -65 L-11 -63 L-14 -46 L-24 -37Z');
  c.restore();
  for(const [x,y,side] of [[-34,-113,-1],[37,-112,1]]){
    c.save();c.translate(x,y);c.scale(side,1);c.rotate(.26-summon*1.20-nova*1.64);
    cel(c,f,ASH_ROBE,'M-6 -11 Q18 -13 22 20 L37 41 L25 48 L18 67 L-7 56 Q3 40 -9 23Z',
      'M0 14 Q8 43 -7 56 L18 67 L25 48 L37 41 L19 43 Q18 27 0 14Z',
      'M-5 -9 Q15 -13 19 14 Q8 0 -5 -5Z');
    limb(c,f,'M18 40 L32 51 L42 47',['#caae97','#80646b','#f8e5cc'],6);
    stroke(c,'M34 52 L43 57 M38 50 L47 52',f('#ead6af'),2.2);
    c.restore();
  }
}

function lotusFan(c,f) {
  for(const [x,a,k] of [[-28,-.94,.87],[28,.91,.87],[-17,-.54,.96],[17,.52,.96],[0,0,1.18]]){
    c.save();c.translate(x,2);c.rotate(a);c.scale(k,k);petal(c,f,ROSE);c.restore();
  }
}

function lotusHalo(c,m,nova) {
  const power=Math.abs(nova);
  const radius=75+(nova>0?nova*9:power*20);
  const lightColor=m.rage?'#f9c0df':'#fff1ba';
  light(c,0,-19,radius+16,lightColor,.56+power*.57);
  ring(c,0,-19,radius+6,radius+9,lightColor+'39',8);
  ring(c,0,-19,radius,radius+3,lightColor+'da',3);
  ring(c,0,-19,radius-7,radius-5,lightColor+'83',1.5);
  for(let i=0;i<12;i++){
    const angle=i*TAU/12+m.t*.12;
    const x=Math.cos(angle)*radius,y=-19+Math.sin(angle)*(radius+3);
    if(i%3===0)star(c,x,y,5+power*2.2,lightColor);
    else oval(c,x,y,2,2,lightColor);
  }
  fill(c,'M-77 -34 Q-72 -78 -30 -91 Q-57 -69 -61 -40 Q-67 0 -38 28 Q-64 16 -73 -11Z',lightColor);
  if(nova)ring(c,0,-19,radius+17,radius+20,lightColor+'9a',2.2);
}

function lotusHood(c,f) {
  const hood=['#bf7491','#704766','#f8c0bd'];
  cel(c,f,hood,'M-34 26 Q-60 10 -65 -20 Q-67 -38 -53 -58 Q-43 -74 -13 -82 Q0 -92 10 -93 Q28 -81 38 -68 Q66 -54 68 -28 Q70 5 40 22 L20 32Z',
    'M-60 -24 Q-51 3 -29 10 L11 17 L42 4 Q55 -10 68 -28 Q70 5 40 22 L20 32 L-34 26 Q-60 10 -65 -20Z',
    'M-64 -20 Q-67 -38 -53 -58 Q-43 -74 -13 -82 Q0 -92 10 -93 L12 -85 Q-9 -74 -16 -67 Q-44 -62 -53 -40Z');
  for(const [x,y,a,sx,sy] of [[-34,12,-.83,.70,1.13],[35,11,.77,.70,1.19],[-19,-16,-.43,.65,1.25],[26,-15,.43,.65,1.21],[3,-28,.12,.65,1.08]]){
    c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);petal(c,f,hood);c.restore();
  }
  stroke(c,'M-56 -48 Q-60 -31 -48 -11 M-37 -56 Q-25 -63 -18 -73 M5 -85 L7 -72 M40 -62 Q54 -51 58 -39 M44 -12 Q55 -22 54 -36',
    f('#ffe2b0'),2.3);
}

function lotusSage(c,f,m) {
  const nova=m.kind==='nova'?m.action:0, summon=m.kind==='summon'?m.action:0;
  const rosewater=m.rage?'#f391d0':'#ccedce';
  oval(c,1,2,81,17,'#547e8e5e');
  for(let i=0;i<3;i++) {
    const p=(m.t*.60+i/3)%1;
    ring(c,1,3,28+p*56,6+p*12,rosewater+(p<.55?'77':'44'),1.8);
  }
  c.save();c.translate(-52,-1);c.rotate(-1.4+m.sway*.18);leaf(c,f,MOON);c.restore();
  c.translate(0,m.bob*.7-nova*10+summon*7);
  cel(c,f,MOON,'M26 -88 Q8 -65 25 -55 Q67 -41 67 -22 Q66 8 21 7 Q-24 14 -68 0 L-89 -14 Q-59 -32 -44 -13 Q-4 -26 21 -17 Q41 -21 20 -30 Q-41 -42 -32 -73 L-20 -96Z',
    'M-30 -71 Q-22 -44 20 -30 Q41 -21 21 -17 Q-4 -26 -44 -13 Q-59 -32 -89 -14 L-68 0 Q-24 14 21 7 Q66 8 67 -22 Q61 -1 26 -3 Q-17 7 -52 -5 Q-16 -14 22 -11 Q53 -23 27 -41 Q0 -59 26 -88Z',
    'M-32 -65 Q-34 -82 -20 -96 L1 -91 Q-21 -81 -21 -65 Q-14 -48 8 -41 Q33 -38 48 -27 Q12 -35 -3 -42 Q-25 -47 -32 -65Z');
  stroke(c,'M-54 -10 Q-33 -4 -11 -12 M-28 6 L-16 2 M-11 7 L-2 2 M12 7 L24 2 M32 4 L40 -2 M51 -1 L54 -7',f('#d5e9b7'),1.8);

  c.save();c.translate(0,-155);c.rotate(-.06+summon*.13-nova*.12);
  lotusHalo(c,m,nova);
  lotusHood(c,f);
  cel(c,f,MOON,'M-33 -6 Q-34 -37 -7 -41 Q20 -49 40 -29 L45 -11 Q45 4 32 16 L21 27 L-5 23 L-19 13Z',
    'M-30 -1 Q-9 9 11 5 Q28 0 45 -11 Q45 4 32 16 L21 27 L-5 23 L-19 13Z',
    'M-33 -6 Q-34 -37 -7 -41 Q8 -45 18 -40 Q-12 -31 -22 -11Z');
  fill(c,'M-18 -15 L0 -18 L10 -11 L3 -7 L-11 -8Z M18 -12 L39 -22 L39 -15 L31 -9 L21 -7Z',
    f(m.rage?'#ff9aab':'#fff0ba'));
  stroke(c,'M-19 -18 L-5 -22 L10 -15 M18 -15 L32 -24 L40 -24',f('#4c4b5f'),3.6);
  stroke(c,'M-3 -15 L0 -9 M31 -18 L32 -12',f('#76576b'),2.9);
  stroke(c,'M15 -9 L13 -1 L18 0 M8 11 Q19 7 27 10',f('#51686b'),2.6);
  fill(c,'M12 -43 L17 -35 L12 -28 L7 -35Z',f('#ffe9ac'));
  light(c,12,-35,10,'#fff3b7',.90);
  oval(c,12,-35,2.8,4.2,f('#fff4bc'));
  c.restore();
  cel(c,f,MOON,'M-28 -129 L-9 -142 L24 -135 L36 -119 L31 -87 L12 -66 L-12 -65 L-28 -85Z',
    'M7 -130 L36 -119 L31 -87 L12 -66 L-12 -65 L8 -84Z','M-28 -129 L-9 -142 L24 -135 L9 -130 L-13 -121 L-18 -107Z');
  stroke(c,'M-24 -120 Q5 -92 32 -117 M-14 -94 L2 -86 L20 -100',f('#e6c784'),3);
  c.save();c.translate(6,-106);c.scale(.40,.40);rose(c,f);c.restore();
  for(const [x,y,side] of [[-28,-118,-1],[35,-116,1]]){
    c.save();c.translate(x,y);c.scale(side,1);c.rotate(.39-summon*.87-nova*1.42);
    limb(c,f,'M0 0 Q11 19 28 24 L45 13',MOON,11);
    stroke(c,'M25 21 L29 27 M28 20 L32 24',f('#cbaa73'),2.3);
    c.save();c.translate(45,13);c.rotate(-.25);c.scale(.58,.58);lotusFan(c,f);c.restore();
    if(nova||summon)chargeAt(c,m,46,2,nova?'#ffdfd2':'#c7edc1',29);
    c.restore();
  }
}

function facet(c,f,colors=PRISM) {
  cel(c,f,colors,'M-30 -16 L-10 -36 L16 -29 L32 -6 L17 25 L-10 30 L-32 12Z',
    'M-10 -36 L-3 -8 L32 -6 L17 25 L-10 30 L-7 6 L-32 12Z',
    'M-30 -16 L-10 -36 L16 -29 L9 -20 L-7 -12 L-32 12Z');
  fill(c,'M-7 -11 L16 -29 L32 -6 L13 -2Z',f('#acdadd'));
  fill(c,'M-7 -11 L13 -2 L17 25 L-7 6Z',f(colors[0]));
  stroke(c,'M-10 -36 L-7 -11 L32 -6 M-7 -11 L-7 6 L-10 30 M-7 6 L17 25',f('#f1e1f5'),1.7);
}

function star(c,x,y,r,color) {
  c.save();c.translate(x,y);c.scale(r/12,r/12);
  fill(c,'M0 -13 L3 -4 L11 -6 L6 1 L12 8 L3 6 L0 13 L-3 6 L-12 8 L-6 1 L-11 -6 L-3 -4Z',color);
  c.restore();
}

function prismTitan(c,f,m) {
  const slam=m.kind==='slam'?m.action:0, meteor=m.kind==='meteor'?m.action:0;
  const rotation=m.t*(m.rage?2.63:1.12)+meteor*.75;
  function shards(front){
    for(let i=0;i<5;i++){
      const a=rotation+i*TAU/5, depth=Math.sin(a);
      if((depth>0)!==front)continue;
      const x=Math.cos(a)*(76+meteor*16),y=-99+depth*37-meteor*17;
      c.save();c.translate(x,y);c.rotate(a*.63);c.scale(.21+depth*.06,.34+depth*.09);
      facet(c,f,i%2?PRISM:OPAL);c.restore();
    }
  }
  c.translate(0,-8+m.bob*1.5+slam*9-meteor*11);
  shards(false);
  for(const [x,y,a,k] of [[-29,-24,.29,.89],[26,-11,-.56,.78]]){
    c.save();c.translate(x,y);c.rotate(a+slam*.30);c.scale(k,k);facet(c,f);c.restore();
  }
  cel(c,f,PRISM,'M-38 -158 L-17 -180 L18 -165 L48 -147 L58 -108 L35 -71 L16 -38 L-21 -47 L-50 -67 L-44 -102 L-59 -126Z',
    'M-17 -180 L-3 -128 L48 -147 L58 -108 L35 -71 L16 -38 L-21 -47 L-15 -88 L-50 -67 L-44 -102 L-59 -126Z',
    'M-38 -158 L-17 -180 L-3 -128 L-30 -104 L-44 -102 L-59 -126Z');
  fill(c,'M-17 -180 L18 -165 L48 -147 L-3 -128Z',f('#d5bfe7'));
  fill(c,'M16 -38 L35 -71 L17 -93 L-15 -88 L-21 -47Z',f('#7797c0'));
  prismCore(c,f,m,meteor);
  c.save();c.translate(5,-157);c.rotate(m.sway*.14-meteor*.16);
  cel(c,f,OPAL,'M-29 -11 L-22 -29 L-5 -49 L10 -35 L33 -26 L45 -7 L35 6 L9 12 L-18 3Z',
    'M-22 -29 L-7 -21 L10 -35 L33 -26 L45 -7 L35 6 L9 12 L-2 -4 L-18 3 L-29 -11Z',
    'M-22 -29 L-5 -49 L10 -35 L-7 -21 L-19 -21Z');
  fill(c,'M5 -21 L33 -21 L40 -10 L22 -9 L8 -11Z',f('#41517d'));
  eye(c,f,m,15,-16,3.2,4,'#f7dd9f');eye(c,f,m,32,-15,3.4,3.4,'#c2ebfb');
  stroke(c,'M10 2 L23 -1 L35 -1',f('#e6cfe9'),1.7);c.restore();

  for(const [x,y,side,k] of [[-57,-107,-1,.69],[57,-93,1,.86]]){
    c.save();c.translate(x*(1+meteor*.12),y);c.scale(side*k,k);c.rotate(.24-slam*2.3-meteor*1.57);
    c.translate(11,20);facet(c,f,OPAL);c.translate(15,44);c.rotate(-.31);c.scale(.85,.83);facet(c,f);
    if(slam)chargeAt(c,m,1,-2,'#ffd1f2',31);
    c.restore();
  }
  shards(true);
}

function prismCore(c,f,m,meteor) {
  const color=m.rage?'#ff83dd':'#ffdfaa';
  light(c,4,-108,32,color,1.1);
  fill(c,'M-21 -119 L1 -138 L32 -121 L33 -99 L5 -82 L-21 -95Z',f('#42466e'));
  stroke(c,'M-21 -119 L1 -138 L32 -121 L33 -99 L5 -82 L-21 -95Z',f('#dcb5e7'),2.3);
  const pulse=12+2*Math.sin(m.t*6);
  star(c,5,-110,pulse,f(color));star(c,5,-110,pulse*.48,f('#fff9e1'));
  stroke(c,'M-27 -102 L-41 -96 M5 -80 L18 -65 L25 -65 M29 -128 L38 -134 M-13 -131 L-16 -144',f(color),2.1);
  if(meteor)chargeAt(c,m,5,-110,'#ddc4ff',40);
}

const ROYAL = ['#65518e','#3c315f','#a59bca'];
const IVORY = ['#e8c8b2','#a7779f','#fff1d3'];
const ASTRAL = ['#343563','#201d4a','#7175b0'];
const GILDED = ['#d3a766','#806080','#fff0b9'];
const CROWN_WING = 'M-7 15 C-1 -28 29 -55 70 -61 Q105 -63 143 -99 L175 -132 L170 -94 L201 -108 L190 -80 L172 -56 L192 -64 L176 -37 L156 -18 L175 -21 L150 7 L129 13 L138 24 L112 35 L88 27 L74 45 L52 42 L32 32 L9 40Z';
const WING_STARS = [[38,10,1.3],[56,-17,2.1],[63,24,2.0],[79,3,1.6],[84,-27,2.2],[96,18,1.1],
  [101,-12,1.2],[113,-33,2.6],[119,7,1.6],[132,-51,1.1],[139,-27,1.3],[145,-66,2.7],[153,-42,1.5],[165,-67,2.0]];

function crownWing(c,f,m,strength) {
  cel(c,f,ASTRAL,CROWN_WING,
    'M-7 15 Q21 -5 46 -7 Q123 -13 190 -80 L172 -56 L192 -64 L176 -37 L156 -18 L175 -21 L150 7 L129 13 L138 24 L112 35 L88 27 L74 45 L52 42 L32 32 L9 40Z',
    'M-7 15 C-1 -28 29 -55 70 -61 Q105 -63 143 -99 L175 -132 L174 -120 L149 -84 Q117 -55 75 -49 Q23 -45 9 19Z');
  c.save();c.clip(path(CROWN_WING));
  c.translate(0,5*Math.sin(m.t*1.36)+strength*4);
  const tint=m.rage?'#e2a1e1':'#9ee3cf';
  c.globalAlpha*=.8+strength*.17;
  fill(c,'M-8 25 Q28 -13 68 -8 Q115 5 193 -72 L200 -59 Q133 28 71 6 Q30 -4 -8 44Z','#4f86b2');
  fill(c,'M8 30 Q48 -8 77 -3 Q135 11 190 -59 Q140 27 75 8 Q40 1 8 37Z',tint+'92');
  fill(c,'M28 -9 Q64 -47 112 -36 Q159 -43 190 -91 Q159 -30 111 -23 Q66 -33 28 -6Z','#c99bdb82');
  stroke(c,'M15 29 Q42 2 76 5 Q138 20 167 -26 M43 -19 Q76 -34 110 -28 Q154 -34 175 -65',tint,1.7);
  for(const [x,y,r] of WING_STARS)oval(c,x,y,r,r*.91,'#fff6db');
  star(c,113,-30,5.2,'#fef2c4');
  star(c,62,24,4.6,'#cdfcf1');
  c.restore();
  stroke(c,'M7 20 Q17 -17 48 -35 Q74 -50 108 -53 Q143 -69 174 -123 M62 -42 Q115 -51 169 -88 M42 -28 Q91 -27 149 -51 M61 13 Q106 4 156 -32 M77 26 Q105 18 130 11',f('#c59fa5'),2.9);
  stroke(c,'M173 -120 L171 -94 L184 -100 M167 -51 L188 -62 M151 -16 L171 -20 M127 13 L136 22 M89 27 L76 43',
    f('#f3cd91'),2.8);
  stroke(c,CROWN_WING,INK,2.6);
}

function crownScale(c,f) {
  cel(c,f,GILDED,'M-20 -14 L-8 -22 L15 -20 L24 -10 L18 2 L3 10 L-14 3Z',
    'M-15 -9 Q4 -6 14 -10 L24 -10 L18 2 L3 10 L-14 3Z',
    'M-20 -14 L-8 -22 L15 -20 L6 -16 L-9 -16Z');
  stroke(c,'M-11 -3 L1 2 L11 -1',f('#ffdaa4'),1.4);
}

function crownJewel(c,f) {
  cel(c,f,OPAL,'M-9 -10 L0 -38 L10 -12 L13 3 L2 12 L-11 5Z',
    'M0 -38 L10 -12 L13 3 L2 12 L2 -5Z','M-8 -10 L0 -38 L2 -5 L-11 5Z');
  fill(c,'M2 -5 L13 3 L2 12Z',f('#a0e5d8'));
  stroke(c,'M0 -35 L2 -5 L-8 3 M2 -5 L12 2',f('#fcf6fb'),1.6);
}

function crownOrbit(c,f,m,front,meteor,nova) {
  const active=Math.max(Math.abs(meteor),Math.abs(nova));
  const angle=m.t*(m.rage?1.46:.95)+m.action*Math.PI*.36;
  for(let i=0;i<6;i++){
    const phi=angle+i*TAU/6, depth=Math.sin(phi);
    if((depth>0)!==front)continue;
    c.save();c.translate(2+Math.cos(phi)*(114+active*20),-131+depth*(58+active*21));
    c.rotate(phi+.45);
    const size=.41+depth*.12+active*.16;
    c.scale(size,size);
    light(c,0,-5,24,front?'#f5cc9d':'#bee4df',.76);
    crownJewel(c,f);
    c.restore();
  }
}

function crownSkyRites(c,m,dash,meteor,nova) {
  if(!m.kind)return;
  const strength=Math.abs(m.action);
  const wind=m.action>0;
  c.save();
  if(meteor) {
    const r=91+strength*30;
    c.globalAlpha*=wind ? .79 : .88*strength;
    ring(c,6,-176,r,r*.41,'#b7e4f3',2.8);
    ring(c,6,-176,r+9,r*.47,'#ffdaa6',2);
    for(const [x,y,k] of [[-105,-189,.83],[-65,-244,.93],[75,-245,1.04],[119,-181,.82]]) {
      c.save();
      c.translate(x,y+(wind?(1-strength)*15:64*(1-strength)));
      c.rotate(.38);c.scale(k,k);
      light(c,0,-7,34,'#ffe5ae',1.0);
      stroke(c,'M-4 -6 L-1 -55 M5 -12 L13 -38','#ace9ed',4);
      stroke(c,'M1 -6 L3 -46','#fff3ca',2.2);
      star(c,0,-3,12,'#fff1bc');c.restore();
    }
  }else if(dash){
    c.globalAlpha*=wind ? .7 : .9*strength;
    if(wind){
      stroke(c,'M-117 -63 Q-56 -31 65 -46 M-85 -47 Q-36 -26 73 -39 M-89 -18 Q-31 -4 63 -21','#b4ebdc',2.8);
      stroke(c,'M-112 -27 Q-48 -2 62 -30','#f9d69b',1.9);
    }else{
      stroke(c,'M-205 -57 Q-84 -9 116 -56 M-188 -65 Q-84 -29 123 -66 M-147 -24 Q-50 10 108 -38 M76 -76 L126 -66 L95 -35','#a3dfe6',7);
      stroke(c,'M-188 -65 Q-84 -29 123 -66 M-147 -24 Q-50 10 108 -38','#ffefc0',2.8);
      star(c,101,-62,21*strength,'#fff7d8');
    }
  }else if(nova){
    c.globalAlpha*=.73*strength;
    ring(c,28,-92,116+strength*19,39+strength*12,'#b5eadf',4);
    ring(c,28,-92,81+strength*30,32+strength*7,'#ffedb8',2.1);
  }
  c.restore();
}

function skyCrown(c,f,m) {
  const dash=m.kind==='dash'?m.action:0, meteor=m.kind==='meteor'?m.action:0, nova=m.kind==='nova'?m.action:0;
  const dashWind=Math.max(0,dash), dive=Math.max(0,-dash);
  const lift=(meteor>0?meteor*.17:meteor*.33)-dash*.60-nova*.20;
  const flutter=m.sway*.065;
  const spread=Math.abs(m.action);
  c.translate(0,m.bob-dash*7-meteor*5);
  crownSkyRites(c,m,dash,meteor,nova);
  crownOrbit(c,f,m,false,meteor,nova);

  c.save();c.translate(3,-105);c.scale(-.68,.83);c.rotate(-.12-flutter+lift*.49);
  crownWing(c,f,m,spread);c.restore();
  c.save();c.translate(-28,-39);c.rotate(-.08+dash*.30+m.sway*.07);c.scale(.68,1.19);
  cel(c,f,ROYAL,'M20 -10 Q-12 -35 -44 -9 Q-75 14 -103 -2 Q-125 -14 -130 -42 Q-154 -22 -139 8 Q-124 40 -80 40 Q-48 42 -27 28 Q-4 16 25 22Z',
    'M-139 -25 Q-136 6 -109 17 Q-79 36 -50 15 Q-17 -7 23 5 L25 22 Q-4 16 -27 28 Q-48 42 -80 40 Q-124 40 -139 8 Q-148 -12 -139 -25Z',
    'M-130 -42 Q-125 -14 -103 -2 Q-75 14 -44 -9 Q-22 -28 -4 -23 Q-34 -13 -48 2 Q-82 22 -109 5 Q-126 -13 -130 -42Z');
  stroke(c,'M-123 1 L-124 12 L-114 21 M-101 14 L-102 27 L-91 33 M-80 16 L-79 26 L-71 30 M-57 8 L-56 19 L-47 23 M-29 -5 L-26 8 L-19 11',
    f('#d1abd2'),2.4);
  c.save();c.translate(-130,-30);c.rotate(-.40);c.scale(.55,.65);crownJewel(c,f);c.restore();
  c.restore();
  for(const [x,y,flip] of [[-42,-44,-1],[28,-46,1]]){
    c.save();c.translate(x,y);c.scale(flip,1);c.rotate(.24-dash*.34);
    limb(c,f,'M0 0 L2 23 L11 34 L24 37',ROYAL,15);c.restore();
  }

  c.save();c.translate(-13,-96);c.scale(.91,1.02);c.rotate(.19+flutter+lift);
  crownWing(c,f,m,spread);
  if(meteor)chargeAt(c,m,96,-33,'#baeaf2',43);
  c.restore();

  const headY=-199+dashWind*19+dive*6-meteor*6;
  // The joined neck and chest follow the head down into the dive.
  c.save();c.translate(15,-65);c.rotate(dashWind*.16+dive*.22-meteor*.045);c.scale(1,1-dashWind*.21-dive*.09+meteor*.04);
  cel(c,f,ROYAL,'M-80 -4 Q-68 -31 -32 -43 L-12 -36 Q-18 -59 -9 -86 Q1 -112 26 -137 Q46 -151 65 -138 Q60 -110 44 -91 Q31 -73 31 -47 Q38 -14 25 12 Q8 32 -34 30 Q-68 28 -80 -4Z',
    'M-80 -4 Q-51 15 -31 10 Q9 14 23 -18 Q18 -58 30 -81 Q49 -103 54 -141 L65 -138 Q60 -110 44 -91 Q31 -73 31 -47 Q38 -14 25 12 Q8 32 -34 30 Q-68 28 -80 -4Z',
    'M-80 -4 Q-68 -31 -32 -43 L-12 -36 Q-18 -59 -9 -86 Q1 -112 26 -137 Q46 -151 55 -143 Q15 -121 3 -91 Q-11 -61 -4 -40 Q-12 -29 -36 -31 Q-64 -23 -69 -6Z');
  fill(c,'M39 -132 L59 -139 Q55 -114 38 -91 Q22 -61 28 -39 Q30 -11 13 10 Q4 23 -28 22 Q8 6 6 -25 Q-5 -51 9 -77 Q22 -111 39 -132Z',f('#e7bac6'));
  stroke(c,'M35 -118 L51 -112 M27 -103 L44 -96 M19 -89 L36 -82 M12 -73 L30 -66 M9 -58 L27 -51 M12 -40 L29 -33 M11 -23 L26 -17 M6 -5 L20 1',f('#a07499'),2.6);
  for(const [x,y,a,k] of [[27,-122,-.90,.48],[16,-110,-.82,.52],[6,-93,-.91,.60],[-3,-76,-.94,.64],[-7,-57,-.54,.73],[-21,-36,-.19,.83],[-47,-22,-.50,.78],[-46,0,-.35,.67]]){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);crownScale(c,f);c.restore();
  }
  c.restore();

  c.save();c.translate(55+dashWind*15+dive*32,headY);c.rotate(dashWind*.31+dive*.18-meteor*.19-nova*.14);
  light(c,6,-48,43+spread*13,'#ffe2a2',1.18);
  light(c,4,-78,27+spread*6,'#fff5bd',.77);
  ring(c,5,-49,28+spread*8,19+spread*5,'#fff0cb9c',2.4);
  cel(c,f,IVORY,'M-35 -8 L-44 -39 L-23 -28 L-16 -49 L-1 -44 L11 -52 L26 -40 L34 -25 L53 -18 L82 -13 L87 0 L73 12 L43 9 L23 24 L2 19 L-13 7Z',
    'M-35 -8 L-7 -7 L16 5 L44 -1 L70 -5 L87 0 L73 12 L43 9 L23 24 L2 19 L-13 7Z',
    'M-40 -33 L-23 -25 L-15 -46 L-1 -41 L11 -49 L26 -40 L34 -25 L11 -31 L-2 -24 L-19 -24Z');
  fill(c,'M8 -28 L30 -31 L45 -19 L37 -8 L16 -9 L5 -16Z',f('#6b5088'));
  light(c,28,-20,15,m.rage?'#ff9e80':'#fff0a6',.97);
  eye(c,f,m,27,-20,6.7,5.8,'#f8d47e');
  stroke(c,'M13 -31 L32 -30 L39 -27 M27 5 L43 0 L58 2 L77 -1',INK,2.6);
  fill(c,'M42 1 L52 2 L47 11Z M58 1 L66 1 L62 8Z',f('#fff5e6'));
  oval(c,74,-6,4.5,2.3,f('#6e517f'));

  for(const [x,y,a,k] of [[-22,-33,-.57,.70],[-11,-43,-.28,.94],[3,-51,.04,1.09],[19,-46,.35,.88],[31,-38,.64,.65]]){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);crownJewel(c,f);c.restore();
  }
  cel(c,f,GILDED,'M-26 -31 L-14 -33 L-7 -25 L12 -28 L23 -37 L38 -40 L31 -30 L19 -21 L-13 -20Z',
    'M-26 -31 L-12 -25 L15 -24 L38 -40 L31 -30 L19 -21 L-13 -20Z',
    'M-15 -32 L-7 -25 L12 -28 L23 -37 L38 -40 L23 -34 L16 -26 L-9 -24Z');
  const twinkle=7+Math.sin(m.t*3.9)*2;
  star(c,3,-80,twinkle,'#ffffdb');
  star(c,34,-53,twinkle*.65,'#fff8e5');
  if(dash)chargeAt(c,m,76,-2,'#fff0b1',41);
  if(meteor||nova)chargeAt(c,m,8,-58,'#fff2c4',46);
  c.restore();

  for(const [x,y,a] of [[-46,-42,-.10],[34,-50,.13]]){
    c.save();c.translate(x,y);c.rotate(a+dash*(x>0?.70:-.61));
    limb(c,f,'M0 0 Q8 14 3 27 L18 39',ROYAL,16);
    c.save();c.translate(6,20);c.rotate(.19);c.scale(.45,.65);crownScale(c,f);c.restore();
    for(const dx of [10,16,22])oval(c,dx,40,4.6,2.7,f('#ead0bd'),true);
    c.restore();
  }
  crownOrbit(c,f,m,true,meteor,nova);
}

// Each pose lists hip travel, lean, compression, and the charging point in body space.
const movePoses = {
  slam:   [-16,  6, .27, .10, 24, -137],
  dash:   [-28, 23, .38, .21, 35, -100],
  summon: [ -9, 13,-.17, .12, 30,  -68],
  nova:   [ -9,-19,-.20,-.09,  4, -112],
  meteor: [ -7,-17, .19,-.10, 25, -156],
};

const designs = {
  meadow: {draw:thornQueen,color:'#ffa8b4',spread:76,height:202,petals:true,
    poses:{slam:[-17,10,.29,.12,28,-176],dash:[-25,19,.34,.20,72,-69]},
    rage:['#ff6caa','M-35 -43 Q-25 -44 -16 -57 L-11 -74 M-5 -97 L5 -105 L10 -120 M11 -47 L24 -41 L30 -26 M-15 -167 L-9 -172 M20 -183 L24 -177',{'#e785a0':'#eb648e','#d15584':'#b33265','#a34771':'#893a68'}]},
  forest: {draw:rootKing,color:'#f5e198',spread:87,height:203,
    poses:{summon:[-12,14,-.23,.15,60,-48],nova:[-8,-16,.22,-.10,9,-114]},
    rage:['#ffba54','M-27 -141 L-34 -112 L-27 -101 L-32 -76 M17 -128 L26 -117 L19 -104 L24 -95 M-37 -47 L-20 -54 L-18 -69 M29 -56 L38 -62 L37 -77',{'#779452':'#aa894d','#475f42':'#625443','#b1c875':'#e6b56e'}]},
  valley: {draw:boneTitan,color:'#ffcb67',spread:70,height:193,
    poses:{dash:[-23,19,.28,.21,36,-79],meteor:[-14,-15,.25,-.10,7,-103]},
    rage:['#ff8954','M-10 -122 Q8 -120 21 -104 L10 -93 L-8 -91 M-20 -175 L-10 -166 L-14 -156 M31 -149 L24 -142 L27 -135 M-31 -95 L-38 -73 M37 -80 L36 -65',{'#e4c399':'#df9d72','#f6ae44':'#ff9251','#b65c30':'#b15139'}]},
  fern: {draw:fernStag,color:'#b6f8ad',spread:87,height:188,gait:true,
    poses:{summon:[-12,13,-.14,.16,26,-135],slam:[-24,-10,.32,-.08,55,-31]},
    rage:['#b7ff70','M-58 -58 L-47 -62 L-38 -56 L-25 -60 L-17 -69 M-7 -63 L3 -55 L17 -60 L23 -72 M24 -113 L31 -117 L41 -114 M-10 -44 L-6 -34',{'#66917e':'#678d52','#3c615e':'#405a49','#a7c9a0':'#cae790'}]},
  amber: {draw:cliffGolem,color:'#ffd38d',spread:94,height:186,
    poses:{slam:[-16,11,.27,.12,98,-121],meteor:[-6,-17,-.17,-.11,27,-145]},
    rage:['#ffd14e','M-40 -78 L-24 -92 L-8 -91 L4 -110 L17 -101 L28 -106 L43 -99 M-41 -58 L-20 -56 L-15 -44 M10 -57 L23 -52 L35 -60 M-63 -65 L-72 -48 M67 -68 L76 -52',{'#f6ae44':'#ff9737','#b65c30':'#c54a35','#ffe7a1':'#ffe19a'}]},
  mist: {draw:mistFiend,color:'#dcf5df',spread:101,height:202,
    poses:{summon:[-12,15,-.18,.13,76,-64],nova:[-13,-22,.24,-.17,34,-99]},
    rage:['#ff7bc0','M-43 -105 Q-18 -123 -3 -113 M31 -104 Q52 -93 58 -75 M-34 -46 Q-15 -68 15 -63 Q35 -58 46 -72 M-56 -28 Q-39 -40 -28 -37',{'#91bab8':'#a195bb','#5b7d87':'#685a85','#d5ece0':'#e9cfea'}]},
  snow: {draw:blizzardKnight,color:'#d9f5ff',spread:82,height:208,snow:true,
    poses:{dash:[-29,21,.37,.19,79,-109],meteor:[-9,-12,.23,-.08,55,-160]},
    rage:['#fe759e','M-21 -123 L-10 -115 L3 -118 L19 -129 M-11 -107 L5 -99 L16 -105 M-18 -70 L-7 -64 M16 -83 L25 -76 M-41 -74 L-52 -62',{'#7498bb':'#777cae','#405674':'#49466f','#cfeaf4':'#f1cee9'}]},
  glacier: {draw:glacierDragon,color:'#b7edff',spread:106,height:196,snow:true,
    poses:{nova:[-14,-17,.28,-.11,75,-114],meteor:[-13,-23,-.16,-.08,49,-158]},
    rage:['#ac8dff','M-86 -111 L-65 -104 L-48 -90 L-36 -94 M-35 -82 L-24 -75 L-12 -66 M22 -100 L29 -89 L23 -78 L27 -68 M42 -152 L56 -145 L72 -145',{'#8ed6e8':'#b4b9ed','#528faf':'#6965aa','#c4eff0':'#decaf7'}]},
  thunder: {draw:thunderRoc,color:'#b4f0ff',spread:154,height:245,
    poses:{dash:[-31,20,.34,.15,83,-162],meteor:[-8,-12,-.13,-.10,-115,-179]},
    rage:['#ffe061','M-109 -130 L-91 -128 L-96 -120 L-73 -111 L-78 -103 L-52 -90 M-43 -105 L-32 -91 L-37 -82 L-23 -75 M22 -159 L17 -149 L32 -144 M-11 -66 L-1 -56 M31 -63 L24 -51',{'#516f91':'#555e91','#8bb8c7':'#a6a8d4','#e4ba63':'#f8b654'}]},
  cinder: {draw:cinderFox,color:'#ffb167',spread:108,height:173,
    poses:{dash:[-32,20,.33,.20,88,-81],summon:[-12,13,-.24,.15,52,-108]},
    rage:['#ff995f','M-112 -88 L-94 -84 L-85 -68 M-78 -122 L-65 -109 L-70 -100 L-52 -90 M-34 -76 L-16 -68 L-5 -73 L11 -64 M51 -108 L62 -102 L71 -104',{'#f1a054':'#ff793f','#ab4247':'#9f334a','#ffe1a0':'#ffe3a1'}]},
  magma: {draw:magmaGiant,color:'#ffb464',spread:102,height:204,
    poses:{slam:[-21,13,.29,.13,96,-160],meteor:[-7,-17,-.15,-.14,28,-153]},
    rage:['#ff974d','M-43 -148 L-29 -134 L-38 -118 L-22 -106 M35 -145 L30 -127 L43 -119 L38 -105 M-14 -84 L-3 -71 L-8 -56 L11 -51 M37 -92 L29 -76 L41 -67 M-73 -58 L-68 -44 L-77 -37 M77 -63 L87 -49 L79 -35',{'#f87845':'#ff5c32','#ffbe58':'#ff9850','#ffdc81':'#ffe066'}]},
  ruins: {draw:ashEmperor,color:'#ffac87',spread:102,height:204,
    poses:{nova:[-8,-18,.27,-.13,6,-103],summon:[-18,16,-.24,.16,-60,-73]},
    rage:['#ff906d','M-24 -132 L-11 -133 L-5 -121 M14 -101 L20 -86 L10 -73 L13 -55 M-45 -91 L-43 -75 L-57 -58 L-54 -47 M37 -80 L45 -62 L41 -53 M-4 -199 L-2 -186 L9 -185',{'#5e485c':'#804457','#352c45':'#47283e','#987684':'#b46a70'}]},
  lotus: {draw:lotusSage,color:'#f8e4be',spread:95,height:251,petals:true,
    poses:{nova:[-13,-18,.21,-.13,61,-112],summon:[-12,13,-.23,.15,57,-100]},
    rage:['#f9a5eb','M-37 -155 Q-22 -146 -19 -134 M30 -151 Q43 -146 47 -132 M-16 -115 L-6 -108 L4 -109 L12 -97 L19 -96 M29 -43 Q47 -39 48 -29 Q49 -15 32 -13 M-45 -11 L-36 -3 L-18 -5',{'#e785a0':'#ef70a8','#a34771':'#a04280','#c0d8bf':'#d5d2c5'}]},
  prism: {draw:prismTitan,color:'#d7bdff',spread:103,height:219,
    poses:{meteor:[-8,-17,-.19,-.13,7,-116],slam:[-24,11,.30,.15,93,-130]},
    rage:['#fa9dff','M-31 -151 L-18 -139 L-24 -122 L-41 -109 M19 -155 L30 -142 L40 -141 M21 -95 L35 -85 L27 -72 L29 -62 M-20 -87 L-18 -72 L-30 -61 M58 -67 L68 -57 L63 -45',{'#a393d8':'#b382df','#5d61a1':'#674b99','#d5bfe7':'#f1c1f3'}]},
  crown: {draw:skyCrown,color:'#fbe0a6',spread:145,height:291,
    poses:{dash:[-37,18,.21,.18,116,-195],meteor:[-4,-8,-.10,-.05,-91,-183],nova:[-9,-14,.12,-.04,35,-149]},
    rage:['#ffa77a','M-96 -143 L-84 -139 L-87 -131 L-69 -124 M82 -158 L96 -153 L91 -144 L108 -131 M45 -159 L51 -148 L45 -141 L52 -135 M29 -112 L36 -101 L27 -90 M69 -239 L74 -227 L83 -223 M-66 -39 L-56 -31 L-43 -36',{'#65518e':'#90588d','#3c315f':'#583c76','#a59bca':'#d1a3ba','#343563':'#55395f'}]},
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
  const color=m.rage?design.rage[0]:design.color;
  for(let i=0;i<(berserk?17:m.rage?12:8);i++){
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

const lastSteps = new WeakMap();

function walkingPhase(enemy,time) {
  let step=lastSteps.get(enemy);
  if(!step){
    step={x:enemy.x,y:enemy.y,time,phase:0,strength:0};
    lastSteps.set(enemy,step);
  }
  if(time>step.time){
    const elapsed=time-step.time;
    const distance=Math.hypot(enemy.x-step.x,enemy.y-step.y);
    const travel=distance<20?distance:0;
    step.phase=(step.phase+travel*.16)%TAU;
    const target=clamp(travel/(elapsed*30));
    step.strength+=(target-step.strength)*Math.min(1,elapsed*18);
    Object.assign(step,{x:enemy.x,y:enemy.y,time});
  }
  return step;
}

function light(c,x,y,r,color,strength) {
  const alpha=c.globalAlpha;
  c.globalAlpha=alpha*.19*strength;
  oval(c,x,y,r,r*.78,color);
  c.globalAlpha=alpha*.28*strength;
  oval(c,x,y,r*.72,r*.54,color);
  c.globalAlpha=alpha*.48*strength;
  oval(c,x,y,r*.43,r*.32,color);
  c.globalAlpha=alpha;
}

function chargeAt(c,m,x,y,color,radius) {
  if(!m.kind)return;
  const strength=Math.abs(m.action);
  const reach=radius*(.65+.42*strength)*(.94+.06*Math.sin(m.t*28));
  light(c,x,y,reach,color,.87+strength*.3);
  ring(c,x,y,reach*.52,reach*.42,color,2.2);
  oval(c,x,y,3.5+strength*2.7,2.8+strength*2,'#fff7d4');
  m.localCharge=true;
}

function attackPose(c,m,pose) {
  const [x,y,lean,crouch]=pose;
  const a=m.action;
  const advance=m.kind==='dash'?1.55:.85;
  c.translate(x*a*(a<0?advance:1),y*a);
  c.rotate(lean*a*(a<0?.91:1));
  c.scale(1+crouch*a*.52,1-crouch*a);
}

function telegraphLight(c,m,pose,color) {
  const [,,,,x,y]=pose;
  const pulse=.88+Math.sin(m.t*29)*.12;
  const power=Math.abs(m.action);
  const r=(12+19*power)*pulse;
  light(c,x,y,r,color,.63+power*.34);
  if(m.action>0){
    ring(c,x,y,r*.53,r*.41,color,2.3);
    oval(c,x,y,3+power*2,2+power*2,'#fff9de',false);
  }else{
    line(c,x-11,y,x+14,y,'#fff9e6',2);
    line(c,x,y-9,x,y+9,'#fff9e6',2);
  }
}

function moveCue(c,m,pose,color,width) {
  const [,,,,x,y]=pose;
  const power=Math.abs(m.action), windup=m.action>0;
  c.save();
  c.globalAlpha *= windup?.38+.48*power:power*.87;
  if(m.kind==='slam'){
    const r=windup?width*.56:width*(1.7-power*.75);
    ring(c,18,6,r,7+r*.24,color,windup?2.6:4.6);
    ring(c,18,6,r*.75,4+r*.18,color,1.6);
  }else if(m.kind==='dash'){
    c.translate(windup?-43:14,-52);c.scale(power+.25,1);
    stroke(c,windup?'M-48 -2 L-4 -2 M-39 12 L24 12 M-62 -15 L-24 -15':
      'M-87 -8 L57 -8 M-81 8 L34 8 M-48 -26 L30 -26 M36 -29 L61 -8 L36 14',color,windup?3:4);
  }else if(m.kind==='meteor'){
    for(const [dx,dy,k] of [[-64,-5,.67],[15,-33,.89],[59,-8,.63]]){
      c.save();c.translate(x*.37+dx,y+dy+(windup?12-power*9:35-power*35));c.scale(k,k);
      fill(c,'M0 -13 L8 0 L0 11 L-8 0Z',color);
      stroke(c,'M-1 -14 L7 -37 M5 -11 L12 -24',color,3);c.restore();
    }
  }else if(m.kind==='nova'){
    const r=windup?25+width*.29*power:width*(1.77-.74*power);
    ring(c,x,y*.67,r,r*.42,color,windup?3.4:4.2);
    ring(c,x,y*.67,r*.78,r*.34,color,1.7);
  }else{
    for(const side of [-1,1]){
      ring(c,width*side*.82,-5,12+22*power,4+7*power,color,3);
      if(!windup)light(c,width*side*.82,-16,21*power,color,1.2);
    }
  }
  c.restore();
}

function rageVeins(c,design,m) {
  const [color,veins]=design.rage;
  c.save();
  c.globalAlpha *= .81+Math.sin(m.t*8)*.18;
  stroke(c,veins,color+'58',8.4);
  stroke(c,veins,color,3.1);
  stroke(c,veins,'#fff0cfa8',1.14);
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
  const action=warn?.kind ? .27+.73*clamp(1-warn.t/duration) : releasing ? -(1-elapsed/.38) : 0;
  const t=time+(enemy.id??0)*.37;
  const m={t,bob:Math.sin(t*2.05)*2.2,sway:Math.sin(t*1.61),kind,action,rage};
  const color=rage?design.rage[0]:design.color;
  const pose=kind?(design.poses[kind]??movePoses[kind]):null;
  if(design.gait)m.gait=walkingPhase(enemy,time);

  c.save();
  c.translate(enemy.x,enemy.y);
  c.lineCap='round'; c.lineJoin='round';
  const r=enemy.r??35;
  oval(c,0,3,r*1.36,r*.44,'#2826335b');
  if(enemy.slow>0)oval(c,0,4,r*1.29,r*.38,'#9fe0ff56');
  const halo=r*(berserk?2.55:rage?2.24:1.76);
  if(rage){
    const surge=1+.1*Math.sin(t*7);
    oval(c,0,3,halo*surge,halo*.33,color+'33');
    ring(c,0,3,halo*surge,halo*.37,color+'a6',3.8);
  }
  ring(c,0,4,halo,halo*.29,rage?'#ff654eb0':color+'8a',berserk?3.4:2);
  if(berserk)ring(c,0,5,halo+7+Math.sin(t*7)*3,halo*.38,'#ffbb637e',2);
  c.scale(facing<0?-scale:scale,scale);
  if(rage)c.translate(Math.sin(t*39)*(berserk?3.2:1.7),0);
  if(berserk)c.scale(1.08,1.08);
  c.save();
  if(pose)attackPose(c,m,pose);
  design.draw(c,bodyPalette(enemy.flash??0,rage?design.rage[2]:null),m);
  if(rage)rageVeins(c,design,m);
  if(pose&&!m.localCharge)telegraphLight(c,m,pose,color);
  c.restore();
  if(pose)moveCue(c,m,pose,color,design.spread);
  particles(c,design,m,berserk);
  c.restore();
  return true;
}
