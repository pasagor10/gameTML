import test from 'node:test';
import assert from 'node:assert/strict';
import {duelDay,dailyRivals,newDuel,currentIntent,resolveDuel,recordDuel,duelStreak,DUEL_MOVES} from '../src/duel.js';

test('the daily bot lineup rotates its starting intents at midnight in Thailand',()=>{
 const before=duelDay(Date.UTC(2026,10,27,16,59));
 const after=duelDay(Date.UTC(2026,10,27,17));
 assert.equal(after,before+1);
 assert.deepEqual(dailyRivals(before),dailyRivals(before));
 for(const [i,bot] of dailyRivals(before).entries())
   assert.notEqual(bot.offset,dailyRivals(after)[i].offset);
});

test('guard restores energy, heavy crushes guard and dodging a feint takes damage',()=>{
 const bot={...dailyRivals(0)[0],plan:['guard'],offset:0};
 const opening=newDuel(bot);
 assert.equal(resolveDuel(opening,'heavy').enemyHp,bot.hp-28);
 assert.equal(resolveDuel(opening,'strike').enemyHp,bot.hp-4);
 assert.equal(resolveDuel(opening,'guard').energy,5);
 assert.equal(resolveDuel({...opening,energy:0},'heavy').energy,0);
 const dodge=resolveDuel({...opening,rival:{...bot,plan:['strike']}},'dodge');
 assert.equal(dodge.hp,100);assert.equal(dodge.focus,true);
 assert.equal(resolveDuel(dodge,'strike').enemyHp,bot.hp-21);
 assert.ok(resolveDuel({...opening,rival:{...bot,plan:['feint']}},'dodge').hp<opening.hp);
});

test('there is a winning tactical route for each daily opponent',()=>{
 function best(state,seen){
   if(state.result)return state.score;
   const key=[state.turn,state.hp,state.enemyHp,state.energy,state.focus].join();
   if(seen.has(key))return seen.get(key);
   let score=0;
   for(const move of Object.keys(DUEL_MOVES)){
     const next=resolveDuel(state,move);
     if(next!==state)score=Math.max(score,best(next,seen));
   }
   seen.set(key,score);return score;
 }
 for(const day of [20785,20786,20787])for(const rival of dailyRivals(day)){
   const state=newDuel(rival);assert.ok(currentIntent(state));
   assert.ok(best(state,new Map())>=1300,rival.name);
 }
});

test('scores keep personal bests, count a streak only on wins and expire old history',()=>{
 const day=20785,empty={};
 assert.equal(recordDuel(empty,day,'scout',0),empty);
 const first=recordDuel(empty,day,'scout',1200);
 assert.equal(recordDuel(first,day,'scout',1000),first);
 assert.equal(duelStreak(first,day+1),1);
 const second=recordDuel(first,day+1,'mage',1350);
 assert.equal(duelStreak(second,day+1),2);
 assert.deepEqual(recordDuel(second,day+40,'scout',1270),{[day+40]:{scout:1270}});
});
