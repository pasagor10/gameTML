// Player messages to the dev team ("ติดต่อทีมพัฒนา"). Stored privately in a JSON file next to the
// metrics file; only admins (same login as the top-up review page) can read the text. The public
// dashboard gets counts only. Routes live under /api/topup because nginx already forwards that path
// (and the admin cookie is scoped to it).
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {createHash,randomBytes} from 'node:crypto';

export const FEEDBACK_KINDS={bug:'แจ้งปัญหา / บั๊ก',idea:'อยากให้เพิ่ม',balance:'ปรับความยาก / สมดุล',ui:'หน้าจอ / ใช้งานยาก',other:'อื่น ๆ'};
export const FEEDBACK_STATUS=['new','seen','planned','done'];
export const MESSAGE_MAX=1000,CONTACT_MAX=80,KEEP=2000;
const DAY=86400000;
const hash=v=>createHash('sha256').update(String(v)).digest('hex');
const clip=(v,n)=>String(v??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').trim().slice(0,n);
const num=(v,lo,hi)=>{v=Number(v);return Number.isFinite(v)?Math.max(lo,Math.min(hi,Math.round(v))):0;};
export function feedbackPath(env=process.env){return env.FEEDBACK_PATH||(env.METRICS_PATH?join(dirname(env.METRICS_PATH),'feedback.json'):'data/feedback.json');}

export function cleanFeedback(input={}){
 const kind=Object.hasOwn(FEEDBACK_KINDS,input.kind)?input.kind:'other',message=clip(input.message,MESSAGE_MAX);
 if(message.length<3)return null;
 const c=input.context&&typeof input.context==='object'?input.context:{};
 return {kind,message,contact:clip(input.contact,CONTACT_MAX),context:{
  name:clip(c.name,16),job:clip(c.job,10),level:num(c.level,0,999),stage:num(c.stage,0,300),hard:!!c.hard,
  area:['battle','town','menu','lobby'].includes(c.area)?c.area:'menu',device:['mobile','tablet','desktop'].includes(c.device)?c.device:'desktop',
  version:clip(c.version,40)}};
}

export class FeedbackStore{
 constructor(file){this.file=file;}
 read(){try{const d=JSON.parse(readFileSync(this.file,'utf8'));return Array.isArray(d.items)?d:{items:[]};}catch(e){if(e.code==='ENOENT')return {items:[]};throw e;}}
 write(data){mkdirSync(dirname(this.file),{recursive:true});writeFileSync(this.file+'.tmp',JSON.stringify(data));renameSync(this.file+'.tmp',this.file);}
 add(entry,visitor,now=Date.now()){
  const data=this.read(),id='FB-'+randomBytes(4).toString('hex').toUpperCase();
  data.items.unshift({id,at:now,status:'new',note:'',visitor:visitor?hash('fb:'+visitor).slice(0,16):'',...entry});
  if(data.items.length>KEEP)data.items.length=KEEP;this.write(data);return id;
 }
 list({status='all',limit=300}={}){return this.read().items.filter(i=>status==='all'||i.status===status).slice(0,limit);}
 update(id,{status,note}){const data=this.read(),item=data.items.find(i=>i.id===id);if(!item)return null;
  if(FEEDBACK_STATUS.includes(status))item.status=status;if(note!==undefined)item.note=clip(note,300);item.updated=Date.now();this.write(data);return item;}
 // Public, text-free summary for the dashboard.
 summary(now=Date.now()){const items=this.read().items,kinds=Object.fromEntries(Object.keys(FEEDBACK_KINDS).map(k=>[k,0]));let fresh=0,week=0;
  for(const i of items){if(i.status==='new')fresh++;if(now-i.at<7*DAY){week++;kinds[i.kind]=(kinds[i.kind]||0)+1;}}
  return {total:items.length,new:fresh,week,kinds,labels:FEEDBACK_KINDS};}
}

// isAdmin(req) -> boolean, supplied by the top-up module so both pages share one login.
export function feedbackRoutes(store,{isAdmin=()=>false}={}){
 const byIp=new Map(),byVisitor=new Map();
 const allow=(map,key,max,windowMs,now)=>{const list=(map.get(key)||[]).filter(t=>now-t<windowMs);if(list.length>=max){map.set(key,list);return false;}list.push(now);map.set(key,list);if(map.size>5000)map.clear();return true;};
 return async(req,res)=>{
  const url=new URL(req.url,'http://localhost'),p=url.pathname;
  if(p!=='/api/topup/feedback'&&p!=='/api/topup/feedback/summary'&&!p.startsWith('/api/topup/admin/feedback'))return false;
  res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json; charset=utf-8');
  const reply=(code,body)=>{res.writeHead(code);res.end(JSON.stringify(body));return true;};
  const body=async()=>{let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>6000)throw Object.assign(Error('ข้อความยาวเกินไป'),{code:413});chunks.push(chunk);}return JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}');};
  const sameOrigin=!req.headers.origin||req.headers.origin===`https://${req.headers.host}`||req.headers.origin===`http://${req.headers.host}`;
  try{
   if(p==='/api/topup/feedback/summary'&&req.method==='GET')return reply(200,store.summary());
   if(p==='/api/topup/feedback'){
    if(req.method!=='POST')return reply(405,{error:'method'});if(!sameOrigin)return reply(403,{error:'origin'});
    const input=await body(),entry=cleanFeedback(input),now=Date.now();if(!entry)return reply(400,{error:'กรุณาพิมพ์รายละเอียดอย่างน้อย 3 ตัวอักษร'});
    const ip=String(req.headers['x-real-ip']||req.socket.remoteAddress||''),visitor=/^[-\w]{8,80}$/.test(input.visitor||'')?input.visitor:'';
    if(!allow(byIp,ip,8,3600000,now)||(visitor&&!allow(byVisitor,visitor,3,600000,now)))return reply(429,{error:'ส่งถี่เกินไป ลองใหม่อีกสักครู่'});
    return reply(200,{ok:true,id:store.add(entry,visitor,now)});
   }
   if(!isAdmin(req))return reply(401,{error:'กรุณาเข้าสู่ระบบแอดมิน'});
   if(p==='/api/topup/admin/feedback'&&req.method==='GET')return reply(200,{items:store.list({status:url.searchParams.get('status')||'all'}),labels:FEEDBACK_KINDS,summary:store.summary()});
   const m=p.match(/^\/api\/topup\/admin\/feedback\/(FB-[A-F0-9]{8})$/);
   if(m&&req.method==='POST'){if(!sameOrigin)return reply(403,{error:'origin'});const item=store.update(m[1],await body());return item?reply(200,{item}):reply(404,{error:'ไม่พบข้อความ'});}
   return reply(404,{error:'notfound'});
  }catch(e){return reply(e.code===413?413:400,{error:e.code===413?e.message:'ข้อมูลไม่ถูกต้อง'});}
 };
}
