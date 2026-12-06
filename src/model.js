import {ELEMENTS,elementMultiplier,monsterElement,normalizeElement,rollWeaponElement,stageElement} from './elements.js';
import {SKILL_TARGETING} from './skill-targeting.js';
import {FIELD_CONTENT} from './field-content.js';
import {FIELD_POINTS} from './field-points.js';
import {ACTION_RADIUS,EVENT_RADIUS,enterFieldActivities,fieldMarks,interactActivity,stepFieldActivities,fieldCombatKill} from './field-events.js';
import {startGather,stepGather,cancelGather} from './gather.js';
import {ELEMENT_STONE_CHANCE,ELEMENT_STONES_FROM,FORGE_MATERIALS,MATERIALS,RECIPES,elementChangeCost} from './materials.js';
import {outdoorBossFor,outdoorBossClaim,CROWN_BOSS_MARK} from './outdoor-bosses.js';
import {advanceCaravan,caravanMark,caravanAmbush,resetCaravanEscort,moveCaravanEscort} from './meadow-caravan.js';
import {VALLEY_TOWERS,VALLEY_TORCHES,VALLEY_AMBER_EVENT} from './bone-valley.js';
import {frontierVendor} from './frontier.js';
import {MEADOW_RESPAWN_SECONDS,MEADOW_DISCOVERIES} from './meadow.js';
import {FOREST_LANDMARKS, FOREST_SPRING_COOLDOWN, nearbyOutdoorGate,outdoorGates, outdoorRegion, OUTDOOR_REGIONS} from './twilight.js';
import {restoreQuestStep} from './quests.js';
import {LEGACY_QUESTS} from './quest-data.js';
import {restoreQuests, updateQuests, readyQuest, turnInQuest, acceptQuest, questXp, reconcileClaims, journalQuests, refreshDaily, mapCompletion} from './quest-engine.js';
import {EXTRA_CLASSES,EXTRA_SKILLS,EXTRA_CD} from './extra-classes.js';
import {extraBasic,castExtra} from './class-combat.js';
import{GATE_RETURN,HOME_START,TOWN_SPAWN,constrainTown,stepTown}from'./safe-town.js';
import {isInArena,ARENA_POLYGON,constrainToArena,enemySpawn} from './arena.js';
import {outdoorLayout} from './world.js';
import {constrainLuminaWater} from './lumina-terrain.js';
import {ARMOR,SLOTS,BAG_MAX,MAX_PLUS,GOLD_DROP,rollDrop,rollOutdoorBossGear,canEquip,itemName,itemStats,itemCrit,sellPrice,enhanceCost} from './loot.js';
import {directionFor} from './sprite-layout.js';
import {TIERS} from './weapons.js';
import {cleanLook} from './hero-look.js';
import {PETS,petDef,petStats,petUpgradeCost,MAX_PET_LV,PET_HIT_CD,PET_PRICE,PITY,eggPrice,dupeRefund,rollEgg} from './pets.js';
import {RAID_TIME,RAID_EGGS,RAID_STONES,raidWindow,raidOpen,rollRankGear,raidGearChance,RAID_MIN_SHARE,raidBossFor,RAID_ROOM_MIN_DAMAGE} from './raid.js';
import {SUPPLIES,BUFFS,SHOP_REFRESH,ENHANCE_RATE,DROP_FROM,rollStock,shopTier,supplyPrice,refreshPrice} from './shop.js';

export const CLASSES=[
{id:'knight',icon:'⚔',name:'นักดาบ',en:'SWORDMASTER',desc:'ฟันกวาดฝูงระยะใกล้ แรงที่สุด อาวุธระดับ Epic ปล่อยคลื่นดาบทะลุ',tag:'ดาบ · ประชิด · โจมตีหนัก'},
{id:'mage',icon:'✧',name:'นักเวท',en:'SORCERER',desc:'ระเบิดเวทรอบตัวพื้นที่กว้าง อาวุธระดับสูงระเบิดซ้ำและลามสายฟ้า',tag:'คทา · เวท · โจมตีพื้นที่'},
{id:'gunner',icon:'⌖',name:'มือปืน',en:'GUNNER',desc:'ยิงรัวจากระยะไกล อาวุธระดับสูงยิงหลายนัด ทะลุ และระเบิด',tag:'ปืน · ระยะไกล · ต่อเนื่อง'},...EXTRA_CLASSES];
// Classes removed from the prototype map to their closest replacement for saved profiles.
const LEGACY_JOBS={ranger:'gunner'};
export function normalizeJob(job){job=LEGACY_JOBS[job]||job;return CLASSES.some(c=>c.id===job)?job:'novice';}

export const SKILLS=[...EXTRA_SKILLS,
{id:'fire',kind:'active',icon:'☀',name:'วงแหวนเพลิง',desc:'ลูกไฟหมุนรอบตัว เผาศัตรูที่เข้าประชิด',tag:'ระยะใกล้ · ต่อเนื่อง'},
{id:'ice',kind:'active',icon:'❄',name:'หอกเหมันต์',desc:'ยิงหอกทะลุฝูง พร้อมแช่แข็งให้เดินช้าลง',tag:'ระยะไกล · ควบคุม'},
{id:'spark',kind:'active',icon:'ϟ',name:'สายฟ้าลูกโซ่',desc:'ฟ้าผ่ากระโดดใส่ศัตรูหลายตัว · เรียนแล้วเพิ่มโอกาสคริติคอล 3% ต่อระดับ',tag:'หลายเป้าหมาย · ระเบิดพลัง'},
{id:'gust',kind:'active',icon:'◎',name:'คลื่นวายุ',desc:'ปล่อยวงลมผลักศัตรู เปิดทางให้หนี',tag:'พื้นที่ · ผลักถอย'},
{id:'area',kind:'passive',icon:'✥',name:'หัวใจยักษ์',desc:'เพิ่มระยะโจมตีและพื้นที่สกิล 20%',tag:'เสริมพลัง · สูตรวงแหวนเพลิง'},
{id:'haste',kind:'passive',icon:'»',name:'จังหวะสายลม',desc:'โจมตีและใช้สกิลถี่ขึ้น 15%',tag:'เสริมพลัง · สูตรหอกเหมันต์'},
// Class skills: offered only after awakening into that class.
{id:'whirl',job:'knight',kind:'active',icon:'🌀',name:'พายุดาบหมุน',desc:'หมุนตัวฟันรอบทิศ ทำดาเมจต่อเนื่องกับทุกตัวที่อยู่ใกล้',tag:'นักดาบ · รอบตัว · ต่อเนื่อง'},
{id:'wave',job:'knight',kind:'active',icon:'☾',name:'คลื่นดาบจันทร์เสี้ยว',desc:'ปล่อยคลื่นดาบทะลุฝูงเป็นรูปพัด เลเวลสูงยิ่งหลายสาย',tag:'นักดาบ · ทะลุ · ระยะกลาง'},
{id:'judgement',job:'knight',kind:'active',icon:'⚚',name:'ดาบพิพากษา',desc:'ดาบแสงตกจากฟ้าใส่ศัตรูหลายตัว ระเบิดรอบจุดตก',tag:'นักดาบ · หลายเป้าหมาย · แรงมาก'},
{id:'meteor',job:'mage',kind:'active',icon:'☄',name:'อุกกาบาต',desc:'เรียกอุกกาบาตตกใส่ฝูงหลังวงเตือนสั้น ๆ ดาเมจสูงเป็นวงกว้าง',tag:'นักเวท · พื้นที่ · ระเบิด'},
{id:'vortex',job:'mage',kind:'active',icon:'◉',name:'หลุมดำอาร์เคน',desc:'เปิดหลุมดำดูดศัตรูเข้ากลางและกัดกร่อนต่อเนื่อง',tag:'นักเวท · ควบคุม · ต่อเนื่อง'},
{id:'nova',job:'mage',kind:'active',icon:'✺',name:'โนวาดวงดาว',desc:'ปล่อยวงแสงขยายรอบตัว ทำดาเมจทุกตัวในวง',tag:'นักเวท · รอบตัว · ทันที'},
{id:'scatter',job:'gunner',kind:'active',icon:'⁂',name:'กระสุนกระจาย',desc:'ยิงลูกปรายเป็นรูปพัดใส่ศัตรูข้างหน้า ยิ่งใกล้ยิ่งโดนหลายนัด',tag:'มือปืน · ระยะใกล้ · หลายนัด'},
{id:'grenade',job:'gunner',kind:'active',icon:'✹',name:'ระเบิดมือ',desc:'ขว้างระเบิดใส่กลุ่มศัตรู ระเบิดเป็นวงกว้าง',tag:'มือปืน · พื้นที่ · ระเบิด'},
{id:'drone',job:'gunner',kind:'active',icon:'⛭',name:'โดรนป้อมปืน',desc:'โดรนลอยตามตัวยิงศัตรูใกล้สุดเอง Lv.3 ได้โดรนตัวที่สอง',tag:'มือปืน · อัตโนมัติ · ต่อเนื่อง'},
// More class skills, unlocked by hero level.
{id:'charge',job:'knight',kind:'active',icon:'➶',name:'พุ่งทะลวง',desc:'พุ่งฟันเป็นแนวตรงทะลุทุกตัวที่ขวางทาง',tag:'นักดาบ · แนวตรง · ทะลุ'},
{id:'quake',job:'knight',kind:'active',icon:'⛰',name:'ปฐพีแยก',desc:'กระแทกพื้นรอบตัว ศัตรูโดนดาเมจและเดินช้าลง',tag:'นักดาบ · รอบตัว · ควบคุม'},
{id:'bladerain',job:'knight',kind:'active',icon:'⚔',name:'ฝนดาบ',desc:'ดาบแสงจำนวนมากตกกระจายรอบตัว',tag:'นักดาบ · พื้นที่กว้าง'},
{id:'ironwill',job:'knight',kind:'passive',icon:'⛨',name:'ใจเหล็ก',desc:'ลดดาเมจที่ได้รับ +4% ต่อเลเวล',tag:'นักดาบ · ติดตัว'},
{id:'bloodlust',job:'knight',kind:'passive',icon:'♨',name:'ดาบกระหายเลือด',desc:'ฟื้น HP 0.4% ต่อเลเวล ทุกครั้งที่ล้มศัตรู',tag:'นักดาบ · ติดตัว'},
{id:'blizzard2',job:'mage',kind:'active',icon:'❅',name:'พายุหิมะ',desc:'เรียกพายุหิมะกลางฝูง กัดกร่อนและแช่แข็งต่อเนื่อง',tag:'นักเวท · พื้นที่ · ควบคุม'},
{id:'thunder',job:'mage',kind:'active',icon:'⚡',name:'สายฟ้าฟาด',desc:'ฟ้าผ่าลงศัตรูหลายตัวพร้อมกัน',tag:'นักเวท · หลายเป้าหมาย'},
{id:'beam',job:'mage',kind:'active',icon:'✦',name:'ลำแสงอาร์เคน',desc:'ยิงลำแสงยาวทะลุทุกตัวในแนว',tag:'นักเวท · แนวตรง · ทะลุ'},
{id:'manaflow',job:'mage',kind:'passive',icon:'♒',name:'กระแสมานา',desc:'ร่ายสกิลถี่ขึ้น 6% ต่อเลเวล',tag:'นักเวท · ติดตัว'},
{id:'arcanemind',job:'mage',kind:'passive',icon:'✧',name:'ปัญญาอาร์เคน',desc:'ดาเมจสกิล +8% ต่อเลเวล',tag:'นักเวท · ติดตัว'},
{id:'rocket',job:'gunner',kind:'active',icon:'➹',name:'จรวดระเบิด',desc:'ยิงจรวดพุ่งไปข้างหน้า ระเบิดเป็นวงเมื่อโดนเป้า',tag:'มือปืน · ระเบิด'},
{id:'mine',job:'gunner',kind:'active',icon:'✲',name:'ทุ่นระเบิด',desc:'วางทุ่นระเบิดรอบตัว ระเบิดเมื่อศัตรูเหยียบ',tag:'มือปืน · กับดัก'},
{id:'barrage',job:'gunner',kind:'active',icon:'☄',name:'ฝนกระสุน',desc:'ยิงกระสุนถล่มพื้นที่เป้าหมายรัว ๆ',tag:'มือปืน · พื้นที่'},
{id:'deadeye',job:'gunner',kind:'passive',icon:'◎',name:'ตาเหยี่ยว',desc:'โอกาสคริติคอล (ดาเมจ ×2) +5% ต่อเลเวล',tag:'มือปืน · ติดตัว'},
{id:'quickdraw',job:'gunner',kind:'passive',icon:'»',name:'มือไว',desc:'โจมตีปกติเร็วขึ้น 8% ต่อเลเวล',tag:'มือปืน · ติดตัว'},
// Ascended skills give late-game heroes a new use for saved skill points.
{id:'heavensword',job:'knight',kind:'active',icon:'⚜',name:'ดาบพิพากษาสวรรค์',desc:'ดาบเทพฟาดเป้าหมายและระเบิดรอบจุดกระแทก ดาเมจเพิ่มทุกระดับ',tag:'ขั้นเทพ · ระเบิดศักดิ์สิทธิ์'},
{id:'dragonstorm',job:'knight',kind:'active',icon:'🐉',name:'พายุมังกรดาบ',desc:'พายุดาบติดตามตัว กวาดศัตรูรอบตัวต่อเนื่อง 3 วินาที',tag:'ขั้นเทพ · รอบตัว · ต่อเนื่อง'},
{id:'worldsplitter',job:'knight',kind:'active',icon:'✴',name:'ผ่าโลกนิรันดร์',desc:'ฟันคลื่นดาบยักษ์ทะลุศัตรูในแนวและผลักศัตรูรอบตัว',tag:'ขั้นเทพ · แนวตรง · ทะลุ'},
{id:'starfall',job:'mage',kind:'active',icon:'🌠',name:'ดาราถล่มโลก',desc:'ดาวตกสามระลอกถล่มบริเวณเป้าหมาย ระเบิดกว้างและรุนแรง',tag:'ขั้นเทพ · พื้นที่ · หลายระลอก'},
{id:'singularity',job:'mage',kind:'active',icon:'🌌',name:'หลุมดำจักรวาล',desc:'เรียกหลุมดำดูดศัตรูและทำดาเมจต่อเนื่อง 4 วินาที',tag:'ขั้นเทพ · ดึงดูด · ต่อเนื่อง'},
{id:'divinenova',job:'mage',kind:'active',icon:'☀',name:'มหาโนวาสุริยัน',desc:'ระเบิดแสงรอบตัวสองระลอก เผาศัตรูเป็นวงกว้าง',tag:'ขั้นเทพ · รอบตัว · สองระลอก'},
{id:'orbital',job:'gunner',kind:'active',icon:'🛰',name:'ปืนใหญ่ดาวเทียม',desc:'ยิงลำแสงจากวงโคจรใส่จุดเป้าหมายสามระลอก',tag:'ขั้นเทพ · พื้นที่ · ระดมยิง'},
{id:'annihilation',job:'gunner',kind:'active',icon:'🚀',name:'ขีปนาวุธล้างสนาม',desc:'ปล่อยจรวดหลายลูกพุ่งเข้าหาศัตรู ระเบิดสร้างดาเมจเป็นวง',tag:'ขั้นเทพ · จรวด · ระเบิด'},
{id:'railgun',job:'gunner',kind:'active',icon:'⌁',name:'เรลกันนิรันดร์',desc:'ยิงลำแสงพลังงานสองแนวทะลุฝูงศัตรู',tag:'ขั้นเทพ · แนวตรง · ทะลุ'},
{id:'ascension',kind:'passive',icon:'✵',name:'พลังจุติ',desc:'ดาเมจทุกอย่าง +5% และ HP สูงสุด +25 ต่อระดับ ใช้แต้มที่สะสมต่อยอดได้ถึง 30 ระดับ',tag:'Lv.70 · ทุกอาชีพ · ติดตัว'},
// Lv.100 awakening passives (v0.30): one makes the hero tankier, the other hit harder.
{id:'titanbody',kind:'passive',icon:'🛡',name:'กายาไททัน',desc:'HP สูงสุด +6% และรับดาเมจลดลง 2.5% ต่อระดับ',tag:'Lv.100 · ทุกอาชีพ · ติดตัว · ถึก'},
{id:'warlord',kind:'passive',icon:'⚔',name:'จิตวิญญาณจอมทัพ',desc:'ดาเมจทุกอย่าง +6% ต่อระดับ ทั้งตีปกติและสกิล',tag:'Lv.100 · ทุกอาชีพ · ติดตัว · ตีแรง'},
// Shared long-run passives (formerly endless boost cards).
{id:'might',kind:'passive',icon:'✊',name:'พลังไร้ขีดจำกัด',desc:'ดาเมจทุกอย่าง +10% ต่อเลเวล',tag:'ทุกอาชีพ · ติดตัว'},
{id:'vigor',kind:'passive',icon:'♥',name:'หัวใจคริสตัล',desc:'HP สูงสุด +15 ต่อเลเวล',tag:'ทุกอาชีพ · ติดตัว'}];
// Max level and the hero level each skill needs before it can be learnt.
const SKILL_META={fire:[3,1],ice:[3,1],spark:[3,3],gust:[3,5],area:[3,4],haste:[3,6],
  whirl:[5,10],wave:[5,10],judgement:[5,12],charge:[5,15],quake:[5,20],bladerain:[5,30],ironwill:[5,14],bloodlust:[5,25],
  meteor:[5,10],vortex:[5,10],nova:[5,12],blizzard2:[5,15],thunder:[5,20],beam:[5,30],manaflow:[5,14],arcanemind:[5,25],
  scatter:[5,10],grenade:[5,10],drone:[5,12],rocket:[5,15],mine:[5,20],barrage:[5,30],deadeye:[5,14],quickdraw:[5,25],
  heavensword:[10,70],dragonstorm:[10,75],worldsplitter:[10,80],starfall:[10,70],singularity:[10,75],divinenova:[10,80],orbital:[10,70],annihilation:[10,75],railgun:[10,80],ascension:[30,70],titanbody:[10,100],warlord:[10,100],
  might:[20,8],vigor:[20,8]};
for(const s of SKILLS){const [max,req]=SKILL_META[s.id]||[s.max,s.req];Object.assign(s,{max,req},SKILL_TARGETING[s.id]);}
export const BOOSTS=[];
// Saves from before v0.30 had 6 worlds with Hard mode at difficulty 60+k. Normal stages 61-150 now
// cover that range, so Hard progress moves onto them and Hard reopens after stage 150.
export function migrateHard(r){
  const old=r.cleared?.hard|0;
  if(old>0)r.cleared.normal=Math.min(LEGACY_STAGE_LIMIT,Math.max(r.cleared.normal|0,60+old));
  if(r.cleared)r.cleared.hard=0;
  for(const k of Object.keys(r.stars||{}))if(k[0]==='h'){const n=60+Number(k.slice(1));if(n<=LEGACY_STAGE_LIMIT)r.stars['n'+n]=Math.max(r.stars['n'+n]||0,r.stars[k]);delete r.stars[k];}
  if(r.hard){r.hard=false;r.stage=Math.min(LEGACY_STAGE_LIMIT,(r.stage|0)+60);}
}
// Each cast skill has its own cooldown (multiples of the 1.4s base). A longer cooldown hits
// proportionally harder per cast, so damage per second stays the same. fire/drone run constantly.
export const SKILL_CD={...EXTRA_CD,ice:1,spark:1,gust:1.4,whirl:2,wave:1,judgement:1.8,meteor:2.2,vortex:2.4,nova:1.6,scatter:1,grenade:1.6,
  charge:1.4,quake:1.8,bladerain:2,blizzard2:2.4,thunder:1.6,beam:1.4,rocket:1.2,mine:2.6,barrage:2,heavensword:5,dragonstorm:5,worldsplitter:6,starfall:5,singularity:6,divinenova:6,orbital:5,annihilation:5,railgun:6};
