import test from 'node:test';
import assert from 'node:assert/strict';
import {Run,stageQuota} from '../src/model.js';

test('dodge locks a direction, avoids damage during the dash and grants a brief counter bonus',()=>{
  const r=new Run(()=>.5);
  r.enemies=[];r.spawn=999;r.attack=999;
  assert.ok(r.dodge({x:1,y:0}));
  r.update(.05,{x:-1,y:0});
  assert.ok(r.p.x>30);
  const hp=r.p.hp;
  r.damage(20,'slime');
  assert.equal(r.p.hp,hp);
  assert.ok(r.events.some(e=>e.type==='perfect_dodge'));
  assert.equal(r.dodge({x:1,y:0}),false);
  r.addEnemy('slime',120,0);
  const enemy=r.enemies[0],before=enemy.hp;
  r.hit(enemy,10);
  assert.equal(before-enemy.hp,13.5);
  for(let i=0;i<5;i++)r.update(.05);
  r.damage(10,'slime');
  assert.ok(r.p.hp<hp);
});

test('the first normal guardian appears early and can be beaten without extra gear',()=>{
  for(const seed of [1,33,71]){
    let n=seed;const r=new Run(()=>((n=n*16807%2147483647)/2147483647));
    while(r.t<42&&r.cleared.normal===0&&!r.stageFailed)r.update(.05,r.autoInput());
    assert.ok(r.events.find(e=>e.type==='boss_start')?.t<24);
    assert.equal(r.cleared.normal,1);
  }
  assert.equal(stageQuota(1,true),45);
});

test('missing an early guardian charge opens a counter window',()=>{
  const r=new Run(()=>.5);
  r.stageKills=r.quota;r.spawn=999;r.update(.05);
  const g=r.enemies.find(e=>e.openingGuardian);
  assert.ok(g);
  r.p.x=0;r.p.y=100;g.warn={kind:'dash',ox:-100,oy:0,x:100,y:0,t:.03};
  r.update(.05);
  assert.ok(g.exposedUntil>r.t);
  assert.ok(r.events.some(e=>e.type==='guardian_exposed'));
});
