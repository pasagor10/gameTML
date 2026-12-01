import {VALLEY_TOWERS} from '../src/bone-valley.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Run} from '../src/model.js';
import {isInArena} from '../src/arena.js';
import {FRONTIER_REGIONS, FRONTIER_VENDOR} from '../src/frontier.js';
import {outdoorGates} from '../src/twilight.js';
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
  assert.ok(isInArena(gate,16),region.name);
  Object.assign(run.p,gate);
  assert.equal(run.crossOutdoorGate(),region.id);
  assert.equal(run.enemies.length,region.camp?0:36);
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
   assert.notEqual(JSON.stringify(calls),still,`${region.id} ${kind}`);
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