export const BASE_CD=2.2;
export const ATTACK_RANGE=Object.freeze({novice:70,knight:70,assassin:60,drunkard:75,cleric:260,mage:320,archer:400,gunner:380});
// Mana (v0.31): every cast skill costs MP, so AUTO can no longer chain every slot forever.
// Cost grows with the skill's cooldown weight and the hero's level; the pool and its regen grow
// with level and class. Regen covers roughly half of what a full bar of slots would spend, so a
// fight drains the pool and the slot order decides what gets cast first.
const MANA_CLASS={mage:1.35,cleric:1.25,archer:1.05,gunner:1,assassin:.9,knight:.85,drunkard:.85};
export const MANA_REGEN=.05,MANA_IDLE_REGEN=3,MANA_ENGAGE=560;
export function maxMana(job,level=1,skills={}){return Math.round((60+6*level)*(MANA_CLASS[job]??1)*(1+.05*(skills.arcanemind||0)+.04*(skills.blessedmind||0)));}
export function skillManaCost(id,level=1){return SKILL_CD[id]?Math.round(SKILL_CD[id]*(5+.15*level)):0;}
// Seconds between skills that come off cooldown together (a fresh load, or AUTO switched on).
export const SKILL_STAGGER=.6;
export function maxLevel(skill){return skill.max;}
// Equipped active skills cast in combat; passives always apply.
// At most 6 equipped skills: 4 from the class change, a 5th at Lv.40 and the 6th at Lv.70.
export const MAX_SLOTS=6;
export function activeSlots(job,level=1){return job==='novice'?2:level>=70?6:level>=40?5:4;}
export function respecCost(level){return Math.round(30*level*level/5+50);}
// Hero names: two syllables, re-rollable on the class screen.
const NAME_HEAD=['ไค','ริว','เอล','ซาร์','ลูน','คิระ','มิ','โนวา','เรน','ทิล','อาร์','ซีน','เวล','ฟิน','ไอ','โร'];
const NAME_TAIL=['มอส','เรีย','ดิน','ลอส','นา','ไวน์','ริค','เซล','ธอร์','ลี','กา','รัน','ซ่า','โม'];
export function randomHeroName(rng=Math.random){return NAME_HEAD[Math.floor(rng()*NAME_HEAD.length)]+NAME_TAIL[Math.floor(rng()*NAME_TAIL.length)];}
export function cleanHeroName(name){return String(name||'').replace(/[<>&"'`]/g,'').replace(/\s+/g,' ').trim().slice(0,12);}
export const AUTO_BUILDS = [
  {id:'crit',name:'คริติคอล',detail:'เพิ่มโอกาสโจมตีติดคริ',skills:['deadeye','eagleeye','killerinstinct','spark']},
  {id:'rapid',name:'ตีรัว',detail:'เพิ่มความเร็วโจมตีและร่ายสกิล',skills:['haste','quickdraw','manaflow']},
  {id:'power',name:'ดาเมจหนัก',detail:'เพิ่มพลังต่อการโจมตี',skills:['might','warlord','ascension','arcanemind','blessedmind','bowmastery','liquidcourage']}
];
export const RIFT_TIME = 90;
export const FIELD_MARKS = [
  {id:'rune',x:270,y:-176,label:'ปลุกเสารูน'},
  {id:'chest',x:320,y:250,label:'เปิดหีบซ่อน'}
];
const FIELD_MARK_RANGE=95;
export const RIFT_RULES = {rush:'ศัตรูวิ่งเร็วขึ้น', meteors:'อุกกาบาตตกเป็นระยะ'};
const RIFT_WAVES = [['slime','runner','bramble','slime'],
  ['runner','archer','slime','bramble','runner','archer'],
  ['brute','runner','emberbat','slime','frostmite','runner','archer','bramble']];
const enemyPressure = level => 1 + 2 * ((level - 1) / (MAX_LEVEL - 1)) ** 2;
export const MAGNET_COOLDOWN=60;
// From stage MAGNET_LIMIT_FROM the magnet runs on charges: reaching that stage gives MAGNET_START,
// every later new stage adds MAGNET_GRANT, unused charges carry over, and uses are MAGNET_GAP seconds apart.
export const MAGNET_LIMIT_FROM=4,MAGNET_START=10,MAGNET_GRANT=1,MAGNET_GAP=3;
// ---- Balance (v0.17). Levels need steadily more EXP; enemies, their hits and their gold grow
// geometrically per stage, so progress eventually walls until gear is bought, found or enhanced.
export function xpNeed(level){
  const previous = 3 * Math.round(4 + 4 * level + .35 * level * level);
  return Math.round(previous * (2 + Math.min(1, (level - 1) / 40)));
}
// ---- World map (v0.19): 6 worlds × 10 stages. Each stage asks for a kill quota, then a guardian:
// an elite, a mini-boss on stage 5 and the world boss on stage 10. Losing sends the hero back to farm
// the last cleared stage; clearing all 60 opens Hard mode, which continues the difficulty curve.
export const ALLY_HIT_CD=.45,ALLY_ASSIST=1.6,ALLY_REACH=320;
// Party bonus per party member hunting the same field with you (at most 3 others).
export const PARTY_XP_BONUS=.15,PARTY_DROP_BONUS=.1;
const LEGACY_STAGE_LIMIT=150;
export const WORLDS=16,STAGES_PER_WORLD=10,LAST_STAGE=WORLDS*STAGES_PER_WORLD,FARM_RETRY=120;
// Hero level cap (v0.30).
export const MAX_LEVEL=150;
export const WORLD_NAMES=['ป่าพงไพร','ภูเขาไฟคำราม','ธารน้ำแข็ง','วิหารทองคำ','ดินแดนจันทรา','ถ้ำคริสตัล',
  'ทะเลทรายสุริยา','หนองน้ำพิษ','เกาะลอยฟ้า','ใต้มหาสมุทร','แดนขนมหวาน','นครจักรกล','ปราสาทแวมไพร์','สวนซากุระวิญญาณ','ห้วงจักรวาล','ป้อมคริสตัลสุริยุปราคา'];
export const STAGE_HP=1.16,STAGE_HIT=1.075,STAGE_GOLD=1.06;
// Worlds 7-15 (stages 61-150) grow far more gently than worlds 1-6: at x1.16 per stage a stage-150
// slime would have ~1e11 HP, beyond any Lv.150 build. After stage 60 each curve switches to its LATE rate.
export const LATE_FROM=60,LATE_HP=1.035,LATE_HIT=1.025,LATE_GOLD=1.03,LATE_REC=1.028;
export function stageScale(early,late,eff){return early**(Math.min(eff,LATE_FROM)-1)*late**Math.max(0,eff-LATE_FROM);}
export function stageInfo(stage){const world=Math.ceil(stage/STAGES_PER_WORLD),sub=(stage-1)%STAGES_PER_WORLD+1;return {world,sub,guardian:sub===10?'boss':sub===5?'mini':'elite',label:`${world}-${sub}`};}
// Tougher monsters (v0.31): from level/stage 4 a normal monster takes several hits instead of one.
// Toughness ramps from x1.3 at 4 to x2.5 from 14; past 60 HP already grows with the hero's level
// (enemyPressure), so nothing is added there. Fields use each monster spot's level; the stage map
// uses its stage, with fewer spawns and a smaller kill quota. Each kill pays more EXP and gold
// (x1.75 at full) on the stage map, while field spots keep their hand-tuned EXP; normal monsters
// hit harder everywhere (x1.3 at full).
export const MOB_TOUGH=2.5,MOB_TOUGH_FROM=1.3,MOB_SPAWN_GAP=1.8,FIELD_CAP=45,QUOTA_SCALE=.6;
export function mobToughness(stage,hard=false){if(hard||stage>LATE_FROM)return 1;if(stage<=3)return 1;return MOB_TOUGH_FROM+(MOB_TOUGH-MOB_TOUGH_FROM)*Math.min(1,(stage-4)/10);}
export const mobReward=tough=>1+((tough||1)-1)*.5,mobHit=tough=>1+((tough||1)-1)*.2;
export function stageQuota(stage,hard=false){return (!hard&&[14,20,26][stage-1])||Math.round((40+5*stageInfo(stage).sub)*QUOTA_SCALE);}
export function parTime(stage){return 70+10*stageInfo(stage).sub;}
export function effStage(stage,hard){return stage+(hard?LEGACY_STAGE_LIMIT:0);}
// The combat power a stage expects; compared against Run#combatPower() in the UI.
// Each world has its own monster mix: [type, weight, first sub-stage it appears in].
export const WORLD_ROSTER=[
  [['slime',10,1],['runner',4,2],['bramble',3,1],['brute',3,3],['archer',3,4],['bomber',2,6]],
  [['slime',6,1],['bomber',5,1],['imp',4,2],['emberbat',4,1],['runner',3,3],['brute',2,5],['archer',2,6]],
  [['slime',6,1],['brute',5,1],['runner',4,2],['frostmite',4,1],['spitter',3,4],['archer',2,6]],
  [['slime',5,1],['spitter',5,1],['brute',3,2],['archer',3,3],['bomber',2,5],['runner',2,6]],
  [['imp',5,1],['runner',5,1],['spitter',3,2],['slime',3,3],['brute',3,5],['bomber',2,6]],
  [['slime',4,1],['brute',4,1],['spitter',4,2],['runner',3,2],['archer',3,3],['bomber',3,4],['imp',3,5]],
  // 7 desert: scorpions, cactus bombs, mummy casters
  [['slime',5,1],['brute',4,1],['bomber',4,2],['archer',3,3],['runner',3,4],['spitter',2,6]],
  // 8 swamp: frogs, snapping flowers
  [['runner',6,1],['spitter',5,1],['slime',4,2],['brute',3,3],['imp',3,5],['bomber',2,6]],
  // 9 sky islands: birdlings, storm clouds
  [['imp',6,1],['bomber',5,1],['runner',4,2],['slime',3,3],['archer',3,4],['brute',2,6]],
  // 10 deep sea: jellyfish, crabs, puffers
  [['imp',5,1],['brute',5,1],['bomber',4,2],['slime',4,3],['spitter',3,4],['runner',2,6]],
  // 11 candy land: gummy bears, cupcakes, lollipop turrets
  [['brute',5,1],['bomber',5,1],['slime',5,2],['spitter',3,3],['runner',3,4],['imp',2,6]],
  // 12 clockwork city: robots, gear drones, cannon bots
  [['brute',5,1],['imp',5,1],['spitter',4,2],['runner',3,3],['bomber',3,4],['archer',2,6]],
  // 13 vampire castle: bats, pumpkins, skeleton knights
  [['runner',6,1],['bomber',5,1],['brute',4,2],['archer',3,3],['imp',3,4],['slime',2,6]],
  // 14 sakura spirits: tanuki, lanterns, oni
  [['runner',5,1],['bomber',5,1],['brute',4,2],['slime',3,3],['archer',3,4],['spitter',3,6]],
  // 15 cosmic void: star sprites, mini planets, UFOs
  [['imp',6,1],['bomber',5,1],['spitter',5,2],['brute',4,3],['runner',3,4],['slime',3,5],['archer',3,6]],
  // 16 eclipse fortress: early sentries, then summoners and explosive patrols.
  [['runner',5,1],['archer',4,1],['brute',4,2],['spitter',3,3],['imp',3,5],['bomber',2,7]]
];
// A world boss that is not down this many seconds after it appears goes berserk.
export const WORLD_BOSS_HP=7500,BERSERK_AT=45;
// World-final guardians (normal 4-10, 5-10, 6-10) grow 4.4x HP per world while heroes gain ~1.2x,
// so each gets its own profile aiming at a ~40-90s solo fight with that world's gear.
export const FINAL_BALANCE={
  40:{hp:.35,damage:.6,berserkAt:90,berserkDamage:1.4,pace:1.2,warning:1.15},
  50:{hp:.15,damage:.42,berserkAt:100,berserkDamage:1.4,pace:1.2,warning:1.15},
  60:{hp:.032,damage:.3,berserkAt:110,berserkDamage:1.4,pace:1.25,warning:1.2}
};
// Worlds 7-15 finals keep the 6-10 profile: on the gentle late curve they grow at the heroes' pace.
export function guardianBalance(stage,hard=false,mode='challenge'){return !hard&&mode!=='raid'&&(FINAL_BALANCE[stage]||(stage>60&&stage%STAGES_PER_WORLD===0?FINAL_BALANCE[60]:null))||{hp:1,damage:1,berserkAt:BERSERK_AT,berserkDamage:2,pace:1,warning:1};}
export function recommendedPower(stage,hard=false){return Math.round(REC_BASE*stageScale(REC_GROWTH,LATE_REC,effStage(stage,hard)));}
export const REC_BASE=130,REC_GROWTH=1.11;
export const POTION_AT=.35,POTION_HEAL=.5,POTION_COOLDOWN=6;
export const GEM_BASE={slime:1,runner:1,archer:2,elite:10,boss:30,brute:3,bomber:1,imp:1,spitter:2,bramble:1,emberbat:2,frostmite:2};
export function evolutions(skills){return {inferno:skills.fire===3&&skills.area>=2,blizzard:skills.ice===3&&skills.haste>=2};}

const SPEED=145,ACCEL=28;
const DODGE_SPEED=680,DODGE_TIME=.22,DODGE_COOLDOWN=3.2;
const DODGE_DIRECTIONS={n:[0,-1],ne:[1,-1],e:[1,0],se:[1,1],s:[0,1],sw:[-1,1],w:[-1,0],nw:[-1,-1]};
const SKILL_POSE={whirl:'spin',wave:'slash',judgement:'raise',meteor:'raise',vortex:'thrust',nova:'raise',scatter:'recoil',grenade:'throw',drone:'raise',ice:'thrust',spark:'raise',gust:'spin',charge:'thrust',quake:'slash',bladerain:'raise',blizzard2:'raise',thunder:'raise',beam:'thrust',rocket:'recoil',mine:'throw',barrage:'recoil',heavensword:'raise',dragonstorm:'spin',worldsplitter:'slash',starfall:'raise',singularity:'raise',divinenova:'raise',orbital:'raise',annihilation:'recoil',railgun:'recoil'};
const MODS=['swift','shield','burst','giant'];

export class Run{
constructor(rng=Math.random,profile=null){
  this.rng=rng;this.job=normalizeJob(profile?.job);this.mp=maxMana(this.job,1);this.appearance=profile?.appearance==='b'?'b':'a';this.look=cleanLook(profile?.look,this.appearance);
  this.facing=1;this.direction='se';this.moving=false;this.motionDistance=0;this.vel={x:0,y:0};this.dodgeUntil=0;this.dodgeReadyAt=0;this.dodgeVector={x:0,y:0};this.counterUntil=0;
  this.questStep=0;this.quests=restoreQuests();this.materials={};this.gatherAt={};this.fieldActivities={};this.gathering=null;this.questTitle=null;this.meadowKills=0;this.forestKills=0;this.valleyKills=0;this.forestSpringAt=0;this.outdoorRegion='meadow';this.visitedOutdoor=[];this.returnToVillageOnDefeat=false;this.inTown=false;this.townBack=null;this.townPosition=null;this.townGoal=null;this.townTime=0;this.t=0;this.maxHp=100;this.p={x:0,y:0,hp:100,inv:0};this.enemies=[];this.gems=[];this.shots=[];this.effects=[];this.events=[];this.cues=[];this.zones=[];this.delayed=[];
  this.targetId=null;this.chase=false;this.queuedSkill=null;
  this.skills={};this.level=1;this.xp=0;this.need=xpNeed(1);this.kills=0;this.state='playing';this.spawn=0;this.attack=0;this.swing=0;this.aim=0;this.cooldowns={};this.castGlow={};this.mp=60;this.manaShort=null;this.droneClock=0;this.nextId=0;this.slots=[];this.skillPoints=0;this.autoBuild=null;
  this.stage=1;this.hard=false;this.cleared={normal:0,hard:0};this.stars={};this.mode='challenge';this.stageKills=0;this.quota=stageQuota(1);this.farmClock=0;this.riftClock=65;this.riftOffer=null;this.rift=null;this.riftReward=null;this.fieldClaims={};this.autoChallenge=true;this.stageFailed=false;this.stageStart=0;this.bossSpawned=false;this.eliteSpawned=false;this.bossesDefeated=0;
  this.potionAt=POTION_AT;this.showEquippedHelmet=true;this.weaponTier=0;this.weaponPlus=0;this.armorTier=0;this.guard=0;this.ringBonus=0;this.gearCrit=0;this.bag=[];this.equipped={weapon:null,armor:null,helmet:null,ring:null};this.nextItemId=1;this.marketApplied=[];this.gold=0;this.paidGrants=[];this.goldEarned=0;this.coins=[];this.pose=null;this.supplies={potion:0,luck:0,guard:0,egg:0};this.buffs={xp:0,gold:0};this.potionClock=0;this.shopStock=[];this.shopClock=0;this.loot=[];this.magnetClock=0;this.magnetCharges=0;this.magnetGranted={normal:0,hard:0};this.raid=null;this.raidJoined=-1;this.allies=[];this.allyCd={};this.clock=()=>Date.now();this.pets=[];this.petLv={};this.petId=null;this.petPity=0;this.petPos=null;this.holdPicks=false;this.awaitingClass=false;this.reviveOnDefeat=false;this.retreats=0;this.xpEarned=0;this.name=cleanHeroName(profile?.name)||'TILMO';
  this.firstMoved=false;this.firstKill=false;this.evolved={};
  this.emit('run_start');for(let i=0;i<4;i++)this.addEnemy('slime',130+i*25,i*Math.PI/2);
}
emit(type,data={}){this.events.push({type,t:Math.round(this.t*100)/100,...data});}
// Sound cues for the renderer to play; the model stays silent and testable.
cue(name,arg){if(this.cues.length<48)this.cues.push(arg?{name,arg}:{name});}
weaponPower(){return this.job==='novice'?1:TIERS[this.weaponTier].power*(1+.08*this.weaponPlus);}
attackElement(){return normalizeElement(this.gearItem('weapon')?.element);}
power(){return this.weaponPower()*(1+.08*(this.skills.bowmastery||0))*(1+.08*(this.skills.liquidcourage||0))*(1+.1*(this.skills.might||0))*(1+this.ringBonus)*(1+.05*(this.skills.ascension||0))*(1+.06*(this.skills.warlord||0));}
// Skills scale with half the weapon's growth so the weapon stays the main upgrade.
skillPower(){const weapon=this.weaponPower();return (1+(weapon-1)*.5)*(1+.1*(this.skills.might||0))*(1+this.ringBonus)*(1+.08*(this.skills.arcanemind||0))*(1+.07*(this.skills.blessedmind||0))*(1+.05*(this.skills.ascension||0))*(1+.06*(this.skills.warlord||0));}
// One number for the UI: offence (gear, passives, skill levels) times the square root of toughness.
critChance(){
  const total=(this.gearCrit||0)+.03*(this.skills.spark||0)+.05*(this.skills.deadeye||0)+.03*(this.skills.eagleeye||0);
  if(this.job==='assassin'){
    const chance=Math.round((total+.13*(this.skills.killerinstinct||0))*10000)/10000;
    return Math.min(1,Math.max(0,chance));
  }
  return Math.min(.6,Math.max(0,total));
}
combatPower(){const levels=Object.values(this.skills).reduce((a,b)=>a+b,0),offence=this.power()*(1+.012*this.level)*(1+.03*levels),tough=this.maxHp/(1-this.guard);return Math.round(offence*Math.sqrt(tough)*6);}
eff(){return effStage(this.stage,this.hard);}
addEnemy(type,radius=430,angle=this.rng()*Math.PI*2,{guardian=false,mini=false}={}){
  const boss=type==='boss',elite=type==='elite',eff=this.eff(),scale=stageScale(STAGE_HP,LATE_HP,eff),{world}=stageInfo(this.stage);
  const BASE={runner:22,archer:30,brute:78,bomber:14,imp:9,spitter:34,bramble:30,emberbat:21,frostmite:42},RAD={brute:22,bomber:14,imp:10,spitter:15,bramble:16,emberbat:14,frostmite:18},SPD={runner:76,brute:30,bomber:68,imp:96,spitter:34,bramble:46,emberbat:65,frostmite:46};
  let hp=boss?(mini?550:WORLD_BOSS_HP)*scale:(elite?(guardian?480:220):BASE[type]??24+Math.min(60,this.t-this.stageStart)*.06)*scale;
  const tuning=boss&&!mini?guardianBalance(this.stage,this.hard,this.mode):guardianBalance(0);if(boss&&!mini)hp*=tuning.hp;
  let bodyRadius=boss?(mini?34:42):elite?29:RAD[type]||16,speed=(boss?29:elite?31:SPD[type]||38)*Math.min(1.6,1+.01*(eff-1));
  // From world 2 some monsters roll a trait: swift, shielded, bursting on death or giant.
  let mod=null;if(!boss&&!elite&&world+(this.hard?2:0)>=2&&this.rng()<Math.min(.45,.04*(world-1)+(this.hard?.2:0)+.03)){mod=MODS[Math.floor(this.rng()*(world>=3||this.hard?4:3))];if(type==='imp'||type==='bomber')mod=null;else 
    if(mod==='swift')speed*=1.6;if(mod==='giant'){hp*=2.5;bodyRadius*=1.4;}}
  const tough=!boss&&!elite&&(this.mode==='challenge'||this.mode==='farm')?mobToughness(this.stage,this.hard):1;hp*=tough;
  if (eff > 60) hp *= enemyPressure(this.level);
  else if (!guardian && !boss) hp *= 1 + (enemyPressure(this.level) - 1) / 10;
  const point=enemySpawn(this.p,radius,angle,bodyRadius,this.fieldPolygon());
  const element=monsterElement(type,this.mode==='meadow'?outdoorRegion(this.outdoorRegion).element:stageElement(world));
  this.enemies.push({element,tough,berserkAt:tuning.berserkAt,damageScale:tuning.damage,berserkScale:tuning.berserkDamage,attackPace:tuning.pace,warnTime:tuning.warning,id:this.nextId++,type,stage:this.stage,x:point.x,y:point.y,hp,max:hp,r:bodyRadius,speed,cd:boss?3:2+this.rng()*2,slow:0,flash:0,guardian:guardian||boss,mini,mod,born:this.t});
}
awaken(job,appearance,name){
  if(this.state!=='awakening'||!CLASSES.some(c=>c.id===job)||!['a','b'].includes(appearance))return false;
  this.awaitingClass=false;this.job=job;this.appearance=appearance;this.applyGear();this.name=cleanHeroName(name)||this.name;this.cue('equip');this.equipBest();
  this.emit('class_chosen',{job,appearance,name:this.name});this.effects.push({kind:'ascend',x:this.p.x,y:this.p.y,life:1.2,max:1.2});
  this.state='playing';if(this.autoBuild)this.autoLearn();return true;
}
// ---- Skills: every level gives a skill point. Points raise skills up to their max (class skills
// need the class and a hero level). Up to 8 learnt actives after Lv.70 sit in slots and cast; passives always apply.
skill(id){return SKILLS.find(s=>s.id===id);}
spentPoints(){return Object.values(this.skills).reduce((a,b)=>a+b,0);}
canLearn(id){const s=this.skill(id);return !!s&&this.skillPoints>0&&(!s.job||s.job===this.job)&&this.level>=s.req&&(this.skills[id]||0)<s.max;}
learn(id){
  if(!this.canLearn(id))return false;const s=this.skill(id);this.skills[id]=(this.skills[id]||0)+1;this.skillPoints--;
  if(s.kind==='active'&&!this.slots.includes(id)&&this.slots.length<activeSlots(this.job,this.level))this.slots.push(id);
  this.applyGear();this.checkEvolutions();this.cue('equip');this.emit('skill_learned',{id,level:this.skills[id]});return true;
}
checkEvolutions(){const evo=evolutions(this.skills);for(const key of Object.keys(evo))if(evo[key]&&!this.evolved[key]){this.evolved[key]=true;this.emit('evolution_unlocked',{id:key});}}
equipSkill(id){const s=this.skill(id);if(!s||s.kind!=='active'||!this.skills[id]||this.slots.includes(id)||this.slots.length>=activeSlots(this.job,this.level))return false;this.slots.push(id);this.emit('slots_changed');return true;}
unequipSkill(id){if(!this.slots.includes(id))return false;this.slots=this.slots.filter(x=>x!==id);this.emit('slots_changed');return true;}
// Re-skill: pay gold to get every point back.
respec(){const cost=respecCost(this.level),spent=this.spentPoints();if(!spent||this.gold<cost)return false;this.gold-=cost;this.skillPoints+=spent;this.skills={};this.slots=[];this.evolved={};this.applyGear();this.cue('portal');this.emit('respec',{cost});return true;}
// Spends every point: class actives first, then shared actives while slots are free, then passives.
autoLearn(build = this.autoBuild){
  const priorities = AUTO_BUILDS.find(option => option.id === build)?.skills || [];
  const order=s=> (priorities.includes(s.id) ? 500 - priorities.indexOf(s.id) * 10 : 0) +(s.id==='ascension'&&(this.skills.ascension||0)<15?300:0)+(s.req>=70&&s.kind==='active'&&this.slots.length<activeSlots(this.job,this.level)?120:0)+(s.kind==='active'?(this.slots.includes(s.id)?100:this.slots.length<activeSlots(this.job,this.level)?(s.job?80:50):-1):s.job?40:s.id==='might'?35:s.id==='vigor'?30:20)-s.req*.01+(this.skills[s.id]||0)*.1;
  let n=0;while(this.skillPoints>0&&n++<400){let best=null;for(const s of SKILLS)if(this.canLearn(s.id)&&order(s)>=0&&(!best||order(s)>order(best)))best=s;if(!best)break;this.learn(best.id);}
}
// ---- Stages.
hardUnlocked(){return this.cleared.normal>=LAST_STAGE || (this.cleared.normal>=LEGACY_STAGE_LIMIT && (this.hard || this.cleared.hard>0));}
canChallenge(stage=this.cleared[this.hard?'hard':'normal']+1,hard=this.hard){
  return this.mode!=='rift'&&this.mode!=='raid'&&Number.isInteger(stage)&&stage>=1&&stage<=LAST_STAGE&&stage<=this.cleared[hard?'hard':'normal']+1&&(!hard||this.hardUnlocked());
}
fieldPolygon(){return this.mode==='meadow'?outdoorLayout(this.outdoorRegion).polygon:ARENA_POLYGON;}
constrainField(point,radius=16){
 const polygon=this.fieldPolygon(),shore=constrainToArena(point,radius,polygon);
 if(this.mode!=='meadow')return shore;
 const dry=constrainLuminaWater(this.outdoorRegion,shore,radius);
 return dry===shore?shore:constrainToArena(dry,radius,polygon);
}
enterMeadow(position){
  return this.enterOutdoor('meadow',position);
}
enterOutdoor(id,position){
  const region=outdoorRegion(id);
  if(this.mode==='raid'||this.mode==='rift'||this.state!=='playing')return false;
  if(this.inTown)this.leaveTown();
  const first=!this.visitedOutdoor.includes(region.id);
  this.mode='meadow';this.outdoorRegion=region.id;this.discoverOutdoor(region.id);this.stage=region.stage;this.hard=false;
  this.resetField();this.gems=[];this.coins=[];this.loot=[];this.shots=[];this.effects=[];this.delayed=[];
  Object.assign(this.p,this.constrainField(position??region.entry));
  this.vel={x:0,y:0};this.spawn=1;
  this.meadowRespawns=new Map();
  resetCaravanEscort(this);
  this.spawnMeadow();
  enterFieldActivities(this,first);
  return true;
}
discoverOutdoor(id){
  const reached=OUTDOOR_REGIONS.findIndex(region=>region.id===id);
  for(const region of OUTDOOR_REGIONS.slice(0,reached+1)){
    if(!this.visitedOutdoor.includes(region.id))this.visitedOutdoor.push(region.id);
  }
}
canWarpOutdoor(id){
  return this.state==='regionMap'&&this.mode!=='raid'&&this.mode!=='rift'&&
    this.p.hp>0&&this.visitedOutdoor.includes(id)&&
    !(this.mode==='meadow'&&!this.inTown&&this.outdoorRegion===id);
}
warpOutdoor(id){
  if(!this.canWarpOutdoor(id))return false;
  this.state='playing';
  return this.enterOutdoor(id);
}
valleyTowersLit(){return VALLEY_TOWERS.filter(mark=>this.fieldClaims[mark.id]).length;}
outdoorGateLock(gate){
  if(gate.shortcut&&!this.visitedOutdoor.includes(gate.to))return 'undiscovered';
  if(gate.level&&this.level<gate.level)return 'locked';
  if(this.outdoorRegion==='valley'&&gate.to==='camp-fern'&&!this.visitedOutdoor.includes(gate.to)&&
    this.valleyTowersLit()<VALLEY_TOWERS.length)return 'towers';
  if(gate.level&&this.enemies.some(e=>e.outdoorBoss&&e.hp>0))return 'stage-boss';
  if(gate.level&&!this.visitedOutdoor.includes(gate.to)&&outdoorBossFor(this.outdoorRegion)&&
    !this.fieldClaims[outdoorBossClaim(this.outdoorRegion)])return 'stage-boss';
  return null;
}
canReplayOutdoorBoss(region){
 return this.quests.daily.offers.some(q=>q.region===region&&this.quests.active[q.id]&&q.goals.some(g=>g.type==='boss'));
}
summonOutdoorBoss(mark){
  const region=this.outdoorRegion,boss=outdoorBossFor(region);
  const area=outdoorRegion(region);
  const claim=outdoorBossClaim(region);
  if(!boss||(this.fieldClaims[claim]&&!this.canReplayOutdoorBoss(region))||this.enemies.some(e=>e.outdoorBoss===claim&&e.hp>0))return false;
  this.addEnemy('boss',190,Math.atan2(-mark.y,-mark.x),{guardian:true});
  const enemy=this.enemies.at(-1);
  const progress=(area.stage-1)/140;
  const artScale=1.65+.2*progress;
  const radius=Math.round(enemy.r*(1.3+.12*progress));
  const home=this.constrainField(outdoorLayout(region).boss.position,radius);
  const hp=Math.round(Math.max(enemy.hp*1.75,recommendedPower(this.stage,false)*42)*(1.4+.35*progress));
  Object.assign(enemy,home,{home,aggro:440,r:radius,artScale,hp,max:hp,xpMultiplier:area.xpMultiplier??1,
    outdoorBoss:claim,bossReplay:!!this.fieldClaims[claim],bossLevel:Math.min(MAX_LEVEL,area.stage+9),bossName:boss.name,artStage:boss.artStage,
    bossMoves:boss.moves,cd:.75,attackPace:.76,damageScale:1.15,berserkAt:75,speed:Math.max(45,enemy.speed)});
  this.emit('outdoor_boss_start',{name:boss.name});this.cue('roar');
  return true;
}
valleyMarkStatus(mark){
  if(this.fieldClaims[mark.id])return 'lit';
  if(this.enemies.some(e=>e.valleyTrial===mark.id&&e.hp>0))return 'fighting';
  if(this.fieldClaims[`${mark.id}:guard`])return 'ready';
  return 'idle';
}
spawnValleyTrial(mark){
  mark.guards.forEach((type,i)=>{
    const a=-Math.PI/2+i*Math.PI*2/mark.guards.length;
    this.addEnemy(type,110,a);
    const e=this.enemies.at(-1);
    const home=this.constrainField({x:mark.x+Math.cos(a)*91,y:mark.y+Math.sin(a)*91},e.r);
    const trial=mark===VALLEY_AMBER_EVENT;
    Object.assign(e,home,{home,aggro:275,valleyTrial:mark.id,trialLevel:mark.level,mod:null,
      habitat:({runner:'valley-scouts',spitter:'valley-scorpions',emberbat:'valley-ridge',brute:'valley-amber-pass'})[type]});
    const multiplier=trial?4:Math.pow(1.07,mark.level-21);
    e.hp=e.max=Math.round(e.max*multiplier);
    if(trial)e.r*=1.28;
  });
  this.cue('roar');
}
interactValley(mark){
  if(mark.level&&this.level<mark.level)return {id:'valley-level',level:mark.level};
  if(VALLEY_TORCHES.includes(mark)){
    if(this.level<VALLEY_AMBER_EVENT.level)return {id:'valley-level',level:VALLEY_AMBER_EVENT.level};
    this.fieldClaims[mark.id]=true;this.cue('portal');
    return {id:'valley-torch',count:VALLEY_TORCHES.filter(torch=>this.fieldClaims[torch.id]).length};
  }
  if(this.valleyMarkStatus(mark)==='ready'){
    this.fieldClaims[mark.id]=true;this.cue('portal');
    return {id:'valley-tower-lit',count:this.valleyTowersLit()};
  }
  this.spawnValleyTrial(mark);
  return {id:mark===VALLEY_AMBER_EVENT?'valley-amber-start':'valley-guard-start',level:mark.level};
}
crossOutdoorGate(){
  if(this.inTown||this.mode!=='meadow'||this.state!=='playing')return null;
  const gate=nearbyOutdoorGate(this.outdoorRegion,this.p);
  if(!gate)return null;
  if(gate.to==='town')return this.enterTown(GATE_RETURN)?'town':null;
  const reason=this.outdoorGateLock(gate);
  if(reason==='stage-boss')this.summonOutdoorBoss(gate);
  if(reason)return reason;
  return this.enterOutdoor(gate.to,gate.arrival)?gate.to:null;
}
spawnMeadow(){
  const occupied=new Set(this.enemies.filter(enemy=>enemy.hp>0).map(enemy=>enemy.meadowSlot));
  const region=outdoorRegion(this.outdoorRegion);
  for(const habitat of region.habitats){
    for(let index=0;index<habitat.count;index++){
      const key=`${habitat.id}:${index}`;
      if(occupied.has(key)||(this.meadowRespawns.get(key)??0)>this.t)continue;
      this.meadowRespawns.delete(key);
      const angle=index*Math.PI*(3-Math.sqrt(5));
      const reach=habitat.spread*Math.sqrt(index/(habitat.count-1));
      const home=this.constrainField({x:habitat.x+Math.cos(angle)*reach,y:habitat.y+Math.sin(angle)*reach},25);
      this.addEnemy(habitat.type);
      Object.assign(this.enemies.at(-1),home,{habitat:habitat.id,meadowSlot:key,home,aggro:habitat.aggro,xpMultiplier:habitat.xpMultiplier??region.xpMultiplier,habitatDrop:habitat.drop,element:habitat.element??monsterElement(habitat.type,region.element)});
      // Field spots are as tough as the level they are labelled for ("4–6" → level 4).
      {const e=this.enemies.at(-1),tough=e.type==='elite'||e.type==='boss'?1:mobToughness(parseInt(habitat.levels,10)||region.stage);e.tough=tough;e.hp*=tough;e.max*=tough;}
    }
  }
}
resetField(){this.clearTarget();this.enemies=[];this.shots=this.shots.filter(s=>s.friendly);this.zones=[];this.stageStart=this.t;this.bossSpawned=false;this.eliteSpawned=false;this.spawn=1;}
startChallenge(stage=this.cleared[this.hard?'hard':'normal']+1,hard=this.hard){
  if(!this.canChallenge(stage,hard))return false;
  const fromOutdoor=this.mode==='meadow';
  if(this.inTown)this.leaveTown();
  if(fromOutdoor){this.p.x=0;this.p.y=0;this.vel={x:0,y:0};this.shots=[];}
  this.hard=hard;this.stage=stage;this.mode='challenge';this.stageKills=0;this.quota=stageQuota(stage,hard);this.stageFailed=false;this.resetField();
  this.grantMagnet(stage,hard);this.emit('stage_start',{stage,hard});this.cue('portal');return true;
}
// ---- Magnet charges and pets.
magnetLimited(){return this.stage>=MAGNET_LIMIT_FROM;}
grantMagnet(stage,hard){const k=hard?'hard':'normal';if(stage<MAGNET_LIMIT_FROM||stage<=this.magnetGranted[k])return;const add=this.magnetGranted[k]<MAGNET_LIMIT_FROM?MAGNET_START:MAGNET_GRANT;this.magnetGranted[k]=stage;this.magnetCharges+=add;this.emit('magnet_charges',{added:add,total:this.magnetCharges});}
pet(){return this.pets.includes(this.petId)?petStats(petDef(this.petId),this.petLv[this.petId]||1):null;}
petLevel(id){return this.petLv[id]||1;}
petUpgradePrice(id){const d=petDef(id);return d?petUpgradeCost(d,this.petLevel(id),this.stage):Infinity;}
upgradePet(id){if(!this.pets.includes(id)||this.petLevel(id)>=MAX_PET_LV)return false;const cost=this.petUpgradePrice(id);if(this.gold<cost)return false;this.gold-=cost;this.petLv[id]=this.petLevel(id)+1;this.cue('equip');this.emit('pet_level',{id,lv:this.petLv[id]});return true;}
setPet(id){if(id!==null&&!this.pets.includes(id))return false;this.petId=id;this.petPos=null;this.emit('pet_set',{id});return true;}
buyPet(){if(this.pets.includes('chick')||this.gold<PET_PRICE)return false;this.gold-=PET_PRICE;this.pets.push('chick');if(!this.pet())this.setPet('chick');this.cue('coin');this.emit('pet_hatched',{id:'chick',tier:0,fresh:true});return true;}
// Hatches n eggs; new pets join the collection (and the best one is sent out), duplicates level up the pet, or refund gold at max level.
hatchEggs(n=1,{free=false}={}){
  const price=free?0:eggPrice(this.stage)*n;if(!(n>=1)||this.gold<price||(free&&this.supplies.egg<n))return null;this.gold-=price;if(free)this.supplies.egg-=n;const out=[];
  for(let i=0;i<n;i++){const pet=rollEgg(this.rng,this.petPity);this.petPity=pet.tier>=4?0:this.petPity+1;
    if(this.pets.includes(pet.id)){
      const lv=this.petLevel(pet.id);
      if(lv<MAX_PET_LV){
        this.petLv[pet.id]=lv+1;
        out.push({id:pet.id,tier:pet.tier,lv:lv+1});
        this.emit('pet_level',{id:pet.id,lv:lv+1});
      }else{
        const refund=dupeRefund(pet.tier,this.stage);
        this.gold+=refund;
        out.push({id:pet.id,tier:pet.tier,refund});
      }
    }
    else{this.pets.push(pet.id);out.push({id:pet.id,tier:pet.tier,fresh:true});if(!this.pet()||pet.tier>this.pet().tier)this.setPet(pet.id);}}
  this.cue('loot',TIERS[Math.max(...out.map(o=>o.tier))].id);this.emit('eggs_hatched',{results:out});return out;
}
// ---- World boss raid.
canJoinRaid(now=this.clock()){return this.state==='playing'&&this.mode!=='raid'&&this.mode!=='rift'&&raidOpen(now)&&this.raidJoined!==raidWindow(now);}
// Damage per second of a hero at the stage's recommended power (simulated heroes deal ~2.6 x combat power);
// raiders are scaled from it, so heroes stronger than recommended climb the board.
raidPace(){return 2.6*recommendedPower(this.stage,this.hard);}
joinRaid(now=this.clock(),key=null){
  if(!this.canJoinRaid(now))return false;
  const townPosition=this.inTown?{x:this.p.x,y:this.p.y}:null;if(this.inTown)this.leaveTown();
  const back={mode:this.mode,stage:this.stage,hard:this.hard,outdoorRegion:this.outdoorRegion,townPosition,position:{x:this.p.x,y:this.p.y},hp:this.p.hp,previousRaid:this.raidJoined};this.raidJoined=raidWindow(now);this.mode='raid';this.resetField();this.bossSpawned=true;
  const boss=raidBossFor(this.raidJoined);
  this.addEnemy('boss',240,-Math.PI/2,{guardian:true});const b=this.enemies[0];Object.assign(b,{bossName:boss.name,artStage:boss.artStage,bossMoves:boss.moves,raid:true,hp:1e15,max:1e15,r:60,rage:true,born:Infinity,speed:b.speed*.8});
  this.raid={t:RAID_TIME,dmg:0,back,pace:this.raidPace(),raiders:[],key,waiting:0,bossName:boss.name};
  if(key){
    Object.assign(b,{x:0,y:-145,hp:boss.hp,max:boss.hp,speed:0});
    Object.assign(this.p,{x:0,y:70});this.vel={x:0,y:0};this.shots=[];this.effects=[];this.delayed=[];
  }
  this.p.hp=this.maxHp;this.cue('roar');this.emit('raid_start',{raiders:this.raid.raiders.length});return true;
}
raidStep(dt){
  const R=this.raid;R.t-=dt;const b=this.enemies.find(e=>e.raid);
  if(b)for(const x of R.raiders)this.raiderFx(x,b,dt);
  if(!R.key&&R.t<=0)this.finishRaid(false);
}
applyRaidRoom(room){
  const R=this.raid;
  if(!R?.key||room.win!==this.raidJoined)return false;
  if(room.why){this.leaveRaidRoom();return true;}
  R.room=room;R.t=room.left/1000;
  const boss=this.enemies.find(enemy=>enemy.raid);
  if(boss){boss.hp=room.hp;boss.max=room.max;}
  if(room.result)this.finishRaid(!!R.fell,room);
  return true;
}
leaveRaidRoom(){
  const R=this.raid;
  if(!R?.key)return false;
  this.raid=null;
  if(!R.room)this.raidJoined=R.back.previousRaid;
  this.restoreRaidField(R.back);
  this.p.hp=Math.min(this.maxHp,R.back.hp);
  return true;
}
// Other real players at the world boss: their attacks are shown here, their damage comes from their own game.
raiderFx(x,b,dt){
  x.cd=(x.cd??Math.random()*.6)-dt;if(!x.atk||x.cd>0||Math.hypot(x.x-b.x,x.y-b.y)>420)return;x.cd=.6;const a=Math.atan2(b.y-80-(x.y-30),b.x-x.x);
  if(x.job==='knight')this.effects.push({kind:'slash',x:x.x+(x.face||1)*18,y:x.y,r:50,tier:x.tier,life:.25,max:.25});
  else if(x.job==='mage')this.effects.push({kind:'lightning',x:x.x,y:x.y-40,tx:b.x+(Math.random()-.5)*60,ty:b.y-90-Math.random()*80,life:.2,max:.2});
  else this.effects.push({kind:'muzzle',x:x.x+Math.cos(a)*26,y:x.y-30+Math.sin(a)*26,a,tier:x.tier,life:.08,max:.08});
}
// Party members in the same world fight your local monsters with their own strength.
allyStep(dt){
  for(const a of this.allies){
    const cd=(this.allyCd[a.id]??Math.random()*ALLY_HIT_CD)-dt;this.allyCd[a.id]=cd;if(cd>0)continue;
    const reach=a.job==='knight'?ALLY_REACH*.6:a.job==='mage'?ALLY_REACH*.85:ALLY_REACH;let target=null,best=reach;
    // Allies assist: they hit the monster you selected when it is within a little more than their reach.
    const mine=this.currentTarget?.();
    if(mine&&mine.hp>0&&!mine.raid&&Math.hypot(mine.x-a.x,mine.y-a.y)-mine.r<reach*1.5)target=mine;
    else for(const e of this.enemies){if(e.hp<=0||e.raid)continue;const d=Math.hypot(e.x-a.x,e.y-a.y)-e.r;if(d<best){best=d;target=e;}}
    if(!target){this.allyCd[a.id]=.2;continue;}
    this.allyCd[a.id]=ALLY_HIT_CD;a.swing=.25;a.face=target.x>a.x?1:-1;
    if(a.job==='mage')this.effects.push({kind:'lightning',x:a.x,y:a.y-40,tx:target.x,ty:target.y-target.r,life:.2,max:.2});
    else if(a.job==='gunner'){const ang=Math.atan2(target.y-(a.y-30),target.x-a.x);this.effects.push({kind:'muzzle',x:a.x+Math.cos(ang)*26,y:a.y-30+Math.sin(ang)*26,a:ang,tier:a.tier||0,life:.08,max:.08});this.effects.push({kind:'dashline',x:a.x,y:a.y-30,tx:target.x,ty:target.y-target.r*.5,lv:1,width:6,color:'#ffe08a',life:.12,max:.12});}
    else this.effects.push({kind:'slash',x:target.x,y:target.y-target.r*.5,r:50,tier:a.tier||0,life:.25,max:.25});
    this.hit(target,Math.max(0,a.hit||0)*ALLY_ASSIST,false,'neutral');
  }
}
refreshQuestDay(slot){this.questSlot=slot;return refreshDaily(this.quests,{slot,level:this.level,visited:this.visitedOutdoor});}
mapBadgeCount(){
 return OUTDOOR_REGIONS.filter(r=>this.quests.stamps[r.id]?.eventWins&&mapCompletion(this,r.id)===100).length;
}
activeQuests(){return journalQuests(this.quests).filter(q=>this.quests.active[q.id]);}
applyQuestReward(quest,rewards,announce=true){
 if(!rewards)return;
 const {gold=0,xp=questXp(quest.level,rewards.weight??0),potions=0,items=[],materials={},title,eggs=0}=rewards;
 this.supplies.egg+=eggs;
 this.gold+=gold;this.goldEarned+=gold;this.xp+=xp;this.xpEarned+=xp;this.supplies.potion+=potions;
 for(const item of items)this.addItem(item);
 for(const [id,count] of Object.entries(materials))this.materials[id]=(this.materials[id]??0)+count;
 if(title)this.questTitle=title;
 if(announce){this.cue('questClear');this.emit('quest_complete',{title:quest.title,ending:rewards.ending,gold});}
}
questEvent(event){
 const legacyStep=LEGACY_QUESTS.findIndex(q=>!this.quests.done[q.id]);
 if(this.questStep!==(legacyStep<0?LEGACY_QUESTS.length:legacyStep))this.quests=restoreQuests(null,this.questStep);
 if(this.quests.daily.offers.length&&this.questSlot)this.refreshQuestDay(this.questSlot);
 const changes=updateQuests(this.quests,event,this.rng,this.materials);
 changes.push(...reconcileClaims(this.quests,this.fieldClaims));
 const step=LEGACY_QUESTS.findIndex(q=>!this.quests.done[q.id]);
 const next=step<0?LEGACY_QUESTS.length:step;
 if(next!==this.questStep){this.questStep=next;this.emit('quest_progress',{step:next});}
 for(const {quest,rewards,ready} of changes){
  if(ready)this.emit('quest_ready',{title:quest.title,npc:quest.turnIn});
  else this.applyQuestReward(quest,rewards);
 }
 return changes.length>0;
}
questTalk(npc){
 this.questEvent({type:'talk',npc});
 for(const quest of journalQuests(this.quests)){
  if(quest.turnIn!==npc||!this.quests.active[quest.id])continue;
  for(const goal of quest.goals)if(goal.type==='deliver'&&goal.npc===npc)this.questEvent({type:'deliver',npc,item:goal.item});
  if(readyQuest(this.quests,quest))this.applyQuestReward(quest,turnInQuest(this.quests,quest,npc));
 }
}
acceptQuest(id,npc){
 const quest=journalQuests(this.quests).find(q=>q.id===id&&q.giver===npc);
 if(!acceptQuest(this.quests,quest))return false;
 this.questEvent({type:'talk',npc});
 return true;
}
progressQuest(event){
 const region={meadow_hunt:'meadow',forest_hunt:'forest',valley_hunt:'valley'}[event.type];
 return this.questEvent(region?{type:'kill',region,total:event.count}:event);
}
enterTown(position=TOWN_SPAWN){
 if(this.state!=='playing'||this.mode==='raid'||this.mode==='rift'||this.inTown||this.p.hp<=0)return false;
 cancelGather(this);this.clearTarget();
 this.townBack={x:this.p.x,y:this.p.y};this.inTown=true;Object.assign(this.p,position);this.townPosition={...position};this.townGoal=null;this.townNavigation=null;this.vel={x:0,y:0};this.moving=false;this.emit('town_enter');return true;
}
leaveTown(){
 if(!this.inTown)return false;const back=this.townBack||{x:0,y:0};this.inTown=false;this.townGoal=null;Object.assign(this.p,this.constrainField(back));this.vel={x:0,y:0};this.moving=false;this.townBack=null;this.emit('town_leave');return true;
}
// What a party member sees of you; sent to the relay several times a second.
partyState(){const top=this.cleared[this.hard?'hard':'normal'];return {name:this.name,job:this.job,app:this.appearance,look:this.look,tier:this.weaponTier,plus:this.weaponPlus|0,armor:this.armorLook??-1,helmet:this.helmetLook,lv:this.level,cp:this.combatPower(),hit:(9+this.level*.8)*this.power(),stage:this.stage,hard:this.hard,cleared:top,town:!!this.inTown,meadow:this.mode==='meadow'&&!this.inTown,raid:this.mode==='raid',x:Math.round(this.p.x),y:Math.round(this.p.y),mv:!!this.moving,atk:this.swing>0,face:this.facing<0?-1:1,dir:this.direction,hp:Math.max(0,this.p.hp/this.maxHp),...this.raidPresence()};}
raidPresence(){const b=this.raid&&this.enemies.find(e=>e.raid);return b?{rw:this.raidJoined,raidKey:this.raid.key,dmg:Math.round(this.raid.dmg),rx:Math.round(this.p.x-b.x),ry:Math.round(this.p.y-b.y)}:{};}
// Travel to a friend's stage: farm it when already cleared, otherwise challenge it if allowed.
canHelp(stage,hard=false){return !!stage&&this.mode!=='raid'&&this.mode!=='rift'&&(stage<=this.cleared[hard?'hard':'normal']||this.canChallenge(stage,hard));}
helpAt(stage,hard=false){if(!this.canHelp(stage,hard))return false;if(stage<=this.cleared[hard?'hard':'normal'])return this.farmAt(stage,hard)!==false;return !!this.startChallenge(stage,hard);}
raidBoard(){const R=this.raid;if(!R)return [];return [...R.raiders.map(x=>({...x})),{name:this.name,job:this.job,lv:this.level,dmg:R.room?.damage??R.dmg,you:true}].sort((a,b)=>b.dmg-a.dmg);}
finishRaid(fell,room=null){
  const R=this.raid;
  if(!R||(R.key&&!room?.result))return;
  const board=room?room.board.map(row=>({...row,you:row.id===room.you})):this.raidBoard();
  const rank=board.findIndex(x=>x.you)+1;
  if(rank<1){this.leaveRaidRoom();return;}
  const rewards={eggs:RAID_EGGS,stones:{...RAID_STONES},gear:null};this.supplies.egg=(this.supplies.egg||0)+RAID_EGGS;for(const [k,v] of Object.entries(RAID_STONES))this.supplies[k]=(this.supplies[k]||0)+v;
  const chance=raidGearChance(board.length),enough=room?board[rank-1].dmg>=RAID_ROOM_MIN_DAMAGE:R.dmg>=R.pace*RAID_TIME*RAID_MIN_SHARE;rewards.chance=chance;
  rewards.miss=rank>5?'rank':!enough?'damage':null;
  if(!rewards.miss){if(this.rng()<chance){const g=rollRankGear(this.rng,rank,this.job==='novice'?'knight':this.job,this.level);rewards.gear=this.addItem(g);}else rewards.miss='luck';}
  this.raid=null;this.lastRaid={rank,board,rewards,fell,total:board.length,result:room?.result,bossName:R.bossName};
  this.restoreRaidField(R.back);
  this.state='raidResult';this.cue('portal');this.emit('raid_end',{rank,total:board.length});
}
restoreRaidField(back){
  const {mode,stage,hard,position,townPosition,outdoorRegion}=back;
  this.state='playing';this.mode='farm';
  if(mode==='meadow')this.enterOutdoor(outdoorRegion,position);
  else if(!(mode==='challenge'&&this.startChallenge(stage,hard)))this.farmAt(stage,hard);
  this.p.hp=this.maxHp;this.p.inv=2;if(townPosition)this.enterTown(townPosition);
}
petsLeftToPity(){return PITY-this.petPity;}
// The pet runs to the nearest crystal/coin (and drop, from Unique) the hero has not reached yet
// and sends it flying to the hero; with nothing to fetch it trots beside the hero.
petStep(dt,assist=true){
  const def=this.pet(),p=this.p;if(!def){this.petPos=null;return;}
  if(!this.petPos||Math.hypot(this.petPos.x-p.x,this.petPos.y-p.y)>1100)this.petPos={x:p.x-40,y:p.y+16,face:1,moving:false};
  const q=this.petPos;q.cd=Math.max(0,(q.cd||0)-dt);q.bite=Math.max(0,(q.bite||0)-dt);
  if(!assist){q.moving=false;q.bite=0;return;}
  // 1) Fetch: the crystal / coin / drop nearest the pet that is within the pet's range of the hero.
  let goal=null,gd=Infinity,hunting=null;
  const look=arr=>{for(const g of arr){if(g.pull||g.collected)continue;const dh=Math.hypot(g.x-p.x,g.y-p.y);if(dh<80||dh>def.range)continue;const d=Math.hypot(g.x-q.x,g.y-q.y);if(d<gd){gd=d;goal=g;}}};
  look(this.gems);look(this.coins);if(def.loot)look(this.loot);
  // 2) Nothing to fetch: hunt the monster nearest the pet. 3) Nothing at all: roam around the hero.
  if(!goal){let fd=Infinity;for(const e of this.enemies){if(e.hp<=0||Math.hypot(e.x-p.x,e.y-p.y)>def.range*.8)continue;const d=Math.hypot(e.x-q.x,e.y-q.y);if(d<fd){fd=d;hunting=e;}}
    if(hunting){const side=hunting.x>q.x?-1:1;goal={x:hunting.x+side*(hunting.r+10),y:hunting.y};}
    else{const a=this.t*.6+(this.petId.length),rad=110+Math.sin(this.t*.9)*40;goal={x:p.x+Math.cos(a)*rad,y:p.y+Math.sin(a)*rad*.6};}}
  const d=Math.hypot(goal.x-q.x,goal.y-q.y),far=Math.hypot(q.x-p.x,q.y-p.y),speed=def.speed*(far>def.range?1.8:1);
  if(d>2){const step=Math.min(d,speed*dt);q.x+=(goal.x-q.x)/d*step;q.y+=(goal.y-q.y)/d*step;if(Math.abs(goal.x-q.x)>1)q.face=goal.x>q.x?1:-1;}
  q.moving=d>3;
  // Bites whatever is in reach, also while running for a crystal.
  if(q.cd<=0){let near=null,nd=Infinity;for(const e of this.enemies){if(e.hp<=0)continue;const dd=Math.hypot(e.x-q.x,e.y-q.y)-e.r;if(dd<def.reach&&dd<nd){nd=dd;near=e;}}
    if(near){q.cd=PET_HIT_CD;q.bite=.15;q.face=near.x>q.x?1:-1;this.hit(near,(12+this.level)*this.power()*def.atk,false,'neutral');}}
  const grab=arr=>{for(const g of arr)if(!g.pull&&Math.hypot(g.x-q.x,g.y-q.y)<def.reach)g.pull=true;};
  grab(this.gems);grab(this.coins);if(def.loot)grab(this.loot);
}
// Picks the next field monster; tougher kinds unlock as the effective stage climbs.
spawnWave(st,info){
  const table=WORLD_ROSTER[(info.world-1)%WORLD_ROSTER.length].map(([k,w,from])=>[k,info.sub>=from||st>40?w:0]);
  let roll=this.rng()*table.reduce((a,[,w])=>a+w,0),type='slime';for(const [k,w] of table){if((roll-=w)<0){type=k;break;}}
  if(type==='imp'){const a=this.rng()*Math.PI*2;for(let i=0;i<4;i++)this.addEnemy('imp',430,a+(i-1.5)*.12);}else this.addEnemy(type);
}
// Boss attacks: slam / dash from the start, then nova rings, meteor rain and minion calls; below half HP the boss enrages.
bossAttack(e,p){
  const mini=e.mini,rage=e.rage,pool=e.bossMoves?(rage?[...e.bossMoves,'nova','meteor']:e.bossMoves):mini?['slam','dash','nova']:['slam','dash','nova','meteor','summon'];
  const kind=pool[Math.floor(this.rng()*pool.length)];e.cd=Math.max(1.6,3-.3*(this.stage-1))*(e.berserk?.45:rage?.65:1)*(kind==='summon'?1.6:1)*(e.attackPace||1);
  if(kind==='meteor'){const pts=[];for(let i=0;i<(rage?5:3);i++){const a=this.rng()*Math.PI*2,d=i?40+this.rng()*120:0;pts.push(this.constrainField({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d},10));}e.warn={kind,pts,x:p.x,y:p.y,r:70,t:1.25};}
  else if(kind==='nova'||kind==='summon')e.warn={kind,x:e.x,y:e.y,r:kind==='nova'?80:60,t:.9};
  else e.warn={x:p.x,y:p.y,t:1.1,kind,r:rage?115:95,ox:e.x,oy:e.y};
  e.warn.t*=e.warnTime||1;
  if(e.outdoorBoss)e.warn.duration=e.warn.t; // Snapshot for the artwork windup.
}
// Summon the stage guardian now instead of waiting for the kill quota. From farm mode this
// starts the next uncleared stage with its guardian straight away.
canSummon(){return this.mode!=='meadow'&&!this.inTown&&this.state==='playing'&&this.mode!=='rift'&&(this.mode==='farm'?this.canChallenge():!this.bossSpawned);}
summonBoss(){
  if(!this.canSummon())return false;
  if(this.mode==='farm')this.startChallenge();
  this.stageKills=Math.max(this.stageKills,this.quota);this.emit('boss_summoned',{stage:this.stage});return true;
}
farmAt(stage,hard=this.hard,floor=1){
  if(this.mode==='rift')return false;
  if(this.inTown)this.leaveTown();
  const top=Math.max(1,floor,this.cleared[hard?'hard':'normal']);if(hard&&!this.hardUnlocked())return false;
  this.hard=hard;this.stage=Math.max(1,Math.min(stage,top));this.mode='farm';this.farmClock=0;this.resetField();this.emit('farm_start',{stage:this.stage,hard});return true;
}
// Farm exploration is one-time per landmark, stage and difficulty.
fieldMarkKey(id){return `${this.hard?'h':'n'}${this.stage}:${id}`;}
fieldMarkOpen(mark){
  const key=this.fieldMarkKey(mark.id);
  return this.mode==='farm'&&!this.inTown&&!this.fieldClaims[key]&&
    (mark.id!=='rune'||!this.enemies.some(e=>e.fieldRune===key&&e.hp>0));
}
outdoorBossMarker(){
  if(this.inTown||this.mode!=='meadow')return null;
  const region=this.outdoorRegion,boss=outdoorBossFor(region);
  if(!boss)return null;
  const point=region==='crown'?CROWN_BOSS_MARK:{
    id:'outdoor-boss-revisit',...outdoorLayout(region).boss.position,label:'ท้าบอสประจำแผนที่',
  };
  const defeated=Boolean(this.fieldClaims[outdoorBossClaim(region)]);
  const fighting=this.enemies.some(e=>e.outdoorBoss&&e.hp>0);
  const towers=region==='valley'&&!this.visitedOutdoor.includes('camp-fern')&&this.valleyTowersLit()<VALLEY_TOWERS.length;
  const replay=defeated&&this.canReplayOutdoorBoss(region);
  return {...point,label:replay?'ท้าบอสอีกครั้ง':point.label,name:boss.name,status:fighting?'fighting':replay?'replay':defeated?'defeated':towers?'towers':'ready'};
}
nearFieldMark(){
  if(this.state!=='playing'||this.inTown)return null;
  const boss=this.outdoorBossMarker();
  if(['ready','replay'].includes(boss?.status)&&Math.hypot(this.p.x-boss.x,this.p.y-boss.y)<=FIELD_MARK_RANGE)return boss;
  if(this.mode==='meadow'){
   const activity=fieldMarks(this).filter(mark=>Math.hypot(this.p.x-mark.x,this.p.y-mark.y)<=ACTION_RADIUS)
    .sort((a,b)=>Math.hypot(this.p.x-a.x,this.p.y-a.y)-Math.hypot(this.p.x-b.x,this.p.y-b.y))[0];
   if(activity)return activity;
  }
  if(this.mode==='meadow'&&this.outdoorRegion==='meadow')return caravanMark(this,FIELD_MARK_RANGE)??MEADOW_DISCOVERIES.find(mark=>!this.fieldClaims[mark.id]&&Math.hypot(this.p.x-mark.x,this.p.y-mark.y)<=FIELD_MARK_RANGE)??null;
  if(this.mode==='meadow'&&this.outdoorRegion==='valley'){
    const marks=VALLEY_TORCHES.every(mark=>this.fieldClaims[mark.id])
      ?[...VALLEY_TOWERS,VALLEY_AMBER_EVENT]:[...VALLEY_TOWERS,...VALLEY_TORCHES];
    const mark=marks.find(mark=>Math.hypot(this.p.x-mark.x,this.p.y-mark.y)<=FIELD_MARK_RANGE&&
      ['idle','ready'].includes(this.valleyMarkStatus(mark)));
    if(!mark)return null;
    const label=VALLEY_TORCHES.includes(mark)?'จุดคบเพลิง':this.valleyMarkStatus(mark)==='ready'?'เปิดหอพลัง':'ปลุกผู้เฝ้า';
    return {...mark,label};
  }
  if(this.mode==='meadow'&&outdoorRegion(this.outdoorRegion).camp){
    const vendor=frontierVendor(this.outdoorRegion);
    return Math.hypot(this.p.x-vendor.x,this.p.y-vendor.y)<=FIELD_MARK_RANGE
      ?{...vendor,id:'camp-supply',label:'ซื้อเสบียง'}:null;
  }
  if(this.mode==='meadow'&&this.outdoorRegion==='forest'){
    return FOREST_LANDMARKS.find(mark=>
      Math.hypot(this.p.x-mark.x,this.p.y-mark.y)<=FIELD_MARK_RANGE&&
      (mark.id==='forest-spring'||(!this.fieldClaims[mark.id]&&!this.enemies.some(enemy=>enemy.forestGuardian&&enemy.hp>0)))
    )??null;
  }
  return FIELD_MARKS.find(mark=>this.fieldMarkOpen(mark)&&
    Math.hypot(this.p.x-mark.x,this.p.y-mark.y)<=FIELD_MARK_RANGE)||null;
}
interactField(){
  const mark=this.nearFieldMark();
  if(!mark)return null;
  if(mark.region&&mark.kind){
   if(mark.kind==='gather')return startGather(this,mark)?{id:'gather-start'}:null;
   return interactActivity(this,mark)?{id:'field-activity',mark}:null;
  }
  if(mark.id==='outdoor-boss-revisit'||mark.id===CROWN_BOSS_MARK.id){
    return this.summonOutdoorBoss(mark)?{id:mark.id}:null;
  }
  if(mark.id==='meadow-caravan')return advanceCaravan(this);
  if(MEADOW_DISCOVERIES.includes(mark)){
    this.fieldClaims[mark.id]=true;
    this.questEvent({type:'interact',mark:mark.id});
    this.gold+=mark.gold;
    this.supplies.potion+=mark.potions;
    this.cue('loot','rare');
    return {id:'meadow-discovered',mark};
  }
  if(this.mode==='meadow'&&this.outdoorRegion==='valley'){
    const source=[...VALLEY_TOWERS,...VALLEY_TORCHES,VALLEY_AMBER_EVENT].find(entry=>entry.id===mark.id);
    const result=this.interactValley(source);
    if(result&&this.fieldClaims[source.id])this.questEvent({type:'interact',mark:source.id});
    return result;
  }
  if(mark.id==='forest-spring'){
    if(this.forestSpringAt>this.t)return {id:'forest-spring-cooldown',remaining:Math.ceil(this.forestSpringAt-this.t)};
    this.questEvent({type:'interact',mark:mark.id});
    if(this.p.hp>=this.maxHp)return {id:'forest-spring-full'};
    this.p.hp=this.maxHp;this.forestSpringAt=this.t+FOREST_SPRING_COOLDOWN;
    this.cue('equip');return {id:mark.id};
  }
  if(mark.id==='forest-ruins'){
    this.addEnemy('elite',140,0);
    const enemy=this.enemies.at(-1);
    const home=this.constrainField({x:mark.x+105,y:mark.y-16},enemy.r);
    Object.assign(enemy,home,{forestGuardian:true,home,aggro:310});
    this.questEvent({type:'interact',mark:mark.id});
    this.cue('roar');return {id:mark.id};
  }
  const key=this.fieldMarkKey(mark.id);
  if(mark.id==='chest'){
    const gold=25+stageInfo(this.stage).sub*8;
    this.fieldClaims[key]=true;this.gold+=gold;this.supplies.potion++;
    this.cue('loot','rare');this.emit('field_chest',{gold});
    return {id:mark.id,gold};
  }
  this.addEnemy('elite',140,0);
  const e=this.enemies[this.enemies.length-1];
  Object.assign(e,this.constrainField({x:mark.x+96,y:mark.y-20},e.r));
  e.hp=e.max=Math.round(e.max*.62);e.fieldRune=key;
  this.cue('portal');this.emit('field_rune');
  return {id:mark.id};
}
// Optional short expedition between farm runs. The farm field remains paused.
riftFarmStep(dt){
  if(this.riftOffer){
    this.riftOffer.left-=dt;
    if(this.riftOffer.left<=0)this.riftOffer=null;
    return;
  }
  if(this.riftClock>0){this.riftClock-=dt;return;}
  const rule=this.rng()<.5?'rush':'meteors';
  this.riftClock=65+this.rng()*35;
  this.riftOffer={rule,left:30,...this.constrainField({x:this.p.x+78,y:this.p.y-40},22)};
  this.emit('rift_open',{rule});
}
canEnterRift(){return this.state==='playing'&&!this.inTown&&this.mode==='farm'&&this.riftOffer?.left>0;}
enterRift(){
  if(!this.canEnterRift())return false;
  const {rule}=this.riftOffer;
  const back={x:this.p.x,y:this.p.y,hp:this.p.hp,inv:this.p.inv,
    enemies:this.enemies,shots:this.shots,zones:this.zones,gems:this.gems,coins:this.coins,loot:this.loot,
    effects:this.effects,delayed:this.delayed,stageStart:this.stageStart,
    bossSpawned:this.bossSpawned,eliteSpawned:this.eliteSpawned,spawn:this.spawn};
  this.riftOffer=null;this.rift={rule,left:RIFT_TIME,wave:0,nextWave:.55,nextMeteor:7,hazard:null,back};
  this.mode='rift';this.resetField();this.shots=[];this.gems=[];this.coins=[];this.loot=[];this.effects=[];this.delayed=[];
  Object.assign(this.p,{x:0,y:0,inv:1});
  this.vel={x:0,y:0};this.petPos=null;
  this.cue('portal');this.emit('rift_start',{rule});
  return true;
}
riftStep(dt){
  const r=this.rift;
  if(!r)return;
  r.left-=dt;
  if(this.p.hp<=0){this.finishRift('fell');return;}
  if(!this.enemies.length&&r.wave===4){this.finishRift('won');return;}
  if(r.left<=0){this.finishRift('time');return;}
  if(r.rule==='meteors'){
    if(r.hazard){
      r.hazard.left-=dt;
      if(r.hazard.left<=0){
        const {x,y,r:radius}=r.hazard;
        this.effects.push({kind:'explosion',x,y,r:radius,lv:2,style:'fire',hostile:true,life:.45,max:.45});
        r.hazard=null;
        if(Math.hypot(this.p.x-x,this.p.y-y)<radius)this.damage(12,'rift_meteor');
      }
    }else if((r.nextMeteor-=dt)<=0){
      r.hazard={x:this.p.x,y:this.p.y,r:69,left:1.15};
      r.nextMeteor=7;
    }
  }
  if(this.enemies.length){r.nextWave=.7;return;}
  if((r.nextWave-=dt)>0)return;
  r.wave++;
  if(r.wave===4){
    this.addEnemy('boss',195,0,{guardian:true,mini:true});
    const boss=this.enemies[0];
    boss.hp=boss.max=Math.round(boss.max*.54);boss.speed*=r.rule==='rush'?1.15:1;
    this.bossSpawned=true;this.cue('roar');
  }else{
    const wave=RIFT_WAVES[r.wave-1];
    for(const [i,type] of wave.entries()){
      this.addEnemy(type,185+i%2*32,i*Math.PI*2/wave.length);
      const e=this.enemies[this.enemies.length-1];
      e.hp=e.max=Math.max(1,Math.round(e.max*.72));
      if(r.rule==='rush')e.speed*=1.3;
    }
    this.cue('portal');
  }
  this.emit('rift_wave',{wave:r.wave});
}
finishRift(result='left'){
  if(!this.rift)return false;
  const {back}=this.rift;
  const {x,y,hp,inv,...field}=back;
  Object.assign(this,field);this.mode='farm';this.rift=null;
  Object.assign(this.p,{x,y,hp:Math.min(this.maxHp,hp),inv:Math.max(inv,.75)});
  this.vel={x:0,y:0};this.petPos=null;
  if(result==='won'){
    const kinds=this.job==='novice'?['armor','helmet','ring']:['armor','helmet','ring','weapon'];
    const kind=kinds[Math.floor(this.rng()*kinds.length)];
    const tier=Math.min(this.lootBase()+1,TIERS.length-1);
    this.riftReward={kind,tier,job:kind==='weapon'?this.job:null};
    this.state='riftResult';this.cue('clear');
  }else this.cue('portal');
  this.emit('rift_end',{result});
  return true;
}
claimRiftReward(choice){
  if(this.state!=='riftResult'||!this.riftReward||!['egg','stones','gear'].includes(choice))return false;
  if(choice==='egg')this.supplies.egg++;
  if(choice==='stones'){this.supplies.luck++;this.supplies.guard++;}
  if(choice==='gear')this.addItem(this.riftReward);
  this.riftReward=null;this.state='playing';this.equipBest();this.cue('equip');
  this.emit('rift_reward',{choice});
  return true;
}
// ---- Gear: four slots (weapon, armour, helmet, ring) filled from the bag.
get helmetLook(){return this.showEquippedHelmet===false?-1:this.helmetTier??-1;}
gearItem(slot){const id=this.equipped[slot];return id?this.bag.find(i=>i.id===id)||null:null;}
// Recomputes stats from what is worn; a bigger max HP also heals by the difference.
applyGear(){
  const w=this.gearItem('weapon'),a=this.gearItem('armor'),h=this.gearItem('helmet'),r=this.gearItem('ring');
  if(w&&w.job!==this.job)this.equipped.weapon=null;
  const weapon=this.gearItem('weapon');this.weaponTier=weapon?weapon.tier:0;this.weaponPlus=weapon?weapon.plus:0;
  this.armorTier=a?a.tier:0;this.helmetTier=h?h.tier:-1;this.armorLook=a?a.tier:-1;this.guard=Math.min(.6,(a?itemStats(a).guard:0)+.04*(this.skills.ironwill||0));this.ringBonus=r?itemStats(r).dmg:0;this.gearCrit=SLOTS.reduce((n,slot)=>n+itemCrit(this.gearItem(slot)),0);
  const hp=(100+25*(this.skills.ascension||0)+15*(this.skills.vigor||0)+(a?itemStats(a).hp:0)+(h?itemStats(h).hp:0))*(1+.06*(this.skills.titanbody||0))*(1+.06*(this.skills.resolve||0))*(1+.06*(this.skills.ironliver||0))*(this.job==='drunkard'?1.2:1),gain=hp-this.maxHp;
  this.maxHp=hp;this.p.hp=Math.max(1,Math.min(hp,this.p.hp+Math.max(0,gain)));
}
addItem({kind,tier,job,crit=0,raid=false,element}){
  const item={id:this.nextItemId++,kind,tier,job:job||null,plus:0};const bonus=itemCrit({crit});if(bonus)item.crit=bonus;if(raid===true)item.raid=true;
  const affinity=normalizeElement(element);if(kind==='weapon'&&affinity!=='neutral')item.element=affinity;
  if(this.bag.length>=BAG_MAX){ // full bag: sell the weakest unworn piece (possibly the new one)
    const worn=new Set(Object.values(this.equipped));let worst=item;for(const i of this.bag)if(!worn.has(i.id)&&i.tier*100+i.plus<worst.tier*100+worst.plus)worst=i;
    this.gold+=sellPrice(worst);this.emit('auto_sold',{name:itemName(worst)});if(worst===item)return null;this.bag=this.bag.filter(i=>i!==worst);
  }
  this.bag.push(item);this.bag.sort((x,y)=>y.tier-x.tier||y.plus-x.plus);return item;
}
equipItem(id){
  const item=this.bag.find(i=>i.id===id);if(!item||!canEquip(item,this.level,this.job))return false;
  this.equipped[item.kind]=id;this.applyGear();this.cue('equip');this.emit('gear_changed',{slot:item.kind,name:itemName(item)});return true;
}
unequip(slot){if(!this.equipped[slot])return false;this.equipped[slot]=null;this.applyGear();this.emit('gear_changed',{slot});return true;}
sellItem(id){
  const item=this.bag.find(i=>i.id===id);if(!item||Object.values(this.equipped).includes(id))return false;
  this.bag=this.bag.filter(i=>i!==item);const price=sellPrice(item);this.gold+=price;this.cue('coin');this.emit('item_sold',{name:itemName(item),price});return price;
}
// Sells several bag pieces at once (worn pieces are skipped); returns the gold earned.
sellItems(ids){
  const want=new Set(ids),worn=new Set(Object.values(this.equipped)),sold=this.bag.filter(i=>want.has(i.id)&&!worn.has(i.id));if(!sold.length)return 0;
  const total=sold.reduce((a,i)=>a+sellPrice(i),0);this.bag=this.bag.filter(i=>!sold.includes(i));this.gold+=total;this.cue('coin');this.emit('items_sold',{count:sold.length,price:total});return total;
}
// Pieces that can never help this hero: other classes' weapons and anything no better than what is worn.
junkIds(){const worn=new Set(Object.values(this.equipped)),score=i=>i.tier*100+i.plus;
  return this.bag.filter(i=>!worn.has(i.id)&&((i.kind==='weapon'&&this.job!=='novice'&&i.job!==this.job)||(this.gearItem(i.kind)&&score(i)<=score(this.gearItem(i.kind))&&itemCrit(i)<=itemCrit(this.gearItem(i.kind))&&(i.kind!=='weapon'||normalizeElement(i.element)===this.attackElement())))).map(i=>i.id);}
// Enhancing costs gold and can fail from +3 up; a luck stone adds 25% and a guard stone keeps a
// +6-or-higher piece from dropping a level on failure. Returns 'success', 'fail', 'drop' or false.
enhanceChance(slot,luck=false){const item=this.gearItem(slot);if(!item||item.plus>=MAX_PLUS)return 0;return Math.min(1,ENHANCE_RATE[item.plus]+(luck&&this.supplies.luck>0?.25:0));}
// The forge changes a weapon's element (none back to neutral too) for gold and one element stone.
// Plus, crit and tier stay; only the element and its look change.
changeElement(itemId,element){
  const item=this.bag.find(i=>i.id===itemId),target=normalizeElement(element);
  if(!this.inTown||!item||item.kind!=='weapon'||!Object.hasOwn(ELEMENTS,element)||normalizeElement(item.element)===target)return false;
  const cost=elementChangeCost(item);
  if(this.gold<cost||(this.materials.elementStone??0)<1)return false;
  this.gold-=cost;this.materials.elementStone--;
  if(target==='neutral')delete item.element;else item.element=target;
  this.cue('forgeOk');this.emit('element_changed',{name:itemName(item),element:target});
  return true;
}
forgeMaterial(){return FORGE_MATERIALS.find(id=>(this.materials[id]??0)>=3);}
enhance(slot,{luck=false,guard=false,material=false}={}){

  const item=this.gearItem(slot);if(!item||item.plus>=MAX_PLUS)return false;const ore=material&&this.inTown?this.forgeMaterial():null;
  const cost=Math.ceil(enhanceCost(item)*(ore ? .7 : 1));if(this.gold<cost)return false;
  if(ore)this.materials[ore]-=3;
  const chance=this.enhanceChance(slot,luck);this.gold-=cost;if(luck&&this.supplies.luck>0&&ENHANCE_RATE[item.plus]<1)this.supplies.luck--;
  if(this.rng()<chance){item.plus++;this.applyGear();this.cue('forgeOk');this.emit('enhanced',{slot,plus:item.plus,name:itemName(item)});return 'success';}
  const risky=item.plus>=DROP_FROM,saved=risky&&guard&&this.supplies.guard>0;if(saved)this.supplies.guard--;
  if(risky&&!saved){item.plus--;this.applyGear();}
  this.cue('hurt');this.emit('enhance_failed',{slot,plus:item.plus,name:itemName(item),dropped:risky&&!saved});return risky&&!saved?'drop':'fail';
}
// ---- Town shop. Stock is rolled on first visit and refreshed free every 10 minutes of play.
ensureShop(){if(!this.shopStock.length||this.shopClock<=0||Math.max(...this.shopStock.map(s=>s.tier))<shopTier(this.level)){this.shopStock=rollStock(this.level,this.job,this.rng);this.shopClock=SHOP_REFRESH;}return this.shopStock;}
refreshShop(){const cost=refreshPrice(this.stage);if(this.gold<cost)return false;this.gold-=cost;this.shopStock=rollStock(this.level,this.job,this.rng);this.shopClock=SHOP_REFRESH;this.cue('coin');return true;}
buyGear(index){
  const offer=this.shopStock[index];if(!offer||offer.sold||this.gold<offer.price||this.bag.length>=BAG_MAX)return false;
  if(offer.kind==='weapon')return false;
  this.gold-=offer.price;offer.sold=true;const item=this.addItem(offer);this.cue('loot',TIERS[offer.tier].id);this.emit('bought',{name:itemName(item)});return item;
}
buySupply(id,count=1){
  if(!(Object.hasOwn(SUPPLIES,id)||Object.hasOwn(BUFFS,id))||!Number.isSafeInteger(count)||count<1||count>100)return false;const price=supplyPrice(id,this.stage)*count;if(this.gold<price)return false;this.gold-=price;
  if(id in BUFFS)this.buffs[id]+=BUFFS[id].seconds*count;else this.supplies[id]+=count;
  this.cue('coin');this.emit('bought',{id,count});return true;
}
// Auto-drink threshold as a fraction of max HP (0 turns auto-drinking off).
setPotionAt(v){this.potionAt=Math.max(0,Math.min(.9,Math.round(Number(v)*20)/20||0));return this.potionAt;}
craftMaterial(id){
 const recipe=RECIPES[id],item=id==='pet'?Object.keys(MATERIALS).find(k=>MATERIALS[k].rare&&this.materials[k]>0):recipe?.item;
 if(!this.inTown||!recipe||!item||(this.materials[item]??0)<recipe.count||this.gold<recipe.gold||(id==='pet'&&(!this.petId||this.petLevel(this.petId)>=MAX_PET_LV)))return false;
 this.materials[item]-=recipe.count;this.gold-=recipe.gold;
 if(id==='potions')this.supplies.potion+=2;
 if(id==='strong')this.supplies.strong=(this.supplies.strong??0)+1;
 if(id==='pet')this.petLv[this.petId]=(this.petLv[this.petId]??1)+1;
 this.cue('equip');return true;
}
usePotion(){if((this.supplies.potion+(this.supplies.strong??0))<=0||this.potionClock>0||this.p.hp>=this.maxHp||this.state!=='playing')return false;const strong=this.supplies.potion<=0;if(strong)this.supplies.strong--;else this.supplies.potion--;this.potionClock=POTION_COOLDOWN;this.p.hp=Math.min(this.maxHp,this.p.hp+this.maxHp*(strong?.6:POTION_HEAL));this.cue('equip');this.effects.push({kind:'ascend',x:this.p.x,y:this.p.y,life:.6,max:.6});this.emit('potion',{left:this.supplies.potion});return true;}
// Wears the best piece the hero's level allows in any slot that it improves.
equipBest(){
  for(const slot of SLOTS){
    const current=this.gearItem(slot),score=i=>i?i.tier*100+i.plus+itemCrit(i):-1;let best=null;
    for(const item of this.bag)if(item.kind===slot&&canEquip(item,this.level,this.job)&&score(item)>score(best))best=item;
    if(best&&score(best)>score(current)){this.equipped[slot]=best.id;this.applyGear();this.emit(slot==='weapon'?'weapon_up':'armor_up',{tier:best.tier,slot,name:itemName(best)});
      this.cue(slot==='weapon'?'forgeOk':'equip');if(slot==='weapon')this.effects.push({kind:'ascend',x:this.p.x,y:this.p.y,life:1,max:1});}
  }
}
// The best piece in the bag that is still level-locked, for the HUD hint.
lockedUpgrade(){let best=null;for(const item of this.bag){const cur=this.gearItem(item.kind);if(item.tier>(cur?cur.tier:-1)&&(item.kind!=='weapon'||item.job===this.job)&&!canEquip(item,this.level,this.job)&&(!best||item.tier>best.tier))best=item;}return best;}
// Gold and gear carry over to the next run.
stash(){return {marketApplied:[...this.marketApplied],paidGrants:[...this.paidGrants],raidJoined:this.raidJoined,pets:[...this.pets],petLv:{...this.petLv},petId:this.petId,petPity:this.petPity,gold:this.gold,bag:structuredClone(this.bag),equipped:{...this.equipped},nextItemId:this.nextItemId,supplies:{...this.supplies},potionAt:this.potionAt,showEquippedHelmet:this.showEquippedHelmet};}
loadStash(st){if(!st)return;this.marketApplied=Array.isArray(st.marketApplied)?st.marketApplied:[];this.showEquippedHelmet=st.showEquippedHelmet!==false;this.gold=st.gold||0;this.paidGrants=Array.isArray(st.paidGrants)?st.paidGrants:[];this.bag=structuredClone(st.bag||[]);this.equipped={weapon:null,armor:null,helmet:null,ring:null,...(st.equipped||{})};this.nextItemId=Math.max(st.nextItemId||1,...this.bag.map(i=>i.id+1));this.supplies={potion:0,luck:0,guard:0,egg:0,...(st.supplies||{})};if(typeof st.raidJoined==='number')this.raidJoined=st.raidJoined;if(typeof st.potionAt==='number')this.setPotionAt(st.potionAt);if(Array.isArray(st.pets)){this.pets=st.pets.filter(id=>petDef(id));this.petId=st.petId??null;this.petPity=st.petPity||0;this.petLv={...(st.petLv||{})};}this.applyGear();this.p.hp=this.maxHp;}
// Pulls every crystal and drop on the field to the hero; once per minute of play.
magnet(){if(this.inTown||this.state!=='playing'||this.magnetClock>0)return false;if(this.magnetLimited()){if(this.magnetCharges<=0)return false;this.magnetCharges--;this.magnetClock=MAGNET_GAP;}else this.magnetClock=MAGNET_COOLDOWN;for(const g of this.gems)g.pull=true;for(const g of this.coins)g.pull=true;for(const l of this.loot)l.pull=true;this.cue('portal');this.emit('magnet');this.effects.push({kind:'gust',x:this.p.x,y:this.p.y,r:220,life:.5,max:.5});return true;}
checkLevel(){
  if(this.level>=MAX_LEVEL){this.xp=Math.min(this.xp,this.need);return;}
  if(this.xp<this.need||this.state!=='playing')return;
  this.xp-=this.need;this.level++;this.skillPoints++;this.cue('levelUp');this.need=xpNeed(this.level);this.emit('level_up',{level:this.level});
   // Novices are never shown the skill-point prompt, so spend their points for them until they pick a class.
   if(this.job==='novice'||this.autoBuild)this.autoLearn();
  this.equipBest();
  if(this.level>=10&&this.job==='novice'&&!this.awaitingClass){
    if(this.holdPicks){this.awaitingClass=true;this.emit('class_unlocked');}else{this.state='awakening';this.emit('class_unlocked');return;}
  }
  this.checkLevel();
}
// While the player is away the class pick is banked; this opens it once they are back.
openPending(){
  if(this.state!=='playing'||this.holdPicks)return false;
  if(this.awaitingClass&&this.job==='novice'){this.state='awakening';return true;}
  return false;
}
// Auto-farming never ends the run: a defeat retreats to the start of the current stage.
// A defeat never ends the game: the hero falls back to farm the stage below.
retreat(){
  this.retreats++;this.p.hp=this.maxHp;this.p.inv=2;const failed=this.stage;
  // A failed challenge drops one stage, never below the world's first stage; falling while
  // farming keeps the same stage so repeated defeats do not slide the hero down.
  if(this.mode==='meadow'){
    const region=this.outdoorRegion;
    this.enterOutdoor(region);
    if(this.returnToVillageOnDefeat&&!this.holdPicks)this.enterTown(GATE_RETURN);
    this.emit('stage_failed',{stage:failed,meadow:true,region});this.cue('portal');return;
  }
  const floor=(stageInfo(failed).world-1)*STAGES_PER_WORLD+1;this.farmAt(this.mode==='challenge'?Math.max(floor,failed-1):failed,this.hard,floor);this.stageFailed=true;
  this.emit('retreat',{stage:failed});this.emit('stage_failed',{stage:failed,hard:this.hard});this.cue('portal');
  if(this.returnToVillageOnDefeat&&!this.holdPicks)this.enterTown(GATE_RETURN);
  else this.effects.push({kind:'ascend',x:this.p.x,y:this.p.y,life:1.2,max:1.2});
}
// Plain snapshot for saving; the stage restarts on restore and enemies respawn.
serialize(){
  const keep=['quests','materials','questTitle','gatherAt','fieldActivities','visitedOutdoor','marketApplied','outdoorRegion','valleyKills','forestSpringAt','forestKills','meadowKills','questStep','inTown','townBack','townPosition','job','appearance','look','name','t','stage','hard','cleared','stars','mode','autoChallenge','bossesDefeated','level','xp','need','kills','skills','slots','skillPoints','autoBuild','bag','equipped','nextItemId','gold','paidGrants','goldEarned','evolved','welcome','firstMoved','firstKill','magnetClock','awaitingClass','retreats','xpEarned','supplies','buffs','shopStock','shopClock','potionAt','showEquippedHelmet','magnetCharges','magnetGranted','pets','petLv','petId','petPity','raidJoined','riftClock','riftOffer','riftReward','fieldClaims'];
  const out={v:7,fieldLayout:1,hp:this.rift?.back.hp??this.p.hp};
  if(this.mode==='meadow'&&!this.inTown)out.meadowPosition={x:this.p.x,y:this.p.y};
  for(const k of keep)out[k]=structuredClone(this[k]);
  if(out.mode==='rift')out.mode='farm';
  if(this.raid?.key){
    const {mode,stage,hard,outdoorRegion,townPosition,position,hp}=this.raid.back;
    Object.assign(out,{mode,stage,hard,outdoorRegion,townPosition,hp,inTown:!!townPosition});
    if(mode==='meadow')out.meadowPosition=position;
    if(!this.raid.room)out.raidJoined=this.raid.back.previousRaid;
  }
  return out;
}
static restore(snap,rng=Math.random){
  const r=new Run(rng,{job:snap.job,appearance:snap.appearance,name:snap.name,look:snap.look});
  for(const [k,v] of Object.entries(snap))if(!['v','hp','maxHp','weaponTier','armorTier'].includes(k)&&k in r)r[k]=structuredClone(v);
  // v5 (15 worlds): old Hard stage k sat at difficulty 60+k, which is now normal stage 60+k.
  if((snap.v||0)<5)migrateHard(r);
  r.outdoorRegion=outdoorRegion(r.outdoorRegion).id;
  r.marketApplied=Array.isArray(r.marketApplied)?r.marketApplied:[];
  const visited=Array.isArray(r.visitedOutdoor)?r.visitedOutdoor:[];
  r.visitedOutdoor=OUTDOOR_REGIONS.filter(region=>visited.includes(region.id)).map(region=>region.id);
  if(!Array.isArray(snap.visitedOutdoor)){
    if(snap.mode==='meadow'||r.outdoorRegion!=='meadow')r.discoverOutdoor(r.outdoorRegion);
    if(r.valleyKills>0)r.discoverOutdoor('valley');
    else if(r.forestKills>0)r.discoverOutdoor('forest');
    else if(r.meadowKills>0)r.discoverOutdoor('meadow');
  }
  r.need=xpNeed(r.level);
  if(!AUTO_BUILDS.some(option => option.id === r.autoBuild))r.autoBuild=null;
  r.job=normalizeJob(r.job);for(const k of ['potion','luck','guard','egg'])if(!Number.isFinite(r.supplies[k]))r.supplies[k]=0;
  r.applyGear();r.p.hp=Math.max(1,Math.min(r.maxHp,snap.hp||r.maxHp));r.slots=r.slots.slice(0,activeSlots(r.job,r.level));r.mp=r.maxMp();
  if(r.mode==='meadow'){
    const layout=outdoorLayout(r.outdoorRegion),position=snap.meadowPosition;
    const keepPosition=position&&isInArena(position,16,layout.polygon)&&(snap.fieldLayout===1||layout.regionId!=='lumina');
    r.inTown=false;r.enterOutdoor(r.outdoorRegion,keepPosition?position:undefined);
  }
  else if(r.mode==='farm')r.farmAt(r.stage,r.hard);else if(!r.startChallenge(r.stage,r.hard))r.farmAt(r.stage,r.hard);
  r.questStep=restoreQuestStep(snap.v<7?Math.min(r.questStep,1):r.questStep);
  r.quests=restoreQuests(snap.quests,r.questStep,{meadow:r.meadowKills,forest:r.forestKills,valley:r.valleyKills});
  r.materials={...snap.materials};r.gatherAt={...snap.gatherAt};
  for(const {quest,rewards} of reconcileClaims(r.quests,r.fieldClaims))r.applyQuestReward(quest,rewards,false);

  if(snap.v<7||snap.inTown){
    r.inTown=false;
    r.enterTown(constrainTown(snap.inTown&&snap.townPosition?snap.townPosition:HOME_START));
    if(snap.inTown){
      const previousField=snap.mode==='meadow'&&snap.fieldLayout!==1?outdoorLayout(r.outdoorRegion):null;
      r.townBack=previousField?.spawn??snap.townBack??{x:0,y:0};
    }
  }
  if(r.riftReward)r.state='riftResult';
  r.emit('run_restored',{stage:r.stage,level:r.level});
  return r;
}
// EXP crystals: size follows the monster (slime < archer < elite < boss) and a random roll
// (x1 / x2 / x3). Rarely a gold crystal worth ~10x drops instead; elites often, bosses always add one.
// Party members in the same field (run.allies) raise EXP and drop chance on field kills.
partyAllies(){return this.mode==='meadow'&&!this.inTown?Math.min(3,this.allies.length):0;}
partyBonus(){const n=this.partyAllies();return {allies:n,xp:1+PARTY_XP_BONUS*n,drop:1+PARTY_DROP_BONUS*n};}
// Walks into a party member's field and lands beside them. Only fields you have already reached.
joinFriendField(id,position){
  if(this.mode==='raid'||this.mode==='rift'||this.p.hp<=0||!this.visitedOutdoor.includes(id))return false;
  if(!['playing','party'].includes(this.state))return false;
  this.state='playing';
  return this.enterOutdoor(id,position&&Number.isFinite(position.x)&&Number.isFinite(position.y)?{x:position.x+40,y:position.y+20}:undefined);
}
dropGems(e){
  const base=GEM_BASE[e.type]||1,r=this.rng(),mult=r<.12?3:r<.4?2:1,party=this.partyBonus().xp;
  this.gems.push({x:e.x,y:e.y,value:Math.round(base*mult*(e.xpMultiplier??1)*(e.meadowSlot?1:mobReward(e.tough))*party)});
  const goldChance=e.type==='boss'?1:e.type==='elite'?.25:.03;
  if(this.rng()<goldChance){
    const value=e.type==='boss'?Math.min(600,300+10*(this.eff()-1)):Math.max(25,base*10);this.gems.push({x:e.x-10,y:e.y-6,value,gold:true});this.emit('gold_gem',{value});}
}
hit(e,damage,continuous=false,element=this.attackElement()){
  if(this.inTown||e.hp<=0)return;if(e.mod==='shield'&&e.hp>e.max*.5)damage*=.5;
  let crit=false;const chance=this.critChance();if(!continuous&&chance>0&&this.rng()<chance){damage*=2;crit=true;}
  if(this.counterUntil>this.t)damage*=1.35;
  if(e.exposedUntil>this.t)damage*=1.35;
  const matchup=elementMultiplier(element,e.element);
  damage*=matchup;
  if(e.raid&&this.raid){
    if(this.raid.key&&(!this.raid.room||this.raid.fell))return;
    this.raid.dmg+=damage;
  }
  if(!e.raid||!this.raid?.key)e.hp-=damage;
  if(!continuous)this.cue(crit?'crit':'hit',{cls:this.job==='mage'?'mage':this.job==='gunner'?'archer':'blade',volume:crit?.88:.55});e.flash=.12;
  if(continuous&&e.damageText?.life>.12&&e.damageText.matchup===matchup){e.damageText.value+=damage;}else{const text={kind:'number',targetId:e.id,x:e.x,y:e.y-e.r*2-12,life:continuous ? .4 : .75,max:continuous ? .4 : .75,value:damage,crit,matchup};this.effects.push(text);if(continuous)e.damageText=text;}
  if(e.hp<=0){
    if(e.id===this.targetId)this.clearTarget();
    this.kills++;this.cue(e.type==='boss'?'bossDown':'kill');if(!this.firstKill){this.firstKill=true;this.emit('first_kill');}
    if(this.mode==='rift')return;
    if(this.mode==='meadow')fieldCombatKill(this,e);
    if(this.mode==='meadow'){
      const stones=e.outdoorBoss?ELEMENT_STONES_FROM.boss:e.namedElite?ELEMENT_STONES_FROM.elite:this.rng()<ELEMENT_STONE_CHANCE?1:0;
      if(stones){this.materials.elementStone=(this.materials.elementStone??0)+stones;this.emit('element_stone',{count:stones});}
    }
    const region=this.mode==='meadow'?outdoorRegion(this.outdoorRegion):null;
    if(e.outdoorBoss){
      this.fieldClaims[e.outdoorBoss]=true;
      this.questEvent({type:'boss',region:this.outdoorRegion});
      if(!e.bossReplay){
       const reward=rollOutdoorBossGear(e.bossLevel,this.job,this.rng,region?.element);
       const stored=this.addItem(reward);
       this.emit('outdoor_boss_won',{region:this.outdoorRegion,name:e.bossName,reward:itemName(reward),stored:!!stored});
      }else this.emit('outdoor_boss_replay_won',{name:e.bossName});

      this.cue('clear');
    }
    if(e.caravanGuard&&!caravanAmbush(this))this.fieldClaims['meadow-caravan-ambush']=true;
    if(e.forestGuardian&&!this.fieldClaims['forest-ruins']){
      this.fieldClaims['forest-ruins']=true;this.supplies.luck++;
      this.emit('forest_guardian_won');this.cue('loot','rare');
    }
    if(e.fieldRune&&!this.fieldClaims[e.fieldRune]){
      this.fieldClaims[e.fieldRune]=true;this.supplies.luck++;
      this.emit('field_rune_won');this.cue('loot','rare');
    }
    this.dropGems(e);
    const gold=Math.round((GOLD_DROP[e.type]||1)*(e.mini?.5:1)*(e.meadowSlot?1:mobReward(e.tough))*stageScale(STAGE_GOLD,LATE_GOLD,this.eff()));this.coins.push({x:e.x+8,y:e.y+4,value:gold});
    const localDrop=e.habitatDrop;
    const fixedDrop=localDrop&&(localDrop.kind!=='weapon'||this.job!=='novice')&&this.rng()<localDrop.chance*this.partyBonus().drop;
    const drop=e.outdoorBoss?null:fixedDrop
      ?{kind:localDrop.kind,tier:localDrop.tier,job:localDrop.kind==='weapon'?this.job:null}
      :rollDrop(e.type,this.lootBase(),this.job,this.rng,(e.meadowSlot?region?.dropScale??1:1)*this.partyBonus().drop,region?.element??stageElement(stageInfo(this.stage).world));
    if(fixedDrop&&drop?.kind==='weapon')drop.element=normalizeElement(localDrop.element??rollWeaponElement(this.rng,region?.element));
    if(drop){this.loot.push({...drop,x:e.x,y:e.y,id:this.nextId++});this.emit('loot_drop',{kind:drop.kind,tier:drop.tier});}
    if(this.skills.bloodlust||this.skills.soulsteal)this.p.hp=Math.min(this.maxHp,this.p.hp+this.maxHp*.004*((this.skills.bloodlust||0)+(this.skills.soulsteal||0)));
    if(e.mod==='burst'){this.effects.push({kind:'explosion',x:e.x,y:e.y,r:60,lv:1,style:'fire',hostile:true,life:.4,max:.4});if(Math.hypot(this.p.x-e.x,this.p.y-e.y)<60+16)this.damage(10,'burst');}
    if(e.valleyTrial&&!this.enemies.some(peer=>peer.valleyTrial===e.valleyTrial&&peer.hp>0)){
      if(e.valleyTrial===VALLEY_AMBER_EVENT.id&&!this.fieldClaims[e.valleyTrial]){
        this.fieldClaims[e.valleyTrial]=true;
        const xp=xpNeed(29)+Math.ceil(xpNeed(28)*.45);
        this.xp+=xp;this.xpEarned+=xp;this.supplies.potion+=10;
        this.emit('valley_amber_won',{xp});
      }else if(!this.fieldClaims[`${e.valleyTrial}:guard`]){
        this.fieldClaims[`${e.valleyTrial}:guard`]=true;
        this.emit('valley_guard_won');
      }
    }
    if(this.mode==='meadow'&&e.meadowSlot){
      this.meadowRespawns.set(e.meadowSlot,this.t+(outdoorRegion(this.outdoorRegion).respawnSeconds??MEADOW_RESPAWN_SECONDS));
      const counter={meadow:'meadowKills',forest:'forestKills',valley:'valleyKills'}[this.outdoorRegion];
      if(counter)this[counter]++;
      this.questEvent({type:'kill',region:this.outdoorRegion,habitat:e.habitat,enemyType:e.type});

    }
    if(this.mode==='challenge'&&!e.guardian)this.stageKills++;
    if(e.guardian&&this.mode==='challenge')this.clearStage();
  }
}
// Defeating the guardian opens the next, harder stage instead of ending the run.
// Gear quality follows the world (and Hard mode adds two tiers' worth).
// Gear level of the area: worlds 5-6 reach the Lv.50-60 tiers, hard mode the Lv.70-80 ones.
lootBase(){return Math.min(TIERS.length-3,[0,0,1,2,4,5,6,7,8,9,10,11,11,12,13,13][stageInfo(this.stage).world-1]+(this.hard?3:0));}
clearStage(){
  const stage=this.stage,hard=this.hard,track=hard?'hard':'normal',key=(hard?'h':'n')+stage,time=this.t-this.stageStart,info=stageInfo(stage);
  const stars=1+(time<=parTime(stage)?1:0)+(!this.stageFailed&&this.p.hp>=this.maxHp*.5?1:0);this.stars[key]=Math.max(this.stars[key]||0,stars);
  const first=stage>this.cleared[track];if(first){this.cleared[track]=stage;const bonus=Math.round(40*info.sub*(info.sub===10?3:1)*stageScale(STAGE_GOLD,LATE_GOLD,this.eff()));this.gold+=bonus;this.goldEarned+=bonus;}
  this.bossesDefeated++;this.emit('stage_clear',{stage,hard,stars,first,label:info.label});this.cue('clear');
  this.p.hp=Math.min(this.maxHp,this.p.hp+this.maxHp*.35);this.effects.push({kind:'ascend',x:this.p.x,y:this.p.y,life:1.4,max:1.4});
  if(stage<LAST_STAGE)this.startChallenge(stage+1,hard);
  else{if(!hard&&first)this.emit('hard_unlocked');this.farmAt(LAST_STAGE,hard);}
}
end(reason){if(this.state==='ended')return;this.state='ended';this.cue('death');this.result=reason;this.emit('run_end',{reason,kills:this.kills,level:this.level,stage:this.stage,weaponTier:this.weaponTier,armorTier:this.armorTier,build:{...this.skills}});}
// Normal world-six mobs soften by 35%; boss tuning, Hard and raids keep their own curves.
lateMobDamageScale(boss){return !this.hard&&this.mode!=='raid'&&this.stage>=51&&!(boss?.damageScale<1) ? .65 : 1;}
damage(n,source){
  if(this.inTown)return;
  if(this.state!=='playing'||(this.raid?.key&&(!this.raid.room||this.raid.fell)))return;
  if(this.dodgeUntil>this.t){
    if(this.counterUntil<=this.t){
      this.counterUntil=this.t+1.8;
      this.attack=Math.min(this.attack,.12);
      this.cue('equip');this.emit('perfect_dodge');
      this.effects.push({kind:'ascend',x:this.p.x,y:this.p.y,life:.55,max:.55});
    }
    return;
  }
  if(this.p.inv>0)return;const boss=this.enemies.find(e=>e.type==='boss'&&e.hp>0),berserk=this.enemies.find(e=>e.berserk&&e.hp>0);n*=stageScale(STAGE_HIT,LATE_HIT,this.eff())*(1-this.guard)*(1-.025*(this.skills.titanbody||0))*(boss?.damageScale??1)*(berserk?berserk.berserkScale??2:1)*(this.mode==='raid'?.5:1)*this.lateMobDamageScale(boss);
  cancelGather(this);
  this.p.hp=Math.max(0,this.p.hp-n);this.p.inv=.8;this.cue('hurt');this.emit('damage_taken',{source,damage:n});this.effects.push({kind:'hurt',x:this.p.x,y:this.p.y,life:.25,max:.25});
  if(this.p.hp<=0){if(this.raid?.key){this.raid.fell=true;}else if(this.mode==='raid')this.finishRaid(true);else if(this.mode!=='rift')this.retreat();}
}
selectTarget(id,automatic=false){
  if(this.inTown)return null;
  const target=this.enemies.find(e=>e.id===id&&e.hp>0);
  if(!target||Math.hypot(target.x-this.p.x,target.y-this.p.y)>900)return null;
  if(this.targetId!==id){this.clearTarget();this.targetId=id;}
  this.targetManual=!automatic;
  return target;
}
clearTarget(){this.targetId=null;this.chase=false;this.targetManual=false;this.queuedSkill=null;}
currentTarget(){
  if(this.targetId===null)return null;
  const target=this.enemies.find(e=>e.id===this.targetId&&e.hp>0);
  if(this.inTown||!target||Math.hypot(target.x-this.p.x,target.y-this.p.y)>900){this.clearTarget();return null;}
  return target;
}
cycleTarget(){
  const targets=this.alive().map(enemy=>({enemy,d:Math.hypot(enemy.x-this.p.x,enemy.y-this.p.y)}))
    .filter(({d})=>d<=600).sort((a,b)=>a.d-b.d||a.enemy.id-b.enemy.id);
  const next=targets[(targets.findIndex(({enemy})=>enemy.id===this.targetId)+1)%targets.length];
  return next?this.selectTarget(next.enemy.id):null;
}
inRange(target,range){return !!target&&Math.hypot(target.x-this.p.x,target.y-this.p.y)<=range+16+target.r;}
targetMovement(target,range){
  if(!target||this.inRange(target,range))return {x:0,y:0};
  const x=target.x-this.p.x,y=target.y-this.p.y,d=Math.hypot(x,y);
  return {x:x/d,y:y/d};
}
alive(){return this.enemies.filter(e=>e.hp>0);}
nearest(range,from=this.p){let best=null,bestD=range;for(const e of this.enemies){if(e.hp<=0)continue;const d=Math.hypot(e.x-from.x,e.y-from.y);if(d<bestD){best=e;bestD=d;}}return best;}
within(r,from=this.p){return this.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-from.x,e.y-from.y)<r+e.r*.5);}
closestList(r,count){return this.within(r).sort((a,b)=>Math.hypot(a.x-this.p.x,a.y-this.p.y)-Math.hypot(b.x-this.p.x,b.y-this.p.y)).slice(0,count);}
later(t,fn){this.delayed.push({t,fn});}
blast(x,y,r,damage,lv=1,style='fire',skill=null,element=this.attackElement()){this.cue(style==='holy'?'smite':'slam',{volume:.7});this.effects.push({kind:'explosion',x,y,r,lv,style,skill,life:.4+.04*lv,max:.4+.04*lv});for(const e of this.within(r,{x,y}))this.hit(e,damage,false,element);}
fire(x,y,angle,speed,props){this.shots.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,friendly:true,hit:new Set(),element:this.attackElement(),...props});}

