import{MAIN_QUEST_TITLE,QUEST_STEPS}from'./quests.js';
import{TOWN_NPCS,nearestTownNPC}from'./safe-town.js';
export function mountTownUI({getRun,party,onInteract,onLeave,onChat}){
 const panel=document.createElement('section');panel.id='safe-town-ui';panel.hidden=true;panel.setAttribute('aria-label','หมู่บ้าน');
 panel.innerHTML=`<header class="refuge-banner"><div><span class="refuge-tag"><i></i> พื้นที่ปลอดภัย</span><h2>อาณาจักรลานนา</h2><p data-town-online role="status"></p><small class="main-quest-hud" data-town-quest></small></div><button data-town-leave type="button"><span>ออกเดินทาง</span><b>ไปประตูเมือง ↗</b></button></header><div class="refuge-interact"><span data-town-hint></span><button data-town-interact type="button"></button></div><nav class="refuge-dock" aria-label="เดินไปยังจุดสำคัญ">${TOWN_NPCS.filter(n=>n.service!=='exit').map(n=>`<button type="button" data-town-go="${n.id}"><b>${n.icon}</b><span>${n.short}<small>${({gear:"อาวุธและชุดเกราะ",supply:"ฟื้นพลังก่อนเดินทาง",forge:"เสริมพลังอุปกรณ์",pet:"เพื่อนร่วมทาง",quest:"ภารกิจหลัก"})[n.service]}</small></span></button>`).join('')}<button type="button" data-town-chat><b>☏</b><span>คุยในเมือง<small>พบเพื่อนนักผจญภัย</small></span></button></nav>`;
 document.body.append(panel);const online=panel.querySelector('[data-town-online]'),quest=panel.querySelector('[data-town-quest]'),hint=panel.querySelector('[data-town-hint]'),action=panel.querySelector('[data-town-interact]');
 panel.querySelector('[data-town-leave]').onclick=onLeave;panel.querySelector('[data-town-chat]').onclick=onChat;
 panel.querySelectorAll('[data-town-go]').forEach(b=>b.onclick=()=>{const r=getRun(),n=TOWN_NPCS.find(n=>n.id===b.dataset.townGo);if(r.inTown&&r.state==='playing'){r.townGoal={x:n.x,y:n.y+45};}});
 action.onclick=()=>{const n=nearestTownNPC(getRun().p);if(n)onInteract(n);};
 let lastAt=-Infinity,lastTown=null;
 return{hide(){panel.hidden=true;document.body.dataset.town='false';lastTown=null;},update(){const r=getRun(),town=!!r.inTown,now=performance.now();if(town===lastTown&&now-lastAt<100)return;lastTown=town;lastAt=now;document.body.dataset.town=String(town);panel.hidden=!town||r.state!=='playing';if(!town)return;
  const step=QUEST_STEPS[r.questStep];quest.textContent=step?`${MAIN_QUEST_TITLE} · ${step.text}`:'';
  online.textContent=party.status==='online'?`${party.townList().length+1} คนในเมือง · เดินเล่นและทักทายกันได้`:'กำลังเชื่อมต่อเมืองออนไลน์…';const n=nearestTownNPC(r.p);
  panel.querySelectorAll('[data-town-go]').forEach(b=>{const selected=b.dataset.townGo===n?.id;b.classList.toggle('is-near',selected);b.setAttribute('aria-current',selected?'location':'false');});
  action.hidden=!n;action.textContent=n?`${n.service==='exit'?'ไปประตู':n.service==='quest'?'คุยกับนายเฝ้าประตู':n.service==='forge'?'ตีบวก / จัดอุปกรณ์':'พูดคุย / ซื้อขาย'} · E`:'';
  hint.textContent=n?n.name:r.townGoal?'กำลังเดินไปยังจุดสำคัญ…':(matchMedia('(pointer:coarse)').matches?'ลากจอเพื่อเดิน · แตะจุดหมายด้านล่าง':'WASD / ลากหน้าจอเพื่อเดิน · คลิกจุดหมายด้านล่าง');
 }};
}
