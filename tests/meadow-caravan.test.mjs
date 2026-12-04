import test from 'node:test';
import assert from 'node:assert/strict';
import {Run} from '../src/model.js';
import {CARAVAN_ROUTE,moveCaravanEscort} from '../src/meadow-caravan.js';
import {isInArena} from '../src/arena.js';

test('the meadow caravan requires clearing the ambush and escorting the wagon before paying once',()=>{
  let run=new Run(()=>.5);
  run.enterMeadow();
  assert.ok(CARAVAN_ROUTE.every(point=>isInArena(point,16,run.fieldPolygon())));
  const visit=index=>Object.assign(run.p,CARAVAN_ROUTE[index]);
  visit(1);
  assert.equal(run.interactField(),null);
  visit(0);
  assert.equal(run.interactField().id,'caravan-start');
  visit(1);
  assert.equal(run.interactField().id,'caravan-bridge');
  visit(2);
  assert.equal(run.interactField().id,'caravan-ambush');
  assert.equal(run.interactField().id,'caravan-fighting');
  for(const guard of run.enemies.filter(e=>e.caravanGuard))run.hit(guard,guard.hp+1);
  run=Run.restore(run.serialize());
  visit(2);
  assert.equal(run.interactField().id,'caravan-road');
  visit(3);
  assert.equal(run.interactField(),null);
  const start=run.caravanEscort.x;
  moveCaravanEscort(run,.05);
  assert.equal(run.caravanEscort.x,start);
  for(let i=0;i<800;i++){
    Object.assign(run.p,run.caravanEscort);
    moveCaravanEscort(run,.05);
  }
  visit(3);
  const gold=run.gold,potions=run.supplies.potion;
  assert.equal(run.interactField().id,'caravan-done');
  assert.equal(run.gold,gold+180);
  assert.equal(run.supplies.potion,potions+4);
  run=Run.restore(run.serialize());
  visit(3);
  assert.equal(run.interactField(),null);
  assert.equal(run.gold,gold+180);
});
