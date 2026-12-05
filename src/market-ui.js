import {ELEMENTS,elementLabel,normalizeElement} from './elements.js';
import {BAG_MAX,SLOTS,SLOT_NAMES,itemName} from './loot.js';
import {CLASSES} from './model.js';

const ROOT='/api/topup/market';
const JOURNAL='tilmo-market-transfer';
const TIER_LABELS=['ธรรมดา','หายาก','มหากาพย์','พิเศษ','ตำนาน','เทพนิยาย','โบราณ','ฟากฟ้า',
  'อเวจี','จักรวาล','นิรันดร์','ศักดิ์สิทธิ์','ปฐมกาล','ดาราศักดิ์','กำเนิดโลก','อนันต์'];
const fmt=n=>Number(n).toLocaleString('th-TH');
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=item=>item.missing?'ไอเท็มไม่อยู่ในคลังแล้ว':(item.kind==='weapon'?ELEMENTS[normalizeElement(item.element)].icon+' ':'')+escape(itemName(item));
const option=(value,name)=>`<option value="${escape(value)}">${escape(name)}</option>`;
const money=(name,max,min=1)=>`<input type="number" name="${name}" min="${min}" max="${max}" step="1" required aria-label="${name==='price'?'ราคาขาย':'จำนวนทอง'}" placeholder="${name==='price'?'ราคาขาย':'จำนวนทอง'}">`;

async function api(path='',body){
  const res=await fetch(path==='/account'?'/api/topup':ROOT+path,body===undefined?{}:{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
  });
  const data=await res.json();
  if(!res.ok)throw Object.assign(Error(data.error||'ติดต่อเซิร์ฟเวอร์ไม่สำเร็จ'),{status:res.status});
  return data;
}

export function pendingMarketTransfer(store){
  try{return JSON.parse(store.getItem(JOURNAL)||'null');}catch{return null;}
}

function applyTransfer(run,result,save){
  if(!run.marketApplied.includes(result.id)){
    if(result.action==='withdraw-item'){
      if(run.bag.length>=BAG_MAX)return false;
      const {kind,tier,job,plus,crit,raid,element}=result.item;
      const received=run.addItem({kind,tier,job,crit,raid,element});
      received.plus=plus;
      run.bag.sort((a,b)=>b.tier-a.tier||b.plus-a.plus);
    }else if(result.action==='withdraw-gold'){
      run.gold+=result.gold;
    }else if(result.action==='deposit-gold'){
      if(run.gold<result.gold)throw Error('ยอดทองในเซฟเปลี่ยนไป กรุณาเปิดเซฟต้นทางก่อนทำรายการต่อ');
      run.gold-=result.gold;
    }else{
      run.bag=run.bag.filter(i=>i.id!==result.sourceId);
      for(const kind of SLOTS)if(run.equipped[kind]===result.sourceId)run.equipped[kind]=null;
      run.applyGear();
    }
    run.marketApplied.push(result.id);
  }
  if(save()===false)throw Error('บันทึกเซฟไม่ได้ กรุณาเพิ่มพื้นที่เก็บข้อมูลแล้วลองใหม่');
  return true;
}