fireAt(target,y,speed,props,spread=0){
  const x=this.p.x,angle=Math.atan2(target.y-y,target.x-x);
  this.fire(x,y,angle+spread,speed,{life:1.25,steerAfter:this.t+.045,...props,targetId:target.id,travelSpeed:speed});
}
advanceShot(shot,dt){
  const target=shot.targetId===undefined?null:this.enemies.find(e=>e.id===shot.targetId&&e.hp>0);
  if(shot.targetId!==undefined&&!target){shot.life=0;return;}
  if(target&&this.t>=shot.steerAfter){
    const dx=target.x-shot.x,dy=target.y-shot.y,d=Math.hypot(dx,dy)||1;
    const speed=dt>0?Math.min(shot.travelSpeed,d/dt):shot.travelSpeed;
    shot.vx=dx/d*speed;shot.vy=dy/d*speed;
  }
  shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;shot.life-=dt;
}
impactShot(shot,target){
  const {damage,element,tier,splash}=shot;
  if(!shot.impactArea)this.hit(target,damage,false,element);
  if(shot.slows)target.slow=1.6;
  if(shot.style==='ice')target.frostUntil=this.t+1.6;
  if(shot.blast){
    const origin=shot.impactArea?target:shot;
    this.blast(origin.x,origin.y,shot.blast,damage*(shot.impactArea?1:.5),1,shot.style==='orb'?'holy':'fire',null,element);
  }
  if(!splash)return;
  const center={x:target.x,y:target.y};
  this.effects.push({kind:'arcane',...center,r:splash,tier,element,life:.35,max:.35});
  for(const enemy of this.within(splash,center))if(enemy!==target)this.hit(enemy,damage,false,element);
  if(tier>=2)this.later(.35,()=>{
    const r=splash*.8;
    this.effects.push({kind:'arcane',...center,r,tier,element,life:.3,max:.3});
    for(const enemy of this.within(r,center))this.hit(enemy,damage*.5,false,element);
  });
  if(tier>=3){
    const nearby=this.within(splash,center).sort((a,b)=>Math.hypot(a.x-center.x,a.y-center.y)-Math.hypot(b.x-center.x,b.y-center.y));
    let from=center;
    for(const enemy of nearby.slice(0,3)){
      this.effects.push({kind:'lightning',x:from.x,y:from.y,tx:enemy.x,ty:enemy.y,element,life:.25,max:.25});
      this.hit(enemy,damage*.6,false,element);from=enemy;
    }
  }
}
dodgeLeft(){return Math.max(0,this.dodgeReadyAt-this.t);}
canDodge(){return this.state==='playing'&&!this.inTown&&this.p.hp>0&&this.dodgeLeft()<=0;}
dodge(input){
  if(!this.canDodge())return false;
  let {x=0,y=0}=input||{};
  if(Math.hypot(x,y)<.15)[x,y]=DODGE_DIRECTIONS[this.direction]||[this.facing,0];
  const length=Math.hypot(x,y)||1;
  this.dodgeVector={x:x/length,y:y/length};this.dodgeReadyAt=this.t+DODGE_COOLDOWN;
  this.dodgeUntil=this.t+DODGE_TIME;
  this.effects.push({kind:'dashline',x:this.p.x,y:this.p.y,
    tx:this.p.x+x/length*92,ty:this.p.y+y/length*92,color:'#7ff4da',width:13,life:.24,max:.24});
  this.cue('swing');this.emit('dodge');
  return true;
}
move(dt,input){
  const p=this.p,previousX=p.x,previousY=p.y;
  const dodging=this.dodgeUntil>this.t;
  if(dodging)input=this.dodgeVector;
  const len=Math.hypot(input.x,input.y),k=1/Math.max(1,len),speed=dodging?DODGE_SPEED:SPEED;
  // Velocity eases toward the input instead of snapping, which also filters touch-drag jitter.
  const blend=dodging?1:1-Math.exp(-dt*ACCEL),tx=len>.05?input.x*k*speed:0,ty=len>.05?input.y*k*speed:0;
    if(!dodging&&Math.hypot(this.vel.x,this.vel.y)>SPEED+1){this.vel.x=tx;this.vel.y=ty;}
  this.vel.x+=(tx-this.vel.x)*blend;this.vel.y+=(ty-this.vel.y)*blend;
  if(len<=.05&&Math.hypot(this.vel.x,this.vel.y)<4){this.vel.x=0;this.vel.y=0;}
  if(len>.05){this.direction=directionFor(input.x,input.y,this.direction);if(input.x)this.facing=Math.sign(input.x);if(!this.firstMoved){this.firstMoved=true;this.emit('first_move');}}
  p.x+=this.vel.x*dt;p.y+=this.vel.y*dt;Object.assign(p,this.constrainField(p,16));
  const traveled=Math.hypot(p.x-previousX,p.y-previousY);this.motionDistance+=traveled;
  // A short coast after release keeps the run cycle; standing still switches to idle.
  this.moving=dt>0&&traveled/dt>18;
}

