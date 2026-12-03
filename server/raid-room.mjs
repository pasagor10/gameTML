import {RAID_EVERY, RAID_OPEN, RAID_TIME, raidBossFor, raidOpen, raidWindow} from '../src/raid.js';

const MAX_PLAYERS=60;
const DAMAGE_PER_SECOND=3_500;
const DAMAGE_BURST=7_000;
const UPDATE_MS=200;

export class RaidRooms {
  constructor(){this.rounds=new Map();}

  update(client,raidKey,now){
    const {raid,rw,dmg,name,lv}=client.state;
    if(!raid||!raidKey){this.leave(client);return;}
    const active=raidWindow(now);
    if(rw!==active||!raidOpen(now)){
      const previous=this.rounds.get(rw);
      const member=previous?.players.get(raidKey);
      if(member&&(!member.client||member.client===client)&&previous.result){
        this.send(previous,member,now,client);
      }else client.send({t:'raidRoomError',win:rw,why:'closed'});
      return;
    }
    let round=this.rounds.get(rw);
    if(!round){
      const boss=raidBossFor(rw);
      round={win:rw,hp:boss.hp,max:boss.hp,ends:Math.min(now+RAID_TIME*1000,rw*RAID_EVERY+RAID_OPEN),players:new Map(),last:0};
      this.rounds.set(rw,round);
    }
    this.advance(round,now);
    let member=round.players.get(raidKey);
    if(round.result&&!member){client.send({t:'raidRoomError',win:rw,why:'closed'});return;}
    if(member?.client&&member.client!==client){
      client.send({t:'raidRoomError',win:rw,why:'already'});return;
    }
    const joined=member?.client===client&&client.raidRoom?.member===member;
    if(!joined){
      this.leave(client);
      if(!member){
        if(round.players.size>=MAX_PLAYERS){client.send({t:'raidRoomError',win:rw,why:'full'});return;}
        member={id:client.id,name,lv,dmg:0,reported:dmg,budget:0,at:now};
        round.players.set(raidKey,member);
      }
      member.client=client;client.raidRoom={member};
      this.send(round,member,now);
    }
    if(round.result){if(joined)this.send(round,member,now);return;}
    member.budget=Math.min(DAMAGE_BURST,member.budget+Math.max(0,now-member.at)*DAMAGE_PER_SECOND/1000);
    member.at=now;
    const accepted=Math.min(Math.max(0,dmg-member.reported),member.budget,round.hp);
    member.reported=Math.max(member.reported,dmg);
    member.budget-=accepted;
    member.dmg+=accepted;
    round.hp-=accepted;
    this.advance(round,now);
  }

  advance(round,now){
    if(!round.result&&(round.hp<=0||now>=round.ends)){
      round.result=round.hp<=0?'defeated':'timeout';
      round.board=[...round.players.values()].map(({id,name,lv,dmg})=>({id,name,lv,dmg}))
        .sort((a,b)=>b.dmg-a.dmg||a.id-b.id);
      for(const member of round.players.values())this.send(round,member,now);
    }else if(!round.result&&now-round.last>=UPDATE_MS){
      round.last=now;
      for(const member of round.players.values())this.send(round,member,now);
    }
  }

  send(round,member,now,client=member.client){
    client?.send({t:'raidRoom',win:round.win,hp:round.hp,max:round.max,you:member.id,
      left:round.result?0:Math.max(0,round.ends-now),damage:member.dmg,result:round.result,board:round.board});
  }

  leave(client){
    const member=client.raidRoom?.member;
    if(member?.client===client)member.client=null;
    client.raidRoom=null;
  }

  tick(now){
    for(const [win,round] of this.rounds){
      if(win<raidWindow(now)-1)this.rounds.delete(win);
      else this.advance(round,now);
    }
  }
}
