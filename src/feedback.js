// "ติดต่อทีมพัฒนา": a small dialog where players tell the dev team what they want changed.
// Sends the message plus coarse game context (class, level, stage, device) — never save data.
const KINDS=[['bug','แจ้งปัญหา / บั๊ก','เกมค้าง กดไม่ได้ ภาพผิด'],['idea','อยากให้เพิ่ม','ระบบ อาชีพ ไอเท็ม กิจกรรม'],['balance','ปรับความยาก','ด่านยาก/ง่ายไป ของดรอป'],['ui','หน้าจอใช้งานยาก','ปุ่ม ตัวหนังสือ เมนู'],['other','อื่น ๆ','เรื่องอื่นที่อยากบอก']];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function device(){const w=Math.min(screen.width||innerWidth,innerWidth),touch=matchMedia('(pointer:coarse)').matches;return touch?(w>=700?'tablet':'mobile'):'desktop';}
function visitorId(){try{return localStorage.getItem('tilmo-visitor')||'';}catch{return '';}}
let dialog=null;
export function openFeedback(getContext=()=>({}),onClose=()=>{}){
 if(!dialog){dialog=document.createElement('dialog');dialog.id='feedback-dialog';dialog.setAttribute('aria-labelledby','feedback-title');document.body.append(dialog);}
 let kind='idea',sending=false;
 const draw=()=>{dialog.innerHTML=`<form method="dialog" class="fb-card">
  <header><div><small>ทีมพัฒนา TILMO</small><h2 id="feedback-title">ติดต่อทีมพัฒนา</h2><p>อยากให้ปรับตรงไหน เพิ่มอะไร หรือเจอปัญหา บอกเราได้เลย ทีมงานอ่านทุกข้อความ</p></div><button type="button" class="fb-x" data-close aria-label="ปิด">✕</button></header>
  <fieldset class="fb-kinds"><legend>เรื่องที่อยากบอก</legend>${KINDS.map(([id,label,hint])=>`<label class="${id===kind?'on':''}"><input type="radio" name="kind" value="${id}" ${id===kind?'checked':''}><b>${label}</b><small>${hint}</small></label>`).join('')}</fieldset>
  <label class="fb-field">รายละเอียด<textarea name="message" maxlength="1000" rows="5" required placeholder="เช่น อยากให้ด่าน 1-5 ง่ายขึ้นหน่อย / ปุ่มสกิลบนมือถือเล็กไป"></textarea><span class="fb-count">0 / 1000</span></label>
  <label class="fb-field"><span>ช่องทางติดต่อกลับ <i>(ไม่บังคับ)</i></span><input name="contact" maxlength="80" autocomplete="off" placeholder="LINE ID / Facebook / อีเมล"></label>
  <p class="fb-note">ระบบแนบอาชีพ เลเวล ด่าน และชนิดอุปกรณ์ไปด้วย เพื่อให้ทีมตรวจได้ตรงจุด ไม่ส่งรหัสหรือเซฟของคุณ</p>
  <p class="fb-status" role="status"></p>
  <div class="fb-actions"><button type="button" class="secondary" data-close>ยกเลิก</button><button type="submit" class="primary">ส่งถึงทีมพัฒนา ↗</button></div></form>`;
  const form=dialog.querySelector('form'),text=form.message,count=form.querySelector('.fb-count'),status=form.querySelector('.fb-status');
  form.querySelectorAll('input[name=kind]').forEach(r=>r.onchange=()=>{kind=r.value;form.querySelectorAll('.fb-kinds label').forEach(l=>l.classList.toggle('on',l.contains(r)));});
  text.oninput=()=>{count.textContent=`${text.value.length} / 1000`;};
  dialog.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>dialog.close());
  form.onsubmit=async e=>{e.preventDefault();if(sending)return;const message=text.value.trim();if(message.length<3){status.textContent='กรุณาพิมพ์รายละเอียดอย่างน้อย 3 ตัวอักษร';text.focus();return;}
   sending=true;form.querySelector('[type=submit]').disabled=true;status.textContent='กำลังส่ง…';
   try{const r=await fetch('/api/topup/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,message,contact:form.contact.value.trim(),visitor:visitorId(),context:{...getContext(),device:device()}})});const v=await r.json().catch(()=>({}));if(!r.ok)throw Error(v.error||'ส่งไม่สำเร็จ ลองใหม่อีกครั้ง');
    dialog.innerHTML=`<div class="fb-card fb-done"><b class="fb-check">✓</b><h2>ส่งถึงทีมพัฒนาแล้ว</h2><p>ขอบคุณที่ช่วยทำให้ TILMO ดีขึ้น<br>เลขอ้างอิง <code>${esc(v.id)}</code></p><button type="button" class="primary" data-close>กลับเข้าเกม</button></div>`;dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.querySelector('[data-close]').focus();
   }catch(err){status.textContent=err.message;sending=false;form.querySelector('[type=submit]').disabled=false;}};
  setTimeout(()=>text.focus(),30);
 };
 draw();dialog.onclose=()=>onClose();
 // Keys typed in the form must not move the hero or trigger game shortcuts.
 dialog.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation();};dialog.onkeyup=e=>e.stopPropagation();
 if(!dialog.open)dialog.showModal();
}
