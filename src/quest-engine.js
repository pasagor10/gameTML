import {QUESTS, LEGACY_QUESTS, SIDE_QUESTS, dailyPool} from './quest-data.js';

import {duelDay} from './duel.js';
import {FIELD_POINTS} from './field-points.js';
import {outdoorBossClaim} from './outdoor-bosses.js';
import {MEADOW_DISCOVERIES} from './meadow.js';
import {FIELD_CONTENT} from './field-content.js';
import {outdoorRegion} from './twilight.js';

export const journalQuests=state=>[...QUESTS,...(state.daily.offers??[])];
const countOf=goal=>goal.count??1;
export const questXp=(level,weight=1)=>Math.round((40+level*38)*weight);

export function restoreQuests(saved, step=0, kills={}) {
 const state={active:{},done:{},daily:{day:'',offers:[],done:[]},stamps:{}};
 if(saved){
  if(saved.daily&&Array.isArray(saved.daily.offers)){
   const pool=dailyPool(1,Object.keys(FIELD_CONTENT),true);
   state.daily={...state.daily,day:saved.daily.day,done:Array.isArray(saved.daily.done)?saved.daily.done:[],chest:!!saved.daily.chest,
    streak:Math.max(0,Number(saved.daily.streak)||0),lastClear:saved.daily.lastClear,
    offers:saved.daily.offers.map(entry=>{const quest=pool.find(q=>q.id===entry?.id);return quest?{...quest,level:Math.max(1,Number(entry.level)||quest.level),rewards:{...quest.rewards,gold:Math.max(0,Number(entry.rewards?.gold)||quest.rewards.gold)}}:null;}).filter(Boolean)};
  }
  for(const quest of journalQuests(state)){
   if(saved.done?.[quest.id])state.done[quest.id]=saved.done[quest.id];
   const entry=saved.active?.[quest.id];
   if(!state.done[quest.id]&&!state.daily.done.includes(quest.id)&&Array.isArray(entry?.goals)){
    state.active[quest.id]={goals:quest.goals.map((goal,i)=>Math.min(countOf(goal),Math.max(0,Number(entry.goals[i])||0))),tracked:entry.tracked===true};
   }
  }
  state.stamps={...saved.stamps};
 }else{
  for(const quest of LEGACY_QUESTS.slice(0,step))state.done[quest.id]=1;
 }
 if(!saved&&step<LEGACY_QUESTS.length){
  const quest=LEGACY_QUESTS[step];
  state.active[quest.id]={goals:[0],tracked:true};
 }
 activateMain(state);
 if(!saved){
  const quest=LEGACY_QUESTS[step];
  if(quest?.goals[0].type==='kill'){
   // A legacy save can hold kills scored before the player reached that step.
   state.active[quest.id].goals[0]=Math.min(countOf(quest.goals[0]),Math.max(0,kills[quest.region]||0));
  }
 }
 return state;
}

export function canAccept(state,quest) {
 return Boolean(quest&&!state.active[quest.id]&&!state.done[quest.id]&&!state.daily.done.includes(quest.id)&&
  (quest.requires??[]).every(id=>state.done[id])&&
  (quest.kind!=='side'||QUESTS.filter(q=>q.kind==='side'&&state.active[q.id]).length<6));
}

export function acceptQuest(state,quest) {
 if(!canAccept(state,quest))return false;
 state.active[quest.id]={goals:quest.goals.map(()=>0),tracked:false};
 return true;
}

function activateMain(state){
 if(QUESTS.some(q=>q.kind==='main'&&state.active[q.id]))return;
 const next=QUESTS.find(q=>q.kind==='main'&&!state.done[q.id]);
 if(acceptQuest(state,next)&&!Object.values(state.active).some(entry=>entry.tracked))state.active[next.id].tracked=true;
}

export function trackQuest(state,id){
 if(!state.active[id])return false;
 for(const [key,entry] of Object.entries(state.active))entry.tracked=key===id;
 return true;
}

export function readyQuest(state,quest) {
 const entry=state.active[quest.id];
 return !!entry&&quest.goals.every((goal,i)=>entry.goals[i]>=countOf(goal));
}

export function turnInQuest(state,quest,npc) {
 if(!readyQuest(state,quest)||quest.turnIn!==npc)return null;
 delete state.active[quest.id];
 if(quest.kind==='daily'){
  state.daily.done.push(quest.id);
  if(state.daily.done.length===3){
   state.daily.streak=state.daily.lastClear===state.daily.day-1?(state.daily.streak??0)+1:1;
   state.daily.lastClear=state.daily.day;
  }
 }
 else state.done[quest.id]=1;
 activateMain(state);
 return quest.rewards;
}

