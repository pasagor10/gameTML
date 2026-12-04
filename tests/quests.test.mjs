import test from 'node:test';import assert from 'node:assert/strict';
import {Run} from '../src/model.js';
import {storyQuest,dailyQuests,questDay,questText,DAILY_BONUS} from '../src/quests.js';
const DAY=new Date(2026,11,4,10).getTime();
const killField=(r,n,type='runner')=>{for(let i=0;i<n;i++){r.addEnemy(type);const e=r.enemies.at(-1);r.hit(e,1e12);}};

test('story starts at the hero\'s world and counts field kills only in that world',()=>{
  const r=new Run(()=>.5,{job:'knight'});r.cleared.normal=12;r.farmAt(12);
  const q=r.ensureQuests(DAY);assert.equal(q.story.world,2);assert.equal(q.story.step,0);
  r.farmAt(5);killField(r,5);assert.equal(r.quests.story.count,0,'world 1 kills do not count for world 2');
  r.farmAt(11);killField(r,5);assert.equal(r.quests.story.count,5);
  assert.equal(r.questEntries(DAY).find(e=>e.line==='daily'&&e.kind==='kill').count,10,'dailies count everywhere');
});

test('finished quests are handed in only in town, then the story moves on',()=>{
  const r=new Run(()=>.5,{job:'mage'});r.ensureQuests();const goal=storyQuest(1,0).goal;
  killField(r,goal);assert.ok(r.events.some(e=>e.type==='quest_done'));assert.equal(r.questReady(),1);
  assert.equal(r.claimQuest('story-1-0'),false,'not in the field');
  r.enterTown();const gold=r.gold,potions=r.supplies.potion;const reward=r.claimQuest('story-1-0');
  assert.ok(reward);assert.equal(r.gold,gold+reward.gold);assert.equal(r.supplies.potion,potions+3);assert.ok(reward.xp>0);
  assert.equal(r.quests.story.step,1);assert.equal(r.claimQuest('story-1-0'),false,'only once');
  const clear=r.questEntries().find(e=>e.line==='story');assert.equal(clear.kind,'clear');assert.equal(clear.done,false);
  r.cleared.normal=5;assert.equal(r.questEntries().find(e=>e.line==='story').done,true,'stage clears are read from progress');
});

test('world boss step leads into the next world',()=>{
  const r=new Run(()=>.5,{job:'gunner'});r.ensureQuests();r.quests.story={world:1,step:3,count:0};r.cleared.normal=10;r.enterTown();
  assert.ok(r.claimQuest('story-1-3'));assert.deepEqual({...r.quests.story},{world:2,step:0,count:0});
  assert.match(questText(storyQuest(1,3),w=>'W'+w,()=>'Boss'),/Boss/);
});

test('dailies reset each day and all three pay a bonus egg',()=>{
  const r=new Run(()=>.5,{job:'knight'});r.ensureQuests(DAY);const list=dailyQuests(questDay(DAY));assert.equal(list.length,3);
  for(const d of list)r.quests.daily.counts[d.id]=d.goal;r.enterTown();const eggs=r.supplies.egg||0;
  for(const d of list)assert.ok(r.claimQuest(d.id));
  assert.equal(r.supplies.egg,eggs+DAILY_BONUS.egg);assert.equal(r.quests.daily.bonus,true);assert.ok(r.events.some(e=>e.type==='quest_claimed'&&e.bonus));
  r.ensureQuests(DAY+86400000);assert.deepEqual(r.quests.daily.claimed,[]);assert.equal(r.quests.daily.bonus,false);
});

test('quest progress survives save and restore',()=>{
  const r=new Run(()=>.5,{job:'knight'});r.ensureQuests();killField(r,7);
  const back=Run.restore(JSON.parse(JSON.stringify(r.serialize())));assert.equal(back.quests.story.count,7);
});
