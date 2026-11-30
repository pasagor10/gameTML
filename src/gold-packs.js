import {RESET_HERO_PREFIX} from './characters.js';
import {deliverGoldGrant,mergeGoldGrants} from './gold-grants.js';
export function openGoldPacks({root,getRun,getCharacter,save,onClose,onTopup}){
 const owner=getRun(),character=getCharacter();let wallet=null,offer=null,busy=false;
 root.innerHTML='<div class="panel gold-pack-panel"><header class="char-head"><h2>แพ็กทอง</h2><button id="closeGoldPacks" class="close-x" aria-label="ปิดแพ็กทอง">✕</button></header><p class="gold-pack-rate">1 เพชร = 10 ทอง</p><div class="gold-wallet"><span>◆ เพชร <b id="packDiamonds">—</b></span><span>● ทอง <b id="packGold">—</b></span></div><p id="packReceiver"></p><div id="inGameGoldPacks" class="ingame-pack-grid"></div><div id="goldConfirm" hidden><p id="goldConfirmText"></p><button id="confirmGold" class="primary">ยืนยันแลกทอง</button><button id="cancelGold" class="secondary">ยกเลิก</button></div><p id="packStatus" role="status">กำลังโหลดแพ็กทอง…</p><button id="packTopup" class="pack-topup" type="button">เติมเพชร ＋</button><small>ทองรับเข้าตัวละครนี้ · เพชรเก็บบนเซิร์ฟเวอร์</small></div>';
 const $=id=>root.querySelector('#'+id),active=()=>getRun()===owner&&owner.state==='goldPacks';
 async function api(path='',options={}){const response=await fetch('/api/topup'+path,{...options,headers:{'Content-Type':'application/json'}}),data=await response.json();if(!response.ok)throw Error(data.error||'ทำรายการไม่สำเร็จ');return data;}
 async function receive(grant){const oldCharacter=grant.character;
 if(oldCharacter!==character){
   // A paid exchange may have been pending when the character was reset.
   const oldSave=JSON.parse(localStorage.getItem(oldCharacter+':tilmo-save')||'null')?.run;
   const oldStash=JSON.parse(localStorage.getItem(oldCharacter+':tilmo-stash')||'null');
   if(oldSave?.paidGrants?.includes(grant.id)||oldStash?.paidGrants?.includes(grant.id)){
     await api('/delivered',{method:'POST',body:JSON.stringify({id:grant.id})});
     return;
   }
   grant={...grant,character};
 }
 deliverGoldGrant(grant,localStorage);if(getRun()===owner){mergeGoldGrants(owner,character,localStorage);if(save()===false)throw Error('บันทึกทองไม่ได้ กรุณาเพิ่มพื้นที่ว่างแล้วเปิดแพ็กทองอีกครั้ง');}await api('/delivered',{method:'POST',body:JSON.stringify({id:grant.id})});}
 function render(){if(!active()||!wallet)return;$('packDiamonds').textContent=wallet.balance.toLocaleString();$('packGold').textContent=Math.floor(owner.gold).toLocaleString();const hud=document.getElementById('paidCoins');if(hud)hud.textContent=wallet.balance.toLocaleString();$('packReceiver').textContent='รับทองให้ '+owner.name;$('inGameGoldPacks').replaceChildren();for(const pack of wallet.goldPacks){const button=document.createElement('button'),amount=document.createElement('b'),price=document.createElement('span');button.className='ingame-gold-pack';button.disabled=busy||wallet.balance<pack.diamonds;amount.textContent='● '+pack.gold.toLocaleString()+' ทอง';price.textContent='◆ '+pack.diamonds.toLocaleString()+' เพชร';button.append(amount,price);button.onclick=()=>{offer=pack;$('goldConfirm').hidden=false;$('goldConfirmText').textContent='ใช้ '+pack.diamonds.toLocaleString()+' เพชร รับ '+pack.gold.toLocaleString()+' ทองให้ '+owner.name;};$('inGameGoldPacks').append(button);}$('closeGoldPacks').disabled=busy;$('confirmGold').disabled=busy;}
 async function refresh(){wallet=await api();if(wallet.recovery){try{localStorage.setItem('tilmo-topup-recovery:'+wallet.account,wallet.recovery);}catch{}}for(const grant of wallet.exchanges||[]){if(grant.status==='pending'&&(grant.character===character||RESET_HERO_PREFIX+grant.character===character))await receive(grant);}render();}
 $('packTopup').onclick=()=>{if(!busy)onTopup();};
 $('closeGoldPacks').onclick=()=>{if(!busy)onClose();};$('cancelGold').onclick=()=>{$('goldConfirm').hidden=true;offer=null;};
 $('confirmGold').onclick=async()=>{if(busy||!offer)return;const selected=offer;if(save()===false){$('packStatus').textContent='บันทึกเซฟไม่ได้ กรุณาเพิ่มพื้นที่ว่างก่อนแลกทอง';return;}busy=true;render();try{const key='tilmo-exchange-request:'+wallet.account,previous=JSON.parse(localStorage.getItem(key)||'null'),request=previous&&previous.pack===selected.id&&previous.character===character?previous:{pack:selected.id,character,name:owner.name,request:crypto.randomUUID()};localStorage.setItem(key,JSON.stringify(request));const data=await api('/exchange',{method:'POST',body:JSON.stringify(request)});await receive(data.exchange);localStorage.removeItem(key);if(active()){$('goldConfirm').hidden=true;$('packStatus').textContent='ได้รับ '+selected.gold.toLocaleString()+' ทองแล้ว';}offer=null;await refresh();}catch(error){if(active())$('packStatus').textContent=error.message+' · หากหักเพชรแล้ว ทองจะรอรับเมื่อเปิดหน้านี้อีกครั้ง';}finally{busy=false;render();}};
 refresh().then(()=>{if(active())$('packStatus').textContent='เลือกแพ็กที่ต้องการได้เลย';}).catch(error=>{if(active())$('packStatus').textContent=error.message;});
}