basicAttack(dt,speed,area,enabled=true){
  this.attack=Math.max(0,this.attack-dt);
  if(!enabled)return;
  const target=this.currentTarget();
  if(this.attack>0||!this.inRange(target,ATTACK_RANGE[this.job]))return;
  if(extraBasic(this,speed,area,target))return;
  const p=this.p,tier=this.weaponTier,job=this.job,power=this.power();
  const a=Math.atan2(target.y-p.y,target.x-p.x),element=this.attackElement();this.aim=a;
  if(job==='gunner'){
    this.attack=(tier>=5?.21:.3)/speed;this.swing=.12;this.cue('shot',{heavy:tier>=4,volume:.6});
    const count=tier>=3?3:tier>=2?2:1;
    for(let i=0;i<count;i++)this.fireAt(target,p.y-30,620,{physical:true,style:'bullet',tier,damage:(9+this.level*.8)*power,blast:tier>=4?55:0},(i-(count-1)/2)*.12);
    this.effects.push({kind:'muzzle',element,x:p.x+Math.cos(a)*30,y:p.y-30+Math.sin(a)*30,a,tier,life:.08,max:.08});return;
  }
  if(job==='mage'){
    this.attack=(tier>=5?.56:.75)/speed;this.swing=.2;this.cue('spell',{volume:.6});
    const splash=150*area*(tier>=1?1.1:1)*(tier>=4?1.15:1);
    this.fireAt(target,p.y-36,570,{style:'orb',tier,damage:(16+this.level*1.4)*power,splash});
    return;
  }
  const knight=job==='knight',r=(knight?120:110)*area*(knight&&tier>=1?1.1:1);
  this.attack=(knight?(tier>=5?.45:.6):.65)/speed;this.swing=.2;this.cue(knight&&tier>=2?'slash':'swing');
  const damage=(18+this.level*1.5)*(knight?1.3:1)*power;
  this.effects.push({kind:'slash',element,x:p.x,y:p.y,r,tier:knight?tier:-1,life:.3,max:.3});
  this.hit(target,damage);
  if(!knight)return;
  const origin={x:target.x,y:target.y};
  for(const enemy of this.within(r,origin))if(enemy!==target)this.hit(enemy,damage);
  if(tier>=4)this.later(.15,()=>{
    this.effects.push({kind:'slash',element,...origin,r,tier,life:.25,max:.25});
    for(const enemy of this.within(r,origin))this.hit(enemy,damage*.6,false,element);
  });
  if(tier>=2){
    const n=tier>=3?3:1,angle=Math.atan2(target.y-(p.y-20),target.x-p.x);
    for(let i=0;i<n;i++)this.fire(p.x,p.y-20,angle+(i-(n-1)/2)*.28,380,{life:.8,style:'crescent',tier,damage:damage*.7,radius:24});
  }
}

