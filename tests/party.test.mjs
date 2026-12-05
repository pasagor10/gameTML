import test from 'node:test';import assert from 'node:assert/strict';import http from 'node:http';
import {PartyHub,PARTY_MAX,cleanState,attachParty} from '../server/party.mjs';import {PartyLink} from '../src/party.js';import {Run} from '../src/model.js';
let seed=7;const rng=()=>((seed=(seed*16807)%2147483647)/2147483647);
const client=hub=>{const box=[];const c=hub.connect(m=>box.push(m));c.box=box;return c;};

test('party codes are 6 characters; friends join, see state and leave',()=>{
  const hub=new PartyHub(rng),a=client(hub),b=client(hub),c=client(hub);
  hub.message(a,{t:'create'});const code=a.box.at(-1).code;assert.match(code,/^[A-Z2-9]{6}$/);
  hub.message(a,{t:'state',s:{name:'A',stage:31,x:10,y:5}},1000);
  hub.message(b,{t:'join',code:code.toLowerCase()});const joined=b.box.at(-1);assert.equal(joined.t,'party');assert.equal(joined.members[0].s.name,'A');
  hub.message(b,{t:'state',s:{name:'B',stage:39,job:'hacker',x:1e9}},1000);const seen=a.box.at(-1);
  assert.equal(seen.t,'state');assert.equal(seen.s.job,'novice','unknown classes are cleaned');assert.equal(seen.s.x,5000,'positions are clamped');
  hub.message(c,{t:'join',code:'ZZZZZZ'});assert.equal(c.box.at(-1).why,'notfound');
  hub.message(b,{t:'leave'});assert.deepEqual(a.box.at(-1),{t:'gone',id:b.id});
  hub.message(a,{t:'leave'});assert.equal(hub.parties.size,0,'empty parties close');});

test('a party holds at most 4 and state floods are throttled',()=>{
  const hub=new PartyHub(rng),list=Array.from({length:PARTY_MAX+1},()=>client(hub));hub.message(list[0],{t:'create'});const code=list[0].box[0].code;
  for(const c of list.slice(1))hub.message(c,{t:'join',code});assert.equal(list.at(-1).box.at(-1).why,'full');
  const before=list[1].box.length;for(let i=0;i<100;i++)hub.message(list[0],{t:'state',s:{}},5000);assert.ok(list[1].box.length-before<=21);
  assert.equal(cleanState({hp:3}).hp,1);});

test('the client joins, tracks members and remembers the code',()=>{
  const sent=[],mem={};class Sock{constructor(){this.readyState=1;setTimeout(()=>{});}send(x){sent.push(JSON.parse(x));}close(){}}
  const store={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v;},removeItem:k=>{delete mem[k];}};
  const p=new PartyLink({url:'ws://x/ws',Socket:Sock,store});p.join('abc-123');assert.deepEqual(sent.at(-1),{t:'join',code:'ABC123'});
  p.handle({t:'party',code:'ABC123',you:2,members:[{id:1,s:{name:'A',x:0,y:0,stage:12}}]});assert.equal(mem['tilmo-party'],'ABC123');assert.equal(p.members.size,1);
  p.handle({t:'state',id:1,s:{name:'A',x:100,y:0,stage:12}});p.tick(.05,{name:'me'});assert.ok(p.list()[0].x>0&&p.list()[0].x<100,'moves smoothly');
  assert.equal(sent.at(-1).t,'state');p.handle({t:'gone',id:1});assert.equal(p.members.size,0);
  p.leave();assert.equal(mem['tilmo-party'],undefined);assert.equal(p.join('ab'),false);});

test('allies in the world hit local monsters; you can travel back to help',()=>{
  const r=new Run(rng);r.state='playing';r.cleared.normal=30;r.farmAt(25);r.enemies=[];r.addEnemy('brute',200);const e=r.enemies[0];
  e.hp=e.max=1e6;r.allies=[{id:9,x:e.x+40,y:e.y,job:'gunner',tier:2,hit:500}];r.allyCd={};
  for(let i=0;i<20;i++){r.p.inv=9;r.allyStep(.05);}assert.ok(e.hp<1e6,'ally damaged the monster');
  const st=r.partyState();assert.equal(st.stage,25);assert.ok(st.hit>0&&st.cp>0);
  assert.ok(r.canHelp(12));assert.ok(r.helpAt(12));assert.equal(r.stage,12);assert.equal(r.mode,'farm');
  assert.equal(r.canHelp(45),false,'cannot jump past your progress');});

