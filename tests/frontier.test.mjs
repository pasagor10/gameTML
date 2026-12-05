import {CROWN_BOSS_MARK,outdoorBossClaim} from '../src/outdoor-bosses.js';
import {VALLEY_TOWERS} from '../src/bone-valley.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Run} from '../src/model.js';
import {isInArena} from '../src/arena.js';
import {FRONTIER_REGIONS, FRONTIER_VENDOR} from '../src/frontier.js';
import {outdoorGates,outdoorRegion} from '../src/twilight.js';
import {supplyPrice} from '../src/shop.js';

test('linked outdoor route continues from Bone Valley to the level 150 region and back',()=>{
 const run=new Run(()=>.42,{job:'knight'});
 run.level=29;
 assert.ok(run.enterOutdoor('valley'));
 Object.assign(run.p,outdoorGates('valley').find(g=>g.level));
 assert.equal(run.crossOutdoorGate(),'locked');
 run.level=150;
 for(const tower of VALLEY_TOWERS)run.fieldClaims[tower.id]=true;
 for(const region of FRONTIER_REGIONS){
  const gate=outdoorGates(run.outdoorRegion).find(g=>g.to===region.id);
  assert.ok(isInArena(gate,16,run.fieldPolygon()),region.name);
  Object.assign(run.p,gate);
  if(!outdoorRegion(run.outdoorRegion).camp){
    assert.equal(run.crossOutdoorGate(),'stage-boss');
    const boss=run.enemies.find(enemy=>enemy.outdoorBoss);
    assert.ok(boss);
    run.hit(boss,boss.hp+1);
  }
  assert.equal(run.crossOutdoorGate(),region.id);
  assert.equal(run.enemies.length,region.camp?0:24);
  assert.ok(run.enemies.every(enemy=>Number.isFinite(enemy.hp)&&enemy.hp>0));
  assert.equal(Run.restore(run.serialize()).outdoorRegion,region.id);
 }
 assert.equal(FRONTIER_REGIONS.at(-1).levels,'141–150');
 for(const region of [...FRONTIER_REGIONS].reverse()){
  assert.equal(run.outdoorRegion,region.id);
  const back=outdoorGates(region.id).find(g=>!g.level);
  assert.ok(isInArena(back,16),region.name);
  Object.assign(run.p,back);
  assert.equal(run.crossOutdoorGate(),back.to);
 }
 assert.equal(run.outdoorRegion,'valley');
});

test('valley and frontier fields spawn their configured residents and scale ordinary drops',()=>{
 const run=new Run(()=>.42,{job:'knight'});
 const fields=[outdoorRegion('valley'),...FRONTIER_REGIONS.filter(region=>!region.camp)];
 for(const region of fields){
  assert.ok(run.enterOutdoor(region.id),region.id);
  assert.equal(region.dropScale,region.id==='valley'?1.6:1.5,region.id);
  const residents=run.enemies.filter(enemy=>enemy.meadowSlot);
  const counts=region.habitats.map(habitat=>residents.filter(enemy=>enemy.habitat===habitat.id).length);
  assert.deepEqual(counts,region.habitats.map(habitat=>habitat.count),region.id);
  assert.equal(residents.length,region.id==='valley'?36:24,region.id);
 }
});

test('camps offer bulk supplies while legacy NPC weapon stock cannot be bought',()=>{
 const run=new Run(()=>.42,{job:'knight'});
 run.enterOutdoor(FRONTIER_REGIONS[0].id,FRONTIER_VENDOR);
 assert.equal(run.nearFieldMark().id,'camp-supply');
 const cost=supplyPrice('potion',run.stage)*100;
 run.gold=cost-1;
 assert.equal(run.buySupply('potion',100),false);
 run.gold=cost;
 assert.equal(run.buySupply('potion',1.5),false);
 assert.equal(run.buySupply('potion',101),false);
 const before=run.supplies.potion;
 assert.ok(run.buySupply('potion',100));
 assert.equal(run.gold,0);
 assert.equal(run.supplies.potion,before+100);
 assert.equal(Run.restore(run.serialize()).supplies.potion,before+100);
 run.gold=500;
 run.shopStock=[{kind:'weapon',tier:0,price:20,job:'knight',sold:false}];
 assert.equal(run.buyGear(0),false);
 assert.equal(run.gold,500);
});

test('map travel restores visited destinations and keeps unexplored regions locked',()=>{
 const run=new Run(()=>.42,{job:'knight'});
 run.state='regionMap';
 assert.equal(run.warpOutdoor('valley'),false);
 run.state='playing';
 run.enterOutdoor('valley');
 const old=run.serialize();
 delete old.visitedOutdoor;
 const saved=Run.restore(old);
 assert.deepEqual(saved.visitedOutdoor,['meadow','forest','valley']);
 assert.ok(saved.enterTown());
 saved.state='regionMap';
 assert.equal(saved.warpOutdoor('camp-fern'),false);
 assert.ok(saved.warpOutdoor('forest'));
 assert.equal(saved.inTown,false);
 assert.equal(saved.outdoorRegion,'forest');
 assert.equal(saved.state,'playing');
 assert.deepEqual(Run.restore(saved.serialize()).visitedOutdoor,['meadow','forest','valley']);
 saved.state='regionMap';saved.mode='raid';
 assert.equal(saved.warpOutdoor('valley'),false);
});