frostChainReady(){return this.skills.ice>=3&&this.skills.spark>=3&&this.slots.includes('ice')&&this.slots.includes('spark');}
frostChain(origin,power){
  origin.frostUntil=0;
  const x=origin.x,y=origin.y;
  const targets=this.within(145,origin).filter(e=>e!==origin)
    .sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,3);
  this.effects.push({kind:'arcane',skill:'frostchain',x,y,r:70,lv:3,life:.42,max:.42});
  if(origin.hp>0)this.hit(origin,18*power);
  for(const e of targets){
    this.effects.push({kind:'lightning',skill:'frostchain',x,y,tx:e.x,ty:e.y,life:.4,max:.4});
    this.hit(e,24*power);
  }
  this.cue('cast');
  this.emit('frost_chain',{hits:targets.length});
}
castSkills(area,ids=this.slots,mult=1){
  const target=this.currentTarget(),center=target?{x:target.x,y:target.y}:{x:this.p.x,y:this.p.y};
  ids=ids.filter(id=>SKILL_TARGETING[id]?.targeting!=='enemy'||target);
  castExtra(this,area,ids,mult,target,center);
  const group=(r,count)=>this.within(r,center)
    .sort((a,b)=>Math.hypot(a.x-center.x,a.y-center.y)-Math.hypot(b.x-center.x,b.y-center.y)).slice(0,count);
  const p=this.p,s={},sp=this.skillPower()*mult;for(const id of ids)if(this.skills[id])s[id]=this.skills[id];
  // The hero strikes a pose for the grandest skill in the volley (class skills first).
  let lead=null;for(const id of Object.keys(s))if(SKILL_POSE[id]&&(!lead||(SKILLS.find(k=>k.id===id).job?10:0)+s[id]>(SKILLS.find(k=>k.id===lead).job?10:0)+s[lead]))lead=id;
  if(lead)this.pose={kind:SKILL_POSE[lead],skill:lead,life:.5,max:.5};
  if(s.ice){if(target){const angle=Math.atan2(target.y-p.y,target.x-p.x),count=this.evolved.blizzard?5:s.ice;for(let i=0;i<count;i++)this.fire(p.x,p.y,angle+(i-(count-1)/2)*.18,340,{life:2,style:'ice',slows:true,damage:(this.evolved.blizzard?42:24)*sp});}}
  if(s.spark){
    const targets=group(155*area,2+s.spark);
    const frozen=this.frostChainReady()?targets.find(e=>e.frostUntil>this.t):null;
    let from=p;
    for(const e of targets){
      this.effects.push({kind:'lightning',x:from.x,y:from.y,tx:e.x,ty:e.y,life:.3,max:.3});
      this.hit(e,(27+s.spark*9)*sp);from=e;
    }
    if(frozen&&this.enemies.includes(frozen))this.frostChain(frozen,sp);
  }
  if(s.gust){const r=160*area;this.effects.push({kind:'gust',x:center.x,y:center.y,r,life:.5,max:.5});for(const e of this.within(r,center)){this.hit(e,(18+s.gust*8)*sp);const a=Math.atan2(e.y-center.y,e.x-center.x);e.x+=Math.cos(a)*65;e.y+=Math.sin(a)*65;}}
  // Class skills grow to Lv.5: every level adds reach/count, and `lv` drives how grand the visual is.
  if(s.whirl){const lv=s.whirl;this.cue('slash');this.zones.push({kind:'whirl',lv,follow:true,x:p.x,y:p.y,r:(115+12*lv)*area,life:1+.1*lv,max:1+.1*lv,dps:(38+20*lv)*sp});}
  if(s.wave){const lv=s.wave;if(target){this.cue('swing');const a=Math.atan2(target.y-(p.y-20),target.x-p.x),n=lv+1;for(let i=0;i<n;i++)this.fire(p.x,p.y-20,a+(i-(n-1)/2)*.26,400+20*lv,{life:.9+.05*lv,style:'crescent',lv,tier:this.weaponTier,damage:(30+12*lv)*sp,radius:24+3*lv});}}
  if(s.judgement){const lv=s.judgement;this.cue('holy');for(const e of group(120*area,1+lv)){const x=e.x,y=e.y;this.effects.push({kind:'blade',lv,x,y,life:.5,max:.5});this.later(.35,()=>this.blast(x,y,(50+6*lv)*area,(60+25*lv)*sp,lv,'holy'));}}
  if(s.meteor){this.cue('cast');const lv=s.meteor,pool=[center,...group(125*area,6)];for(let i=0;i<lv;i++){const e=i===0?center:pool[Math.floor(this.rng()*pool.length)],x=e.x,y=e.y,r=(80+8*lv)*area;this.effects.push({kind:'meteor',lv,x,y,r,life:.7,max:.7});this.later(.7,()=>this.blast(x,y,r,(70+30*lv)*sp,lv,'fire'));}}
  if(s.vortex){const lv=s.vortex,e=center;this.cue('spell');this.zones.push({kind:'vortex',lv,x:e.x,y:e.y,r:(100+10*lv)*area,life:2.2+.2*lv,max:2.2+.2*lv,dps:(24+12*lv)*sp,pull:90+10*lv});}
  if(s.nova){this.cue('holy');const lv=s.nova,r=(190+20*lv)*area,dmg=(35+15*lv)*sp;this.effects.push({kind:'nova',lv,x:center.x,y:center.y,r,life:.6,max:.6});for(const e of this.within(r,center))this.hit(e,dmg);
    if(lv>=4)this.later(.3,()=>{this.effects.push({kind:'nova',lv,...center,r:r*1.15,life:.6,max:.6});for(const e of this.within(r*1.15,center))this.hit(e,dmg*.6);});}
  if(s.scatter){const lv=s.scatter,e=target;if(e){this.cue('shot',{heavy:true});const a=Math.atan2(e.y-(p.y-30),e.x-p.x),n=5+2*lv;for(let i=0;i<n;i++)this.fire(p.x,p.y-30,a+(i/(n-1)-.5)*.75,520,{life:.45+.03*lv,physical:true,style:'pellet',lv,tier:this.weaponTier,pierce:lv>=4?1:0,damage:(12+4*lv)*sp});this.effects.push({kind:'muzzle',lv,x:p.x+Math.cos(a)*30,y:p.y-30+Math.sin(a)*30,a,tier:this.weaponTier,life:.12,max:.12});}}
  if(s.grenade){this.cue('swing',{volume:.6});const lv=s.grenade,r=(75+6*lv)*area,dmg=(45+20*lv)*sp;for(const e of group(125*area,lv)){const x=e.x,y=e.y;this.effects.push({kind:'lob',lv,x:p.x,y:p.y-30,tx:x,ty:y,life:.55,max:.55});this.later(.55,()=>{this.blast(x,y,r,dmg,lv,'fire');
    // Lv.5 cluster bomb: four bomblets scatter after the main blast.
    if(lv>=5)this.later(.25,()=>{for(let k=0;k<4;k++){const b=k*Math.PI/2+.4;this.blast(x+Math.cos(b)*r*.8,y+Math.sin(b)*r*.6,40,dmg*.35,3,'fire');}});});}}
  // ---- v0.19 class skills.
  if(s.charge){const lv=s.charge,a=target?Math.atan2(target.y-p.y,target.x-p.x):this.aim;this.cue('slash');this.line(p.x,p.y,a,(240+30*lv)*area,40+4*lv,(55+22*lv)*sp,lv,'#bfefff');}
  if(s.quake){const lv=s.quake,r=(130+15*lv)*area;this.cue('slam');this.effects.push({kind:'explosion',x:center.x,y:center.y,r,lv,style:'earth',life:.5,max:.5});for(const e of this.within(r,center)){this.hit(e,(40+18*lv)*sp);e.slow=Math.max(e.slow,1.5);}}
  if(s.bladerain){const lv=s.bladerain;this.cue('holy');for(let i=0;i<4+2*lv;i++){const a=this.rng()*Math.PI*2,d=i===0?0:60+this.rng()*240,x=center.x+Math.cos(a)*d,y=center.y+Math.sin(a)*d*.75;this.effects.push({kind:'blade',lv:Math.min(lv,3),x,y,life:.5,max:.5});this.later(.35,()=>this.blast(x,y,45*area,(30+12*lv)*sp,Math.min(lv,3),'holy'));}}
  if(s.blizzard2){const lv=s.blizzard2,e=center;this.cue('spell');this.zones.push({kind:'blizzard',lv,x:e.x,y:e.y,r:(110+12*lv)*area,life:2.5+.2*lv,max:2.5+.2*lv,dps:(20+10*lv)*sp,slows:true});}
  if(s.thunder){const lv=s.thunder;this.cue('holy');for(const e of group(140*area,1+lv)){this.effects.push({kind:'lightning',x:e.x+20,y:e.y-280,tx:e.x,ty:e.y,life:.3,max:.3});this.effects.push({kind:'explosion',x:e.x,y:e.y,r:40,lv:Math.min(lv,3),style:'holy',life:.35,max:.35});this.hit(e,(45+20*lv)*sp);}}
  if(s.beam){const lv=s.beam,e=target;if(e){this.cue('spell');this.line(p.x,p.y-30,Math.atan2(e.y-(p.y-30),e.x-p.x),480*area,30+3*lv,(40+18*lv)*sp,lv,'#d8a8ff');}}
  if(s.rocket){const lv=s.rocket,e=target;if(e){this.cue('shot',{heavy:true});const a=Math.atan2(e.y-(p.y-30),e.x-p.x),n=1+Math.floor(lv/2);for(let i=0;i<n;i++)this.fire(p.x,p.y-30,a+(i-(n-1)/2)*.16,460,{life:1,style:'rocket',lv,tier:this.weaponTier,pierce:0,damage:(50+20*lv)*sp,blast:(60+6*lv)*area});}}
  if(s.mine){const lv=s.mine;this.cue('swing',{volume:.5});for(let i=0;i<lv+1;i++){const a=this.rng()*Math.PI*2,d=60+this.rng()*70;this.zones.push({kind:'mine',lv,x:center.x+Math.cos(a)*d,y:center.y+Math.sin(a)*d*.7,r:16,trigger:(70+6*lv)*area,dmg:(60+25*lv)*sp,life:8,max:8});}}
  if(s.barrage){const lv=s.barrage,e=center;if(e){this.cue('shot',{heavy:true});const x=e.x,y=e.y;for(let k=0;k<5+2*lv;k++)this.later(k*.08,()=>this.blast(x+(this.rng()-.5)*110,y+(this.rng()-.5)*70,40*area,(18+8*lv)*sp,Math.min(lv,3),'fire'));}}

  // Ascended casts use bounded volleys and the existing renderer's large effects.
  if(s.heavensword||s.starfall||s.orbital){const id=s.heavensword?'heavensword':s.starfall?'starfall':'orbital',lv=s[id],e=center;if(e){this.cue('holy');const x=e.x,y=e.y,n=id==='heavensword'?1:3;for(let k=0;k<n;k++){const delay=.35+k*.25;this.effects.push({kind:id==='starfall'?'meteor':'blade',skill:id,lv:5,x,y,r:160*area,life:delay,max:delay});this.later(delay,()=>this.blast(x,y,(140+5*lv)*area,(id==='heavensword'?220+45*lv:95+20*lv)*sp,5,id==='starfall'?'fire':'holy',id));}}}
  if(s.dragonstorm){const lv=s.dragonstorm;this.cue('slash');this.zones.push({kind:'whirl',skill:'dragonstorm',lv:5,follow:true,x:p.x,y:p.y,r:(185+5*lv)*area,life:3,max:3,dps:(90+18*lv)*sp});}
  if(s.singularity){const lv=s.singularity,e=center;this.cue('spell');this.zones.push({kind:'vortex',skill:'singularity',lv:5,x:e.x,y:e.y,r:(180+5*lv)*area,life:4,max:4,dps:(65+14*lv)*sp,pull:150});}
  if(s.divinenova){const lv=s.divinenova;this.cue('holy');for(let k=0;k<2;k++)this.later(k*.35,()=>{const r=(260+8*lv)*area;this.effects.push({kind:'nova',skill:'divinenova',lv:5,...center,r,life:.7,max:.7});for(const e of this.within(r,center))this.hit(e,(150+30*lv)*sp);});}
  if(s.worldsplitter||s.railgun){const lv=s.worldsplitter||s.railgun,e=target;if(e){this.cue(s.worldsplitter?'slash':'shot');const a=Math.atan2(e.y-p.y,e.x-p.x);for(let k=0;k<(s.railgun?2:1);k++)this.line(p.x,p.y,a+(k-.5)*(s.railgun?.08:0),750*area,65+3*lv,(250+45*lv)*sp,5,s.railgun?'#9fffff':'#ffe6a0',s.railgun?'railgun':'worldsplitter');if(s.worldsplitter)for(const e of this.within(220*area)){const a=Math.atan2(e.y-p.y,e.x-p.x);e.x+=Math.cos(a)*70;e.y+=Math.sin(a)*70;}}}
  if(s.annihilation){const lv=s.annihilation,e=target;if(e){this.cue('shot',{heavy:true});const a=Math.atan2(e.y-p.y,e.x-p.x);for(let k=0;k<5;k++)this.fire(p.x,p.y-20,a+(k-2)*.1,520,{life:1.5,style:'rocket',skill:'annihilation',lv:5,tier:this.weaponTier,pierce:0,damage:(65+14*lv)*sp,blast:150*area});}}

}
// Full cooldown of a cast skill in seconds (before haste), shortened by mana flow.
skillCooldown(id){return BASE_CD*SKILL_CD[id]*(1-.06*(this.skills.manaflow||0));}
// Counts each slotted skill down on its own; a fresh slot starts staggered so skills do not all fire at once.
// Turning AUTO on spreads the skills that are already ready one SKILL_STAGGER apart, in slot order,
// instead of casting every one of them on the same frame.
maxMp(){return maxMana(this.job,this.level,this.skills);}
manaCost(id){return skillManaCost(id,this.level);}
// Mana regen runs on real time; it triples when no monster is near so a short pause refills the pool.
regenMana(dt){const max=this.maxMp(),idle=!this.nearest(MANA_ENGAGE);this.mp=Math.min(max,Math.max(0,(this.mp??max)+max*MANA_REGEN*(idle?MANA_IDLE_REGEN:1)*(1+.08*(this.skills.manaflow||0))*dt));}
tickSkills(dt,area,autoCombat=true){
  for(const id in this.castGlow){this.castGlow[id]-=dt;if(this.castGlow[id]<=0)delete this.castGlow[id];}
  if(autoCombat&&!this.autoSkillsOn){let k=0;for(const id of this.slots)if(SKILL_CD[id]&&this.skills[id]&&!(this.cooldowns[id]>SKILL_STAGGER*k))this.cooldowns[id]=SKILL_STAGGER*k++;}
  this.autoSkillsOn=autoCombat;
  // AUTO only casts with a monster in reach. Slot order is priority: when a ready skill cannot pay
  // its MP, the slots after it wait too, so cheap skills cannot starve a big one.
  const target=this.currentTarget();let waiting=false;this.manaShort=null;
  this.slots.forEach((id,i)=>{
    if((!SKILL_CD[id]&&!['fire','drone'].includes(id))||!this.skills[id])return;
    if(this.cooldowns[id]===undefined)this.cooldowns[id]=SKILL_STAGGER*i;
    this.cooldowns[id]=Math.max(0,this.cooldowns[id]-dt);
    if(!autoCombat||this.cooldowns[id]>0||!SKILL_CD[id])return;
    if(waiting||!target||this.skillBlock(id,target))return;
    if(SKILL_TARGETING[id].targeting==='self'&&!this.inRange(target,SKILL_TARGETING[id].range*area))return;
    if((this.mp??0)<this.manaCost(id)){waiting=true;this.manaShort=id;return;}
    this.castEquipped(id,area);
  });
}
skillRange(id){return (SKILL_TARGETING[id]?.range??0)*(1+(this.skills.area||0)*.2);}
skillBlock(id,target=this.currentTarget(),range=this.skillRange(id)){
  const kind=SKILL_TARGETING[id]?.targeting;
  if(kind==='enemy'&&!target)return 'need_target';
  if(kind!=='self'&&target&&!this.inRange(target,range))return 'out_of_range';
  return null;
}
castEquipped(id,area=1+(this.skills.area||0)*.2,manual=false){
  if(this.inTown||this.state!=='playing'||!this.slots.includes(id)||!this.skills[id]||this.cooldowns[id]>0)return false;
  const cost=this.manaCost(id),target=this.currentTarget();
  const range=(SKILL_TARGETING[id]?.range??0)*area,blocked=this.skillBlock(id,target,range);
  if(blocked==='need_target'){if(manual)this.emit(blocked,{id});return false;}
  if((this.mp??0)<cost){if(manual)this.emit('no_mana',{id,cost});return false;}
  if(blocked){
    if(manual){
      this.chase=false;
      this.queuedSkill={id,targetId:target.id,area,range,closest:Infinity,stalledAt:this.t+1.1,expires:this.t+8};
    }
    return false;
  }
  this.queuedSkill=null;
  if(!SKILL_CD[id]){
    if(!manual||!['fire','drone'].includes(id))return false;
    this.manualSustain??={};
    this.manualSustain[id]=this.t+5;
    this.cooldowns[id]=10;
  }else{
    this.mp-=cost;this.cooldowns[id]=this.skillCooldown(id);
    this.castSkills(area,[id],SKILL_CD[id]*1.1);
  }
  this.castGlow[id]=.45;
  return true;
}
queuedSkillInput(walking){
  const pending=this.queuedSkill;
  if(!pending)return null;
  const target=this.currentTarget();
  if(walking||target?.id!==pending.targetId){this.queuedSkill=null;return null;}
  if(this.inRange(target,pending.range)){
    this.queuedSkill=null;
    this.castEquipped(pending.id,pending.area,true);
    return {x:0,y:0};
  }
  const d=Math.hypot(this.p.x-target.x,this.p.y-target.y);
  if(d<pending.closest-5){pending.closest=d;pending.stalledAt=this.t+1.1;}
  if(this.t>=pending.stalledAt||this.t>=pending.expires){
    this.queuedSkill=null;
    this.emit('out_of_range',{id:pending.id});
    return null;
  }
  return this.targetMovement(target,pending.range);
}
combatSkillActive(id,autoCombat){
  return autoCombat||(this.manualSustain?.[id]??0)>this.t;
}
clearAutoCombat(){
  this.shots=this.shots.filter(shot=>!shot.friendly);
  this.zones=[];
  this.delayed=[];
  this.manualSustain={};
  this.swing=0;
  this.castGlow={};
  if(this.petPos){this.petPos.bite=0;this.petPos.moving=false;}
}
// Straight-line strike (charge, beam): hits everything within `width` of the segment.
line(x,y,a,len,width,damage,lv,color,skill=null){
  const tx=x+Math.cos(a)*len,ty=y+Math.sin(a)*len;this.effects.push({kind:'dashline',x,y,tx,ty,lv,width,color,skill,life:.35,max:.35});
  for(const e of this.enemies){if(e.hp<=0)continue;const u=Math.max(0,Math.min(1,((e.x-x)*(tx-x)+(e.y-y)*(ty-y))/(len*len)));if(Math.hypot(e.x-(x+(tx-x)*u),e.y-(y+(ty-y)*u))<width+e.r)this.hit(e,damage);}
}

