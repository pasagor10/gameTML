import test from 'node:test';import assert from 'node:assert/strict';
import {leaderboard} from '../src/rivals.js';
import {Metrics} from '../server/metrics.mjs';import {cleanState} from '../server/party.mjs';
test('leaderboard ranks real players and the local hero without synthetic rivals',()=>{
  const real=[{name:'แท้จริง',job:'mage',level:149,cleared:150,cp:9e6,online:true},
    {name:'คู่แข่งจำลอง',job:'knight',level:150,npc:true}];
  const me={name:'ฉัน',job:'knight',level:1,cleared:0,cp:10};
  const rows=leaderboard(real,me);
  assert.deepEqual(rows.map(r=>[r.name,r.rank,r.you]),[['แท้จริง',1,false],['ฉัน',2,true]]);
  assert.deepEqual(leaderboard(),[]);
});
test('ranking endpoint data lists connected heroes and keeps their best cleared stage',()=>{
  const m=new Metrics(),now=Date.now(),s=cleanState({name:'เอ',job:'gunner',lv:120,stage:130,cleared:129,cp:5000});
  assert.equal(s.stage,130);assert.equal(s.cleared,129);
  const hub={clients:new Set([{state:s,at:now}])};const r=m.ranking(hub,now);
  assert.equal(r.online.length,1);assert.equal(r.top[0].cleared,129);assert.equal(r.top[0].online,true);});