export function openMarket({root,run,store,save,onClose}){
  const character=store.active;
  let state,tab='browse',busy=false,polling=false,active=true,message='',linked=true;
  let filters={},tradeDraft=null,releaseLock,marketReady=!navigator.locks,messageError=false;
  const notice=(text,error=false)=>{
    message=text;messageError=error;
    const node=root.querySelector('[data-market-status]');
    if(node){node.textContent=text;node.classList.toggle('market-error',error);}
  };
  const controls=(action,id,caption,disabled=false)=>`<button type="button" data-action="${action}" data-id="${escape(id)}"${disabled?' disabled':''}>${caption}</button>`;
  const empty=text=>`<p class="market-empty">${text}</p>`;
  const gearChoices=items=>items.map(i=>option(i.id,`${itemName(i)}${i.plus?' +'+i.plus:''}`)).join('');
  const unlisted=()=>state.vault.filter(item=>!state.own.some(row=>row.item===item.id));
  const localItems=()=>run.bag.filter(i=>!Object.values(run.equipped).includes(i.id));

  function marketContent(){
    if(!linked)return `<p>เปิดใช้บัญชีเพื่อเก็บไอเท็มและทองซื้อขายบนเซิร์ฟเวอร์</p>${controls('link','','เชื่อมบัญชี')}`;
    if(!state)return `<p>กำลังเชื่อมตลาด…</p>${controls('reload','','ลองใหม่')}`;
    if(tab==='browse')return `<form data-form="search" class="market-filters">
      <input name="q" placeholder="ค้นหาชื่อไอเท็ม" maxlength="40" aria-label="ค้นหาชื่อไอเท็ม" value="${escape(filters.q)}">
      <select name="slot" aria-label="ประเภท">${option('','ทุกประเภท')}${SLOTS.map(kind=>option(kind,SLOT_NAMES[kind])).join('')}</select>
      <select name="job" aria-label="อาชีพ">${option('','ทุกอาชีพ')}${CLASSES.map(job=>option(job.id,job.name)).join('')}</select>
      <select name="element" aria-label="ธาตุอาวุธ">${option('','ทุกธาตุ')}${Object.keys(ELEMENTS).map(id=>option(id,elementLabel(id))).join('')}</select>
      <select name="tier" aria-label="ระดับ">${option('','ทุกระดับ')}${TIER_LABELS.map((tier,i)=>option(i,tier)).join('')}</select>
      <input type="number" name="max" min="1" max="10000000" placeholder="ราคาสูงสุด" aria-label="ราคาสูงสุด" value="${escape(filters.max)}">
      <select name="sort" aria-label="เรียงรายการ">${option('newest','ล่าสุด')}${option('price','ราคาต่ำสุด')}</select>
      <button>ค้นหา</button></form>
      ${state.listings.length?`<ul class="market-rows">${state.listings.map(row=>`<li><b>${label(row.item)}</b><span>${fmt(row.price)} ทอง</span>
      ${row.seller===state.account?controls('cancel',row.id,'ยกเลิกขาย'):controls('buy',row.id,'ซื้อ',state.gold<row.price)}</li>`).join('')}</ul>`:empty('ไม่พบไอเท็มที่ตรงกับการค้นหา')}`;
    if(tab==='vault')return `<div class="market-wallet"><b>ทองในกระเป๋า ${fmt(run.gold)}</b><b>ทองในคลัง ${fmt(state.gold)}</b></div>
      <form data-form="deposit-gold">${money('gold',100000)}<button>ฝากทอง</button></form>
      <form data-form="withdraw-gold">${money('gold',Math.max(1,state.gold))}<button${state.gold?'':' disabled'}>ถอนทอง</button></form>
      <form data-form="deposit-item"><select name="item" aria-label="ไอเท็มในกระเป๋า" required>${option('','เลือกไอเท็มในกระเป๋า')}${gearChoices(localItems())}</select>
      <button${localItems().length?'':' disabled'}>ฝากไอเท็ม</button></form>
      <form data-form="list"><select name="item" aria-label="ไอเท็มในคลัง" required>${option('','เลือกไอเท็มในคลัง')}${gearChoices(unlisted())}</select>
      ${money('price',10000000)}<button${unlisted().length?'':' disabled'}>ตั้งขาย</button></form>
      <p>ประกาศอยู่ได้ 3 วัน · หักค่าธรรมเนียม 5% จากทองที่ผู้ขายได้รับ โดยปัดเศษลง</p>
      ${state.vault.length?`<ul class="market-rows">${state.vault.map(item=>{
        const listing=state.own.find(row=>row.item===item.id);
        return `<li><b>${label(item)}</b>${listing?`<span>ตั้งขาย ${fmt(listing.price)} ทอง</span>${controls('cancel',listing.id,'ยกเลิกขาย')}`:controls('withdraw-item',item.id,'ถอนเข้ากระเป๋า')}</li>`;
      }).join('')}</ul>`:empty('ยังไม่มีไอเท็มในคลัง')}`;
    if(tab==='history')return state.history.length?`<ul class="market-rows">${state.history.map(row=>`<li><b>${row.action==='trade'?'แลกเปลี่ยนกับผู้เล่น':row.a===state.account?'ซื้อ '+label(row.detail.item):'ขาย '+label(row.detail.item)}</b><span>${row.detail.price?fmt(row.detail.price)+' ทอง · ':''}ค่าธรรมเนียม ${fmt(row.detail.fee)} ทอง</span><time>${new Date(row.created).toLocaleString('th-TH',{timeZone:'Asia/Bangkok'})}</time></li>`).join('')}</ul>`:empty('ยังไม่มีประวัติการซื้อขาย');
    return renderTrade();
  }

  function renderTrade(){
    const trade=state.trades[0];
    const intro=`<p>ให้เพื่อนเปิดหน้าตลาดในเมืองแล้วกรอกรหัสบัญชีของเพื่อน · รหัสของคุณ <code>${escape(state.account)}</code></p>`;
    if(!trade)return intro+`<form data-form="invite"><input name="peer" maxlength="16" pattern="[a-f0-9]{16}" required aria-label="รหัสบัญชีเพื่อน" placeholder="รหัสบัญชีเพื่อน"><button>ชวนแลกเปลี่ยน</button></form>`;
    const mine=trade.offers.find(o=>o.account===state.account);
    const other=trade.offers.find(o=>o.account!==state.account);
    const summary=(title,offer)=>`<section><h3>${title}</h3><b>${fmt(offer.gold)} ทอง</b><ul>${offer.items.map(item=>`<li>${label(item)}</li>`).join('')}</ul><small>${offer.final?'ยืนยันครั้งสุดท้ายแล้ว':offer.confirmed?'ยืนยันข้อเสนอแล้ว':'รอยืนยันข้อเสนอ'}</small></section>`;
    if(trade.status==='invited')return intro+`<p>${trade.b===state.account?'ได้รับคำเชิญจาก '+escape(trade.a):'รออีกฝ่ายตอบรับ'}</p>
      ${trade.b===state.account?controls('accept',trade.id,'รับคำเชิญ'):''}${controls('trade-cancel',trade.id,'ยกเลิกคำเชิญ')}`;
    const chosen=tradeDraft?.id===trade.id?tradeDraft.items:mine.items.map(i=>i.id);
    const gold=tradeDraft?.id===trade.id?tradeDraft.gold:mine.gold;
    return `<div class="market-offers">${summary('ข้อเสนอของคุณ',mine)}${summary('ข้อเสนอของอีกฝ่าย',other)}</div>
      <form data-form="offer" data-id="${trade.id}"><fieldset><legend>เลือกไอเท็มจากคลังได้สูงสุด 6 ชิ้น</legend>
      ${unlisted().map(item=>`<label><input type="checkbox" name="items" value="${item.id}"${chosen.includes(item.id)?' checked':''}> ${label(item)}</label>`).join('')}</fieldset>
      <input type="number" name="gold" min="0" max="${Math.min(state.gold,10000000)}" value="${escape(gold)}" required aria-label="ทองที่เสนอ">
      <button>บันทึกข้อเสนอ</button></form>
      <p>ตรวจข้อเสนอทั้งสองฝั่งก่อนยืนยัน ระบบหักค่าธรรมเนียม 5% จากทองที่ส่งโดยปัดเศษลง</p>
      <div class="market-actions">${controls('confirm',trade.id,'ยืนยันข้อเสนอ',Boolean(mine.confirmed))}
      ${controls('final',trade.id,'ยืนยันครั้งสุดท้าย',!mine.confirmed||!other.confirmed||Boolean(mine.final))}
      ${controls('trade-cancel',trade.id,'ยกเลิกการแลกเปลี่ยน')}</div>`;
  }

  function render(){
    if(!active)return;
    root.innerHTML=`<section class="panel char-panel player-market"><header class="char-head"><h2>ตลาดผู้เล่น</h2>
      <span>${state?fmt(state.gold)+' ทองในคลัง':''}</span>${controls('reload','','รีเฟรช')}${controls('close','','ปิด')}</header>
      ${linked?`<nav class="bag-tabs" aria-label="เมนูตลาด">${[['browse','ค้นหาของ'],['vault','คลังซื้อขาย'],['trade','แลกเปลี่ยน'],['history','ประวัติ']].map(([id,title])=>`<button type="button" data-tab="${id}" aria-pressed="${tab===id}">${title}</button>`).join('')}</nav>`:''}
      <p data-market-status role="status"${messageError?' class="market-error"':''}>${escape(message)}</p><div class="market-content">${marketContent()}</div></section>`;
    const form=root.querySelector('[data-form=search]');
    if(form)for(const name of ['slot','job','tier','sort'])if(filters[name])form.elements[name].value=filters[name];
  }

  const query=()=>'?'+new URLSearchParams({character,...filters});
  async function consume(result){
    if(!applyTransfer(run,result,save))return false;
    await api('/ack',{character,request:result.id});
    return true;
  }

  async function sync(){
    state=await api(query());
    linked=true;
    const journal=pendingMarketTransfer(store);
    if(journal){
      if(journal.account!==state.account)throw Error('กรุณาใช้บัญชีเดิมเพื่อกู้รายการย้ายคลังที่ค้าง');
      let result;
      try{result=await api('/transfer',journal.body);}
      catch(error){
        if(error.status===400)store.removeItem(JOURNAL);
        throw error;
      }
      if(await consume(result)){
        store.removeItem(JOURNAL);
      }else if(result.action==='withdraw-item'){
        store.removeItem(JOURNAL);
        notice('กระเป๋าเต็ม ไอเท็มรอรับอยู่ในคลัง');
      }
      state=await api(query());
    }
    for(const pending of state.pending){
      if(!await consume(pending)){notice('กระเป๋าเต็ม ไอเท็มที่ถอนจะรอจนกว่าจะมีช่องว่าง');break;}
    }
  }

  async function runAction(callback){
    if(busy||!active||!marketReady)return;
    busy=true;
    try{await callback();}
    catch(error){
      if(error.status===401){linked=false;state=null;}
      notice(error.message,true);
    }finally{busy=false;render();}
  }

  async function transfer(body){
    if(pendingMarketTransfer(store))throw Error('มีรายการย้ายคลังค้างอยู่ กรุณาลองใหม่');
    if(body.action==='withdraw-item'&&run.bag.length>=BAG_MAX)throw Error('กระเป๋าเต็ม');
    if(save()===false)throw Error('บันทึกเซฟไม่ได้ กรุณาเพิ่มพื้นที่เก็บข้อมูล');
    const request=crypto.randomUUID();
    store.setItem(JOURNAL,JSON.stringify({account:state.account,body:{...body,request,character}}));
    notice('กำลังย้ายคลัง…');
    await sync();
    if(!message.includes('กระเป๋าเต็ม'))notice('ย้ายคลังสำเร็จ');
  }

  async function sendTrade(action,id,fields={}){
    const trade=state.trades.find(t=>t.id===id);
    if(!trade)throw Error('รายการนี้สิ้นสุดแล้ว');
    const result=await api('/trade',{id,action,revision:trade.revision,...fields});
    notice(result.status==='done'?'แลกเปลี่ยนสำเร็จ':'บันทึกรายการแลกเปลี่ยนแล้ว');
    await sync();
  }

  function close(){
    if(busy||(marketReady&&pendingMarketTransfer(store))){
      notice('มีรายการย้ายคลังค้าง กดลองใหม่ก่อนปิด',true);return;
    }
    cleanup();onClose();
  }
  function cleanup(){
    active=false;clearInterval(timer);releaseLock?.();
    root.removeEventListener('click',onClick);
    root.removeEventListener('submit',onSubmit);
    root.removeEventListener('input',onInput);
  }

  function onClick(event){
    const button=event.target.closest('button');
    if(!button)return;
    if(button.dataset.tab){
      if(busy)return;
      tab=button.dataset.tab;notice('');render();runAction(sync);return;
    }
    const {action,id}=button.dataset;
    if(!action)return;
    if(action==='close'){close();return;}
    runAction(async()=>{
      if(action==='link'){
        const data=await api('/account');
        if(data.recovery){try{localStorage.setItem('tilmo-topup-recovery:'+data.account,data.recovery);}catch{}}
        await sync();notice('เชื่อมบัญชีแล้ว');return;
      }
      if(action==='reload'){await sync();return;}
      if(action==='withdraw-item'){await transfer({action,item:id});return;}
      if(action==='buy'||action==='cancel'){
        const row=state.listings.find(l=>l.id===id);
        if(action==='buy'&&(!row||!confirm(`ซื้อ ${itemName(row.item)} ราคา ${fmt(row.price)} ทอง?`)))return;
        await api('/'+action,{id});notice(action==='buy'?'ซื้อแล้ว · รับไอเท็มได้ในคลัง':'ยกเลิกขายแล้ว');await sync();return;
      }
      if(action==='final'&&!confirm('ยืนยันการแลกเปลี่ยนครั้งสุดท้าย?'))return;
      await sendTrade(action==='trade-cancel'?'cancel':action,id);
    });
  }
  function onSubmit(event){
    const form=event.target.closest('form[data-form]');
    if(!form)return;
    event.preventDefault();
    const {form:action,id}=form.dataset,data=new FormData(form);
    runAction(async()=>{
      if(action==='search'){filters=Object.fromEntries(data);await sync();return;}
      if(action==='invite'){await api('/invite',{peer:data.get('peer').trim().toLowerCase()});notice('ส่งคำเชิญแล้ว');await sync();return;}
      if(action==='offer'){
        await sendTrade('offer',id,{items:data.getAll('items'),gold:Number(data.get('gold'))});tradeDraft=null;return;
      }
      if(action==='list'){
        await api('/list',{item:data.get('item'),price:Number(data.get('price'))});notice('ตั้งขายแล้ว');await sync();return;
      }
      if(action==='deposit-item'){
        const item=localItems().find(i=>i.id===Number(data.get('item')));
        if(!item)throw Error('ไอเท็มในกระเป๋าไม่พร้อมฝาก');
        await transfer({action,item,level:run.level,stage:Math.max(run.stage,run.cleared.normal)});return;
      }
      const gold=Number(data.get('gold'));
      if(action==='deposit-gold'&&gold>run.gold)throw Error('ทองในกระเป๋าไม่เพียงพอ');
      await transfer({action,gold,...(action==='deposit-gold'?{balance:run.gold}:{})});
    });
  }
  function onInput(event){
    const form=event.target.closest('[data-form=offer]');
    if(form){
      const data=new FormData(form);
      tradeDraft={id:form.dataset.id,gold:data.get('gold'),items:data.getAll('items')};
    }
  }
  root.addEventListener('click',onClick);
  root.addEventListener('submit',onSubmit);
  root.addEventListener('input',onInput);
  const timer=setInterval(async()=>{
    if(!active||!marketReady||busy||polling||!linked||document.hidden)return;
    polling=true;
    try{
      const current=JSON.stringify(state?.trades),next=await api(query());
      if(!active||busy)return;
      if(current!==JSON.stringify(next.trades)){
        if(tab!=='trade'&&!state?.trades?.length&&next.trades.length)notice('มีคำเชิญแลกเปลี่ยน · เปิดแท็บแลกเปลี่ยน');
        state=next;
        if(tab==='trade')render();
      }
    }catch(error){if(active)notice(error.message,true);}
    finally{polling=false;}
  },5000);
  render();
  if(navigator.locks){
    navigator.locks.request('tilmo-market:'+character,{ifAvailable:true},lock=>{
      if(!active)return;
      if(!lock){notice('ตลาดของตัวละครนี้เปิดอยู่ในอีกแท็บ',true);return;}
      marketReady=true;runAction(sync);
      return new Promise(resolve=>{releaseLock=resolve;});
    }).catch(()=>notice('เปิดตลาดไม่ได้ กรุณาลองใหม่',true));
  }else runAction(sync);
  return {close,cleanup};
}
