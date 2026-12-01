import test from 'node:test';import assert from 'node:assert/strict';
import {rollCritBonus,rollRaidCrit,rollDrop,itemStats,statText} from '../src/loot.js';import{Run}from'../src/model.js';
test('only selected eligible monster drops roll bounded crit bonuses; shop-style items have none',()=>{
 assert.equal(rollCritBonus('armor',15,()=>0),0);assert.equal(rollCritBonus('weapon',1,()=>0),0);assert.equal(rollCritBonus('helmet',3,()=>0),0);
 for(const kind of ['weapon','helmet','ring'])for(const tier of [4,9,15]){const bonus=rollCritBonus(kind,tier,()=>0);assert.ok(bonus>0&&bonus<=.1);assert.equal(rollCritBonus(kind,tier,()=>.9),0);}
 const seq=[0,.5,.5,.9,0,.5];let i=0;const drop=rollDrop('elite',4,'mage',()=>seq[i++]);assert.ok(drop.crit>0);assert.equal(drop.kind,'ring');
 assert.equal(itemStats({kind:'ring',tier:4}).crit,undefined);assert.match(statText({...drop,plus:0}),/CRI/);
});
test('crit drop survives pickup, equip, enhancement, save/restore and removal for all classes',()=>{
 for(const job of ['knight','mage','gunner']){const r=new Run(()=>.99,{job});r.level=80;r.enemies=[];r.spawn=999;r.gold=1e8;
 r.loot.push({kind:'ring',tier:4,crit:.06,x:r.p.x,y:r.p.y,id:999});r.update(.05);const item=r.gearItem('ring');assert.equal(item.crit,.06);assert.equal(r.critChance(),.06);
 r.enhance('ring');assert.equal(item.crit,.06);assert.equal(r.critChance(),.06);
 const restored=Run.restore(r.serialize(),()=>.99);assert.equal(restored.critChance(),.06);assert.equal(restored.gearItem('ring').crit,.06);restored.unequip('ring');assert.equal(restored.critChance(),0);
 }
});
test('gear chance combines with Deadeye; direct hits crit for double damage, continuous damage does not',()=>{
 for(const job of ['knight','mage','gunner']){const r=new Run(()=>0,{job});r.level=80;const item=r.addItem({kind:'ring',tier:4,crit:.06});r.equipItem(item.id);
 if(job==='gunner')r.skills.deadeye=5;assert.equal(Math.round(r.critChance()*100),job==='gunner'?31:6);
 r.enemies=[];r.addEnemy('elite',100,0);const e=r.enemies[0];e.hp=e.max=10000;r.hit(e,100);assert.equal(e.hp,9800);assert.equal(r.effects.filter(f=>f.kind==='number').at(-1).crit,true);r.hit(e,100,true);assert.equal(e.hp,9700);assert.equal(r.effects.filter(f=>f.kind==='number').at(-1).crit,false);
 }
 const old=new Run();assert.equal(old.critChance(),0);const back=Run.restore(old.serialize());assert.equal(back.critChance(),0);
});
test('automatic equipment prefers a crit roll only at equal tier/plus and junk selection protects crit alternatives',()=>{
 const r=new Run(()=>.5,{job:'mage'});r.level=80;const plain=r.addItem({kind:'ring',tier:4}),crit=r.addItem({kind:'ring',tier:4,crit:.04});r.equipped.ring=plain.id;r.equipBest();assert.equal(r.gearItem('ring').id,crit.id);
 const better=r.addItem({kind:'ring',tier:5});r.equipped.ring=better.id;r.applyGear();assert.ok(!r.junkIds().includes(crit.id));assert.ok(r.junkIds().includes(plain.id));
});

test('assassin can reach 100% with max passive and obtainable raid gear, and emits a distinct critical cue',()=>{
 const r=new Run(()=>.999999,{job:'assassin'});r.level=150;r.skills.killerinstinct=5;
 for(const kind of ['armor','weapon','helmet','ring']){
  const item=r.addItem({kind,tier:15,job:kind==='weapon'?'assassin':null,crit:rollRaidCrit(kind,15,()=>.999999),raid:true});
  assert.ok(r.equipItem(item.id));
 }
 assert.equal(r.critChance(),1);
 r.enemies=[];r.addEnemy('elite',100,0);const enemy=r.enemies[0];enemy.hp=enemy.max=10000;
 r.cues=[];r.hit(enemy,100);assert.equal(enemy.hp,9800);
 assert.equal(r.cues.at(-1).name,'crit');
 r.unequip('ring');r.cues=[];r.hit(enemy,100);
 assert.equal(r.cues.at(-1).name,'hit');
});
