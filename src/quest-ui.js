import {MAIN_QUEST_TITLE, QUESTS} from './quest-data.js';
import {readyQuest, trackedQuest, trackQuest, journalQuests, canAccept, questXp} from './quest-engine.js';

const tabs={main:'หลัก',side:'แผนที่นี้',daily:'รายวัน',done:'สำเร็จแล้ว'};
const goalNames={talk:'พูดคุย',kill:'กำจัดมอนสเตอร์',collect:'เก็บของจากมอนสเตอร์',gather:'เก็บวัตถุดิบ',interact:'สำรวจ',reach:'เดินทาง',escort:'คุ้มกัน',defend:'ตั้งรับ',boss:'ปราบบอส',event:'ชนะเหตุการณ์',deliver:'ส่งวัตถุดิบ',elite:'ปราบมอนสเตอร์หายาก'};

export function trackerText(run){
 const quest=trackedQuest(run.quests);
 if(!quest)return '';
 const progress=run.quests.active[quest.id].goals;
 const index=quest.goals.findIndex((goal,i)=>progress[i]<(goal.count??1));
 if(index<0)return `◆ ${quest.title} · ส่งภารกิจได้`;
 const goal=quest.goals[index];
 return `◆ ${quest.title} · ${goal.label??goalNames[goal.type]} ${progress[index]}/${goal.count??1}`;
}

export function npcQuestBadge(run,id){
 if(QUESTS.some(q=>q.giver===id&&canAccept(run.quests,q)&&run.visitedOutdoor.includes(q.region)))return '!';
 if(QUESTS.some(q=>q.turnIn===id&&readyQuest(run.quests,q)))return '?';
 return QUESTS.some(q=>run.quests.active[q.id]&&q.goals.some((g,i)=>g.npc===id&&!run.quests.active[q.id].goals[i]))?'!':'';
}

export function renderJournal(root,run,{tab='main',npc=null,close,save,select,accept,chest}){
 const region=run.inTown?'town':run.outdoorRegion;
 const state=run.quests;
 const quests=journalQuests(state).filter(q=>{
  if(tab==='done')return state.done[q.id]||state.daily.done.includes(q.id);
  if(state.done[q.id]||state.daily.done.includes(q.id))return false;
  if(tab==='daily')return q.kind==='daily';
  if(tab==='main')return q.kind==='main'&&state.active[q.id];
  return q.kind==='side'&&(npc?q.giver===npc&&run.visitedOutdoor.includes(q.region):q.region===region);
 });
 const daily=tab==='daily'?`<div class="quest-daily"><span>วันนี้ ${state.daily.done.length}/3 · ต่อเนื่อง ${state.daily.streak??0} วัน</span>
  ${state.daily.done.length===3&&!state.daily.chest&&npc==='board'?'<button type="button" data-chest>รับกล่องสมบัติ</button>':''}</div>`:'';
 root.innerHTML=`<div class="panel char-panel village-quest-log"><h2>${MAIN_QUEST_TITLE}</h2>
 <div class="quest-tabs" role="group" aria-label="หมวดภารกิจ">${Object.entries(tabs).map(([id,label])=>`<button type="button" data-tab="${id}" aria-pressed="${tab===id}">${label}</button>`).join('')}</div>
 ${daily}
 <div class="quest-pages">${quests.map(q=>{
  const entry=state.active[q.id],done=state.done[q.id]||state.daily.done.includes(q.id),canTake=q.giver===npc&&canAccept(state,q);
  return `<article><header><h3>${q.title}</h3><small class="${run.level+5<=q.level?'warn':''}">ระดับ ${q.level}</small></header><p>${q.text}</p>
  ${q.goals.map((g,i)=>{
   const max=g.count??1,n=done?max:(entry?.goals[i]??0);
   return `<div class="quest-meter"><span>${g.label??goalNames[g.type]}</span><b>${n}/${max}</b><progress value="${n}" max="${max}" aria-label="${g.label??goalNames[g.type]}"></progress></div>`;
  }).join('')}
  ${q.rewards.gold?`<p class="quest-reward">${q.rewards.gold} ทอง · ${questXp(q.level,q.rewards.weight)} ค่าประสบการณ์ · ยา ${q.rewards.potions} ขวด</p>`:''}
  ${entry?`<button type="button" data-track="${q.id}" aria-pressed="${entry.tracked}">${entry.tracked?'กำลังติดตาม':'ติดตาม'}</button>`:canTake?`<button type="button" data-accept="${q.id}">รับภารกิจ</button>`:''}</article>`;
 }).join('')||'<p>ยังไม่มีภารกิจในหมวดนี้</p>'}</div>
 <button type="button" class="primary" data-close>กลับ</button></div>`;
 root.querySelector('[data-close]').onclick=close;
 const takeChest=root.querySelector('[data-chest]');if(takeChest)takeChest.onclick=chest;
 for(const button of root.querySelectorAll('[data-tab]'))button.onclick=()=>select(button.dataset.tab);
 for(const button of root.querySelectorAll('[data-accept]'))button.onclick=()=>accept(button.dataset.accept);
 for(const button of root.querySelectorAll('[data-track]'))button.onclick=()=>{
  trackQuest(state,button.dataset.track);save();select(tab);
 };
}

export function drawQuestBadge(ctx,point,badge){
 if(!badge)return;
 ctx.save();
 ctx.font='bold 22px sans-serif';ctx.textAlign='center';
 ctx.strokeStyle='#33221b';ctx.lineWidth=4;ctx.fillStyle='#ffe49b';
 ctx.strokeText(badge,point.x,point.y-76);
 ctx.fillText(badge,point.x,point.y-76);
 ctx.restore();
}