test('frontier foreground uses region-appropriate animated silhouettes',async()=>{
 const {frontierProps,drawFrontierProp}=await import('../src/frontier-art.js');
 const calls=[];
 const canvas=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{
  get(target,key){return target[key]??((...args)=>calls.push([key,...args]));},
 });
 for(const region of FRONTIER_REGIONS){
  const props=frontierProps(region,-1800,1800,-1800,1800);
  assert.ok(props.some(prop=>prop.h>220&&isInArena(prop,90)));
  assert.equal(props.some(prop=>prop.kind==='tree'),Boolean(region.camp||['fern','snow','cinder'].includes(region.id)));
  assert.equal(props.some(prop=>prop.kind==='ruin'),['fern','ruins'].includes(region.id));
  assert.deepEqual(frontierProps(region,1850,2000,1850,2000),[]);
  for(const kind of new Set(props.map(prop=>prop.kind))){
   const prop=props.find(prop=>prop.kind===kind);
   calls.length=0;drawFrontierProp(canvas,prop,0);
   const still=JSON.stringify(calls);
   calls.length=0;drawFrontierProp(canvas,prop,1);
   const compare=kind==='outcrop'?assert.equal:assert.notEqual;
   compare(JSON.stringify(calls),still,`${region.id} ${kind}`);
  }
 }
});

test('each frontier map has a distinct route and its landmarks stay inside the arena',async()=>{
 const {frontierLayout}=await import('../src/frontier-layout.js');
 const routes=new Set(),motifs=new Set();
 for(const region of FRONTIER_REGIONS){
  const {route,motif,site:[x,y]}=frontierLayout(region);
  assert.ok(route.every(point=>isInArena(point,16)),region.id);
  assert.ok(isInArena({x,y},16),region.id);
  routes.add(JSON.stringify(route));motifs.add(motif);
 }
 assert.equal(routes.size,FRONTIER_REGIONS.length);
 assert.equal(motifs.size,13);
});

test('the summit guardian can be challenged once and victory survives reload',()=>{
 const run=new Run(()=>.5,{job:'knight'});
 run.enterOutdoor('crown',CROWN_BOSS_MARK);
 assert.equal(run.interactField().id,CROWN_BOSS_MARK.id);
 assert.equal(run.interactField(),null);
 const boss=run.enemies.find(e=>e.outdoorBoss);
 assert.ok(boss.hp>0&&boss.bossMoves.length>=2&&boss.attackPace<1);
 run.hit(boss,boss.hp+1);
 const restored=Run.restore(run.serialize());
 assert.equal(restored.fieldClaims[outdoorBossClaim('crown')],true);
 assert.equal(restored.interactField(),null);
});

test('outdoor EXP for the same monster rises in every later hunting region',()=>{
 const xpByRegion=[];
 const hunter=new Run(()=>.5,{job:'knight'});
 const fields=['meadow','forest','valley',...FRONTIER_REGIONS.filter(region=>!region.camp).map(region=>region.id)];
 for(const id of fields){
  hunter.enterOutdoor(id);
  const runner=hunter.enemies.find(enemy=>enemy.type==='runner');
  assert.ok(runner,id);
  hunter.dropGems(runner);
  xpByRegion.push(hunter.gems[0].value);
 }
 assert.ok(xpByRegion.every((xp,index)=>index===0||xp>xpByRegion[index-1]));
 assert.equal(xpByRegion[0],1);
 assert.equal(xpByRegion[3],12);
 assert.equal(xpByRegion.at(-1),122);
});

test('outdoor boss equipment uses the map level and persists when crossing the gate',()=>{
 let run=new Run(()=>.5,{job:'knight'});
 run.level=150;
 run.enterMeadow(outdoorGates('meadow').find(gate=>gate.level));
 assert.equal(run.crossOutdoorGate(),'stage-boss');
 const boss=run.enemies.find(enemy=>enemy.outdoorBoss);
 assert.equal(boss.bossLevel,10);
 assert.ok(boss.artScale>=1.65);
 assert.ok(boss.r>42);
 assert.ok(boss.hp>=18000);
 assert.equal(boss.hp,boss.max);
 assert.ok(isInArena(boss,boss.r,run.fieldPolygon()));
 run.hit(boss,boss.hp+1);
 assert.equal(run.bag.length,1);
 assert.equal(run.bag[0].tier,0);
 assert.equal(run.crossOutdoorGate(),'forest');
 run=Run.restore(run.serialize());
 assert.equal(run.bag.length,1);
 assert.equal(run.bag[0].tier,0);
 assert.equal(run.fieldClaims[outdoorBossClaim('meadow')],true);
});

test('heroes with a previously unlocked exit can challenge its unclaimed guardian',()=>{
 const run=new Run(()=>.5,{job:'knight'});
 run.level=30;
 run.enterOutdoor('forest');
 const gate=outdoorGates('meadow').find(entry=>entry.level);
 run.enterMeadow();
 const marker=run.outdoorBossMarker();
 assert.equal(marker.status,'ready');
 Object.assign(run.p,marker);
 assert.equal(run.interactField()?.id,'outdoor-boss-revisit');
 Object.assign(run.p,gate);
 assert.equal(run.crossOutdoorGate(),'stage-boss');
 const boss=run.enemies.find(enemy=>enemy.outdoorBoss);
 run.hit(boss,boss.hp+1);
 assert.equal(run.crossOutdoorGate(),'forest');
 assert.equal(run.bag.length,1);
});
