// Hero looks: what the character creator lets a player pick (hair, face, skin, outfit and their
// colours). A look is saved as a short code, one base-36 digit per choice in LOOK_KEYS order,
// so it fits in saves and party messages and an unknown or damaged code falls back to defaults.
//
// To add a choice: draw its part pictures in assets/sprites/heroes/cutout-knight/, register them
// in rig.json (slots.hair / slots.eyes / slots.mouth / slots.outfit), then append an entry here.
// Append only: codes store positions, so reordering would change existing heroes.
export const LOOK = {
  hair: [
    {id: 'tousled', appearance: 'a', name: 'ยุ่งน่ารัก'},
    {id: 'spiky', appearance: 'a', name: 'ชี้ฟู'},
    {id: 'long', appearance: 'b', name: 'ยาวสลวย'},
    {id: 'pony', appearance: 'b', name: 'หางม้า'},
    {id: 'side', appearance: 'a', name: 'ปัดข้าง'},
    {id: 'bob', appearance: 'b', name: 'บ๊อบสั้น'},
    {id: 'curls', appearance: 'a', name: 'ลอนฟู'},
    {id: 'buns', appearance: 'b', name: 'มวยคู่'},
    {id: 'straight-fringe', appearance: 'a', name: 'ครอปไล่ปอย'},
    {id: 'straight-part', appearance: 'a', name: 'แสกกลางทูบล็อก'},
    {id: 'straight-long', appearance: 'b', name: 'ผมยาวสไลด์กรอบหน้า'},
    {id: 'straight-lob', appearance: 'b', name: 'บ๊อบประบ่าปลายงุ้ม'}
  ],
  hairColour: ['#3a2a4a', '#2c2c36', '#7a4a2a', '#c8893a', '#f2d36e', '#d84a3a', '#ee92b8', '#5a8ae0', '#5ac0a0', '#eceaf4', '#102b46', '#6b2737', '#a45f8c', '#584bb1', '#1b826f', '#ecb46f', '#ad5936', '#b5bbc7'],
  eyes: [
    {id: 'round', name: 'กลมโต'},
    {id: 'sharp', name: 'คมเข้ม'},
    {id: 'sleepy', name: 'ง่วงงุน'},
    {id: 'sparkle', name: 'ประกาย'},
    {id: 'focus', name: 'มุ่งมั่น'}, {id: 'happy', name: 'ยิ้มตาหยี'}, {id: 'wince', name: 'ขยิบตา'}, {id: 'dizzy', name: 'ตาหมุน'}
  ],
  eyeColour: ['#3a6ad0', '#7a4a2a', '#3aa060', '#d0a030', '#c83a4a', '#8a5ad0', '#36b0d0', '#26344c', '#a65627', '#e887ad', '#7ea231', '#afbdce'],
  mouth: [
    {id: 'smile', name: 'ยิ้ม'},
    {id: 'cat', name: 'ปากแมว'},
    {id: 'flat', name: 'เฉยๆ'},
    {id: 'grin', name: 'ยิ้มกว้าง'}, {id: 'open', name: 'อ้าปาก'}
  ],
  skin: ['#ffffff', '#f7e2cf', '#e8c09c', '#bd8a66', '#d7a47c', '#9b6549', '#794939', '#553126'],
  // Outfit presets provide a matching hat and dye; players can change either afterward.
  // Positions kept from the first release: 0 was the bear hood (same body, now hatless), 2 the cat hood.
  outfit: [
    {id: 'onesie', name: 'ชุดวันพีซ'},
    {id: 'tunic', name: 'ชุดนักผจญภัย'},
    {id: 'vest', name: 'เสื้อกั๊ก'},
    {id: 'trailcoat', name: 'ชุดนักสำรวจคริสตัล'},
    {id: 'ranger-set', name: 'ชุดพรานป่า', appearance: 'a', hat: 'ranger', dye: '#328489', hair: 'tousled', hairDye: '#ad5936'},
    {id: 'sentinel-set', name: 'ชุดองครักษ์', appearance: 'a', hat: 'sentinel', dye: '#344175', hair: 'straight-part', hairDye: '#2c2c36'},
    {id: 'moon-set', name: 'ชุดนักเวทจันทรา', appearance: 'b', hat: 'moon', dye: '#8a6ad6', hair: 'straight-long', hairDye: '#2c2c36'},
    {id: 'bloom-set', name: 'ชุดบุปผา', appearance: 'b', hat: 'bloom', dye: '#b95a89', hair: 'straight-lob', hairDye: '#7a4a2a'}
  ],
  outfitColour: ['#3f74d0', '#d65b5b', '#4fae6e', '#e0a040', '#8a6ad6', '#f0eee6', '#4a4a5a', '#e87aa8', '#26a6aa', '#a44a33', '#344175', '#758452', '#bc9363', '#b95a89', '#477999', '#a7b8aa', '#328489'],
  hat: [
    {id: 'none', name: 'ไม่ใส่หมวก'}, {id: 'cat', name: 'หมวกแมว'}, {id: 'frog', name: 'หมวกกบ'},
    {id: 'bear', name: 'หมวกหมี'}, {id: 'rabbit', name: 'หมวกกระต่าย'}, {id: 'fox', name: 'หมวกจิ้งจอก'},
    {id: 'ranger', name: 'หมวกพรานป่า', appearance: 'a'},
    {id: 'sentinel', name: 'หมวกองครักษ์', appearance: 'a'},
    {id: 'moon', name: 'ฮู้ดจันทรา', appearance: 'b'},
    {id: 'bloom', name: 'หมวกบุปผา', appearance: 'b'}
  ],
  headSize: [
    {name: 'เล็กมาก', scale: .84}, {name: 'เล็ก', scale: .92}, {name: 'กลาง', scale: 1},
    {name: 'ใหญ่', scale: 1.08}, {name: 'ใหญ่มาก', scale: 1.16}
  ],
  custom: [false, true],
  outfitOverride: [false, true]
};
export const LOOK_KEYS = Object.keys(LOOK);
export const hasCustomLook = code => typeof code === 'string' && code[LOOK_KEYS.indexOf('custom')] === '1';