test('the relay speaks WebSocket',async()=>{
  const server=http.createServer();const hub=attachParty(server);await new Promise(f=>server.listen(0,'127.0.0.1',f));const url=`ws://127.0.0.1:${server.address().port}/ws`;
  const open=()=>new Promise((ok,bad)=>{const ws=new WebSocket(url);ws.inbox=[];ws.onmessage=e=>ws.inbox.push(JSON.parse(e.data));ws.onopen=()=>ok(ws);ws.onerror=bad;});
  const until=(ws,t)=>new Promise(ok=>{const iv=setInterval(()=>{const m=ws.inbox.find(x=>x.t===t);if(m){clearInterval(iv);ok(m);}},5);});
  const a=await open(),b=await open();a.send(JSON.stringify({t:'create'}));const {code}=await until(a,'party');
  b.send(JSON.stringify({t:'join',code}));await until(b,'party');b.send(JSON.stringify({t:'state',s:{name:'Bee',stage:3}}));
  const m=await until(a,'state');assert.equal(m.s.name,'Bee');a.close();b.close();await new Promise(f=>setTimeout(f,50));
  assert.equal(hub.parties.size,0);server.close();});

const on=(hub,c,name,now=1000,extra={})=>hub.message(c,{t:'state',s:{name,job:'mage',lv:20,stage:5,...extra}},now);
test('online list shows only players at the screen, searchable by name, without ips or codes',()=>{
  const hub=new PartyHub(rng),me=client(hub),a=client(hub),b=client(hub),away=client(hub),ghost=client(hub);
  on(hub,me,'Me');on(hub,a,'Aomsin',1000,{meadow:true});on(hub,b,'Bee');on(hub,away,'Afk',1000,{away:true});
  hub.message(me,{t:'who'},2000);const all=me.box.at(-1);assert.equal(all.t,'who');assert.deepEqual(all.list.map(x=>x.name).sort(),['Aomsin','Bee'],'away, stateless and self are hidden');
  assert.deepEqual(Object.keys(all.list[0]).sort(),['full','hard','id','job','lv','mate','meadow','name','raid','stage','town']);
  assert.equal(all.list.find(x=>x.name==='Aomsin').meadow,true);
  hub.message(me,{t:'who',q:'aom'},2500);assert.equal(me.box.at(-1).why,'rate','searches are rate limited');
  hub.message(me,{t:'who',q:'aom'},3100);assert.deepEqual(me.box.at(-1).list.map(x=>x.name),['Aomsin']);
  hub.message(me,{t:'who'},60000);assert.equal(me.box.at(-1).list.length,0,'stale players drop off');
  hub.message(ghost,{t:'who'},2000);assert.equal(ghost.box.at(-1).t,'whoError');});

test('invites create a party, the invited player accepts and joins without seeing the code',()=>{
  const hub=new PartyHub(rng),a=client(hub),b=client(hub),c=client(hub);on(hub,a,'A');on(hub,b,'B');on(hub,c,'C');
  hub.message(a,{t:'invite',to:b.id},1500);assert.ok(a.code,'inviting without a party makes one');
  const inv=b.box.at(-1);assert.equal(inv.t,'invite');assert.equal(inv.name,'A');assert.equal(inv.from,a.id);assert.equal(JSON.stringify(inv).includes(a.code),false,'code not revealed');
  assert.equal(a.box.at(-1).t,'invited');
  hub.message(b,{t:'inviteReply',from:a.id,ok:true},2000);assert.equal(b.code,a.code);assert.equal(b.box.at(-1).t,'party');assert.ok(a.box.some(m=>m.t==='state'&&m.id===b.id),'host sees the new member');
  hub.message(c,{t:'inviteReply',from:a.id,ok:true},2000);assert.equal(c.code,null,'cannot join uninvited');
  hub.message(a,{t:'invite',to:b.id},2500);assert.equal(a.box.at(-1).why,'already');
  hub.message(a,{t:'invite',to:c.id},3000);hub.message(c,{t:'inviteReply',from:a.id,ok:false},3100);assert.equal(a.box.at(-1).t,'inviteDeclined');
  hub.message(a,{t:'invite',to:c.id},3200);assert.equal(a.box.at(-1).why,'rate','same target waits 30s');
  hub.message(a,{t:'invite',to:c.id},40000);hub.message(c,{t:'inviteReply',from:a.id,ok:true},40000+61000);assert.equal(c.box.at(-1).why,'expired');});

