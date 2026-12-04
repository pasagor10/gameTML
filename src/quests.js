// Quests (v0.31): a guild master in town hands out a story chain per world and three daily quests.
// Progress counts while the hero plays or farms on AUTO; rewards are only handed over at the guild,
// so finishing a quest is a reason to walk back to town. This module holds plain data and rules;
// Run (model.js) keeps the state in `run.quests` and calls these helpers.

export const QUEST_NPC='guild';
export const STORY_STEPS=4;
export const DAILY_SLOTS=3;

// Local calendar day, so dailies refresh at the player's midnight.
export function questDay(now=Date.now()){const d=new Date(now);return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;}

// Story step `step` (0-3) of world `world` (1-15): hunt, clear the mid-world stage, beat elites, beat the world boss.
export function storyQuest(world,step){
  const id=`story-${world}-${step}`,mid=(world-1)*10+5,last=world*10;
  if(step===0)return {id,kind:'kill',world,goal:40+10*world,xp:.3,gold:1,supplies:{potion:3}};
  if(step===1)return {id,kind:'clear',world,stage:mid,goal:1,xp:.4,gold:1.5,supplies:{luck:1}};
  if(step===2)return {id,kind:'elite',world,goal:2+Math.floor(world/3),xp:.4,gold:1.5,supplies:{potion:3}};
  return {id,kind:'clear',world,stage:last,goal:1,boss:true,xp:.6,gold:3,supplies:{luck:2,guard:1}};
}

// Daily pool: field hunting and elites every day, plus one rotating task.
const DAILY_ROTATION=['forge','rift','hunt2'];
export function dailyQuests(day){
  let h=0;for(const ch of day)h=(h*31+ch.charCodeAt(0))>>>0;
  const third=DAILY_ROTATION[h%DAILY_ROTATION.length];
  const list=[{id:'d-kill',kind:'kill',goal:150,xp:.25,gold:1,supplies:{potion:2}},{id:'d-elite',kind:'elite',goal:3,xp:.25,gold:1,supplies:{luck:1}}];
  if(third==='forge')list.push({id:'d-forge',kind:'forge',goal:1,xp:.15,gold:.5,supplies:{luck:1}});
  else if(third==='rift')list.push({id:'d-rift',kind:'rift',goal:1,xp:.3,gold:1,supplies:{guard:1}});
  else list.push({id:'d-hunt2',kind:'kill',goal:300,xp:.35,gold:1.5,supplies:{potion:3}});
  return list;
}
// Finishing all three dailies adds a pet egg and a luck stone.
export const DAILY_BONUS={egg:1,luck:1};

export function questText(q,worldName=w=>`โลก ${w}`,bossName=()=>'บอสโลก'){
  const where=q.world?`ใน${worldName(q.world)}`:'';
  if(q.kind==='kill')return `ล่ามอนสเตอร์${where} ${q.goal} ตัว`;
  if(q.kind==='elite')return `ล้มมอนสเตอร์พิเศษ${where} ${q.goal} ตัว`;
  if(q.kind==='clear')return q.boss?`ปราบบอสโลก ${bossName(q.world)} (ด่าน ${q.world}-10)`:`ผ่านด่าน ${q.world}-5`;
  if(q.kind==='forge')return 'ตีบวกอุปกรณ์ที่ช่างตีบวก 1 ครั้ง';
  if(q.kind==='rift')return 'ผ่านรอยแยกคริสตัล 1 ครั้ง';
  return q.kind;
}
