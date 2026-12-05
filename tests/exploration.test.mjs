import test from 'node:test';
import assert from 'node:assert/strict';
import {Run,FIELD_MARKS} from '../src/model.js';

test('opening a nearby chest grants its loot once and survives refresh',()=>{
  const run=new Run(()=>.5);
  const chest=FIELD_MARKS.find(m=>m.id==='chest');
  Object.assign(run.p,{x:chest.x,y:chest.y});
  assert.equal(run.interactField(),null);
  run.farmAt(1);
  const opened=run.interactField();
  assert.deepEqual(opened,{id:'chest',gold:33});
  assert.equal(run.supplies.potion,1);assert.equal(run.gold,33);
  assert.equal(run.interactField(),null);
  const restored=Run.restore(run.serialize());
  Object.assign(restored.p,{x:chest.x,y:chest.y});
  assert.equal(restored.interactField(),null);
});

test('the rune grants its stone only after the spawned guardian falls',()=>{
  const run=new Run(()=>.5);
  const rune=FIELD_MARKS.find(m=>m.id==='rune');
  run.farmAt(1);Object.assign(run.p,{x:rune.x,y:rune.y});
  assert.equal(run.interactField().id,'rune');
  assert.equal(run.interactField(),null);
  assert.equal(run.supplies.luck,0);
  const enemy=run.enemies.find(e=>e.fieldRune);
  run.hit(enemy,1e9);
  assert.equal(run.supplies.luck,1);
  assert.equal(run.interactField(),null);
  assert.equal(Run.restore(run.serialize()).supplies.luck,1);
});

test('ice marks an enemy and slotted Lv.3 spark consumes the mark for a bonus chain',()=>{
  const run=new Run(()=>.5);
  run.enemies=[];run.spawn=999;run.attack=999;
  for(const x of [70,125,180]){
    run.addEnemy('slime',x,0);
    const e=run.enemies.at(-1);Object.assign(e,{x,y:0,hp:900,max:900,speed:0});
  }
  run.skills.ice=3;run.skills.spark=3;run.slots=['ice'];
  run.cooldowns.ice=999;run.cooldowns.spark=999;
  run.selectTarget(run.enemies[0].id);
  run.castSkills(1,['ice']);
  for(let i=0;i<8;i++)run.update(.05);
  assert.ok(run.enemies.some(e=>e.frostUntil>run.t));
  run.castSkills(1,['spark']);
  assert.ok(!run.events.some(e=>e.type==='frost_chain'));
  run.slots.push('spark');
  run.castSkills(1,['spark']);
  const chain=run.events.find(e=>e.type==='frost_chain');
  assert.equal(chain.hits,2);
  assert.ok(run.effects.some(e=>e.skill==='frostchain'));
});
