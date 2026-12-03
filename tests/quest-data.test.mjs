import test from 'node:test';
import assert from 'node:assert/strict';
import {QUESTS,MAIN_QUESTS,SIDE_QUESTS} from '../src/quest-data.js';
import {FIELD_POINTS,validFieldPoint} from '../src/field-points.js';
import {FIELD_CONTENT,CAMP_KEEPERS} from '../src/field-content.js';
import {OUTDOOR_REGIONS,FOREST_LANDMARKS,FOREST_LANTERNS} from '../src/twilight.js';
import {VALLEY_TOWERS,VALLEY_TORCHES} from '../src/bone-valley.js';
import {MEADOW_DISCOVERIES} from '../src/meadow.js';
import {TOWN_NPCS} from '../src/safe-town.js';

test('quest references resolve, prerequisite chain is acyclic and regions have varied goals',()=>{
 const byId=new Map(QUESTS.map(q=>[q.id,q]));
 assert.equal(byId.size,QUESTS.length);
 const npc=new Set(['auto',...TOWN_NPCS.map(n=>n.id),...Object.values(CAMP_KEEPERS).map(n=>n.id)]);
 const regions=new Set(['town',...OUTDOOR_REGIONS.map(r=>r.id)]);
 const marks=new Set([...Object.values(FIELD_POINTS).flat(),...MEADOW_DISCOVERIES,...FOREST_LANDMARKS,...FOREST_LANTERNS,...VALLEY_TOWERS,...VALLEY_TORCHES].map(m=>m.id));
 const habitats=new Set(OUTDOOR_REGIONS.flatMap(r=>r.habitats.map(h=>h.id)));
 function checkRequires(q,seen=new Set()){
  assert.ok(!seen.has(q.id),q.id);
  for(const parent of q.requires){
   assert.ok(byId.has(parent),parent);
   checkRequires(byId.get(parent),new Set([...seen,q.id]));
  }
 }
 for(const q of QUESTS){
  assert.ok(npc.has(q.giver)&&npc.has(q.turnIn),q.id);
  assert.ok(regions.has(q.region),q.id);
  checkRequires(q);
  for(const g of q.goals){
   if(g.mark)assert.ok(marks.has(g.mark),g.mark);
   if(g.npc)assert.ok(npc.has(g.npc),g.npc);
   if(g.region)assert.ok(regions.has(g.region),g.region);
   if(g.node)assert.ok(FIELD_POINTS[g.region].some(p=>p.node===g.node),g.node);
   if(g.event)assert.ok(Object.values(FIELD_CONTENT).some(f=>f.id===g.event),g.event);
   if(g.from||g.habitat)assert.ok(habitats.has(g.from??g.habitat),g.from??g.habitat);
  }
 }
 assert.equal(MAIN_QUESTS[0].level,1);
 assert.equal(MAIN_QUESTS.at(-1).level,141);
 MAIN_QUESTS.slice(1).forEach((q,i)=>assert.ok(q.level-MAIN_QUESTS[i].level<=15));
 for(const r of OUTDOOR_REGIONS){
  const side=SIDE_QUESTS.filter(q=>q.region===r.id);
  assert.ok(side.length>=(r.camp?1:2),r.id);
  assert.ok(side.some(q=>q.goals.some(g=>g.type!=='kill')),r.id);
 }
});

test('every added field point clears gates, roads, habitats, landmarks and neighboring marks',()=>{
 for(const [region,points] of Object.entries(FIELD_POINTS)){
  for(const point of points)assert.ok(validFieldPoint(region,point),point.id);
 }
});
