import test from 'node:test';
import assert from 'node:assert/strict';
import {PartyHub} from '../server/party.mjs';
import {PartyLink} from '../src/party.js';
import {Run} from '../src/model.js';
import {RAID_EVERY,RAID_ROOM_HP,RAID_TIME,raidWindow,raidBossFor} from '../src/raid.js';

const start=24*RAID_EVERY+1000;
const key=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const create=hub=>{
 const link=new PartyLink({url:'ws://test',store:null});
 const messages=[];
 const conn=hub.connect(packet=>{messages.push(packet);link.handle(packet);});
 return {link,conn,messages};
};
const update=(hub,c,token,damage,now,win=raidWindow(start))=>
 hub.message(c.conn,{t:'state',s:{name:`ผู้เล่น ${token}`,job:'knight',lv:35,raid:true,raidKey:key(token),rw:win,dmg:damage}},now);

test('two players share one HP pool and receive the same final result and ranks',()=>{
 const hub=new PartyHub(),a=create(hub),b=create(hub),outsider=create(hub);
 update(hub,a,1,0,start);update(hub,b,2,0,start);
 update(hub,a,1,1000,start+1000);hub.raidRooms.tick(start+1500);
 assert.equal(a.link.raidRoom.hp,RAID_ROOM_HP-1000);
 assert.equal(a.link.raidRoom.hp,b.link.raidRoom.hp);
 assert.equal(a.link.raidRoom.left,b.link.raidRoom.left);
 assert.ok(b.messages.filter(packet=>packet.t==='raider').every(packet=>!Object.hasOwn(packet.s,'raidKey')));
 update(hub,a,1,1000,start+2000);hub.raidRooms.tick(start+2500);
 assert.equal(b.link.raidRoom.hp,RAID_ROOM_HP-1000,'duplicate cumulative damage costs no health');
 update(hub,outsider,3,1e15,start+2500,raidWindow(start)-1);
 assert.equal(outsider.link.raidRoom.why,'closed');
 for(let second=3;second<32&&!a.link.raidRoom.result;second++){
  update(hub,a,1,1000+second*3500,start+second*1000);
  update(hub,b,2,second*3500,start+second*1000+1);
 }
 assert.equal(a.link.raidRoom.result,'defeated');
 assert.equal(b.link.raidRoom.result,'defeated');
 assert.equal(a.link.raidRoom.hp,0);
 assert.deepEqual(a.link.raidRoom.board,b.link.raidRoom.board);
 assert.equal(b.link.raidRoom.board.reduce((sum,row)=>sum+row.dmg,0),RAID_ROOM_HP);
 assert.notEqual(a.link.raidRoom.you,b.link.raidRoom.you);
 update(hub,outsider,3,0,start+33000);
 assert.equal(outsider.link.raidRoom.why,'closed');
});

test('reconnect retains credited damage and server clock ends the encounter for the room',()=>{
 const hub=new PartyHub(),a=create(hub),b=create(hub);
 update(hub,a,1,0,start);update(hub,b,2,0,start);
 update(hub,a,1,1e10,start+1000);
 hub.raidRooms.tick(start+1300);
 assert.equal(b.link.raidRoom.hp,RAID_ROOM_HP-3500,'large hit reports are bounded');
 const originalId=a.link.raidRoom.you;
 hub.close(a.conn);
 const reconnect=create(hub);
 update(hub,reconnect,1,1e10,start+2000);
 assert.equal(reconnect.link.raidRoom.you,originalId);
 assert.equal(reconnect.link.raidRoom.damage,3500);
 hub.raidRooms.tick(start+RAID_TIME*1000);
 assert.equal(reconnect.link.raidRoom.result,'timeout');
 assert.equal(b.link.raidRoom.result,'timeout');
 assert.deepEqual(reconnect.link.raidRoom.board,b.link.raidRoom.board);
});

test('a shared raid hero waits for server health and a single result, even after falling',()=>{
 const run=new Run(()=>.95,{job:'knight'});
 run.enterOutdoor('valley',{x:22,y:124});
 assert.ok(run.joinRaid(start,key(1)));
 const win=raidWindow(start),boss=run.enemies.find(enemy=>enemy.raid);
 run.hit(boss,1000);
 assert.equal(run.raid.dmg,0);
 const packet={win,hp:RAID_ROOM_HP-1200,max:RAID_ROOM_HP,left:44000,damage:1200,you:1};
 assert.ok(run.applyRaidRoom(packet));
 run.hit(boss,1900);
 assert.equal(boss.hp,packet.hp,'local hit does not mutate the shared HP');
 assert.equal(run.raid.dmg,1900);
 assert.equal(run.raidBoard()[0].dmg,1200);
 assert.equal(Run.restore(run.serialize()).outdoorRegion,'valley');
 run.p.inv=0;run.damage(1e7,'boss');
 assert.equal(run.raid.fell,true);
 assert.equal(run.state,'playing');
 const result={...packet,hp:0,left:0,result:'defeated',board:[{id:2,name:'ผู้เล่น 2',lv:35,dmg:RAID_ROOM_HP-1200},{id:1,name:'ผู้เล่น 1',lv:35,dmg:1200}]};
 assert.ok(run.applyRaidRoom(result));
 const eggs=run.supplies.egg;
 assert.equal(run.applyRaidRoom(result),false);
 assert.equal(run.supplies.egg,eggs);
 assert.equal(run.state,'raidResult');
 assert.equal(run.lastRaid.rank,2);
 assert.equal(run.outdoorRegion,'valley');
});

test('world boss rotation uses the same boss and maximum HP on client and relay',()=>{
 const hub=new PartyHub();
 const bosses=new Set();
 for(let i=0;i<4;i++){
  const now=start+i*RAID_EVERY,win=raidWindow(now),boss=raidBossFor(win);
  const a=create(hub),b=create(hub);
  update(hub,a,1,0,now,win);
  update(hub,b,2,0,now,win);
  const run=new Run(()=>.5,{job:'knight'});
  assert.ok(run.joinRaid(now,key(1)));
  assert.equal(run.raid.bossName,boss.name);
  assert.equal(run.enemies[0].artStage,boss.artStage);
  assert.equal(a.link.raidRoom.max,boss.hp);
  assert.equal(b.link.raidRoom.hp,boss.hp);
  bosses.add(boss.id);
 }
 assert.equal(bosses.size,4);
 assert.equal(raidBossFor(raidWindow(start)+4),raidBossFor(raidWindow(start)));
});
