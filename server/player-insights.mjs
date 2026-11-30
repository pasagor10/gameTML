// Aggregate behavioral evidence. Offline is a pause, never proof that a person has quit.
import{createHash}from'node:crypto';
const DAY=86400000,PAUSE=30*60000,MAX_SESSIONS=8000;
const n=(v,lo,hi,base=0)=>Number.isFinite(Number(v))?Math.min(hi,Math.max(lo,Number(v))):base;
const thaiDay=now=>new Date(now+7*3600000).toISOString().slice(0,10);
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,24);
const ACTIONS=new Set(['pulse','start','leave','background','resume','error','away']);
const EVENTS=new Set(['stage_failed','stage_clear','boss_start','skill_learned','bought','town_enter','town_leave','first_move','class_chosen','shop_open','skills_open','level_up','run_end']);
const stageKey=(stage,hard)=>(hard?'h':'n')+Math.round(stage);
const bump=(map,key)=>{if(Object.keys(map).length<160||key in map)map[key]=(map[key]||0)+1;};
export function recordInsight(state,event,now){
 if(!/^[-\w]{8,80}$/.test(event.session||'')||!ACTIONS.has(event.action))return false;
 state.since??=now;state.sessions??={};const visitor=hash(event.visitor),key=hash(event.visitor+':'+event.session);
 const row=state.sessions[key]??={visitor,first:now,last:now,seconds:0,battle:0,townSeconds:0,progressBattle:0,failures:{},clears:{},events:{},streak:0,streakStage:null,lastFailureAt:0,errorAt:0,errors:0};
 row.days??={};row.days[thaiDay(now)]=1;for(const d of Object.keys(row.days))if(d<thaiDay(now-90*DAY))delete row.days[d];
 const seconds=n(event.seconds,0,30);row.last=now;row.seconds+=seconds;row.stage=n(event.stage,0,300)|0;row.level=n(event.level,0,999)|0;row.hard=!!event.hard;row.area=['battle','town','menu','loading'].includes(event.area)?event.area:'loading';row.action=event.action;if(event.action==='start'||row.area==='battle'||row.area==='town'||row.area==='menu')row.started=true;row.points=n(event.points,0,999)|0;
 if(row.area==='battle')row.battle+=seconds;if(row.area==='town')row.townSeconds+=seconds;
 if(row.stage&&!row.firstStage){row.firstStage=row.stage;row.firstLevel=row.level;}
 if(event.action==='error'){row.errors++;row.errorAt=now;}
 for(const e of (Array.isArray(event.events)?event.events:[]).slice(0,12)){
  if(!EVENTS.has(e?.type))continue;row.events[e.type]=(row.events[e.type]||0)+1;
  const stage=n(e.stage||row.stage,1,300)|0,k=stageKey(stage,e.hard??row.hard);
  if(e.type==='stage_failed'){bump(row.failures,k);row.streak=row.streakStage===k?row.streak+1:1;row.streakStage=k;row.lastFailureAt=now;}
  if(e.type==='stage_clear'){bump(row.clears,k);row.streak=0;row.progressBattle=row.battle;}
  if(e.type==='level_up')row.progressBattle=row.battle;
 }
 const cutoff=now-90*DAY;for(const[k,r]of Object.entries(state.sessions))if(r.last<cutoff)delete state.sessions[k];
 const extra=Object.keys(state.sessions).length-MAX_SESSIONS;if(extra>0)for(const[k]of Object.entries(state.sessions).sort((a,b)=>a[1].last-b[1].last).slice(0,extra))delete state.sessions[k];
 return true;
}
function retention(rows,now,offset,from){
 const by=new Map();for(const r of rows){if(!by.has(r.visitor))by.set(r.visitor,[]);by.get(r.visitor).push(thaiDay(r.first),...Object.keys(r.days||{}));}
 const today=thaiDay(now),todayNum=Date.parse(today+'T00:00:00Z')/DAY;let eligible=0,returned=0;
 for(const days of by.values()){days.sort();const first=days[0];if(first<thaiDay(from))continue;const day=Date.parse(first+'T00:00:00Z')/DAY;if(todayNum-day<=offset)continue;eligible++;if(days.includes(thaiDay(Date.parse(first+'T00:00:00Z')+offset*DAY-7*3600000)))returned++;}
 return{eligible,returned,rate:eligible?Math.round(returned/eligible*100):null};
}
export function summarizeInsights(state,{now=Date.now(),days=7,legacy=[],funnel={}}={}){
 const from=now-days*DAY,all=Object.values(state.sessions||{}),rows=all.filter(r=>r.last>=from),latest=new Map();
 for(const r of rows)if(!latest.has(r.visitor)||r.last>latest.get(r.visitor).last)latest.set(r.visitor,r);
 const paused=[...latest.values()].filter(r=>now-r.last>=PAUSE),active=[...latest.values()].filter(r=>now-r.last<2*60000&&r.action!=='leave'&&r.action!=='background'&&r.action!=='away');
 const flags={repeatedLoss:0,stalled:0,unusedSkills:0,early:0,errors:0},failures={},clears={},exits={};
 for(const r of rows){for(const[k,v]of Object.entries(r.failures))failures[k]=(failures[k]||0)+v;for(const[k,v]of Object.entries(r.clears))clears[k]=(clears[k]||0)+v;}
 for(const r of paused){
  if(r.streak>=3&&r.last-r.lastFailureAt<=5*60000)flags.repeatedLoss++;
  if(r.battle-r.progressBattle>=600)flags.stalled++;
  if(r.points>=5)flags.unusedSkills++;
  if(r.started&&r.seconds<180&&!Object.values(r.clears).some(Boolean)&&r.area!=='town')flags.early++;
  if(r.errors&&r.last-r.errorAt<=2*60000)flags.errors++;
  if(r.stage)bump(exits,stageKey(r.stage,r.hard));
 }
 const stageRows=Object.keys({...failures,...clears,...exits}).map(key=>({key,stage:Number(key.slice(1)),hard:key[0]==='h',failures:failures[key]||0,clears:clears[key]||0,paused:exits[key]||0})).sort((a,b)=>b.failures-a.failures||b.paused-a.paused).slice(0,10);
 const legacyStages={};const legacyOffline=legacy.filter(p=>!p.online&&p.last>=from);for(const p of legacyOffline)bump(legacyStages,stageKey(p.stage,p.hard));
 const reached={started:new Set(rows.filter(r=>r.started).map(r=>r.visitor)).size,shop:0,skills:0,learned:0,cleared:0};
 const browserEvents=new Map();for(const r of rows){const e=browserEvents.get(r.visitor)||{};for(const[k,v]of Object.entries(r.events))e[k]=(e[k]||0)+v;browserEvents.set(r.visitor,e);}
 for(const e of browserEvents.values()){if(e.shop_open||e.bought)reached.shop++;if(e.skills_open||e.skill_learned)reached.skills++;if(e.skill_learned)reached.learned++;if(e.stage_clear)reached.cleared++;}
 const recommendations=[];
 if(flags.errors)recommendations.push({title:'ตรวจข้อผิดพลาดก่อนปรับบาลานซ์',evidence:`${flags.errors} เบราว์เซอร์มีข้อผิดพลาดใกล้เวลาที่หยุด`,action:'ตรวจการโหลดเกมและจุดที่เกมค้าง แล้ววัดผลหลังแก้'});
 if(flags.repeatedLoss)recommendations.push({title:'ตรวจด่านที่แพ้ซ้ำ',evidence:`${flags.repeatedLoss} เบราว์เซอร์แพ้ด่านเดิมอย่างน้อย 3 ครั้งก่อนพัก`,action:'ดูตารางด่านด้านล่าง เทียบพลังที่แนะนำ อุปกรณ์ และราคายา ก่อนลดความยากเฉพาะจุด'});
 if(flags.unusedSkills)recommendations.push({title:'ช่วยผู้เล่นใช้แต้มสกิลที่ค้าง',evidence:`${flags.unusedSkills} เบราว์เซอร์เหลือแต้มสกิลอย่างน้อย 5 แต้มก่อนพัก`,action:'ทำคำแนะนำหรือปุ่มจัดสกิลตามสาย แล้วเปรียบเทียบการผ่านด่าน'});
 if(flags.stalled)recommendations.push({title:'ตรวจช่วงที่ฟาร์มแล้วไม่คืบหน้า',evidence:`${flags.stalled} เบราว์เซอร์เล่นต่อสู้อย่างน้อย 10 นาทีโดยไม่ผ่านด่านหรือเพิ่มเลเวลก่อนพัก`,action:'ตรวจ EXP ดรอปของ และราคาของในช่วงนั้น โดยแยกผู้เล่นที่พักในเมืองออกแล้ว'});
 if(flags.early)recommendations.push({title:'ตรวจประสบการณ์ช่วงเริ่มเกม',evidence:`${flags.early} เบราว์เซอร์พักหลังเล่นที่สังเกตได้น้อยกว่า 3 นาทีและยังไม่ผ่านด่าน`,action:'สอน AUTO การเดิน และการลงสกิลให้เห็นเป้าหมายแรกเร็วขึ้น'});
 return{since:state.since||null,pauseMinutes:30,trackedBrowsers:latest.size,errorBrowsers:new Set(rows.filter(r=>r.errors).map(r=>r.visitor)).size,sessions:rows.length,active:active.length,paused:paused.length,flags,reached,funnel,stages:stageRows,recommendations,retention:{d1:retention(all,now,1,from),d7:retention(all,now,7,from)},legacy:{count:legacyOffline.length,earlyWorld:legacyOffline.filter(p=>p.stage<=10&&!p.hard).length,stages:Object.entries(legacyStages).map(([key,count])=>({stage:Number(key.slice(1)),hard:key[0]==='h',count})).sort((a,b)=>b.count-a.count).slice(0,8)},sampleNote:paused.length<10?'ข้อมูลผู้พักเล่นยังน้อย ใช้เป็นสัญญาณเบื้องต้น':'คนเดียวอาจอยู่หลายกลุ่ม สัญญาณเหล่านี้ยังไม่ใช่เหตุผลที่ผู้เล่นยืนยัน'};
}
