import test from 'node:test';import assert from 'node:assert/strict';import {SfxLimiter,BUDGET,WINDOW} from '../src/sfx-limit.js';
test('a big fight plays at most a few combat sounds at a time, each quieter as it gets busy',()=>{
  const l=new SfxLimiter();let played=0,last=1;const names=['hit','kill','swing','shot','coin','spell'];
  for(let i=0;i<600;i++){const t=i*0.01,v=l.allow(names[i%names.length],t);if(v){played++;assert.ok(v<=1&&v>0);}}
  assert.ok(played<=Math.ceil(6/WINDOW)*BUDGET,`only ${played} of 600 cues in 6 s`);assert.ok(played>=20,'still audible');
  const b=new SfxLimiter();const vols=['hit','kill','swing'].map(n=>b.allow(n,0));assert.equal(vols[0],1);assert.ok(vols[2]<vols[1]&&vols[2]>0);assert.equal(b.allow('slash',0.01),0,'budget full');});
test('UI, rewards and warnings are never thinned by combat',()=>{
  const l=new SfxLimiter();for(let i=0;i<10;i++)l.allow(['hit','kill','swing','shot'][i%4],0.001*i);
  for(const n of ['levelUp','loot','hurt','bossDown','click'])assert.equal(l.allow(n,0.02),1);
  assert.equal(l.allow('hit',0.02),0);assert.ok(l.allow('hit',0.5)>0,'recovers after the window');});
