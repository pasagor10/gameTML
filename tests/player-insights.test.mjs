import test from'node:test';import assert from'node:assert/strict';import{mkdtempSync,rmSync,readFileSync}from'node:fs';import{tmpdir}from'node:os';import path from'node:path';
import{recordInsight,summarizeInsights}from'../server/player-insights.mjs';import{Metrics}from'../server/metrics.mjs';
const payload=(extra={})=>({type:'insight',visitor:'browser-test-123',session:'session-test-123',action:'pulse',stage:6,level:20,area:'battle',seconds:15,events:[],...extra});
test('repeated losses are evidence only after a 30-minute pause, and a later session prevents a false quit',()=>{
 const state={};const now=Date.UTC(2026,10,23,4);recordInsight(state,payload({points:8,events:[{type:'stage_failed'},{type:'stage_failed'},{type:'stage_failed'}]}),now);
 assert.equal(summarizeInsights(state,{now:now+1000}).paused,0);const paused=summarizeInsights(state,{now:now+31*60000});assert.equal(paused.paused,1);assert.equal(paused.flags.repeatedLoss,1);assert.equal(paused.flags.unusedSkills,1);
 recordInsight(state,payload({session:'second-session-123',action:'start'}),now+32*60000);const back=summarizeInsights(state,{now:now+33*60000});assert.equal(back.trackedBrowsers,1);assert.equal(back.paused,0);assert.equal(back.flags.repeatedLoss,0);
});
test('clearing a stage resets a losing streak; town time is not counted as stalled combat',()=>{
 const s={},now=Date.UTC(2026,10,23,4);for(let i=0;i<30;i++)recordInsight(s,payload({area:'town',seconds:30}),now+i*30000);let a=summarizeInsights(s,{now:now+60*60000});assert.equal(a.flags.stalled,0);
 recordInsight(s,payload({events:[{type:'stage_failed'},{type:'stage_failed'},{type:'stage_failed'},{type:'stage_clear'}]}),now+61*60000);a=summarizeInsights(s,{now:now+100*60000});assert.equal(a.flags.repeatedLoss,0);assert.equal(a.stages[0].failures,3);assert.equal(a.stages[0].clears,1);
});
test('next-day retention waits for a completed next calendar day in Bangkok',()=>{
 const s={},day0=Date.UTC(2026,10,21,17,30); // Bangkok Nov 22, 00:30.
 recordInsight(s,payload({action:'start'}),day0);recordInsight(s,payload({session:'returned-session-123'}),day0+24*3600000);
 const immature=summarizeInsights(s,{now:day0+25*3600000});assert.equal(immature.retention.d1.eligible,0);assert.equal(immature.retention.d1.rate,null);
 const mature=summarizeInsights(s,{now:day0+49*3600000});assert.equal(mature.retention.d1.eligible,1);assert.equal(mature.retention.d1.returned,1);assert.equal(mature.retention.d1.rate,100);assert.equal(mature.retention.d7.rate,null);
});
test('session persistence does not expose identifiers or overwrite legacy counts',()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'tilmo-insights-'));try{const file=path.join(dir,'metrics.json'),m=new Metrics(file),now=Date.now();m.record({type:'visit',visitor:'browser-test-123'},now);m.record({type:'play',visitor:'browser-test-123',seconds:30},now);assert.ok(m.record(payload(),now));m.flush();const saved=readFileSync(file,'utf8');assert.ok(!saved.includes('browser-test-123'));assert.ok(!saved.includes('session-test-123'));
 const restored=new Metrics(file),view=restored.snapshot({clients:new Set(),parties:new Map()},{now:now+31*60000});assert.equal(view.insights.trackedBrowsers,1);assert.equal(view.summary.visitors,1);assert.equal(restored.days[Object.keys(restored.days)[0]].seconds,30);assert.equal(view.insights.funnel.visit,1);assert.ok(!JSON.stringify(view.insights).includes('visitor'));assert.ok(!JSON.stringify(view.insights).includes('session-test'));
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('malformed sessions and unknown events are rejected or ignored; cold start has no fabricated retention',()=>{
 const state={};assert.equal(recordInsight(state,payload({session:'x'}),1000),false);assert.equal(recordInsight(state,payload({action:'unknown'}),1000),false);recordInsight(state,payload({events:[{type:'chat',text:'private'}],seconds:999}),1000);assert.ok(!JSON.stringify(state).includes('private'));assert.equal(Object.values(state.sessions)[0].seconds,30);assert.equal(summarizeInsights({}).retention.d1.rate,null);
});
test('a session still active on the next day counts toward next-day activity without requiring a reload',()=>{
 const s={},start=Date.UTC(2026,10,21,17,30);recordInsight(s,payload(),start);recordInsight(s,payload(),start+24*3600000);const a=summarizeInsights(s,{now:start+49*3600000});assert.equal(a.retention.d1.returned,1);
});