drones(dt){
  const level=this.slots.includes('drone')?this.skills.drone:0;if(!level)return;
  this.droneClock-=dt;if(this.droneClock>0)return;this.droneClock=.65-.1*level;
  for(const d of this.dronePositions()){const e=this.nearest(320,d);if(!e)continue;const a=Math.atan2(e.y-d.y,e.x-d.x);this.fire(d.x,d.y,a,560+30*level,{life:.6,physical:true,style:'drone',lv:level,tier:this.weaponTier,pierce:level>=5?2:0,damage:(10+5*level)*this.skillPower()});}
}
dronePositions(){const lv=this.slots.includes('drone')?this.skills.drone||0:0,n=lv>=5?3:lv>=3?2:lv?1:0;return Array.from({length:n},(_,i)=>{const a=this.t*1.6+i*Math.PI*2/n;return {lv,x:this.p.x+Math.cos(a)*55,y:this.p.y-70+Math.sin(a)*18};});}

autoTarget(){
  const selected=this.currentTarget();
  if(selected&&this.targetManual)return selected;
  // Keep the stage combat rhythm. Habitat priority and affinity apply to the outdoor packs.
  if(this.mode!=='meadow'&&this.attackElement()==='neutral'){
    return selected&&this.inRange(selected,ATTACK_RANGE[this.job])?selected:
      this.selectTarget(this.nearest(900)?.id,true)||selected;
  }
  const p=this.p,range=ATTACK_RANGE[this.job],element=this.attackElement();
  const candidates=this.alive().map(enemy=>({enemy,d:Math.hypot(enemy.x-p.x,enemy.y-p.y)})).filter(({d})=>d<=900);
  const habitat=candidates.filter(({enemy})=>enemy.habitat)
    .reduce((closest,item)=>!closest||item.d<closest.d?item:closest,null)?.enemy.habitat;
  let best=null,bestScore=Infinity;
  for(const {enemy,d} of candidates){
    const engaging=!!enemy.warn||!enemy.returning&&d<=(enemy.aggro??range+enemy.r);
    const strong=elementMultiplier(element,enemy.element)>1;
    const score=d-(engaging?420:0)-(enemy.habitat&&enemy.habitat===habitat?140:0)
      -(strong?230:0)-(enemy===selected?50:0);
    if(score<bestScore){best=enemy;bestScore=score;}
  }
  return best?this.selectTarget(best.id,true):null;
}

