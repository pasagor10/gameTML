import test from 'node:test';import assert from 'node:assert/strict';
import {PartyHub} from '../server/party.mjs';import {Metrics} from '../server/metrics.mjs';import {recordInsight,summarizeInsights} from '../server/player-insights.mjs';
test('a player away from the screen is not counted online, in the ranking or the recent list',()=>{
 const h=new PartyHub(),a=h.connect(()=>{}),b=h.connect(()=>{}),m=new Metrics(),T=100000;
 h.message(a,{t:'state',s:{name:'Here',job:'mage',lv:5}},T);h.message(b,{t:'state',s:{name:'Away',job:'knight',lv:9,away:true}},T);
 const d=m.snapshot(h,{now:T+1000});assert.equal(d.online,1);assert.deepEqual(d.players.map(p=>p.name),['Here']);assert.deepEqual(d.recent.map(p=>p.name),['Here']);
 assert.deepEqual(m.ranking(h,T+1000).online.map(p=>p.name),['Here']);
 h.message(b,{t:'state',s:{name:'Away',job:'knight',lv:9,away:false}},T+2000);assert.equal(m.snapshot(h,{now:T+2500}).recent.find(p=>p.name==='Away').online,true);h.message(b,{t:'state',s:{name:'Away',job:'knight',lv:9,away:true}},T+2600);assert.equal(m.snapshot(h,{now:T+2700}).recent.find(p=>p.name==='Away').online,false);h.message(b,{t:'state',s:{name:'Away',job:'knight',lv:9,away:false}},T+2800);assert.equal(m.snapshot(h,{now:T+3000}).online,2);
});
test('an away insight session is not active and stops counting as playing',()=>{
 const state={},now=Date.UTC(2026,10,23,4),base={visitor:'browser-away-1',session:'session-away-1',stage:1,level:2,area:'battle',seconds:10};
 recordInsight(state,{...base,action:'start'},now);assert.equal(summarizeInsights(state,{now:now+1000}).active,1);
 assert.ok(recordInsight(state,{...base,action:'away',seconds:0},now+2000));assert.equal(summarizeInsights(state,{now:now+3000}).active,0);
});