test('invites are rate limited and respect full parties and offline targets',()=>{
  const hub=new PartyHub(rng),a=client(hub),xs=Array.from({length:6},()=>client(hub));on(hub,a,'A');xs.forEach((x,i)=>on(hub,x,'X'+i));
  for(const x of xs)hub.message(a,{t:'invite',to:x.id},1000);assert.equal(a.box.filter(m=>m.t==='invited').length,3,'burst of 3');assert.equal(a.box.at(-1).why,'rate');
  const away=client(hub);on(hub,away,'Z',1000,{away:true});hub.message(a,{t:'invite',to:away.id},90000);assert.equal(a.box.at(-1).why,'offline');
  hub.message(a,{t:'invite',to:9999},90000);assert.equal(a.box.at(-1).why,'offline');
  const h=new PartyHub(rng),host=client(h),m=Array.from({length:4},()=>client(h));on(h,host,'H');m.forEach((x,i)=>on(h,x,'M'+i));
  for(let i=0;i<3;i++){h.message(host,{t:'invite',to:m[i].id},1000+i*20000);h.message(m[i],{t:'inviteReply',from:host.id,ok:true},1000+i*20000);}
  on(h,host,'H',79000);on(h,m[3],'M3',79000);h.message(host,{t:'invite',to:m[3].id},80000);assert.equal(host.box.at(-1).why,'full');});

test('the client lists online players and answers invites',()=>{
  const sent=[];class Sock{constructor(){this.readyState=1;}send(x){sent.push(JSON.parse(x));}close(){}}
  let t=1000;const p=new PartyLink({url:'ws://x/ws',Socket:Sock,store:null,now:()=>t});p.open();
  assert.ok(p.who(' Bee '));assert.deepEqual(sent.at(-1),{t:'who',q:'Bee'});p.handle({t:'who',list:[{id:3,name:'Bee',lv:9}]});assert.equal(p.online[0].name,'Bee');
  p.invite(3);assert.deepEqual(sent.at(-1),{t:'invite',to:3});p.handle({t:'inviteError',why:'rate'});assert.match(p.inviteNote,/ถี่/);
  let got=null;p.oninvite=m=>{got=m;};p.handle({t:'invite',from:3,name:'Bee',job:'gunner',lv:9,size:1,ttl:60000});assert.equal(got.name,'Bee');assert.equal(p.pendingInvites().length,1);
  t+=61000;assert.equal(p.pendingInvites().length,0,'invites expire');p.handle({t:'invite',from:3,name:'Bee',ttl:60000});
  p.answer(3,true);assert.deepEqual(sent.at(-1),{t:'inviteReply',from:3,ok:true});assert.equal(p.invites.length,0);});

test('party members in the same field raise EXP and drop chance, capped at three',()=>{
  const r=new Run(rng);r.state='playing';r.enterOutdoor('meadow');
  assert.deepEqual(r.partyBonus(),{allies:0,xp:1,drop:1});
  r.allies=[{id:1},{id:2}];assert.equal(r.partyBonus().xp,1.3);assert.equal(r.partyBonus().drop,1.2);
  r.allies=[{id:1},{id:2},{id:3},{id:4}];assert.equal(r.partyBonus().allies,3);
  const e={...r.enemies.find(x=>x.meadowSlot),xpMultiplier:20};r.gems=[];r.rng=()=>.9;r.dropGems(e);const party=r.gems[0].value;
  r.allies=[];r.gems=[];r.dropGems(e);assert.ok(party>r.gems[0].value);
  r.enterTown();r.allies=[{id:1}];assert.equal(r.partyBonus().xp,1);
});

test('allies hit the monster you selected when it is close enough',()=>{
  const r=new Run(rng);r.state='playing';r.enterOutdoor('meadow');
  const [a,b]=r.enemies.filter(e=>e.hp>0);a.hp=a.max=b.hp=b.max=1e6;
  r.selectTarget(b.id);r.allies=[{id:9,x:a.x+5,y:a.y,job:'gunner',tier:0,hit:100}];r.allyCd={9:0};
  if(Math.hypot(b.x-a.x,b.y-a.y)-b.r>=320*1.5){b.x=a.x+200;b.y=a.y;}
  r.allyStep(.01);assert.ok(b.hp<1e6);assert.equal(a.hp,1e6);
});

test('you can walk into a party member\'s field only after reaching it',()=>{
  const r=new Run(rng);r.state='party';r.enterTown();
  assert.equal(r.joinFriendField('valley',{x:0,y:0}),false);
  r.visitedOutdoor.push('forest');r.state='party';
  assert.equal(r.joinFriendField('forest',{x:500,y:500}),true);
  assert.equal(r.outdoorRegion,'forest');assert.equal(r.state,'playing');assert.equal(r.inTown,false);
});
