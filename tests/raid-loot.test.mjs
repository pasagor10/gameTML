import test from 'node:test';import assert from 'node:assert/strict';
import {rollRankGear} from '../src/raid.js';import {rollCritBonus,rollRaidCrit,levelTier,itemCrit,CRIT_CAP} from '../src/loot.js';import {REQ_LEVEL} from '../src/weapons.js';import {Run} from '../src/model.js';
const seeded=s=>()=>((s=s*16807%2147483647)/2147483647);
test('world boss gear matches the hero level: always wearable, top tier or one below',()=>{
  for(const level of [1,11,12,25,40,60,99,150]){const best=levelTier(level),rng=seeded(level*97+1);assert.ok(REQ_LEVEL[best]<=level&&(best===REQ_LEVEL.length-1||REQ_LEVEL[best+1]>level));
    const seen=new Set();for(let i=0;i<300;i++){const g=rollRankGear(rng,1+i%5,'mage',level);assert.ok(level>=REQ_LEVEL[g.tier],`Lv.${level} can wear tier ${g.tier}`);assert.ok(g.tier===best||g.tier===Math.max(0,best-1));seen.add(g.tier);seen.add(g.kind);assert.equal(g.raid,true);if(g.kind==='weapon')assert.equal(g.job,'mage');}
    for(const k of ['weapon','armor','helmet','ring'])assert.ok(seen.has(k),'all slots can drop');}
});
test('world boss gear always rolls crit, higher than the best normal drop',()=>{
  for(const kind of ['weapon','armor','helmet','ring'])for(let tier=0;tier<16;tier++){
    const normalBest=rollCritBonus(kind,Math.max(4,tier),()=>0),low=rollRaidCrit(kind,tier,()=>0),high=rollRaidCrit(kind,tier,()=>.999);
    assert.ok(low>=.02&&high<=CRIT_CAP&&high>=low);if(kind!=='armor')assert.ok(high>normalBest||high>=.07,`${kind} t${tier}: ${high} vs normal ${normalBest}`);}
  assert.equal(itemCrit({crit:.5}),CRIT_CAP);assert.equal(itemCrit({crit:.12}),.12);
  let sum=0,n=0;const rng=seeded(11);for(let i=0;i<400;i++){const g=rollRankGear(rng,1,'knight',60);sum+=g.crit;n++;}assert.ok(sum/n>.05,'average world boss crit is well above normal drops');
});
test('finishing a raid adds level-matched crit gear that survives save/restore',()=>{
  const r=new Run(seeded(5),{job:'gunner'});r.level=47;r.state='playing';r.joinRaid(0);r.raid.raiders=[1,2,3,4].map(i=>({name:'P'+i,lv:9,dmg:1}));r.hit(r.enemies.find(e=>e.raid),1e12);r.finishRaid(false);
  const g=r.lastRaid.rewards.gear;assert.ok(g);assert.ok([4,5].includes(g.tier));assert.ok(g.crit>=.02);assert.equal(g.raid,true);
  const back=Run.restore(r.serialize(),seeded(3));const same=back.bag.find(i=>i.id===g.id);assert.equal(same.crit,g.crit);assert.equal(same.raid,true);
});