function goalMatch(goal,event,rng){
 if(goal.type==='collect'){
  return event.type==='kill'&&goal.from===event.habitat&&rng()<(goal.chance??1);
 }
 if(goal.type!==event.type)return false;
 for(const key of ['npc','region','habitat','enemyType','mark','node','routeId','event','item']){
  if(!(key==='mark'&&goal.type==='reach')&&goal[key]!==undefined&&goal[key]!==event[key])return false;
 }
 if(goal.type!=='reach')return true;
 const point=goal.mark?FIELD_POINTS[goal.region].find(p=>p.id===goal.mark):goal;
 return !!point&&Math.hypot(event.x-point.x,event.y-point.y)<=(goal.radius??105);
}

// Callers own inventory & reward application. Input events come from gameplay, not the journal.
export function updateQuests(state,event,rng=Math.random,materials={}) {
 const changes=[];
 for(const quest of journalQuests(state).filter(q=>state.active[q.id])){
  const entry=state.active[quest.id],wasReady=readyQuest(state,quest);
  quest.goals.forEach((goal,i)=>{
   if(entry.goals[i]>=countOf(goal)||!goalMatch(goal,event,rng))return;
   if(goal.type==='deliver'){
    if((materials[goal.item]??0)<countOf(goal))return;
    materials[goal.item]-=countOf(goal);
    entry.goals[i]=countOf(goal);
   }else entry.goals[i]=Math.min(countOf(goal),event.total??(entry.goals[i]+(event.amount??1)));
  });
  if(readyQuest(state,quest)){
   if(quest.turnIn==='auto')changes.push({quest,rewards:turnInQuest(state,quest,'auto')});
   else if(!wasReady)changes.push({quest,ready:true});
  }
 }
 return changes;
}

export function trackedQuest(state){
 return journalQuests(state).find(q=>state.active[q.id]?.tracked)??journalQuests(state).find(q=>state.active[q.id]);
}

export const fieldClaim=(region,id)=>`${region}:${id}`;
export function reconcileClaims(state,claims){
 const changes=[];
 for(const quest of QUESTS){
  if(!state.active[quest.id])continue;
  quest.goals.forEach((goal,i)=>{
   const claim=goal.type==='boss'?outdoorBossClaim(goal.region):goal.type==='interact'?goal.mark:null;
   if(claim&&(claims[claim]||claims[fieldClaim(quest.region,claim)]))state.active[quest.id].goals[i]=countOf(goal);
  });
  if(quest.turnIn==='auto'&&readyQuest(state,quest))changes.push({quest,rewards:turnInQuest(state,quest,'auto')});
 }
 return changes;
}

function dailyRoll(seed){
 let h=2166136261;
 for(const char of seed)h=Math.imul(h^char.charCodeAt(0),16777619);
 return (h>>>0)/4294967296;
}
export function refreshDaily(state,{slot,level,visited},day=duelDay()){
 if(state.daily.day===day&&state.daily.offers.length)return state.daily.offers;
 for(const quest of state.daily.offers)delete state.active[quest.id];
 const pool=dailyPool(level,visited,state.done['crown-finale']);
 const offers=pool.sort((a,b)=>{
  const score=q=>dailyRoll(`${day}|${slot}|${q.id}`)/(1+Math.abs(q.level-level)/15);
  return score(b)-score(a);
 }).slice(0,3).map(q=>({...q,level,rewards:{...q.rewards,gold:Math.round((90+level*28)*.85)}}));
 const {lastClear,streak=0}=state.daily;
 state.daily={day,offers,done:[],chest:false,lastClear,streak:lastClear===day-1?streak:0};
 return offers;
}
export function claimDailyChest(state,level,region,rng=Math.random){
 if(state.daily.chest||state.daily.done.length!==3)return null;
 state.daily.chest=true;
 return {gold:Math.round((250+level*70)*(1+.12*Math.max(0,(state.daily.streak??1)-1))),materials:{[`${FIELD_CONTENT[region]?.node??'herb'}Rare`]:1},eggs:rng()<.2?1:0};
}

export const discoveryMarks=region=>region==='meadow'?MEADOW_DISCOVERIES:FIELD_POINTS[region]?.filter(p=>p.kind==='discovery'&&!p.optional)??[];
export function mapCompletion(run,id){
 const region=outdoorRegion(id),claims=run.fieldClaims??{},state=run.quests;
 const marks=discoveryMarks(id),sides=SIDE_QUESTS.filter(q=>q.region===id);
 const found=marks.filter(p=>claims[p.id]||claims[fieldClaim(id,p.id)]).length;
 const tasks=sides.filter(q=>state?.done[q.id]).length;
 const stamps=state?.stamps[id];
 const score=30*found/(marks.length||1)+25*tasks/(sides.length||1)+(stamps?.eventWins?15:0)+
  (region.camp?0:(stamps?.eliteDown?10:0)+(claims[outdoorBossClaim(id)]?20:0));
 return Math.floor(score*(region.camp?100/70:1)+1e-8);
}
