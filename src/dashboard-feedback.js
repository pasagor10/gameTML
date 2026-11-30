// Dashboard card: counts of player messages by kind (text stays in the admin inbox).
const box=document.getElementById('feedbackCounts');
async function load(){try{const r=await fetch('/api/topup/feedback/summary',{cache:'no-store'});if(!r.ok)throw Error();const v=await r.json();box.replaceChildren();
 const add=(n,label,strong)=>{const a=document.createElement('article');if(strong)a.className='strong';const b=document.createElement('b'),s=document.createElement('span');b.textContent=n;s.textContent=label;a.append(b,s);box.append(a);};
 add(v.new,'ยังไม่อ่าน',true);add(v.week,'ข้อความ 7 วันล่าสุด');add(v.total,'ทั้งหมด');for(const [k,label] of Object.entries(v.labels))add(v.kinds[k]||0,label);
}catch{box.textContent='ยังโหลดจำนวนข้อความไม่ได้';}}
load();setInterval(load,60000);
