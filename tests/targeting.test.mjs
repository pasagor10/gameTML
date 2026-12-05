import test from 'node:test';
import assert from 'node:assert/strict';
import {ATTACK_RANGE,Run} from '../src/model.js';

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

test('manual basic attacks need a target, chase to class range, and skip nearby bystanders',()=>{
  const run=new Run(()=>.9,{job:'assassin'});
  run.spawn=999;run.enemies=[];
  run.addEnemy('brute',225,0);
  run.addEnemy('brute',55,0);
  const [target,bystander]=run.enemies;
  for(const enemy of run.enemies)Object.assign(enemy,{speed:0,cd:999,hp:500,max:500});
  run.basicAttack(.05,1,1);
  assert.equal(bystander.hp,500);
  run.selectTarget(target.id);run.chase=true;
  assert.equal(run.inRange(target,ATTACK_RANGE.assassin),false);
  for(let i=0;i<60&&target.hp===500;i++)run.update(.05,{x:0,y:0},false);
  assert.ok(run.p.x>0);
  assert.ok(run.inRange(target,ATTACK_RANGE.assassin));
  assert.ok(target.hp<500);
  assert.equal(bystander.hp,500);
});

test('mage projectiles reach a moving target across the full attack range',()=>{
  const run=new Run(()=>.9,{job:'mage'});
  run.spawn=999;run.enemies=[];
  run.addEnemy('brute',350,0);
  run.addEnemy('brute',150,0);
  const [target,bystander]=run.enemies;
  run.selectTarget(target.id);
  run.basicAttack(.05,1,1);
  assert.equal(run.shots[0].style,'orb');
  const hp=target.hp,other=bystander.hp;
  for(let i=0;i<20&&target.hp===hp;i++){target.y+=6;run.update(.05,{x:0,y:0},false);}
  assert.ok(target.hp<hp);
  assert.equal(bystander.hp,other);
});

test('enemy skills without a target do not cost MP and self skills still cast',()=>{
  const run=new Run(()=>.9,{job:'knight'});
  run.skills={ice:1,whirl:1};run.slots=['ice','whirl'];
  const mp=run.mp;
  assert.equal(run.castEquipped('ice',undefined,true),false);
  assert.equal(run.mp,mp);
  assert.ok(run.events.some(event=>event.type==='need_target'&&event.id==='ice'));
  assert.equal(run.castEquipped('whirl',undefined,true),true);
  assert.equal(run.mp,mp-run.manaCost('whirl'));
});

test('an out-of-range skill walks, casts once, and spends MP once',()=>{
  const run=new Run(()=>.9,{job:'novice'});
  run.spawn=999;run.enemies=[];run.skills.spark=1;run.slots=['spark'];
  run.addEnemy('brute',500,0);
  const target=run.enemies[0],hp=target.hp;
  Object.assign(target,{speed:0,cd:999});
  run.selectTarget(target.id);run.mp=run.maxMp();
  // Without regeneration the exact debit can be checked across the whole walk.
  run.regenMana=()=>{};
  const mp=run.mp;
  assert.equal(run.castEquipped('spark',undefined,true),false);
  assert.equal(run.mp,mp);
  assert.equal(run.queuedSkill.id,'spark');
  for(let i=0;i<65;i++)run.update(.05,{x:0,y:0},false);
  assert.ok(run.p.x>0);
  assert.ok(target.hp<hp);
  assert.equal(run.queuedSkill,null);
  assert.equal(run.mp,mp-run.manaCost('spark'));
  assert.ok(!run.events.some(event=>event.type==='out_of_range'));
});
