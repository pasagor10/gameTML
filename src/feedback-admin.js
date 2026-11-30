// Admin inbox for player messages. Uses the top-up admin login (cookie scoped to /api/topup).
const $=id=>document.getElementById(id);let items=[],labels={};
const STATUS={new:'ใหม่',seen:'อ่านแล้ว',planned:'วางแผนจะทำ',done:'ทำแล้ว'};
const AREA={battle:'ในด่าน',town:'ในเมือง',menu:'เมนูพัก',lobby:'หน้าเลือกตัวละคร'},DEVICE={mobile:'มือถือ',tablet:'แท็บเล็ต',desktop:'คอม'};
const JOB={novice:'ฝึกหัด',knight:'นักดาบ',mage:'นักเวท',gunner:'มือปืน',archer:'นักธนู',assassin:'นักฆ่า',cleric:'นักบวช',drunkard:'นักขี้เมา'};
async function api(path,options={}){const r=await fetch('/api/topup/admin'+path,{...options,headers:{'Content-Type':'application/json'}}),v=await r.json().catch(()=>({}));if(r.status===401){$('login').hidden=false;$('inbox').hidden=true;}if(!r.ok)throw Error(v.error||'ทำรายการไม่สำเร็จ');return v;}
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function stats(summary){const box=$('stats');box.replaceChildren();const add=(n,label)=>{const s=el('div','fb-stat');s.append(el('b','',String(n)),el('span','',label));box.append(s);};
 add(summary.new,'ยังไม่อ่าน');add(summary.week,'7 วันล่าสุด');for(const [k,n] of Object.entries(summary.kinds))if(n)add(n,labels[k]||k);}
function render(){const list=items.filter(i=>($('status-filter').value==='all'||i.status===$('status-filter').value)&&($('kind-filter').value==='all'||i.kind===$('kind-filter').value));
 $('items').replaceChildren();if(!list.length){$('items').append(el('p','muted','ยังไม่มีข้อความในหมวดนี้'));return;}
 for(const i of list){const card=el('article','panel review-card fb-item '+i.status),head=el('div','review-head'),c=i.context||{};
  head.append(el('h2','',labels[i.kind]||i.kind),el('span','badge fb-'+i.status,STATUS[i.status]||i.status));
  const meta=[new Date(i.at).toLocaleString('th-TH',{timeZone:'Asia/Bangkok'}),i.id,c.name&&`${c.name}`,c.job&&JOB[c.job]||c.job,c.level?`Lv.${c.level}`:'',c.stage?`${c.hard?'ยาก ':''}ด่าน ${c.stage}`:'',AREA[c.area],DEVICE[c.device],c.version&&`v ${c.version}`].filter(Boolean).join(' · ');
  const msg=el('p','fb-message',i.message);card.append(head,el('p','muted',meta),msg);
  if(i.contact)card.append(el('p','fb-contact','ติดต่อกลับ: '+i.contact));
  const actions=el('div','actions'),note=el('input');note.placeholder='โน้ตทีม (เห็นเฉพาะแอดมิน)';note.value=i.note||'';note.maxLength=300;
  for(const [s,label] of Object.entries(STATUS)){const b=el('button',s===i.status?'is-current':'',label);b.disabled=s===i.status;b.setAttribute('aria-pressed',String(s===i.status));b.onclick=()=>save(i.id,{status:s,note:note.value});actions.append(b);}
  const keep=el('button','','บันทึกโน้ต');keep.onclick=()=>save(i.id,{note:note.value});
  card.append(note,actions);actions.append(keep);$('items').append(card);}}
async function save(id,patch){try{const {item}=await api('/feedback/'+id,{method:'POST',body:JSON.stringify(patch)});items=items.map(i=>i.id===id?item:i);await load();$('status').textContent='บันทึกแล้ว';}catch(e){$('status').textContent=e.message;}}
async function load(){try{const v=await api('/feedback');items=v.items;labels=v.labels;if($('kind-filter').options.length===1)for(const [k,l] of Object.entries(labels))$('kind-filter').append(new Option(l,k));stats(v.summary);$('login').hidden=true;$('inbox').hidden=false;$('status').textContent='';render();}catch(e){$('status').textContent=e.message;}}
$('login').onsubmit=async e=>{e.preventDefault();try{await api('/login',{method:'POST',body:JSON.stringify({password:$('password').value})});$('password').value='';await load();}catch(error){$('status').textContent=error.message;}};
$('refresh').onclick=load;$('status-filter').onchange=render;$('kind-filter').onchange=render;
$('logout').onclick=async()=>{await api('/logout',{method:'POST',body:'{}'}).catch(()=>{});$('login').hidden=false;$('inbox').hidden=true;};load();
