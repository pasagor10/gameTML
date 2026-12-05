import {ELEMENTS,normalizeElement,rollWeaponElement} from './elements.js';
// Gear that drops from monsters: class weapons, armour, helmets and rings in sixteen rarity tiers
// (Common → Mythic, the Lv.50-80 tiers Ancient → Eternal, then the Lv.90-145 tiers Divine → Infinity).
// Drops land on the ground; picked-up pieces go in the bag, where they can be worn, swapped,
// sold for gold or enhanced (+1..+10) with gold.
import {TIERS,REQ_LEVEL,weaponName} from './weapons.js';

export const SLOTS = ['weapon', 'armor', 'helmet', 'ring'];
export const SLOT_NAMES = {weapon: 'อาวุธ', armor: 'ชุด', helmet: 'หมวก', ring: 'แหวน'};
export const SLOT_ICONS = {weapon: '⚔', armor: '⛨', helmet: '⛑', ring: '◍'};
export const ARMOR = [
  {name:'ชุดผ้านักเดินทาง', hp:10, guard:.02},
  {name:'ชุดหนังนักล่า', hp:20, guard:.05},
  {name:'เกราะเหล็กกล้า', hp:45, guard:.1},
  {name:'เกราะคริสตัล', hp:80, guard:.15},
  {name:'เกราะเกล็ดมังกร', hp:130, guard:.2},
  {name:'เกราะเทพนิยาย', hp:200, guard:.25},
  {name:'เกราะหยกโบราณ', hp:280, guard:.28},
  {name:'เกราะนภาสวรรค์', hp:370, guard:.3},
  {name:'เกราะอเวจี', hp:470, guard:.32},
  {name:'เกราะดาราจักร', hp:600, guard:.34},
  {name:'เกราะนิรันดร์', hp:760, guard:.36},
  {name:'เกราะศักดิ์สิทธิ์', hp:950, guard:.38},
  {name:'เกราะปฐมกาล', hp:1180, guard:.4},
  {name:'เกราะดาราศักดิ์', hp:1450, guard:.42},
  {name:'เกราะกำเนิดโลก', hp:1780, guard:.44},
  {name:'เกราะอนันต์', hp:2200, guard:.46}
];
export const HELMET = [
  {name:'ผ้าคาดหัว', hp:5}, {name:'หมวกหนัง', hp:15}, {name:'หมวกเหล็ก', hp:30},
  {name:'มงกุฎคริสตัล', hp:50}, {name:'หมวกเกล็ดมังกร', hp:75}, {name:'มงกุฎเทพ', hp:110},
  {name:'มงกุฎหยกโบราณ', hp:150}, {name:'มงกุฎนภาสวรรค์', hp:200}, {name:'หมวกอเวจี', hp:260}, {name:'มงกุฎดาราจักร', hp:340}, {name:'มงกุฎนิรันดร์', hp:440},
  {name:'มงกุฎศักดิ์สิทธิ์', hp:550}, {name:'หมวกปฐมกาล', hp:680}, {name:'มงกุฎดาราศักดิ์', hp:840}, {name:'มงกุฎกำเนิดโลก', hp:1030}, {name:'มงกุฎอนันต์', hp:1260}
];
export const RING = [
  {name:'แหวนทองแดง', dmg:.02}, {name:'แหวนเงิน', dmg:.05}, {name:'แหวนไพลิน', dmg:.09},
  {name:'แหวนทองคำ', dmg:.14}, {name:'แหวนทับทิม', dmg:.2}, {name:'แหวนสายรุ้ง', dmg:.28},
  {name:'แหวนหยกโบราณ', dmg:.36}, {name:'แหวนนภาสวรรค์', dmg:.45}, {name:'แหวนอเวจี', dmg:.55}, {name:'แหวนดาราจักร', dmg:.68}, {name:'แหวนนิรันดร์', dmg:.82},
  {name:'แหวนศักดิ์สิทธิ์', dmg:.98}, {name:'แหวนปฐมกาล', dmg:1.16}, {name:'แหวนดาราศักดิ์', dmg:1.36}, {name:'แหวนกำเนิดโลก', dmg:1.58}, {name:'แหวนอนันต์', dmg:1.85}
];
export const BAG_MAX = 60, MAX_PLUS = 10;
// Bosses guarantee milestone gear. Field and elite drops are rarer.
export const DROP_CHANCE = {slime:.012, runner:.015, archer:.02, bramble:.015, emberbat:.018, frostmite:.02, elite:1, boss:1};
export const GOLD_DROP = {slime:1, runner:1, archer:2, elite:25, boss:120,brute:5,bomber:2,imp:1,spitter:3,bramble:2,emberbat:2,frostmite:3};
const BASE_TIER = {elite:1, boss:2};
const SELL = [8, 30, 100, 260, 650, 1400, 2600, 4200, 6500, 10000, 15000, 22000, 32000, 46000, 66000, 95000];

