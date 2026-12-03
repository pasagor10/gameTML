import {MAIN_QUEST_TITLE,QUEST_STEPS} from './quests.js';
import {TOWN_NPCS,nearestTownNPC,townDistrict} from './safe-town.js';

const WELCOME_MS=2500;
const MOBILE_TOWN='(max-width: 699px)';

export function mountTownUI({getRun,onInteract,onLeave,onChat,menuButton,minimap}){
 const panel=document.createElement('section');
 panel.id='safe-town-ui';
 panel.hidden=true;
 panel.setAttribute('aria-label','หมู่บ้าน');
 panel.innerHTML=`
  <header class="refuge-banner"><div><h2>เมืองริมน้ำลูมินา</h2><span class="refuge-district" data-town-district></span><small class="main-quest-hud" data-town-quest></small></div></header>
  <button class="town-talk" data-town-interact type="button" hidden></button>
  <nav id="town-shortcuts" class="refuge-dock" aria-label="เดินไปยังจุดสำคัญ">
   ${TOWN_NPCS.filter(n=>n.service!=='exit').map(n=>`<button type="button" data-town-go="${n.id}"><b aria-hidden="true">${n.icon}</b><span>${n.short}</span></button>`).join('')}
   <button type="button" data-town-chat><b aria-hidden="true">☏</b><span>คุยในเมือง</span></button>
   <button type="button" data-town-exit><b aria-hidden="true">⛩</b><span>ประตูเมือง</span></button>
  </nav>`;
 document.body.append(panel);
 const mobile=matchMedia(MOBILE_TOWN);
 const banner=panel.querySelector('.refuge-banner');
 const district=panel.querySelector('[data-town-district]');
 const quest=panel.querySelector('[data-town-quest]');
 const action=panel.querySelector('[data-town-interact]');
 const dock=panel.querySelector('.refuge-dock');
 const shortcuts=[...panel.querySelectorAll('[data-town-go]')];
 const menuLabel=menuButton.querySelector('.bl');
 let enteredAt=-Infinity,lastAt=-Infinity,inTown=false,expanded=false,nearby=null;
 let actionX=NaN,actionY=NaN;
 let obstacles=[];

 function syncMenu(){
  dock.hidden=mobile.matches&&!expanded;
  const menuActive=inTown&&mobile.matches;
  const label=menuActive?'เมือง':'กลับเมือง';
  menuLabel.textContent=label;
  menuButton.title=menuActive?'ทางลัดเมือง':'กลับเมือง (T)';
  menuButton.setAttribute('aria-label',menuButton.title);
  if(menuActive){
   menuButton.setAttribute('aria-controls',dock.id);
   menuButton.setAttribute('aria-expanded',String(expanded));
  }else{
   menuButton.removeAttribute('aria-controls');
   menuButton.removeAttribute('aria-expanded');
  }
 }
 function closeMenu(){
  expanded=false;
  syncMenu();
  lastAt=-Infinity;
 }
 mobile.addEventListener('change',closeMenu);
 panel.querySelector('[data-town-exit]').onclick=()=>{closeMenu();onLeave();};
 panel.querySelector('[data-town-chat]').onclick=()=>{closeMenu();onChat();};
 for(const button of shortcuts)button.onclick=()=>{
  const r=getRun(),n=TOWN_NPCS.find(n=>n.id===button.dataset.townGo);
  if(r.inTown&&r.state==='playing'){
   r.townGoal={x:n.x,y:n.y+45};
   r.townTalk=n.id;
   closeMenu();
  }
 };
 action.onclick=()=>{
  const n=nearestTownNPC(getRun().p);
  if(n)onInteract(n);
 };

 const hudParts=document.querySelectorAll('#game .hero-card,#game .power-pill,#game .top-right button,#game .res-pill,#game .play-actions .act,#minimap,#chatToggle,#toast');
 function measureHUD(){
  obstacles=[banner,dock,...hudParts].filter(el=>!el.hidden&&getComputedStyle(el).visibility!=='hidden')
   .map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height);
 }
 function position(camera,width,height,player){
  if(!inTown||panel.hidden)return;
  if(mobile.matches){
   const x=width/2+(player.x-camera.x)*camera.z,y=camera.cy+(player.y-camera.y)*camera.z;
   const right=x>width-99&&y>height-162&&y-64<height-110;
   const side=right?'left':'right';
   if(minimap.dataset.townSide!==side){minimap.dataset.townSide=side;lastAt=-Infinity;}
  }
  if(!nearby){action.hidden=true;return;}
  const x=Math.round(width/2+(nearby.x-camera.x)*camera.z);
  const y=Math.round(camera.cy+(nearby.y-115-camera.y)*camera.z);
  const w=mobile.matches?30:37,h=mobile.matches?38:33;
  const screenX=[x,x+13,x-13].find(px=>px-w>5&&px+w<width-5&&y-h>5&&y<height-5&&
   !obstacles.some(r=>px+w>r.left&&px-w<r.right&&y>r.top&&y-h<r.bottom));
  action.hidden=screenX===undefined;
  if(screenX!==undefined&&(screenX!==actionX||y!==actionY)){
   action.style.left=screenX+'px';action.style.top=y+'px';actionX=screenX;actionY=y;
  }
 }

 return {
  hide(){
   panel.hidden=true;nearby=null;inTown=false;enteredAt=-Infinity;
   document.body.dataset.town='false';
   delete minimap.dataset.townSide;
   closeMenu();
  },
  toggleShortcuts(){
   if(!inTown||!mobile.matches||panel.hidden)return false;
   expanded=!expanded;syncMenu();lastAt=-Infinity;
   return true;
  },
  position,
  update(){
   const r=getRun(),now=performance.now(),town=!!r.inTown;
   if(town!==inTown){
    inTown=town;enteredAt=town?now:-Infinity;
    document.body.dataset.town=String(town);
    if(!town)delete minimap.dataset.townSide;
    closeMenu();
   }
   panel.hidden=!town||r.state!=='playing';
   if(panel.hidden){
    if(expanded)closeMenu();
    return;
   }
   const welcome=mobile.matches&&now-enteredAt<WELCOME_MS&&!expanded;
   const bannerHidden=mobile.matches&&!welcome;
   if(banner.hidden!==bannerHidden){banner.hidden=bannerHidden;lastAt=-Infinity;}
   if(now-lastAt<100)return;
   lastAt=now;
   district.textContent=townDistrict(r.p);
   const step=QUEST_STEPS[r.questStep];
   quest.textContent=step?`${MAIN_QUEST_TITLE} · ${step.text}`:'';
   const n=nearestTownNPC(r.p);
   if(n!==nearby||action.dataset.compact!==String(mobile.matches)){
    action.dataset.compact=String(mobile.matches);
    nearby=n;
    if(n){
     const caption={exit:'ออกเมือง','quest-board':'อ่าน',inn:'พัก'}[n.service]??'คุย';
     action.textContent=mobile.matches?caption:`${caption} · E`;
     action.setAttribute('aria-label',`${caption} · ${n.name}`);
    }else action.hidden=true;
   }
   for(const button of shortcuts){
    const selected=button.dataset.townGo===n?.id;
    button.classList.toggle('is-near',selected);
    button.setAttribute('aria-current',selected?'location':'false');
   }
   measureHUD();
  }
 };
}
