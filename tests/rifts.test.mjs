import test from 'node:test';
import assert from 'node:assert/strict';
import {Run,RIFT_TIME} from '../src/model.js';

const newRift=()=>{
  const r=new Run(()=>.25);
  r.farmAt(1);r.riftClock=0;r.riftFarmStep(.05);
  assert.equal(r.riftOffer.rule,'rush');
  return r;
};
const tick=(r,n=20)=>{for(let i=0;i<n;i++)r.update(.05);};

test('an optional farm gate starts three waves and a miniboss, then restores the field',()=>{
  const r=newRift();
  r.gems=[{x:300,y:0,value:2}];
  r.farmClock=42;r.p.x=70;r.p.hp=72;const cleared={...r.cleared};
  assert.ok(r.enterRift());assert.equal(r.rift.left,RIFT_TIME);
  assert.equal(r.enterTown(),false);assert.equal(r.startChallenge(),false);
  for(const count of [4,6,8,1]){
    tick(r);assert.equal(r.enemies.length,count);
    if(count===1)assert.ok(r.enemies[0].mini);
    for(const e of r.enemies)r.hit(e,1e9);
  }
  tick(r,1);
  assert.equal(r.state,'riftResult');assert.equal(r.mode,'farm');
  assert.equal(r.farmClock,42);assert.equal(r.p.x,70);assert.equal(r.p.hp,72);
  assert.deepEqual(r.gems,[{x:300,y:0,value:2}]);assert.deepEqual(r.cleared,cleared);
  const saved=Run.restore(r.serialize());
  assert.equal(saved.state,'riftResult');assert.ok(saved.claimRiftReward('egg'));assert.equal(saved.supplies.egg,1);
  assert.equal(saved.claimRiftReward('stones'),false);
  assert.equal(Run.restore(saved.serialize()).riftReward,null);
});
test('rift timeout, defeat and reload return to farming without a reward',()=>{
  for(const outcome of ['time','fell','reload']){
    const r=newRift();r.p.hp=65;assert.ok(r.enterRift());
    if(outcome==='time')r.rift.left=.03;
    if(outcome==='fell')r.p.hp=0;
    const result=outcome==='reload'?Run.restore(r.serialize()):r;
    if(outcome!=='reload')tick(r,1);
    assert.equal(result.mode,'farm');assert.equal(result.p.hp,65);assert.equal(result.riftReward,null);
  }
});
test('meteor rules warn before hitting, and expiry does not auto-enter',()=>{
  const r=newRift();r.riftOffer.left=.02;r.riftFarmStep(.05);
  assert.equal(r.canEnterRift(),false);
  r.riftOffer={left:30,rule:'meteors'};r.enterRift();
  r.p.inv=0;r.rift.nextMeteor=0;r.riftStep(.05);
  assert.equal(r.rift.hazard.left,1.15);
  assert.notDeepEqual(r.autoInput(),{x:0,y:0});
  const hp=r.p.hp;r.rift.hazard.left=.02;r.riftStep(.05);assert.ok(r.p.hp<hp);
});
test('leaving enemy render distance does not clear a rift wave',()=>{
  const r=newRift();r.enterRift();tick(r);
  r.p.x=1100;
  for(const e of r.enemies){e.x=-800;e.y=0;}
  tick(r,15);
  assert.equal(r.enemies.length,4);
  assert.equal(r.rift.wave,1);
});
