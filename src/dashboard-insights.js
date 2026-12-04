const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('th-TH').format(n||0);
const stage=r=>(r.hard?'ยาก · ':'')+Math.ceil(r.stage/10)+'-'+((r.stage-1)%10+1);
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
export function renderInsights(data){
 const a=data.insights;if(!a)return;
 const observed=a.trackedBrowsers>0;
 $('insightBadge').textContent=!observed?'เริ่มเก็บเหตุการณ์ใหม่':a.paused<10?'ข้อมูลยังน้อย':'สัญญาณจากการเล่น';
 $('insightTracked').textContent=fmt(a.trackedBrowsers);$('insightPaused').textContent=fmt(a.paused);$('insightErrors').textContent=fmt(a.errorBrowsers||0);
 const d1=a.retention.d1;$('insightReturn').textContent=d1.rate===null?'รอข้อมูล':d1.rate+'%';$('insightReturnMeta').textContent=d1.eligible?`${fmt(d1.returned)} / ${fmt(d1.eligible)} เบราว์เซอร์ที่วัดได้`:'ยังไม่มีรุ่นผู้เล่นที่ผ่านวันถัดไปครบแล้ว';
 $('insightSummary').textContent=!observed?'ข้อมูลเดิมบอกได้ว่าพบผู้เล่นครั้งสุดท้ายที่ด่านไหน แต่ยังไม่บอกว่าแพ้หรือเจอปัญหาอะไรก่อนออก เริ่มเก็บเหตุการณ์ละเอียดตั้งแต่อัปเดตนี้':!a.paused?`ติดตามแล้ว ${fmt(a.trackedBrowsers)} เบราว์เซอร์ ยังไม่มีช่วงพักที่นานถึง 30 นาที จึงยังไม่สรุปเหตุผลที่หยุดเล่น`:`พบ ${fmt(a.paused)} จาก ${fmt(a.trackedBrowsers)} เบราว์เซอร์ที่ไม่มีเหตุการณ์ใหม่อย่างน้อย 30 นาที ตรวจสัญญาณด้านล่างก่อนปรับเกม`;
 $('insightCoverage').textContent=a.since?'เหตุการณ์ละเอียดเริ่ม '+new Date(a.since).toLocaleString('th-TH',{timeZone:'Asia/Bangkok'}):'เหตุการณ์ละเอียดจะเริ่มเมื่อมีผู้เล่นเปิดเกมเวอร์ชันใหม่';
 const flags=$('insightFlags');flags.replaceChildren();
 for(const[key,title,note]of[['repeatedLoss','แพ้ด่านเดิมซ้ำ','อย่างน้อย 3 ครั้งใกล้เวลาที่พัก'],['early','พักในช่วงเริ่มเล่น','เล่นที่สังเกตได้น้อยกว่า 3 นาที ยังไม่ผ่านด่าน'],['unusedSkills','แต้มสกิลค้าง','เหลืออย่างน้อย 5 แต้มก่อนพัก'],['stalled','ฟาร์มแล้วไม่คืบหน้า','ต่อสู้ 10 นาที ไม่ผ่านด่านหรือเพิ่มเลเวล'],['errors','มีข้อผิดพลาดก่อนพัก','พบข้อผิดพลาดใกล้ช่วงท้ายของการเล่น']]){
  const card=el('article',undefined,'insight-flag');card.append(el('b',observed?fmt(a.flags[key]):'—'),el('h4',title),el('small',note));if(a.flags[key])card.classList.add('has-signal');flags.append(card);
 }
 $('insightSampleNote').textContent=a.sampleNote+' · คนเดียวอาจมีหลายสัญญาณ · การพัก 30 นาทีไม่ใช่หลักฐานว่าเลิกเล่นถาวร';
 const journey=$('insightJourney');journey.replaceChildren();for(const[key,title]of[['visit','เปิดเว็บ · หลังอัปเดต'],['started','เข้าสู่เกม'],['shop','เปิดร้าน / ซื้อของ'],['skills','เปิด / อัปสกิล'],['learned','ลงแต้มสกิล'],['cleared','ผ่านด่าน']]){
  const row=el('div',undefined,'journey-row'),header=el('div'),bar=el('div',undefined,'journey-track'),fill=el('i');header.append(el('span',title),el('b',fmt(key==='visit'?a.funnel.visit:a.reached[key])));fill.style.width=(Math.max(a.funnel.visit,a.reached.started)?(key==='visit'?a.funnel.visit:a.reached[key])/Math.max(a.funnel.visit,a.reached.started)*100:0)+'%';bar.append(fill);row.append(header,bar);journey.append(row);
 }
 const table=$('insightStages');table.replaceChildren();for(const r of a.stages){const row=el('tr');for(const value of [stage(r),fmt(r.failures),fmt(r.clears),fmt(r.paused)])row.append(el('td',value));table.append(row);}if(!a.stages.length){const row=el('tr'),cell=el('td','ยังไม่มีเหตุการณ์แพ้ / ผ่าน / พักจากข้อมูลชุดใหม่');cell.colSpan=4;row.append(cell);table.append(row);}
 const legacy=$('insightLegacy');legacy.replaceChildren();const age=Math.max(0,(data.at-data.since)/3600000);
 legacy.append(el('p',`ข้อมูลเดิมเก็บมา ${age.toFixed(1)} ชั่วโมง · พบล่าสุด ${fmt(a.legacy.count)} รายการชื่อ+อาชีพที่ตอนนี้ออฟไลน์ ในนี้ ${fmt(a.legacy.earlyWorld)} รายการพบล่าสุดในโลกแรก`));
 const list=el('div',undefined,'legacy-stages');for(const r of a.legacy.stages)list.append(el('span',`${stage(r)} · ${fmt(r.count)} รายการ`));legacy.append(list,el('small','ข้อมูลเดิมจับคู่ชื่อ+อาชีพเดียวกัน จึงอาจรวมคนที่ใช้ชื่อซ้ำ เป็นด่านที่พบครั้งสุดท้าย ไม่ใช่หลักฐานว่าเลิกเล่น และไม่ใช้คำนวณจำนวนผู้เล่นที่เลิก'));
 const actions=$('insightActions');actions.replaceChildren();for(const [i,r]of a.recommendations.entries()){const card=el('article',undefined,'insight-action');card.append(el('span',String(i+1),'action-number'),el('h4',r.title),el('p',r.evidence),el('small',r.action));actions.append(card);}if(!a.recommendations.length){const card=el('article',undefined,'insight-action empty');card.append(el('h4','ยังไม่ควรฟันธงสาเหตุ'),el('p','รอเหตุการณ์การเล่นและช่วงพักที่วัดได้ก่อน ระบบจะจัดลำดับสิ่งที่ควรตรวจเมื่อมีหลักฐาน'));actions.append(card);}
}
