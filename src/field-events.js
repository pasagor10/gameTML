import {rollOutdoorBossGear} from './loot.js';
import {ELITE_GEAR_CHANCE} from './materials.js';
import {FIELD_CONTENT,CAMP_KEEPERS,FIELD_TEXT} from './field-content.js';
import {FIELD_POINTS,distance} from './field-points.js';
import {outdoorRegion,FOREST_LANTERNS} from './twilight.js';
import {fieldClaim,questXp} from './quest-engine.js';

// Field events and their enemies run locally. Party relay synchronization is a future extension.
const EVENT_RADIUS=280, ACTION_RADIUS=115;
const due=(run,low,high)=>run.t+low+(high-low)*run.rng();
const current=run=>FIELD_CONTENT[run.outdoorRegion];
const points=run=>FIELD_POINTS[run.outdoorRegion];
const primary=run=>points(run).find(p=>p.kind==='event');
const stamp=run=>run.quests.stamps[run.outdoorRegion]??={};
const incomplete=(run,quest,index)=>run.quests.active[quest.id].goals[index]<(quest.goals[index].count??1);
const hasEscort=(run,quests)=>quests.some(q=>q.goals.some((g,i)=>g.routeId===`${run.outdoorRegion}-escort`&&incomplete(run,q,i)));

