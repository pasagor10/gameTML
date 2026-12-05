import {EXTRA_CLASSES,EXTRA_SKILLS} from './extra-classes.js';
export function extraBasic(r,speed,area,e){
 if(!EXTRA_CLASSES.some(c=>c.id===r.job))return false;
 const p=r.p,t=r.weaponTier,job=r.job;
 r.attack=(job==='archer'?.65:job==='assassin'?.27:job==='drunkard'?.5:.85)/(speed*(t>=5?1.2:1));r.swing=.2;
 r.aim=Math.atan2(e.y-p.y,e.x-p.x);const power=r.power();
 if(job==='archer'){
  const n=t>=3?3:1;
  for(let i=0;i<n;i++)r.fireAt(e,p.y-15,640,{physical:true,style:'arrow',tier:t,damage:(22+1.5*r.level)*power,radius:7},(i-(n-1)/2)*.1);
  r.cue('swing',{volume:.4});
 }else if(job==='assassin'){
  r.hit(e,(11+.85*r.level)*power);
  r.effects.push({kind:'slash',element:r.attackElement(),x:p.x,y:p.y,r:90,tier:t,life:.18,max:.18});r.cue('slash',{volume:.4});
 }else if(job==='drunkard')squeeze(r,e,t,power);
 else{
  r.fireAt(e,p.y-32,575,{style:'orb',tier:t,damage:(24+1.8*r.level)*power,blast:65*area,impactArea:true});
  r.cue('holy',{volume:.35});
 }
 return true;
}
export function castExtra(r,area,ids,mult,target,center){
 const p=r.p,sp=r.skillPower()*mult;
 for(const id of ids){const s=EXTRA_SKILLS.find(s=>s.id===id),lv=r.skills[id];if(!s||!lv||s.kind!=='active'||s.job!==r.job)continue;
 const {x,y}=center,a=target?Math.atan2(y-p.y,x-p.x):r.aim,color=s.job==='archer'?'#89dd90':s.job==='assassin'?'#cb9aff':s.job==='drunkard'?'#ffb52e':'#ffe49a',damage=(36+16*lv)*sp;
 r.pose={kind:s.job==='archer'?'thrust':s.job==='assassin'?'slash':s.job==='drunkard'?(['bellybump','bearhug'].includes(id)?'hug':'throw'):'raise',life:.45,max:.45};r.cue(s.job==='cleric'?'holy':'slash',{volume:.5});
 const line=(angle,scale=1)=>r.line(p.x,p.y,angle,560*area,(24+lv*2)*area,damage*scale,lv,color,id);
 const rain=()=>{if(id==='bottlerain'){flash(r,center,area,lv,damage);return;}for(const q of centerTargets(r,center,area,lv))r.blast(q.x,q.y,(50+lv*3)*area,damage*.8,lv,s.job==='cleric'||s.job==='drunkard'?'holy':s.job==='assassin'?'arcane':'ice',id);};
 if(s.pattern==='line')line(a,1.5);
 if(s.pattern==='fan'||s.pattern==='fan5'){const n=s.pattern==='fan5'?5:3;for(let i=0;i<n;i++)line(a+(i-(n-1)/2)*.24,.75);}
 if(s.pattern==='line3')for(let i=0;i<3;i++)r.later(i*.18,()=>line(a,1.1));
 if(s.pattern==='rain')rain();
 if(s.pattern==='rain3')for(let i=0;i<3;i++)r.later(i*.3,rain);
 if(s.pattern==='zone'||s.pattern==='aura'){const follow=s.pattern==='aura',life=2.4;r.zones.push({kind:s.job==='assassin'?'vortex':s.job==='cleric'?'whirl':s.job==='drunkard'?'beer':'blizzard',lv,x:follow?p.x:x,y:follow?p.y:y,r:(100+lv*8)*area,follow,life,max:life,skill:id,dps:(26+12*lv)*sp,slows:s.job==='archer'||id==='beerpuddle',pull:id==='bearhug'?60+8*lv:0});}
 if(s.pattern==='push'){line(a);for(const q of r.within(160*area)){r.hit(q,damage*.7);if(q.type!=='boss'){const d=Math.hypot(q.x-p.x,q.y-p.y)||1;q.x+=(q.x-p.x)/d*35;q.y+=(q.y-p.y)/d*35;}}}
 if(['sanctuary','purify','solarsanctum'].includes(id))r.p.hp=Math.min(r.maxHp,r.p.hp+r.maxHp*(.015+.004*lv));
 }
}
// Drunkard basic attack: grab the nearest monsters, drag them in and squeeze.
// A grabbed monster that is nearly dead is crushed outright (bosses excepted).
function squeeze(r,q,t,power){
 const p=r.p,dmg=(15+1.2*r.level)*power*(t>=1?1.15:1);
 if(q.type!=='boss'){const a=Math.atan2(q.y-p.y,q.x-p.x),d=Math.max(28,q.r+22);q.x=p.x+Math.cos(a)*d;q.y=p.y+Math.sin(a)*d;}
 r.hit(q,dmg);if(t>=3)r.later(.15,()=>r.hit(q,dmg*.5));
 if(q.hp>0&&q.type!=='boss'&&q.hp<q.max*.12)r.hit(q,q.hp+1);
 r.effects.push({kind:'squeeze',x:q.x,y:q.y,r:(q.r||16)+12,life:.32,max:.32});
 r.pose={kind:'hug',life:.32,max:.32};r.cue('slash',{volume:.4});
}
// Drunkard camera flash: a blinding burst on several monsters that leaves them dazed (slowed).
function flash(r,center,area,lv,damage){
 r.effects.push({kind:'flash',x:r.p.x,y:r.p.y,r:90*area,life:.35,max:.35});r.cue('holy',{volume:.5});
 for(const q of centerTargets(r,center,area,lv)){r.hit(q,damage*.8);q.slow=Math.max(q.slow||0,1.2+.1*lv);r.effects.push({kind:'flash',x:q.x,y:q.y,r:(q.r||16)+26,life:.3,max:.3});}
}

function centerTargets(run,center,area,level){
 return run.within(190*area,center)
  .sort((a,b)=>Math.hypot(a.x-center.x,a.y-center.y)-Math.hypot(b.x-center.x,b.y-center.y))
  .slice(0,Math.min(6,2+level));
}