// `level` is the area's gear level (0 = first world); elites and guardians add one or two tiers.
export function rollTier(type, level, rng) {
  const base = (BASE_TIER[type] || 0) + level;
  const swing = rng() < .2 ? 1 : rng() < .3 ? -1 : 0;
  return Math.max(0, Math.min(TIERS.length - 1, base + swing));
}
// Bonus rolls belong to individual monster drops, never the base shop template.
export function rollCritBonus(kind,tier,rng){
 const chance=kind==='ring'?.30:kind==='weapon'?.22:kind==='helmet'?.15:0;
 if(!chance||tier<2||(kind==='helmet'&&tier<4)||rng()>=chance)return 0;
 const max=kind==='ring'?Math.min(10,3+Math.floor(tier/2)):kind==='weapon'?Math.min(7,2+Math.floor(tier/3)):Math.min(4,1+Math.floor(tier/4));
 const min=Math.max(1,Math.floor(max/2));return (min+Math.floor(rng()*(max-min+1)))/100;
}
// Normal drops stay within 10%; world boss pieces may reach CRIT_CAP.
export const CRIT_CAP=.15;
export function itemCrit(item){return Number.isFinite(item?.crit)?Math.max(0,Math.min(CRIT_CAP,item.crit)):0;}
// World boss gear always carries crit, starting at a normal drop's best roll and reaching higher:
// rings up to 15%, weapons up to 11%, helmets up to 7%, armour 2-4%.
export function rollRaidCrit(kind,tier,rng){
 const t=Math.max(0,Math.min(TIERS.length-1,tier|0));
 const normal=kind==='ring'?Math.min(10,3+Math.floor(t/2)):kind==='weapon'?Math.min(7,2+Math.floor(t/3)):kind==='helmet'?Math.min(4,1+Math.floor(t/4)):1;
 const top=kind==='ring'?15:kind==='weapon'?11:kind==='helmet'?7:4,max=Math.min(top,normal+(kind==='armor'?2:4)),min=Math.max(kind==='armor'?2:2,normal);
 return (min+Math.floor(rng()*(Math.max(min,max)-min+1)))/100;
}
// Highest tier a hero of this level can wear.
export function levelTier(level){let t=0;for(let i=0;i<REQ_LEVEL.length;i++)if(level>=REQ_LEVEL[i])t=i;return t;}
export function rollOutdoorBossGear(level,job,rng,fieldElement){
  const base=levelTier(level);
  const tier=Math.min(REQ_LEVEL.length-1,base+(rng()<.2?1:0));
  const kinds=job==='novice'?['armor','helmet','ring']:SLOTS;
  const kind=kinds[Math.floor(rng()*kinds.length)];
  const crit=rollCritBonus(kind,tier,rng);
  const element=kind==='weapon'?rollWeaponElement(rng,fieldElement):'neutral';
  return {kind,tier,job:kind==='weapon'?job:null,...(crit?{crit}:{}),...(element!=='neutral'?{element}:{})};
}
// Before awakening no weapons drop: there is no class weapon to find yet.
// `scale` lets a region raise its ordinary drop rate (Green Meadow: x2 after it was thinned).
export function rollDrop(type, level, job, rng, scale = 1, fieldElement) {
  if (rng() >= (DROP_CHANCE[type] ?? 0) / (type === 'boss' ? 1 : 3) * scale) return null;
  const tier = rollTier(type, level, rng), v = rng();
  const kind = job !== 'novice' && v < .35 ? 'weapon' : v < .6 ? 'armor' : v < .8 ? 'helmet' : 'ring';
  const crit=rollCritBonus(kind,tier,rng);
  const element=kind==='weapon'?rollWeaponElement(rng,fieldElement):'neutral';
  return {kind,tier,job:kind==='weapon'?job:null,...(crit?{crit}:{}),...(element!=='neutral'?{element}:{})};
}
export function itemName(item) {
  const weaponElement=item.kind==='weapon'?normalizeElement(item.element):'neutral';
  const base = item.kind === 'weapon' ? weaponName(item.job, item.tier) : (item.kind === 'armor' ? ARMOR : item.kind === 'helmet' ? HELMET : RING)[item.tier].name;
  const name=weaponElement==='neutral'?base:`${base} [${ELEMENTS[weaponElement].name}]`;
  return item.plus ? `${name} +${item.plus}` : name;
}
export function canEquip(item, level, job) {return level >= REQ_LEVEL[item.tier] && (item.kind !== 'weapon' || item.job === job);}
export function sellPrice(item) {return Math.round(SELL[item.tier] * (1 + .5 * (item.plus || 0)));}
export function enhanceCost(item) {return Math.round(25 * (item.tier + 1) ** 2 * 1.55 ** (item.plus || 0));}
// What a piece gives, in the units the model applies.
export function itemStats(item) {
  const plus = item.plus || 0,crit=itemCrit(item),bonus=crit?{crit}:{};
  if (item.kind === 'weapon') return {power: TIERS[item.tier].power * (1 + .08 * plus),...bonus};
  if (item.kind === 'armor') return {hp: ARMOR[item.tier].hp + 10 * plus, guard: ARMOR[item.tier].guard,...bonus};
  if (item.kind === 'helmet') return {hp: HELMET[item.tier].hp + 6 * plus,...bonus};
  return {dmg: RING[item.tier].dmg + .015 * plus,...bonus};
}
export function statText(item) {
  const s = itemStats(item),extra=s.crit?` · CRI +${Math.round(s.crit*100)}%`:'';
  if (item.kind === 'weapon') return `พลังโจมตี ×${s.power.toFixed(2)}${extra}`;
  if (item.kind === 'armor') return `HP +${s.hp} · ลดดาเมจ ${Math.round(s.guard * 100)}%${extra}`;
  if (item.kind === 'helmet') return `HP +${s.hp}${extra}`;
  return `ดาเมจ +${Math.round(s.dmg * 100)}%${extra}`;
}
