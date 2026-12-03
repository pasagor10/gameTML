import test from 'node:test';import assert from 'node:assert/strict';import http from 'node:http';
import{Run}from'../src/model.js';import{TOWN_BUILDINGS,TOWN_NPCS,TOWN_SPAWN,TOWN_BRIDGES,TOWN_FOUNTAIN,TOWN_GATE,TOWN_RIM,constrainTown,nearestTownNPC,townWalkable,riverX,HOME_START,atTownGate}from'../src/safe-town.js';
import{PartyHub,attachParty,cleanState}from'../server/party.mjs';import{PartyLink}from'../src/party.js';
test('refuge freezes combat and farm rewards while walking remains possible; leaving restores field position',()=>{
 const r=new Run(()=>.5,{job:'mage'});r.p.x=135;r.p.y=99;const old={x:r.p.x,y:r.p.y,t:r.t,hp:r.p.hp,gold:r.gold,kills:r.kills,xp:r.xp};assert.ok(r.enterTown());assert.deepEqual({x:r.p.x,y:r.p.y},TOWN_SPAWN);
 r.damage(10000,'boss');const e=r.enemies[0],hp=e.hp;r.hit(e,9999);assert.equal(e.hp,hp);assert.equal(r.canSummon(),false);assert.equal(r.magnet(),false);assert.deepEqual(r.autoInput(),{x:0,y:0});
 for(let i=0;i<100;i++)r.update(.05,{x:1,y:0});assert.ok(r.p.x>0);assert.equal(r.t,old.t);assert.equal(r.p.hp,old.hp);assert.equal(r.gold,old.gold);assert.equal(r.kills,old.kills);assert.equal(r.xp,old.xp);
 assert.equal(r.partyState().town,true);assert.ok(r.leaveTown());assert.equal(r.p.x,old.x);assert.equal(r.p.y,old.y);assert.equal(r.partyState().town,false);
});
test('saved town position restores safely and purchases persist when returning to the field',()=>{
 const r=new Run(()=>.5,{job:'knight'});r.gold=1000000;r.level=80;r.p.x=170;r.p.y=210;r.enterTown();r.p.x=-330;r.p.y=-180;r.townPosition={x:r.p.x,y:r.p.y};r.ensureShop();const offer=r.shopStock.findIndex(o=>o.kind==='armor');const item=r.buyGear(offer);assert.ok(item);const gold=r.gold;
 const b=Run.restore(r.serialize(),()=>.5);assert.ok(b.inTown);assert.equal(b.p.x,-330);assert.equal(b.p.y,-180);assert.equal(b.gold,gold);assert.ok(b.bag.some(i=>i.id===item.id));b.leaveTown();assert.equal(b.p.x,170);assert.equal(b.p.y,210);
});
test('town obstacles and NPC routes stay in bounds; overlays stop movement',()=>{
 for(const b of TOWN_BUILDINGS){const p=constrainTown({x:b.x+b.w/2,y:b.y+b.h/2});assert.ok(!(p.x>b.x-18&&p.x<b.x+b.w+18&&p.y>b.y-18&&p.y<b.y+b.h+18));}
 const r=new Run();r.enterTown();for(const n of TOWN_NPCS.filter(n=>n.service!=='exit')){Object.assign(r.p,TOWN_SPAWN);r.townGoal={x:n.x,y:n.y+45};for(let i=0;i<420;i++)r.update(.05,{x:0,y:0});assert.equal(nearestTownNPC(r.p)?.id,n.id,n.id);}
 r.state='shop';const x=r.p.x;r.update(.05,{x:1,y:0});assert.equal(r.p.x,x);
});
const client=h=>{const box=[];const c=h.connect(m=>box.push(m));c.box=box;return c;};
test('town strangers see each other without a party; field players cannot spy on town chat',()=>{
 const h=new PartyHub(),a=client(h),b=client(h),f=client(h);h.message(f,{t:'state',s:{name:'Field'}},1000);h.message(a,{t:'state',s:{name:'A',town:true,x:10}},1000);h.message(b,{t:'state',s:{name:'B',town:true,x:20}},1000);
 assert.equal(a.code,null);assert.ok(a.box.some(m=>m.t==='towner'&&m.id===b.id));const roster=b.box.find(m=>m.t==='townRoster');assert.equal(roster.members[0].id,a.id);assert.equal(roster.you,b.id);
 h.message(a,{t:'chat',channel:'town',text:'hello refuge'},2000);assert.ok(b.box.some(m=>m.text==='hello refuge'));assert.ok(!f.box.some(m=>m.text==='hello refuge'));
 h.message(f,{t:'chat',channel:'town',text:'outside'},2000);assert.equal(f.box.at(-1).t,'chatError');h.message(b,{t:'state',s:{name:'B',town:false}},2200);assert.ok(a.box.some(m=>m.t==='townGone'&&m.id===b.id));assert.equal(cleanState({town:1}).town,true);
});
test('town client interpolates strangers, clears stale members and removes exits',()=>{
 let now=1000;const p=new PartyLink({url:'ws://test',Socket:null,store:null,now:()=>now});p.handle({t:'townRoster',you:1,members:[{id:2,s:{name:'B',x:0,y:0,town:true}}]});p.handle({t:'towner',id:2,s:{x:100,y:0,town:true}});p.tick(.05);assert.equal(p.townList().length,1);assert.ok(p.townList()[0].x>0&&p.townList()[0].x<100);now=8000;p.tick(.05);assert.equal(p.townList().length,0);p.handle({t:'towner',id:3,s:{x:10,y:20,town:true}});p.handle({t:'townGone',id:3});assert.equal(p.townList().length,0);
});
test('two real WebSocket strangers exchange town presence and town chat',async()=>{
 const server=http.createServer();attachParty(server);await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const sockets=[];
 const open=()=>new Promise((ok,bad)=>{const s=new WebSocket(`ws://127.0.0.1:${server.address().port}/ws`);s.box=[];s.onmessage=e=>s.box.push(JSON.parse(e.data));s.onopen=()=>{sockets.push(s);ok(s);};s.onerror=bad;});
 const until=(s,p)=>new Promise((ok,bad)=>{const end=setTimeout(()=>{clearInterval(timer);bad(Error('Missing town packet'));},2000);const timer=setInterval(()=>{const m=s.box.find(p);if(m){clearTimeout(end);clearInterval(timer);ok(m);}},5);});
 try{const a=await open(),b=await open();a.send(JSON.stringify({t:'state',s:{name:'A',town:true,x:1}}));await until(a,m=>m.t==='townRoster');b.send(JSON.stringify({t:'state',s:{name:'B',town:true,x:2}}));await until(a,m=>m.t==='towner');assert.equal((await until(b,m=>m.t==='townRoster')).members[0].s.name,'A');b.send(JSON.stringify({t:'chat',channel:'town',text:'test-only hello'}));assert.equal((await until(a,m=>m.t==='chat')).text,'test-only hello');}
 finally{for(const s of sockets)s.close();await new Promise(ok=>setTimeout(ok,30));await new Promise(ok=>server.close(ok));}
});

