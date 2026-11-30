import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import path from 'node:path';import http from 'node:http';
import {FeedbackStore,feedbackRoutes,cleanFeedback,MESSAGE_MAX} from '../server/feedback.mjs';

test('feedback input is cleaned, bounded and needs a real message',()=>{
 assert.equal(cleanFeedback({message:'  '}),null);
 const f=cleanFeedback({kind:'nope',message:'x'.repeat(5000),contact:'line: abc\u0000',context:{name:'A'.repeat(40),level:'9999',stage:-4,area:'hack',device:'fridge',save:{gold:1e9}}});
 assert.equal(f.kind,'other');assert.equal(f.message.length,MESSAGE_MAX);assert.equal(f.contact,'line: abc');
 assert.deepEqual(Object.keys(f.context).sort(),['area','device','hard','job','level','name','stage','version']);
 assert.equal(f.context.name.length,16);assert.equal(f.context.level,999);assert.equal(f.context.stage,0);assert.equal(f.context.area,'menu');assert.equal(f.context.device,'desktop');
});

test('players can send, only admins can read, and the public summary has counts but no text',async()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'tilmo-fb-'));let admin=false;
 const store=new FeedbackStore(path.join(dir,'feedback.json')),routes=feedbackRoutes(store,{isAdmin:()=>admin});
 const server=http.createServer(async(req,res)=>{if(!await routes(req,res)){res.writeHead(404);res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=`http://127.0.0.1:${server.address().port}`,post=(p,b,h={})=>fetch(base+p,{method:'POST',headers:{'Content-Type':'application/json',...h},body:JSON.stringify(b)});
 try{
  let r=await post('/api/topup/feedback',{kind:'balance',message:'ด่าน 1-5 ยากไป',contact:'line:me',visitor:'visitor-abc-123',context:{job:'mage',level:12,stage:5,device:'mobile'}});
  assert.equal(r.status,200);const {id}=await r.json();assert.match(id,/^FB-[A-F0-9]{8}$/);
  assert.equal((await post('/api/topup/feedback',{message:'x'},{Origin:'https://evil.example'})).status,403);
  assert.equal((await post('/api/topup/feedback',{message:'a'})).status,400);
  const sum=await (await fetch(base+'/api/topup/feedback/summary')).json();
  assert.equal(sum.total,1);assert.equal(sum.new,1);assert.equal(sum.kinds.balance,1);assert.ok(!JSON.stringify(sum).includes('ด่าน 1-5')&&!JSON.stringify(sum).includes('line:me'));
  assert.equal((await fetch(base+'/api/topup/admin/feedback')).status,401);
  admin=true;const list=await (await fetch(base+'/api/topup/admin/feedback')).json();
  assert.equal(list.items[0].message,'ด่าน 1-5 ยากไป');assert.equal(list.items[0].context.stage,5);assert.ok(!JSON.stringify(list).includes('visitor-abc-123'));
  r=await post('/api/topup/admin/feedback/'+id,{status:'planned',note:'ลดเลือดบอส'});assert.equal((await r.json()).item.status,'planned');
  assert.equal(new FeedbackStore(path.join(dir,'feedback.json')).summary().new,0);
  // One browser may send 3 messages per 10 minutes.
  for(let i=0;i<2;i++)assert.equal((await post('/api/topup/feedback',{message:'ข้อความ '+i,visitor:'visitor-abc-123'})).status,200);
  assert.equal((await post('/api/topup/feedback',{message:'อีกข้อความ',visitor:'visitor-abc-123'})).status,429);
 }finally{server.close();rmSync(dir,{recursive:true,force:true});}
});