// Auto mode: kite at the class's comfortable range, step out of telegraphs, sweep up drops.
autoInput(){
  if(this.inTown||this.gathering)return{x:0,y:0};
  const defending=this.mode==='meadow'&&this.fieldActivity?.event.phase==='active'&&FIELD_CONTENT[this.outdoorRegion].kind==='defend';
  const center=defending?FIELD_POINTS[this.outdoorRegion].find(mark=>mark.kind==='event'):null;
  const current=this.autoTarget();
  const p=this.p,keep={knight:70,mage:95,gunner:190,archer:230,assassin:65,cleric:125,drunkard:55}[this.job]||75;let x=0,y=0,threat=0;
  for(const e of this.enemies){
    if(e.hp<=0)continue;const w=e.warn;
    if(w&&w.kind==='dash'){const dx=w.x-w.ox,dy=w.y-w.oy,l=dx*dx+dy*dy||1,u=Math.max(0,Math.min(1,((p.x-w.ox)*dx+(p.y-w.oy)*dy)/l)),cx=w.ox+u*dx,cy=w.oy+u*dy,d=Math.hypot(p.x-cx,p.y-cy)||1;if(d<80){x+=(p.x-cx)/d*4;y+=(p.y-cy)/d*4;threat+=4;}}
    else if(w&&w.kind==='meteor'){for(const q of w.pts){const d=Math.hypot(p.x-q.x,p.y-q.y)||1;if(d<w.r+25){x+=(p.x-q.x)/d*4;y+=(p.y-q.y)/d*4;threat+=4;}}}
    else if(w&&w.kind!=='nova'&&w.kind!=='summon'&&w.kind!=='shot3'){const r=w.kind==='shot'?45:(w.r||95)+20,d=Math.hypot(p.x-w.x,p.y-w.y)||1;if(d<r){x+=(p.x-w.x)/d*4;y+=(p.y-w.y)/d*4;threat+=4;}}
    const d=Math.hypot(p.x-e.x,p.y-e.y)||1,danger=e.r+Math.min(ATTACK_RANGE[this.job]-.5,keep*(e.type==='boss'?1.5:1));
    if(d<danger){const f=(danger-d)/danger*2.2;x+=(p.x-e.x)/d*f;y+=(p.y-e.y)/d*f;threat+=f;}
  }
  if(this.rift?.hazard){
    const h=this.rift.hazard,d=Math.hypot(p.x-h.x,p.y-h.y);
    if(d<h.r+28){x+=(d?(p.x-h.x)/d:1)*4;y+=(d?(p.y-h.y)/d:0)*4;threat+=4;}
  }
  for(const s of this.shots){if(s.friendly)continue;const d=Math.hypot(p.x-s.x,p.y-s.y)||1;if(d<70){x+=-s.vy/150*1.5;y+=s.vx/150*1.5;}}
  if(threat<1.5){
    let goal=null,best=Infinity;for(const g of [...this.loot,...this.gems,...this.coins]){const d=Math.hypot(p.x-g.x,p.y-g.y);if(d<best&&d<500){best=d;goal=g;}}
    if(current&&this.targetManual&&!this.inRange(current,ATTACK_RANGE[this.job]))goal=current;
    if(!goal){const e=current||this.nearest(this.mode==='meadow'?Infinity:2000);if(e&&!this.inRange(e,ATTACK_RANGE[this.job]*.9))goal=e;}
    if(goal){const d=Math.hypot(goal.x-p.x,goal.y-p.y)||1;x+=(goal.x-p.x)/d;y+=(goal.y-p.y)/d;}
  }
  const r=Math.hypot(p.x,p.y);if(this.mode!=='meadow'&&r>560){x-=p.x/r*(r-560)/200;y-=p.y/r*(r-560)/200;}
  if(center){
   const dx=center.x-p.x,dy=center.y-p.y,d=Math.hypot(dx,dy);
   if(d>EVENT_RADIUS-54){x+=dx/d*3;y+=dy/d*3;}
  }
  const len=Math.hypot(x,y);return len<.15?{x:0,y:0}:{x:x/len,y:y/len};
}
// Pick a destination once per leg, then wait at it before picking another.
stepHabitatPatrol(enemy,dt,playerDistance){
  const homeDistance=Math.hypot(enemy.x-enemy.home.x,enemy.y-enemy.home.y);
  enemy.returning=homeDistance>380||(enemy.returning&&homeDistance>60);
  if(!enemy.returning&&playerDistance<=enemy.aggro){
    enemy.patrol=null;
    return false;
  }
  enemy.warn=null;
  let patrol=enemy.patrol;
  if(enemy.returning){
    enemy.patrol=null;
  }else{
    if(!patrol){
      patrol=enemy.patrol={target:null,nextAt:this.t+.35+(enemy.id%11)*.19};
    }
    if(!patrol.target){
      if(this.t<patrol.nextAt)return true;
      const seed=(enemy.patrolLeg??0)+1;
      enemy.patrolLeg=seed;
      const angle=(enemy.id*2.399+seed*2.278+Math.sin(seed+enemy.id)*1.4);
      const reach=22+((enemy.id*13+seed*17)%43);
      patrol.target=this.constrainField({x:enemy.home.x+Math.cos(angle)*reach,y:enemy.home.y+Math.sin(angle)*reach},enemy.r);
    }
  }
  const target=enemy.returning?enemy.home:patrol.target;
  const dx=target.x-enemy.x,dy=target.y-enemy.y,distance=Math.hypot(dx,dy);
  const travel=enemy.speed*(enemy.returning?1:.52)*dt;
  if(distance>0&&travel>0){
    const fraction=Math.min(1,travel/distance);
    Object.assign(enemy,this.constrainField({x:enemy.x+dx*fraction,y:enemy.y+dy*fraction},enemy.r));
    if(Math.abs(dx)>1)enemy.walkFacing=Math.sign(dx);
  }
  if(!enemy.returning&&distance<=Math.max(1,travel)){
    patrol.target=null;
    patrol.nextAt=this.t+.8+((enemy.id*5+enemy.patrolLeg*7)%13)*.17;
  }
  return true;
}
update(dt,input={x:0,y:0},autoCombat=true){
  if(this.state!=='playing')return;dt=Math.min(.05,Math.max(0,dt));if(this.inTown){stepTown(this,dt,input);this.townPosition={x:this.p.x,y:this.p.y};return;}this.t+=dt;const p=this.p;
  if(this.raid?.key&&(!this.raid.room||this.raid.fell)){this.raidStep(dt);return;}
  if(autoCombat&&!this.currentTarget())this.autoTarget();
  const walking=Math.hypot(input.x||0,input.y||0)>.1;
  if(walking&&!autoCombat)this.chase=false;
  const queued=this.queuedSkillInput(walking&&!autoCombat);
  this.move(dt,queued??(this.chase&&!walking&&!autoCombat?this.targetMovement(this.currentTarget(),ATTACK_RANGE[this.job]):input));p.inv=Math.max(0,p.inv-dt);if(this.pose&&(this.pose.life-=dt)<=0)this.pose=null;this.swing=Math.max(0,this.swing-dt);
  const st=this.t-this.stageStart,info=stageInfo(this.stage),opening=this.mode==='challenge'&&!this.hard&&this.stage<=3,guardianUp=this.bossSpawned&&this.enemies.some(e=>e.guardian&&e.hp>0);
  if(this.mode==='meadow'){
    if(!this.holdPicks){
     stepFieldActivities(this,dt);stepGather(this,ACTION_RADIUS);
     if(this.outdoorRegion==='crown'&&this.quests.active['crown-finale']&&this.t>=(this.reachCheckAt??0)){
      this.reachCheckAt=this.t+.2;this.questEvent({type:'reach',region:this.outdoorRegion,x:p.x,y:p.y});
     }
    }
    if(this.outdoorRegion==='meadow')moveCaravanEscort(this,dt);
    this.spawn-=dt;if(this.spawn<=0){this.spawn=1;this.spawnMeadow();}
  }else if(this.mode==='raid'){this.raidStep(dt);}
  else if(this.mode!=='rift'){this.spawn-=dt;}if(this.mode!=='meadow'&&this.mode!=='raid'&&this.mode!=='rift'&&this.spawn<=0&&!(guardianUp&&info.guardian!=='elite')){this.spawn=(1+(MOB_SPAWN_GAP-1)*(mobToughness(this.stage,this.hard)-1)/(MOB_TOUGH-1))*Math.max(.3,1.2-.05*info.sub-.05*(info.world-1)-(this.hard?.2:0))*(guardianUp?2:1)*(1 + (enemyPressure(this.level) - 1) / 4);if(this.enemies.length<(opening?15:FIELD_CAP)){
    this.spawnWave(st,info);
    if(opening&&!guardianUp&&this.enemies.length<15&&st>=2)this.spawnWave(st,info);
  }}
  if(this.mode==='challenge'){
    if(!this.eliteSpawned&&info.guardian==='elite'&&info.sub>=3&&this.stageKills>=this.quota*.5){this.eliteSpawned=true;this.addEnemy('elite',300);this.emit('elite_start');}
    if(!this.bossSpawned&&this.stageKills>=this.quota){this.bossSpawned=true;
      if(info.guardian==='elite'){
        this.addEnemy('elite',opening?180:280,undefined,{guardian:true});
        if(opening){const guardian=this.enemies.at(-1);guardian.hp=guardian.max=Math.round(guardian.max*.58);guardian.openingGuardian=true;guardian.cd=.9;}
        this.emit('boss_start',{stage:this.stage,kind:'elite'});}
      else{this.enemies=[];this.shots=this.shots.filter(s=>s.friendly);this.addEnemy('boss',270,undefined,{guardian:true,mini:info.guardian==='mini'});this.emit('boss_start',{stage:this.stage,kind:info.guardian});}
      this.cue('roar');}
  }else if(this.mode==='farm'){
    this.riftFarmStep(dt);
    this.farmClock+=dt;if(this.farmClock>=90*(1+(this.eliteSpawned?1:0))&&!this.eliteSpawned){this.eliteSpawned=true;this.addEnemy('elite',300);}
    if(autoCombat&&this.autoChallenge&&!this.riftOffer&&this.farmClock>=FARM_RETRY&&this.canChallenge()&&!this.enemies.some(e=>e.fieldRune&&e.hp>0))this.startChallenge();
  }
  // A one-time crystal burst teaches collection without requiring a tutorial dialog.
  if(this.t>=8&&!this.welcome){this.welcome=true;for(let i=0;i<5;i++){const point=this.constrainField({x:p.x+Math.cos(i*1.25)*40,y:p.y+Math.sin(i*1.25)*40},8);this.gems.push({...point,value:1});}this.emit('crystal_burst');}
  const speed=1+(this.skills.haste||0)*.15,area=1+(this.skills.area||0)*.2;
  const attackSpeed=speed*(1+.08*(this.skills.quickdraw||0));
  if(!this.currentTarget()&&input.attack)this.selectTarget(this.nearest(300)?.id);
  this.basicAttack(dt,attackSpeed,area,autoCombat||input.attack||this.chase);
  this.regenMana(dt);this.tickSkills(dt*speed,area,autoCombat);
  if(this.combatSkillActive('drone',autoCombat))this.drones(dt);
  if(autoCombat&&this.mode!=='raid'&&this.mode!=='rift')this.allyStep(dt);
  if(this.combatSkillActive('fire',autoCombat)&&this.slots.includes('fire')&&this.skills.fire){const count=this.evolved.inferno?6:1+this.skills.fire,sp=this.skillPower();for(let i=0;i<count;i++){const a=this.t*2.4+i*Math.PI*2/count,x=p.x+Math.cos(a)*85*area,y=p.y+Math.sin(a)*85*area;for(const e of this.enemies)if(e.hp>0&&Math.hypot(e.x-x,e.y-y)<e.r+18)this.hit(e,dt*(this.evolved.inferno?110:65)*sp,true);}}
  for(const z of this.zones){z.life-=dt;if(z.follow){z.x=p.x;z.y=p.y;}if(z.kind==='mine'){if(z.life>0&&this.within(z.trigger,z).length){z.life=0;this.blast(z.x,z.y,z.trigger,z.dmg,z.lv,'fire');}continue;}for(const e of this.within(z.r,z)){this.hit(e,z.dps*dt,true);if(z.slows)e.slow=Math.max(e.slow,.4);if(z.pull&&e.type!=='boss'){const d=Math.hypot(z.x-e.x,z.y-e.y)||1,step=Math.min(d,z.pull*dt);e.x+=(z.x-e.x)/d*step;e.y+=(z.y-e.y)/d*step;}}}
  this.zones=this.zones.filter(z=>z.life>0);
  for(const d of this.delayed){d.t-=dt;if(d.t<=0)d.fn();}this.delayed=this.delayed.filter(d=>d.t>0);
  for(const e of this.enemies){if(e.hp<=0||e.goldGoblin)continue;e.flash=Math.max(0,e.flash-dt);e.slow=Math.max(0,e.slow-dt);Object.assign(e,this.constrainField(e,e.r));e.cd-=dt;const d=Math.hypot(p.x-e.x,p.y-e.y),a=Math.atan2(p.y-e.y,p.x-e.x);if(e.home){
      if(this.stepHabitatPatrol(e,dt,d))continue;
      e.walkFacing=Math.sign(p.x-e.x)||e.walkFacing;
    }if(!e.warn&&((e.type!=='archer'&&e.type!=='spitter')||d>240)){e.x+=Math.cos(a)*e.speed*(e.slow>0?.35:1)*dt;e.y+=Math.sin(a)*e.speed*(e.slow>0?.35:1)*dt;}
  Object.assign(e,this.constrainField(e,e.r));
  if(d<e.r+16&&e.type!=='bomber')this.damage(e.type==='boss'?(e.rage?28:22):(e.type==='brute'?14:9)*mobHit(e.tough),e.type);
  if(e.type==='boss'&&!e.rage&&!e.mini&&e.hp<e.max*.5){e.rage=true;this.cue('roar');this.emit('boss_rage',{stage:this.stage});this.effects.push({kind:'slam',x:e.x,y:e.y,r:140,life:.6,max:.6});for(let i=0;i<2;i++){this.addEnemy('elite',150,i*Math.PI);const g=this.enemies[this.enemies.length-1];g.hp=g.max=g.max*.6;}}
  if(e.type==='boss'&&!e.mini&&!e.berserk&&this.t-(e.born??this.t)>=(e.berserkAt??BERSERK_AT)){e.berserk=e.rage=true;e.speed*=1.4;this.cue('roar');this.emit('boss_berserk',{stage:this.stage});this.effects.push({kind:'slam',x:e.x,y:e.y,r:180,life:.7,max:.7});}
  if(e.type==='spitter'&&e.cd<=0){e.cd=3.6;e.warn={x:p.x,y:p.y,t:.9,kind:'shot3'};}
  if(e.type==='frostmite'&&!e.warn&&e.cd<=0&&d<112){e.cd=4;e.warn={x:e.x,y:e.y,t:.85,kind:'slam',r:67,dmg:13};}
  if(e.type==='emberbat'&&!e.warn&&e.cd<=0&&d<230){e.cd=3.6;e.warn={x:p.x,y:p.y,t:.8,kind:'shot'};}
  if(e.type==='brute'&&e.cd<=0&&d<220){e.cd=4.2;e.warn={x:p.x,y:p.y,t:1,kind:'slam',r:70,dmg:18};}
  if(e.type==='bomber'&&!e.warn&&d<62){e.warn={x:e.x,y:e.y,t:.65,kind:'boom',r:72,follow:true};}
  if(e.type==='archer'&&e.cd<=0){e.cd=3.3;e.warn={x:p.x,y:p.y,t:.8,kind:'shot'};}
  if(e.type==='boss'&&e.cd<=0&&!e.warn)this.bossAttack(e,p);
  if(e.openingGuardian&&!e.warn&&e.cd<=0&&d<240){
    e.cd=3.6;e.warn={kind:'dash',ox:e.x,oy:e.y,x:p.x,y:p.y,t:.88,dmg:18};
  }
  if(e.type==='elite'&&!e.openingGuardian&&e.cd<=0){e.cd=4;e.warn={x:p.x,y:p.y,t:1.1,kind:'slam',ox:e.x,oy:e.y};}
  if(e.warn){if(e.warn.follow){e.warn.x=e.x;e.warn.y=e.y;}e.warn.t-=dt;if(e.warn.t<=0){const w=e.warn;
  // Transient cue for the release pose after the warning clears.
  if(e.outdoorBoss)e.artAttack={kind:w.kind,at:this.t};
  if(w.kind==='shot3'){const ang=Math.atan2(w.y-e.y,w.x-e.x);for(const k of [-.28,0,.28])this.shots.push({x:e.x,y:e.y,vx:Math.cos(ang+k)*160,vy:Math.sin(ang+k)*160,life:3,friendly:false});e.warn=null;continue;}
  if(w.kind==='boom'){this.cue('slam');this.effects.push({kind:'explosion',x:e.x,y:e.y,r:w.r,lv:2,style:'fire',hostile:true,life:.45,max:.45});if(Math.hypot(p.x-e.x,p.y-e.y)<w.r)this.damage(24,'bomber');e.warn=null;this.hit(e,e.hp+1,false,'neutral');continue;}
  if(w.kind==='nova'){this.cue('roar');const n=e.rage?18:12;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+this.t;this.shots.push({x:e.x,y:e.y-20,vx:Math.cos(a)*165,vy:Math.sin(a)*165,life:3.2,friendly:false,boss:true});}this.effects.push({kind:'slam',x:e.x,y:e.y,r:80,life:.4,max:.4});e.warn=null;continue;}
  if(w.kind==='meteor'){this.cue('slam');for(const q of w.pts){this.effects.push({kind:'explosion',x:q.x,y:q.y,r:w.r,lv:3,style:'fire',hostile:true,life:.5,max:.5});}if(w.pts.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<w.r))this.damage(e.rage?30:24,e.type);e.warn=null;continue;}
  if(w.kind==='summon'){this.cue('portal');for(let i=0;i<(e.rage?6:4);i++){this.addEnemy(this.eff()>=11&&i%2?'imp':'runner');const m=this.enemies[this.enemies.length-1];const a=i/4*Math.PI*2;Object.assign(m,this.constrainField({x:e.x+Math.cos(a)*70,y:e.y+Math.sin(a)*50},m.r));}this.effects.push({kind:'gust',x:e.x,y:e.y,r:90,life:.5,max:.5});e.warn=null;continue;}
  if(w.kind==='shot'){const ang=Math.atan2(w.y-e.y,w.x-e.x);this.shots.push({x:e.x,y:e.y,vx:Math.cos(ang)*150,vy:Math.sin(ang)*150,life:3,friendly:false});}else if(w.kind==='dash'){// The warned segment is also the damage shape.
  const dx=w.x-w.ox,dy=w.y-w.oy,l=dx*dx+dy*dy,u=l?Math.max(0,Math.min(1,((p.x-w.ox)*dx+(p.y-w.oy)*dy)/l)):0;const inDash=Math.hypot(p.x-w.ox-u*dx,p.y-w.oy-u*dy)<48;
  if(inDash)this.damage(w.dmg??28,e.type);
  if(e.openingGuardian&&(!inDash||this.dodgeUntil>this.t)){
    e.exposedUntil=this.t+2;this.emit('guardian_exposed');
    this.effects.push({kind:'arcane',x:e.x,y:e.y,r:55,life:.42,max:.42,tier:-1});
  }
  e.x=w.x;e.y=w.y;this.cue('slam');this.effects.push({kind:'gust',x:e.x,y:e.y,r:65,life:.4,max:.4});}else{const R=w.r||95;this.cue('slam');this.effects.push({kind:'slam',x:w.x,y:w.y,r:R,life:.4,max:.4});if(Math.hypot(p.x-w.x,p.y-w.y)<R)this.damage(w.dmg||(e.rage?32:25),e.type);}e.warn=null;}}
  }
  for(const s of this.shots){this.advanceShot(s,dt);if(s.friendly){for(const e of this.enemies){if(s.life<=0)break;if(e.hp>0&&(s.targetId===undefined||s.targetId===e.id)&&!s.hit.has(e.id)&&Math.hypot(s.x-e.x,s.y-e.y)<e.r+(s.radius||10)){s.hit.add(e.id);this.impactShot(s,e);if(s.targetId!==undefined||(s.pierce!==undefined&&s.pierce--<=0))s.life=0;}}}else if(Math.hypot(s.x-p.x,s.y-p.y)<22){this.damage(12,s.boss?'boss_projectile':'arrow');s.life=0;}}
  this.petStep(dt,autoCombat);this.magnetClock=Math.max(0,this.magnetClock-dt);this.shopClock=Math.max(0,this.shopClock-dt);this.buffs.xp=Math.max(0,this.buffs.xp-dt);this.buffs.gold=Math.max(0,this.buffs.gold-dt);
  this.potionClock=Math.max(0,this.potionClock-dt);if(autoCombat&&this.p.hp>0&&this.p.hp<this.maxHp*this.potionAt)this.usePotion();
  for(const g of this.gems){const d=Math.hypot(p.x-g.x,p.y-g.y);if(g.pull&&d>=120){const step=Math.min(d,900*dt);g.x+=(p.x-g.x)/(d||1)*step;g.y+=(p.y-g.y)/(d||1)*step;}else if(d<120){const step=Math.min(d,Math.max(90,280-d)*dt);g.x+=(p.x-g.x)/(d||1)*step;g.y+=(p.y-g.y)/(d||1)*step;}if(d<20){const xp=g.value*(this.buffs.xp>0?2:1)*(1+.005*this.mapBadgeCount());this.xp+=xp;this.xpEarned+=xp;g.collected=true;this.cue('coin',{volume:g.gold?.8:.35});if(g.gold)this.effects.push({kind:'xpText',x:g.x,y:g.y-20,life:.9,max:.9,value:xp});}}
  for(const l of this.loot){const d=Math.hypot(p.x-l.x,p.y-l.y);if(d<90||l.pull){const step=Math.min(d,(l.pull?900:220)*dt);l.x+=(p.x-l.x)/(d||1)*step;l.y+=(p.y-l.y)/(d||1)*step;}if(d<24){l.collected=true;const {kind,tier,job,crit}=l;this.addItem({kind,tier,job,crit});this.cue('loot',TIERS[tier].id);this.emit('loot_pickup',{kind,tier,name:itemName(l)});this.equipBest();}}
  this.loot=this.loot.filter(l=>!l.collected);
  for(const g of this.coins){const d=Math.hypot(p.x-g.x,p.y-g.y);if(g.pull||d<120){const step=Math.min(d,(g.pull?900:Math.max(90,280-d))*dt);g.x+=(p.x-g.x)/(d||1)*step;g.y+=(p.y-g.y)/(d||1)*step;}if(d<20){const gold=Math.round(g.value*(this.buffs.gold>0?2:1)*(1+(this.pet()?.bonus||0)));this.gold+=gold;this.goldEarned+=gold;g.collected=true;}}
  this.coins=this.coins.filter(g=>!g.collected);if(this.coins.length>200)this.coins.splice(0,this.coins.length-200);
  this.gems=this.gems.filter(g=>!g.collected);this.enemies=this.enemies.filter(e=>e.hp>0&&(e.habitat||e.fieldEvent||e.namedElite||e.escortGuard||e.forestGuardian||this.mode==='rift'||e.type==='boss'||Math.hypot(e.x-p.x,e.y-p.y)<1300));this.shots=this.shots.filter(s=>s.life>0);for(const f of this.effects)f.life-=dt;this.effects=this.effects.filter(f=>f.life>0).slice(-140);
  if(this.mode==='rift')this.riftStep(dt);
  if(this.state==='playing'&&this.mode!=='rift')this.checkLevel();
}
}
