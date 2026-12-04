import test from 'node:test';
import assert from 'node:assert/strict';
import {isInArena} from '../src/arena.js';
import {MEADOW_DISCOVERIES} from '../src/meadow.js';
import {Run} from '../src/model.js';
import {luminaField} from '../src/world.js';

test('expanded meadow discovery sites stay reachable and rewards persist exactly once',()=>{
 let run=new Run(()=>.5,{job:'knight'});
 for(const mark of MEADOW_DISCOVERIES){
  assert.equal(isInArena(mark),false);
  assert.ok(isInArena(mark,16,luminaField('meadow').polygon));
  run.enterMeadow(mark);
  assert.equal(run.fieldPolygon(),luminaField('meadow').polygon);
  assert.equal(run.p.x,mark.x);
  assert.equal(run.p.y,mark.y);
  run.update(.05,{x:0,y:0},false);
  const gold=run.gold,potions=run.supplies.potion;
  assert.equal(run.interactField()?.mark,mark);
  assert.equal(run.gold,gold+mark.gold);
  assert.equal(run.supplies.potion,potions+mark.potions);
  run=Run.restore(run.serialize());
  assert.equal(run.p.x,mark.x);
  assert.equal(run.p.y,mark.y);
  assert.equal(run.interactField(),null);
  assert.equal(run.gold,gold+mark.gold);
 }
 run.enterOutdoor('forest',MEADOW_DISCOVERIES[0]);
 assert.equal(run.fieldPolygon(),luminaField('forest').polygon);
 assert.ok(isInArena(run.p,16,run.fieldPolygon()));
});

test('each expanded meadow habitat has a local equipment drop matching its sign',async()=>{
 const {MEADOW_HABITATS}=await import('../src/meadow.js');
 const {drawMeadowMonster}=await import('../src/meadow-monster-art.js');
 const habitats=MEADOW_HABITATS.filter(habitat=>habitat.drop);
 assert.equal(habitats.length,3);
 const run=new Run(()=>.99,{job:'knight'});
 run.enterMeadow();
 const canvas=new Proxy({},{get:()=>()=>{}});
 for(const habitat of habitats){
  const residents=run.enemies.filter(enemy=>enemy.habitat===habitat.id);
  assert.equal(residents.length,habitat.count);
  assert.ok(residents.every(enemy=>isInArena(enemy,enemy.r,luminaField('meadow').polygon)));
  const [first,second]=residents;
  assert.equal(drawMeadowMonster(canvas,first,1),true);
  run.rng=()=>.99;
  run.loot=[];
  run.hit(first,first.hp+1);
  assert.equal(run.loot.length,0);
  run.rng=()=>0;
  run.hit(second,second.hp+1);
  assert.equal(run.loot.length,1);
  assert.equal(run.loot[0].kind,habitat.drop.kind);
  assert.equal(run.loot[0].tier,habitat.drop.tier);
 }
});