export function enterFieldActivities(run,first){
 const region=run.outdoorRegion;
 run.fieldActivities??={};
 const state=run.fieldActivities[region]??={
  event:{phase:'idle'},eliteAt:due(run,first?18:55,first?25:80),surpriseAt:due(run,first?9:60,first?16:90),
 };
 if(['announce','active'].includes(state.event.phase))state.event={phase:'cooldown',until:due(run,240,360)};
 state.escort=null;
 run.fieldActivity=state;
 run.gathering=null;
}
export function fieldMarks(run){
 if(!run.fieldActivity||run.mode!=='meadow'||run.inTown)return [];
 const state=run.fieldActivity,quests=run.activeQuests();
 const route=points(run).filter(p=>p.kind==='trail');
 const available=run.outdoorRegion==='forest'?[...points(run),...FOREST_LANTERNS]:points(run);
 return [...available.filter(p=>{
  if(p.kind==='elite')return false;
  if(p.kind==='gather')return (run.gatherAt[p.id]??0)<=run.t;
  if(p.kind==='ritual')return state.event.phase==='active'&&p.index===state.event.progress;
  if(p.kind==='event')return state.event.phase==='idle';
  if(p.kind==='trail')return quests.some(q=>q.goals.some((g,i)=>g.mark===p.id&&incomplete(run,q,i)));
  if(p.kind==='discovery')return !run.fieldClaims[fieldClaim(p.region,p.id)];
  return true;
 }),...(hasEscort(run,quests)&&!state.escort?[{...route[0],id:`${run.outdoorRegion}-escort`,kind:'escort',name:FIELD_TEXT.escort,label:FIELD_TEXT.escort}]:[])];
}
function spawn(run,point,type,attrs={}){
 run.addEnemy(type,130,0);
 const enemy=run.enemies.at(-1);
 Object.assign(enemy,run.constrainField(point,enemy.r),attrs);
 return enemy;
}
function wave(run,state,count){
 const id=run.outdoorRegion,content=current(run),region=outdoorRegion(CAMP_KEEPERS[id]?.neighbor??id);
 const center=primary(run),spread=points(run).filter(p=>['elite','gather','trail'].includes(p.kind));
 for(let i=0;i<count;i++){
  const a=i*2.4+state.progress,point=content.kind==='hunt'?spread[i%spread.length]:
   {x:center.x+Math.cos(a)*170,y:center.y+Math.sin(a)*170};
  const type=id==='crown'?'elite':id==='fern'?(i===0?'elite':'emberbat'):id==='meadow'?'runner':id==='glacier'?'frostmite':id==='ruins'?'emberbat':region.habitats[(i+state.progress)%region.habitats.length]?.type??'runner';
  spawn(run,point,type,{fieldEvent:content.id,fieldTarget:id==='meadow'?'กระต่ายทองคำ':id==='fern'?(i===0?'ราชินีผึ้ง':'ผึ้งเฟิร์น'):null,...(content.kind==='hunt'?{home:point,aggro:280}: {})});
 }
}
export function beginFieldEvent(run){
 const state=run.fieldActivity.event;
 if(state.phase!=='idle')return false;
 Object.assign(state,{phase:'announce',until:run.t+10,progress:0,combo:0,bestCombo:0,wave:0});
 run.emit('field_announce',{name:current(run).name});run.cue('portal');
 return true;
}
function finishEvent(run,won){
 const activity=run.fieldActivity,state=activity.event,content=current(run),region=outdoorRegion(run.outdoorRegion);
 Object.assign(state,{phase:won?'won':'failed',until:run.t+2});
 run.enemies=run.enemies.filter(e=>e.fieldEvent!==content.id);
 if(!won){run.emit('field_failed',{name:content.name});return;}
 const record=stamp(run),first=!record.eventWins;
 record.eventWins=(record.eventWins??0)+1;
 const level=region.level??region.stage;
 const reward={gold:Math.round((100+level*42)*(first?1.5:1)),xp:questXp(level,first?2:1.25),materials:{[`${content.node}Rare`]:1}};
 run.questEvent({type:'event',event:content.id,region:region.id});
 if(content.kind==='defend')run.questEvent({type:'defend',region:region.id,event:content.id,waves:content.count});
 run.emit('field_won',{name:content.name,gold:reward.gold});
 run.applyQuestReward({title:content.name,level},reward,false);
}
export function fieldCombatKill(run,enemy){
 const state=run.fieldActivity;
 if(!state)return;
 const content=current(run),region=outdoorRegion(run.outdoorRegion);
 if(enemy.namedElite){
  stamp(run).eliteDown=true;state.eliteAt=due(run,180,300);
  const key=`${content.node}Rare`;
  run.materials[key]=(run.materials[key]??0)+1;
  const gear=run.rng()<ELITE_GEAR_CHANCE?rollOutdoorBossGear(region.level??region.stage,run.job,run.rng):null;
  if(gear)run.loot.push({...gear,x:enemy.x,y:enemy.y,id:run.nextId++,rareBeam:true});
  run.questEvent({type:'elite',region:region.id});
  run.emit('named_elite_down',{name:content.elite,x:enemy.x,y:enemy.y});
  run.cue('bossDown');
 }
 if(enemy.goldGoblin){
  const gold=160+(region.level??region.stage)*42;
  run.gold+=gold;run.goldEarned+=gold;
  state.surpriseAt=due(run,60,90);
  run.emit('goblin_caught',{gold});
 }
 if(enemy.fieldEvent&&state.event.phase==='active'){
  const e=state.event;
  e.combo=run.t-(e.lastKill??-Infinity)<=6?e.combo+1:1;
  e.lastKill=run.t;e.bestCombo=Math.max(e.bestCombo,e.combo);
  if(content.kind==='hunt')e.progress++;
 }
}
export function interactActivity(run,mark){
 const state=run.fieldActivity,content=current(run);
 switch(mark.kind){
 case 'event':return beginFieldEvent(run);
 case 'ritual':
  if(state.event.phase!=='active'||mark.index!==state.event.progress)return false;
  state.event.progress++;run.cue('portal');return true;
 case 'escort':{
  const route=points(run).filter(p=>p.kind==='trail');
  state.escort={...route[0],route,index:1,guarded:false,until:run.t+120};
  run.emit('escort_start');return true;
 }
 case 'trail':
  run.fieldClaims[fieldClaim(mark.region,mark.id)]=true;run.questEvent({type:'interact',mark:mark.id});return true;
 case 'discovery':
  run.fieldClaims[fieldClaim(mark.region,mark.id)]=true;
  run.gold+=mark.gold;run.goldEarned+=mark.gold;run.supplies.potion+=mark.potions;
  run.questEvent({type:'interact',mark:mark.id});run.cue('loot','rare');return true;
 case 'campfire':
  if((state.fireAt??0)>run.t)return false;
  run.p.hp=run.maxHp;state.fireAt=run.t+60;run.cue('equip');return true;
 default:return false;
 }
}
function stepEscort(run,activity,dt){
 const e=activity.escort;
 if(!e)return;
 if(run.t>=e.until){activity.escort=null;run.enemies=run.enemies.filter(enemy=>!enemy.escortGuard);run.emit('escort_failed');return;}
 if(distance(run.p,e)>155)return;
 const point=e.route[e.index],d=distance(e,point),step=Math.min(d,110*dt);
 e.x+=(point.x-e.x)*step/(d||1);e.y+=(point.y-e.y)*step/(d||1);
 if(d>step)return;
 if(!e.guarded&&e.index===1){
  e.guarded=true;
  spawn(run,{x:e.x+90,y:e.y},'runner',{escortGuard:true});
 }
 if(run.enemies.some(enemy=>enemy.escortGuard&&enemy.hp>0))return;
 if(++e.index<e.route.length)return;
 activity.escort=null;
 run.questEvent({type:'escort',routeId:`${run.outdoorRegion}-escort`});run.emit('escort_won');
}
function stepSurprise(run,activity,dt){
 const goblin=run.enemies.find(e=>e.goldGoblin&&e.hp>0);
 if(goblin){
  if(run.t>=goblin.escapeAt){goblin.hp=0;activity.surpriseAt=due(run,60,90);run.emit('goblin_escaped');return;}
  const angle=Math.atan2(goblin.y-run.p.y,goblin.x-run.p.x);
  const goal=run.constrainField({x:goblin.x+Math.cos(angle)*205*dt,y:goblin.y+Math.sin(angle)*205*dt},goblin.r);
  if(distance(goal,goblin)<2)goblin.escapeAt=Math.min(goblin.escapeAt,run.t+5);
  Object.assign(goblin,goal);
  if(run.t>=goblin.coinAt){
   goblin.coinAt=run.t+.65;
   run.coins.push({x:goblin.x,y:goblin.y,value:6+Math.floor(outdoorRegion(run.outdoorRegion).stage/3)});
  }
 }else if(run.t>=activity.surpriseAt){
  if(run.enemies.some(e=>e.outdoorBoss&&e.hp>0)){activity.surpriseAt=run.t+12;return;}
  const point=run.constrainField({x:run.p.x+210,y:run.p.y-105},24);
  const e=spawn(run,point,'imp',{goldGoblin:true,escapeAt:run.t+16,coinAt:run.t});
  e.hp=e.max*=2;activity.surpriseAt=due(run,60,90);
  run.emit('goblin_seen');
 }
}
export function stepFieldActivities(run,dt){
 const activity=run.fieldActivity;
 if(!activity)return;
 const state=activity.event,content=current(run),region=outdoorRegion(run.outdoorRegion);
 const elite=content.elite&&!run.enemies.some(e=>e.namedElite&&e.hp>0);
 if(elite&&run.t>=activity.eliteAt){
  const locations=points(run).filter(p=>p.kind==='elite'),point=locations[Math.floor(run.rng()*locations.length)];
  const ordinary=run.enemies.find(e=>e.meadowSlot&&e.type===region.habitats[0]?.type);
  const e=spawn(run,point,'elite',{namedElite:true,home:point,aggro:330,bossName:content.elite});
  e.hp=e.max=Math.round((ordinary?.max??e.max/6)*6);
  activity.eliteAt=due(run,180,300);
  run.emit('named_elite_seen',{name:content.elite,region:region.name});
 }
 stepSurprise(run,activity,dt);
 stepEscort(run,activity,dt);
 if(['won','failed'].includes(state.phase)&&run.t>=state.until)Object.assign(state,{phase:'cooldown',until:due(run,240,360)});
 if(state.phase==='cooldown'&&run.t>=state.until){state.phase='idle';run.emit('field_ready',{name:content.name});}
 if(state.phase==='announce'){
  if(run.t>=state.until){
   Object.assign(state,{phase:'active',until:run.t+content.seconds,nextWave:run.t,nextHazard:run.t+6,outside:0});
   if(content.kind==='hunt')wave(run,state,content.count);
   if(content.kind==='ritual')wave(run,state,3);
   run.cue('roar');
  }
  return;
 }
 if(state.phase!=='active')return;
 if(run.t>=state.until||run.p.hp<=0){finishEvent(run,false);return;}
 if(content.kind==='defend'){
  const outside=distance(run.p,primary(run))>EVENT_RADIUS;
  state.outside=outside?state.outside+dt:0;
  if(state.outside>=3){finishEvent(run,false);return;}
  if(!run.enemies.some(e=>e.fieldEvent===content.id&&e.hp>0)&&run.t>=state.nextWave){
   if(state.wave>=content.count){finishEvent(run,true);return;}
   state.progress=state.wave++;
   wave(run,state,run.outdoorRegion==='crown'?1:2+state.wave);
   state.nextWave=run.t+4;run.cue('portal');
  }
 }
 if(['amber','thunder','snow','magma','valley'].includes(region.id)&&run.t>=state.nextHazard){
  state.nextHazard=run.t+7;
  const {x,y}=run.p,r=70;
  run.effects.push({kind:'slam',x,y,r,life:1,max:1,hostile:true});
  run.later(1,()=>{if(run.fieldActivity===activity&&state.phase==='active'&&distance(run.p,{x,y})<r)run.damage(10,'rift_meteor');});
 }
 if(content.kind!=='defend'&&state.progress>=content.count)finishEvent(run,true);
}
export {EVENT_RADIUS,ACTION_RADIUS};
