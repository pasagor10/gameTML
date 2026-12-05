import test from 'node:test';
import assert from 'node:assert/strict';
import {Run} from '../src/model.js';

test('target selection cycles by distance and clears on death, travel, or loss of sight',()=>{
  const run=new Run(()=>.5,{job:'knight'});
  run.enemies=[];
  run.addEnemy('slime',200,0);
  run.addEnemy('slime',100,0);
  run.addEnemy('slime',700,0);
  const [far,near,outside]=run.enemies;
  assert.equal(run.cycleTarget(),near);
  assert.equal(run.cycleTarget(),far);
  assert.equal(run.cycleTarget(),near);
  assert.equal(run.selectTarget(outside.id),outside);
  outside.x=run.p.x+901;
  assert.equal(run.currentTarget(),null);
  run.selectTarget(near.id);
  assert.equal(Run.restore(run.serialize()).targetId,null);
  run.hit(near,near.hp+1);
  assert.equal(run.targetId,null);
  run.selectTarget(far.id);
  assert.ok(run.enterOutdoor('meadow'));
  assert.equal(run.targetId,null);
});