test('town shop signs, roofs and quest board resolve to the intended service',async()=>{
 const {townNPCAt,townDistrict}=await import('../src/safe-town.js');
 const board=TOWN_NPCS.find(n=>n.id==='board'),market=TOWN_NPCS.find(n=>n.id==='market');
 const inn=TOWN_BUILDINGS[7],armory=TOWN_BUILDINGS[0];
 assert.equal(townNPCAt({x:board.x-60,y:board.y-65}).service,'quest-board');
 assert.equal(townNPCAt({x:market.x+35,y:market.y-73}).service,'market');
 assert.equal(townNPCAt({x:inn.x+inn.w/2,y:inn.y+14}).service,'inn');
 assert.equal(townNPCAt({x:armory.x+armory.w/2,y:armory.y-20}).service,'gear');
 assert.equal(townDistrict(HOME_START),'ย่านบ้านพัก');
 assert.equal(townDistrict(market),'ย่านการค้า');
});


test('the river blocks movement except on either bridge deck',()=>{
 for(const y of [-381,-17,59,400,510]){
  const wet={x:riverX(y),y};
  assert.equal(townWalkable(wet),false);
  assert.equal(townWalkable(constrainTown(wet)),true);
 }
 for(const bridge of TOWN_BRIDGES){
  const {left,right,y,half}=bridge;
  for(let x=left-30;x<=right+30;x+=5)assert.equal(townWalkable({x,y}),true,bridge.id);
  assert.equal(townWalkable({x:riverX(y),y:y+half-9}),false,'the player radius cannot overlap the railing');
  const run=new Run();run.enterTown({x:left-28,y});
  for(let i=0;i<44;i++)run.update(.05,{x:1,y:0});
  assert.ok(run.p.x>right,bridge.id);
 }
 const y=55,run=new Run();run.enterTown({x:riverX(y)-125,y});
 for(let i=0;i<60;i++)run.update(.05,{x:1,y:0});
 assert.ok(run.p.x<riverX(y)-60,'walking into water stops on the same bank');
});

test('a town goal crosses the bridge and reaches the north gate along walkable terrain',()=>{
 for(const start of [HOME_START,TOWN_SPAWN]){
  const run=new Run();run.enterTown(start);
  run.townGoal=TOWN_NPCS.find(n=>n.service==='exit');
  for(let i=0;i<420&&!atTownGate(run.p);i++){
   run.update(.05,{x:0,y:0});assert.equal(townWalkable(run.p),true);
  }
  assert.equal(atTownGate(run.p),true);
 }
 assert.equal(atTownGate({x:TOWN_GATE.x+100,y:TOWN_GATE.y}),false);
 assert.equal(townWalkable({x:TOWN_FOUNTAIN.x,y:TOWN_FOUNTAIN.y}),false);
 assert.equal(townWalkable(TOWN_RIM[0]),false,'the cliff is outside the playable rim');
});