const DEFAULTS = {
  a: {hair: 0, hairColour: 0, eyes: 0, eyeColour: 0, mouth: 0, skin: 0, outfit: 3, outfitColour: 16},
  b: {hair: 2, hairColour: 0, eyes: 3, eyeColour: 0, mouth: 0, skin: 0, outfit: 3, outfitColour: 16}
};

// Choice indexes from a code; missing or out-of-range digits take the default for the appearance.
export function lookChoices(code, appearance = 'a') {
  const base = DEFAULTS[appearance] || DEFAULTS.a, text = typeof code === 'string' ? code : '';
  const out = {};
  LOOK_KEYS.forEach((k, i) => {
    const n = parseInt(text[i] ?? '', 36);
    out[k] = Number.isInteger(n) && n < LOOK[k].length ? n : (base[k] ?? (k === 'headSize' ? 2 : 0));
  });
  return out;
}

export function encodeLook(choices) {
  return LOOK_KEYS.map(k => {
    const n = choices?.[k] | 0;
    return (n >= 0 && n < LOOK[k].length ? n : 0).toString(36);
  }).join('');
}

// A saved or received code made safe: the same length and only digits that name real choices.
export const cleanLook = (code, appearance = 'a') => encodeLook(lookChoices(code, appearance));

export function availableLook(key, index, appearance) {
  const style = LOOK[key][index].appearance;
  return !appearance || !style || style === appearance;
}

export function randomLook(rng = Math.random, appearance) {
  const out = {};
  for (const k of LOOK_KEYS) {
    if (k === 'custom' || k === 'outfitOverride') {out[k] = 0;continue;}
    const allowed = LOOK[k].map((_, index) => index).filter(index => availableLook(k, index, appearance));
    out[k] = allowed[Math.floor(rng() * allowed.length)];
  }
  return encodeLook(out);
}

// First creation previews the starter outfit, with the other facial options still varied.
export function starterLook(appearance) {
  const base = lookChoices(null, appearance);
  return encodeLook({...lookChoices(randomLook(Math.random, appearance), appearance), outfit: base.outfit,
    eyes: base.eyes, mouth: base.mouth, outfitColour: base.outfitColour, hat: base.hat, headSize: base.headSize});
}

// What the cutout rig needs: part ids and colours.
export function resolveLook(code, appearance = 'a') {
  const c = lookChoices(code, appearance), pick = k => LOOK[k][c[k]];
  return {
    hair: pick('hair').id, hairColour: pick('hairColour'),
    eyes: pick('eyes').id, eyeColour: pick('eyeColour'),
    mouth: pick('mouth').id, skin: pick('skin'),
    outfit: pick('outfit').id, outfitColour: pick('outfitColour'),
    hat: pick('hat').id, headScale: pick('headSize').scale, custom: pick('custom'), outfitOverride: pick('outfitOverride')
  };
}
