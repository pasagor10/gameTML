// Quest HUD mock-up drawn into the REAL game page, then checked for overlaps.
// Use: open /?debug, start a save, then in the console
//   const m=await import('/docs/review/quest-hud-mock.js'); m.mount({expanded:false}); m.overlaps();
// It touches nothing but the DOM: the save and the run are left alone.

const CSS=`
#mainQuestHud,#objective{display:none!important}
.qmock,.qmock *{text-align:left;letter-spacing:normal;text-transform:none}
.qmock{margin-top:6px;border-radius:12px;background:#1b1530e6;border:1px solid #ffffff1f;color:#f4ecff;font:600 13px/1.25 system-ui,sans-serif;overflow:hidden}
.qmock .qm-row{display:flex;align-items:center;gap:8px;padding:7px 9px}
.qmock .qm-no{flex:none;font:800 11px system-ui;color:#1b1530;background:#f5d58a;border-radius:6px;padding:2px 5px}
.qmock .qm-text{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qmock .qm-text small{display:block;color:#c9bde4;font-weight:500;font-size:11.5px}
.qmock .qm-go{flex:none;min-width:0;min-height:0;height:30px;border:0;border-radius:9px;padding:0 9px;font:800 12px system-ui;color:#10261a;background:#8ee29d;white-space:nowrap;box-shadow:none;width:auto!important;max-width:none!important;overflow:visible}
.qmock .qm-go.on{background:#ffd36b;color:#3a2600}
.qmock .qm-more{flex:none;min-width:0;min-height:0;width:30px;height:30px;padding:0;border-radius:8px;border:0;background:#ffffff14;color:#fff;box-shadow:none}
@media (max-width:699px){.qmock .qm-no{display:none}.qmock .qm-row{gap:6px;padding:6px 7px}.qmock .qm-text{font-size:12.5px}.qmock .qm-go{width:32px!important;padding:0;text-align:center}.qmock .qm-go span{display:none}}
.qmock .qm-list{border-top:1px solid #ffffff14;max-height:var(--qm-max);overflow:auto}
.qmock .qm-item{display:flex;gap:8px;padding:6px 10px;font-weight:500;font-size:12.5px;color:#e6dcf7}
.qmock .qm-item b{color:#fff}
.qmock .qm-item i{font-style:normal;flex:none;width:14px;text-align:center}
.qmock .qm-item.done{opacity:.5}
.qmock .qm-item.side i{color:#9fd3ff}
.qmock .qm-item.train i{color:#ffd36b}
.qmock .qm-head{padding:6px 10px 2px;font:800 10.5px system-ui;letter-spacing:.06em;color:#a99bc9}
#auto .qm-auto{position:absolute;right:-4px;top:-8px;padding:1px 5px;font:800 10px/14px system-ui;color:#3a2600;background:#ffd36b;border:1px solid #3a2600;border-radius:7px;white-space:nowrap}
#auto{position:relative}
`;

const MAIN=[
  ['done','✓','10 · เปิดหอฝั่งตะวันตก'],
  ['now','▸','<b>11 · เปิดหอบนสันเขา</b> — ไปที่เสาทดลองสันเขา 0/2'],
  ['','·','12 · แสงใต้ซากกระดูก (บอสหุบเขา)'],
];
const TRAIN=[['train','⚑','ฝึกถึง Lv.30 ที่ปลายผาโกเลมอำพัน (Lv.28–30) · ทำหลังส่ง 12 ถ้ายังไม่ถึง']];
const SIDE=[
  ['side','◆','ขนแร้งสันเขา 4/10 · ส่งสิน'],
  ['side','◆','คบเพลิงสามต้นกับโกเลมอำพัน 1/3'],
];

export function mount({expanded=false,questAuto=true}={}){
  document.querySelector('#questMockCss')?.remove();
  document.querySelector('.qmock')?.remove();
  document.querySelector('#auto .qm-auto')?.remove();
  const style=Object.assign(document.createElement('style'),{id:'questMockCss',textContent:CSS});
  document.head.append(style);
  const mobile=innerWidth<700;
  const box=document.createElement('div');
  box.className='qmock';
  box.style.setProperty('--qm-max',mobile?'150px':'210px');
  const step=MAIN[1][2];
  box.innerHTML=`<div class="qm-row"><span class="qm-no">เควส</span>
    <span class="qm-text">${step}<small>หุบเขากระดูก ↗ 420 ม. · หอพลัง 2/4</small></span>
    <button class="qm-go ${questAuto?'on':''}">${questAuto?'■<span> หยุด</span>':'▶<span> ทำ</span>'}</button>
    <button class="qm-more" aria-label="${expanded?'ย่อ':'ขยาย'}">${expanded?'▴':'▾'}</button></div>`+
    (expanded?`<div class="qm-list">
      <div class="qm-head">เควสหลัก</div>${MAIN.map(row).join('')}
      <div class="qm-head">เป้าระหว่างทาง</div>${TRAIN.map(row).join('')}
      <div class="qm-head">เควสรอง</div>${SIDE.map(row).join('')}</div>`:'');
  document.getElementById('stagePlate').append(box);
  if(questAuto){
    const tag=Object.assign(document.createElement('span'),{className:'qm-auto',textContent:'เควส'});
    document.getElementById('auto').setAttribute('aria-pressed','true');
    document.getElementById('auto').append(tag);
  }
  return box.getBoundingClientRect();
}
const row=([cls,mark,text])=>`<div class="qm-item ${cls}"><i>${mark}</i><span>${text}</span></div>`;

// Every HUD control the player can see, by id, plus the mock. Pairs where one box holds the
// other (a label inside its button) are not overlaps.
const HUD=['portraitArt','powerVal','stagePlate','gold','kills','pause','sound','partyBtn','rankBtn','raidBtn',
  'skillHud','potionBtn','magnet','petBtn','townBtn','mapBtn','skillBtn','bagBtn','auto','joystick','minimap','gameChat','buffs','bossbar'];
export function boxes(){
  const out={};
  for(const id of HUD){
    const e=document.getElementById(id);if(!e)continue;
    const s=getComputedStyle(e),r=e.getBoundingClientRect();
    if(s.display==='none'||s.visibility==='hidden'||e.hidden||r.width<4||r.height<4)continue;
    out[id]={x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height)};
  }
  const q=document.querySelector('.qmock')?.getBoundingClientRect();
  if(q)out.questPanel={x:Math.round(q.left),y:Math.round(q.top),w:Math.round(q.width),h:Math.round(q.height)};
  return out;
}
export function overlaps(){
  const b=boxes(),ids=Object.keys(b),hits=[];
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
    const A=b[ids[i]],B=b[ids[j]];
    const nested=(P,Q)=>P.x<=Q.x&&P.y<=Q.y&&P.x+P.w>=Q.x+Q.w&&P.y+P.h>=Q.y+Q.h;
    if(nested(A,B)||nested(B,A))continue;
    const w=Math.min(A.x+A.w,B.x+B.w)-Math.max(A.x,B.x),h=Math.min(A.y+A.h,B.y+B.h)-Math.max(A.y,B.y);
    if(w>0&&h>0)hits.push(`${ids[i]} × ${ids[j]} (${w}×${h}px)`);
  }
  return {viewport:`${innerWidth}x${innerHeight}`,boxes:b,overlaps:hits};
}
export function unmount(){
  document.querySelector('#questMockCss')?.remove();
  document.querySelector('.qmock')?.remove();
  document.querySelector('#auto .qm-auto')?.remove();
}
