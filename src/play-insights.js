// First-party, coarse gameplay telemetry. Never sends names, chat, raw error text or save contents.
import{track}from'./analytics.js';
const picked=new Set(['stage_failed','stage_clear','boss_start','skill_learned','bought','town_enter','town_leave','first_move','class_chosen','level_up','run_end']);
let issueReporter=()=>{};
export function reportClientIssue(){issueReporter();}
export function installPlayInsights({getRun,isStarted,isAway=()=>false}){
 let away=false,current=null,cursor=0,session=crypto.randomUUID(),last=performance.now(),sent=0,previousState='',hidden=document.hidden,errorAt=-Infinity;
 function context(r){return{stage:r?.stage||0,level:r?.level||0,job:r?.job||'novice',hard:!!r?.hard,points:r?.skillPoints||0,area:!isStarted()?'loading':r?.inTown?'town':r?.state==='playing'?'battle':r?'menu':'loading'};}
 function send(action,events=[]){
  const now=performance.now(),r=action==='leave'?current:getRun(),seconds=!hidden&&!away&&current?Math.min(30,Math.max(0,(now-last)/1000)):0;last=now;sent=now;
  track('insight',seconds,{session,action,...context(r),events:events.slice(0,12)});
 }
 function sample(){
  const r=getRun();if(!isStarted()||hidden||!r)return;
  const nowAway=isAway();if(nowAway!==away){if(current&&r===current){if(nowAway)last=performance.now();send(nowAway?'away':'resume');}away=nowAway;if(!away)last=performance.now();}if(away)return;
  if(r!==current){if(current)send('leave');current=r;cursor=0;session=crypto.randomUUID();last=performance.now();previousState='';send('start');}
  if(r.holdPicks){cursor=r.events.length;last=performance.now();return;}
  const batch=[];while(cursor<r.events.length){const e=r.events[cursor++];if(picked.has(e.type))batch.push({type:e.type,stage:e.stage||r.stage,hard:e.hard??r.hard});}
  if(r.state!==previousState){if(r.state==='shop')batch.push({type:'shop_open'});if(r.state==='skills')batch.push({type:'skills_open'});previousState=r.state;}
  if(batch.length||performance.now()-sent>=15000)send('pulse',batch);
 }
 issueReporter=()=>{if(performance.now()-errorAt<60000)return;errorAt=performance.now();send('error');};
 addEventListener('error',issueReporter);addEventListener('unhandledrejection',issueReporter);
 addEventListener('pagehide',()=>{if(current)send('leave');});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(current)send('background');hidden=true;}else{hidden=false;last=performance.now();const r=getRun();if(r===current)cursor=r.events.length;if(current)send('resume');sample();}});
 sample();setInterval(sample,3000);
}
