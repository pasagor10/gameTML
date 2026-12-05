import test from 'node:test';import assert from 'node:assert/strict';
import {Run,normalizeJob,activeSlots} from '../src/model.js';
import {EXTRA_CLASSES,EXTRA_SKILLS} from '../src/extra-classes.js';
import {WEAPON_NAMES,TIER_PERKS,TIERS} from '../src/weapons.js';
import {paintWeapon} from '../src/weapon-paint.js';
import {drawHero,setArtStyle} from '../src/art.js';
import {cleanState} from '../server/party.mjs';
import {skillArt} from '../src/skill-art.js';
const jobs=EXTRA_CLASSES.map(c=>c.id);
test('new classes preserve equipment, progression and multiplayer identity',()=>{
 for(const job of jobs){const r=new Run(()=>.5,{job});r.level=80;r.skillPoints=99;r.applyGear();r.addItem({kind:'weapon',tier:9,job});r.equipBest();const skill=EXTRA_SKILLS.find(s=>s.job===job&&s.req===70);assert.ok(r.learn(skill.id));
 const saved=Run.restore(r.serialize());assert.equal(saved.job,job);assert.equal(saved.skills[skill.id],1);assert.equal(saved.weaponTier,9);assert.equal(cleanState(r.partyState()).job,job);assert.equal(activeSlots(job,80),6);
 assert.equal(WEAPON_NAMES[job].length,TIERS.length);assert.equal(TIER_PERKS[job].length,TIERS.length);assert.ok(WEAPON_NAMES[job].every(s=>!s.includes('ดาบฝึก')));
 for(const other of jobs.filter(x=>x!==job)){r.addItem({kind:'weapon',tier:10,job:other});r.equipBest();assert.equal(r.weaponTier,9);}
 }
 assert.equal(normalizeJob('ranger'),'gunner');
});
test('each new basic attack damages targets and archer shots follow the selected target',()=>{
 for(const job of jobs){const r=new Run(()=>.9,{job});r.spawn=999;r.enemies=[];r.addEnemy('elite',65,0);const e=r.enemies[0],hp=e.hp;r.slots=[];for(let i=0;i<20;i++)r.update(.05);assert.ok(e.hp<hp,job);}
 const r=new Run(()=>.5,{job:'archer'});r.addEnemy('elite',100,0);r.weaponTier=3;r.selectTarget(r.enemies.at(-1).id);r.basicAttack(.05,1,1);assert.equal(r.shots.length,3);assert.ok(r.shots.every(s=>s.style==='arrow'&&s.targetId===r.targetId));
});
test('new passives and healing have actual effects and bounded HP',()=>{
 const a=new Run(()=>.5,{job:'archer'});a.skills.eagleeye=5;assert.equal(a.critChance(),.15);const before=a.power();a.skills.bowmastery=5;assert.ok(a.power()>before);
 const b=new Run(()=>.5,{job:'assassin'});b.skills.killerinstinct=5;assert.equal(b.critChance(),.65);b.skills.soulsteal=5;b.p.hp=30;b.addEnemy('slime',50,0);b.hit(b.enemies[0],1e6);assert.ok(b.p.hp>30);
 const c=new Run(()=>.5,{job:'cleric'});c.skills.resolve=5;c.applyGear();assert.equal(c.maxHp,130);const sp=c.skillPower();c.skills.blessedmind=5;assert.ok(c.skillPower()>sp);c.skills.sanctuary=5;c.p.hp=50;c.addEnemy('elite',110,0);c.castSkills(1,['sanctuary']);assert.ok(c.p.hp>50&&c.p.hp<=c.maxHp);
});
test('new class artwork renders finite geometry in all directions, tiers and appearances',()=>{
 let depth=0;const values={},gradient={addColorStop(){}};
 const c=new Proxy({}, {get(_,key){if(key in values)return values[key];if(key==='save')return()=>depth++;if(key==='restore')return()=>{assert.ok(depth>0);depth--;};if(key==='createLinearGradient'||key==='createRadialGradient')return()=>gradient;return(...args)=>{for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),String(key));};},set(_,key,v){values[key]=v;return true;}});
 for(const job of jobs)for(let tier=0;tier<TIERS.length;tier++)for(const appearance of ['a','b']){paintWeapon(c,job,Math.min(5,tier));for(const direction of ['n','se','w'])drawHero(c,0,0,{job,tier,appearance,direction,attacking:true});}
 setArtStyle('painted');for(const job of jobs)drawHero(c,0,0,{job});setArtStyle('toon');assert.equal(depth,0);
 for(const s of EXTRA_SKILLS)assert.match(skillArt(s.id),new RegExp(s.job));
});
test('drunkard grabs monsters in, squeezes them and crushes the nearly dead',()=>{
 const r=new Run(()=>.9,{job:'drunkard'});r.spawn=999;r.enemies=[];r.addEnemy('elite',110,0);const e=r.enemies[0],hp=e.hp;
 r.selectTarget(e.id);r.basicAttack(.05,1,1);assert.ok(e.hp<hp);assert.ok(Math.hypot(e.x-r.p.x,e.y-r.p.y)<100,'pulled in');assert.ok(r.effects.some(f=>f.kind==='squeeze'));
 e.hp=e.max*.1;r.attack=0;r.basicAttack(.05,1,1);assert.ok(e.hp<=0,'crushed');
 const b=new Run(()=>.5,{job:'drunkard'}),n=new Run(()=>.5,{job:'cleric'});b.applyGear();n.applyGear();assert.ok(b.maxHp>n.maxHp,'big belly, more HP');
});
test('drunkard camera flash damages several monsters and leaves them dazed',()=>{
 const r=new Run(()=>.9,{job:'drunkard'});r.spawn=999;r.enemies=[];r.level=20;r.addEnemy('elite',110,0);r.addEnemy('elite',140,1);r.skills.bottlerain=3;
 const hp=r.enemies.map(e=>e.hp);r.selectTarget(r.enemies[0].id);r.castSkills(1,['bottlerain']);
 r.enemies.forEach((e,i)=>{assert.ok(e.hp<hp[i]);assert.ok(e.slow>1);});assert.ok(r.effects.some(f=>f.kind==='flash'));
});
