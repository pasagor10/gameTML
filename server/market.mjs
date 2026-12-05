import {ELEMENTS,normalizeElement} from '../src/elements.js';
import {randomUUID} from 'node:crypto';
import {CRIT_CAP, MAX_PLUS, SLOTS, itemName} from '../src/loot.js';
import {REQ_LEVEL, WEAPON_NAMES} from '../src/weapons.js';
import {LAST_STAGE} from '../src/model.js';

const DAY=86400000, PRICE_MAX=10_000_000, GOLD_MAX=1_000_000_000;
const ITEM_LIMIT=100, DEPOSIT_LIMIT=50, DEPOSIT_GOLD_LIMIT=100_000;
const ACTIVE_TRADE=15*60000;
const validId=value=>typeof value==='string'&&/^[-\w]{1,80}$/.test(value);
const integer=(value,min,max)=>Number.isSafeInteger(value)&&value>=min&&value<=max;
const readJSON=value=>JSON.parse(value);
const requireRule=(condition,message)=>{if(!condition)throw new MarketError(message);};
class MarketError extends Error {}

function normalizeItem(item,level,stage){
  requireRule(item&&SLOTS.includes(item.kind)&&integer(item.tier,0,REQ_LEVEL.length-1)&&integer(item.plus??0,0,MAX_PLUS)
    &&(item.raid===undefined||typeof item.raid==='boolean')&&Number.isFinite(item.crit??0)&&(item.crit??0)>=0&&(item.crit??0)<=CRIT_CAP,
  'อุปกรณ์นี้ฝากเข้าคลังไม่ได้');
  const job=item.kind==='weapon'?item.job:null;
  requireRule(item.kind!=='weapon'||(typeof job==='string'&&job!=='novice'&&Object.hasOwn(WEAPON_NAMES,job)),'อาชีพของอาวุธไม่ถูกต้อง');
  // A hero may find gear before reaching its equip level, including at the shop and world boss.
  requireRule(REQ_LEVEL[item.tier]<=Math.max(level+15,10+stage), 'ระดับอุปกรณ์สูงเกินความคืบหน้าของตัวละคร');
  requireRule(item.element===undefined||(item.kind==='weapon'&&typeof item.element==='string'&&Object.hasOwn(ELEMENTS,item.element)),'ธาตุอาวุธไม่ถูกต้อง');
  const element=normalizeElement(item.element);
  return {kind:item.kind,tier:item.tier,job,plus:item.plus??0,crit:item.crit??0,...(item.raid?{raid:true}:{}),...(element!=='neutral'?{element}:{})};
}
function unpack(row){
  if(!row)return null;
  const {search_name,...item}=readJSON(row.payload);
  return {id:row.id,...item};
}

export class MarketStore {
  constructor(db,clock=Date.now){
    this.db=db;this.clock=clock;
    db.exec(`
      PRAGMA busy_timeout=3000;
      CREATE TABLE IF NOT EXISTS vault_gold(account TEXT PRIMARY KEY REFERENCES accounts(id), gold INTEGER NOT NULL CHECK(gold>=0));
      CREATE TABLE IF NOT EXISTS vault_items(id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id), payload TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS vault_items_owner ON vault_items(account);
      CREATE TABLE IF NOT EXISTS market_listings(id TEXT PRIMARY KEY, item TEXT NOT NULL UNIQUE REFERENCES vault_items(id), seller TEXT NOT NULL REFERENCES accounts(id), price INTEGER NOT NULL CHECK(price>0), created INTEGER NOT NULL, expires INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS market_listings_expiry ON market_listings(expires);
      CREATE INDEX IF NOT EXISTS market_listings_seller ON market_listings(seller);
      CREATE TABLE IF NOT EXISTS market_transfers(account TEXT NOT NULL REFERENCES accounts(id), request TEXT NOT NULL, character TEXT NOT NULL, action TEXT NOT NULL, source TEXT, input TEXT NOT NULL, result TEXT NOT NULL, created INTEGER NOT NULL, acknowledged INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(account,request));
      CREATE UNIQUE INDEX IF NOT EXISTS market_source_once ON market_transfers(account,character,source) WHERE source IS NOT NULL;
      CREATE INDEX IF NOT EXISTS market_transfers_pending ON market_transfers(account,character,acknowledged);
      CREATE TABLE IF NOT EXISTS market_trades(id TEXT PRIMARY KEY, a TEXT NOT NULL REFERENCES accounts(id), b TEXT NOT NULL REFERENCES accounts(id), status TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0, expires INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS market_trades_a ON market_trades(a,status);
      CREATE INDEX IF NOT EXISTS market_trades_b ON market_trades(b,status);
      CREATE TABLE IF NOT EXISTS market_offers(trade TEXT NOT NULL REFERENCES market_trades(id), account TEXT NOT NULL REFERENCES accounts(id), items TEXT NOT NULL DEFAULT '[]', gold INTEGER NOT NULL DEFAULT 0, confirmed INTEGER NOT NULL DEFAULT 0, final INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(trade,account));
      CREATE TABLE IF NOT EXISTS trade_log(id INTEGER PRIMARY KEY, action TEXT NOT NULL, a TEXT NOT NULL REFERENCES accounts(id), b TEXT REFERENCES accounts(id), detail TEXT NOT NULL, created INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS trade_log_a ON trade_log(a,id);
      CREATE INDEX IF NOT EXISTS trade_log_b ON trade_log(b,id);
    `);
  }

  run(sql,...args){return this.db.prepare(sql).run(...args);}
  get(sql,...args){return this.db.prepare(sql).get(...args);}
  all(sql,...args){return this.db.prepare(sql).all(...args);}
  transaction(callback){
    this.db.exec('BEGIN IMMEDIATE');
    try{
      const value=callback();this.db.exec('COMMIT');return value;
    }catch(error){this.db.exec('ROLLBACK');throw error;}
  }

  log(action,a,b,detail){
    this.run('INSERT INTO trade_log(action,a,b,detail,created) VALUES(?,?,?,?,?)',action,a,b,JSON.stringify(detail),this.clock());
  }

  prune(){
    const now=this.clock();
    for(const listing of this.all('SELECT * FROM market_listings WHERE expires<=?',now)){
      this.run('DELETE FROM market_listings WHERE id=?',listing.id);
      this.log('expire',listing.seller,null,{listing:listing.id,item:listing.item});
    }
    this.run("UPDATE market_trades SET status='expired' WHERE expires<=? AND status IN ('invited','open')",now);
  }

  gold(account){return this.get('SELECT gold FROM vault_gold WHERE account=?',account)?.gold??0;}
  addGold(account,amount){
    const next=this.gold(account)+amount;
    requireRule(integer(next,0,GOLD_MAX),'ทองในคลังไม่เพียงพอหรือเกินเพดาน');
    this.run('INSERT INTO vault_gold(account,gold) VALUES(?,?) ON CONFLICT(account) DO UPDATE SET gold=excluded.gold',account,next);
  }

  checkRoom(account,quantity=1){
    const count=this.get('SELECT count(*) n FROM vault_items WHERE account=?',account).n;
    requireRule(count+quantity<=ITEM_LIMIT,'คลังอุปกรณ์เต็ม');
  }

  availableItem(account,id){
    const found=this.get(`
      SELECT id,payload FROM vault_items v
      WHERE v.id=? AND v.account=? AND NOT EXISTS(SELECT 1 FROM market_listings l WHERE l.item=v.id)
    `,id,account);
    requireRule(found,'ไอเท็มไม่อยู่ในคลังหรือกำลังตั้งขาย');
    return unpack(found);
  }

  transfer(account,body){
    const {character,request,action}=body;
    requireRule(validId(character)&&validId(request)&&['deposit-item','deposit-gold','withdraw-item','withdraw-gold'].includes(action),'คำขอย้ายคลังไม่ถูกต้อง');
    const input=JSON.stringify(body);
    return this.transaction(()=>{
      this.prune();
      const old=this.get('SELECT input,result FROM market_transfers WHERE account=? AND request=?',account,request);
      if(old){
        requireRule(old.input===input,'รหัสคำขอถูกใช้กับรายการอื่นแล้ว');
        return readJSON(old.result);
      }
      const now=this.clock(),result={id:request,action};
      let source=null;
      if(action.startsWith('deposit')){
        const deposits=this.get(`SELECT count(*) n, COALESCE(SUM(json_extract(result,'$.gold')),0) gold
          FROM market_transfers WHERE account=? AND action LIKE 'deposit-%' AND created>?`,account,now-DAY);
        requireRule(deposits.n<DEPOSIT_LIMIT,'ถึงขีดจำกัดการฝากต่อวันแล้ว');
        if(action==='deposit-item'){
          requireRule(integer(body.level,1,150)&&integer(body.stage,1,LAST_STAGE)&&integer(body.item?.id,1,Number.MAX_SAFE_INTEGER),'ข้อมูลตัวละครหรืออุปกรณ์ไม่ถูกต้อง');
          source=String(body.item.id);
          requireRule(!this.get('SELECT 1 FROM market_transfers WHERE account=? AND character=? AND source=?',account,character,source),'อุปกรณ์ชิ้นนี้เคยฝากไปแล้ว');
          this.checkRoom(account);
          const item=normalizeItem(body.item,body.level,body.stage),id=randomUUID();
          this.run('INSERT INTO vault_items VALUES(?,?,?)',id,account,JSON.stringify({...item,search_name:itemName(item).toLowerCase()}));
          result.sourceId=body.item.id;result.item={id,...item};
        }else{
          requireRule(integer(body.gold,1,DEPOSIT_GOLD_LIMIT)&&integer(body.balance,0,GOLD_MAX),'จำนวนทองไม่ถูกต้อง');
          requireRule(deposits.gold+body.gold<=DEPOSIT_GOLD_LIMIT,'เกินขีดจำกัดการฝากทองต่อวัน');
          const paid=this.get('SELECT COALESCE(SUM(gold),0) gold FROM exchanges WHERE account=? AND character=?',account,character).gold;
          requireRule(body.gold<=Math.max(0,body.balance-paid),'ทองที่ซื้อด้วยเพชรเข้าคลังซื้อขายไม่ได้');
          this.addGold(account,body.gold);result.gold=body.gold;
        }
      }else if(action==='withdraw-item'){
        requireRule(validId(body.item),'ข้อมูลไอเท็มไม่ถูกต้อง');
        result.item=this.availableItem(account,body.item);
        this.run('DELETE FROM vault_items WHERE id=?',body.item);
      }else{
        requireRule(integer(body.gold,1,PRICE_MAX),'จำนวนทองไม่ถูกต้อง');
        this.addGold(account,-body.gold);result.gold=body.gold;
      }
      this.run('INSERT INTO market_transfers(account,request,character,action,source,input,result,created) VALUES(?,?,?,?,?,?,?,?)',account,request,character,action,source,input,JSON.stringify(result),now);
      this.log(action,account,null,{character,...result});
      return result;
    });
  }

  acknowledge(account,character,request){
    requireRule(validId(character)&&validId(request),'รหัสรายการไม่ถูกต้อง');
    this.run('UPDATE market_transfers SET acknowledged=1 WHERE account=? AND character=? AND request=?',account,character,request);
  }

  list(account,{item,price}){
    requireRule(validId(item)&&integer(price,1,PRICE_MAX),'ราคาขายไม่ถูกต้อง');
    return this.transaction(()=>{
      this.prune();this.availableItem(account,item);
      requireRule(this.get('SELECT count(*) n FROM market_listings WHERE seller=?',account).n<20,'ตั้งขายได้สูงสุด 20 รายการ');
      const id=randomUUID(),now=this.clock();
      this.run('INSERT INTO market_listings VALUES(?,?,?,?,?,?)',id,item,account,price,now,now+DAY*3);
      this.log('list',account,null,{id,item,price});
      return {id};
    });
  }

  cancel(account,{id}){
    requireRule(validId(id),'รหัสรายการไม่ถูกต้อง');
    return this.transaction(()=>{
      this.prune();
      const listing=this.get('SELECT item FROM market_listings WHERE id=? AND seller=?',id,account);
      requireRule(listing,'ไม่พบรายการขายของคุณ');
      this.run('DELETE FROM market_listings WHERE id=?',id);
      this.log('cancel',account,null,{id,item:listing.item});
    });
  }

  buy(account,{id}){
    requireRule(validId(id),'รหัสรายการไม่ถูกต้อง');
    return this.transaction(()=>{
      this.prune();
      const listing=this.get(`SELECT l.*,v.payload FROM market_listings l JOIN vault_items v ON v.id=l.item
        WHERE l.id=? AND v.account=l.seller`,id);
      requireRule(listing&&listing.seller!==account,'รายการนี้ซื้อไม่ได้หรือถูกซื้อแล้ว');
      this.checkRoom(account);
      const fee=Math.floor(listing.price*5/100);
      this.addGold(account,-listing.price);
      this.addGold(listing.seller,listing.price-fee);
      this.run('DELETE FROM market_listings WHERE id=?',id);
      this.run('UPDATE vault_items SET account=? WHERE id=?',account,listing.item);
      this.log('buy',account,listing.seller,{id,item:unpack({id:listing.item,payload:listing.payload}),price:listing.price,fee});
      return {fee};
    });
  }

  browse(filters){
    const where=[],args=[];
    if(SLOTS.includes(filters.slot)){where.push("json_extract(v.payload,'$.kind')=?");args.push(filters.slot);}
    if(typeof filters.job==='string'&&Object.hasOwn(WEAPON_NAMES,filters.job)){where.push("json_extract(v.payload,'$.job')=?");args.push(filters.job);}
    if(integer(filters.tier,0,REQ_LEVEL.length-1)){where.push("json_extract(v.payload,'$.tier')=?");args.push(filters.tier);}
    if(typeof filters.element==='string'&&Object.hasOwn(ELEMENTS,filters.element)){
      where.push("json_extract(v.payload,'$.kind')='weapon' AND coalesce(json_extract(v.payload,'$.element'),'neutral')=?");
      args.push(filters.element);
    }
    if(integer(filters.max,1,PRICE_MAX)){where.push('l.price<=?');args.push(filters.max);}
    const order=filters.sort==='price'?'l.price,l.created DESC':'l.created DESC,l.id';
    const query=typeof filters.q==='string'?filters.q.trim().slice(0,40).toLowerCase():'';
    if(query){where.push("instr(json_extract(v.payload,'$.search_name'),?)>0");args.push(query);}
    return this.all(`SELECT l.id,l.seller,l.price,l.expires,v.id item,v.payload
      FROM market_listings l JOIN vault_items v ON v.id=l.item
      ${where.length?'WHERE '+where.join(' AND '):''} ORDER BY ${order} LIMIT 50`,...args)
      .map(({item,payload,...row})=>({...row,item:unpack({id:item,payload})}));
  }

  view(account,character,filters={}){
    return this.transaction(()=>{
      this.prune();
      return {account,gold:this.gold(account),listings:this.browse(filters),
        own:this.all('SELECT id,item,price,expires FROM market_listings WHERE seller=? ORDER BY created DESC',account),
        vault:this.all('SELECT id,payload FROM vault_items WHERE account=?',account).map(unpack),
        pending:this.all('SELECT result FROM market_transfers WHERE account=? AND character=? AND acknowledged=0 ORDER BY created,request',account,character).map(row=>readJSON(row.result)),
        history:this.all(`SELECT action,a,b,detail,created FROM trade_log
          WHERE (a=? OR b=?) AND action IN ('buy','trade') ORDER BY id DESC LIMIT 50`,account,account).map(row=>({...row,detail:readJSON(row.detail)})),
        trades:this.trades(account)};
    });
  }

  trades(account){
    const rows=this.all(`SELECT * FROM market_trades WHERE (a=? OR b=?) AND status IN ('invited','open')
      ORDER BY expires DESC LIMIT 10`,account,account);
    return rows.map(row=>({...row,offers:this.all('SELECT * FROM market_offers WHERE trade=?',row.id)
      .map(o=>({...o,items:readJSON(o.items).map(id=>{
        const item=this.get('SELECT id,payload FROM vault_items WHERE id=? AND account=?',id,o.account);
        return unpack(item)??{id,missing:true};
      })}))}));
  }

  invite(account,peer){
    requireRule(typeof peer==='string'&&/^[a-f0-9]{16}$/.test(peer)&&peer!==account,'รหัสผู้เล่นไม่ถูกต้อง');
    return this.transaction(()=>{
      this.prune();
      requireRule(this.get('SELECT id FROM accounts WHERE id=?',peer),'ไม่พบบัญชีผู้เล่น');
      requireRule(!this.get("SELECT id FROM market_trades WHERE status IN ('invited','open') AND (a IN (?,?) OR b IN (?,?))",account,peer,account,peer),'มีคำเชิญหรือรายการแลกเปลี่ยนค้างอยู่');
      const id=randomUUID();
      this.run("INSERT INTO market_trades VALUES(?,?,?,'invited',0,?)",id,account,peer,this.clock()+ACTIVE_TRADE);
      for(const owner of [account,peer])this.run('INSERT INTO market_offers(trade,account) VALUES(?,?)',id,owner);
      this.log('invite',account,peer,{id});
      return {id};
    });
  }

  trade(account,body){
    const {id,action}=body;
    requireRule(validId(id),'รหัสรายการไม่ถูกต้อง');
    return this.transaction(()=>{
      this.prune();
      const row=this.get('SELECT * FROM market_trades WHERE id=? AND (a=? OR b=?)',id,account,account);
      requireRule(row&&['invited','open'].includes(row.status),'รายการแลกเปลี่ยนสิ้นสุดแล้ว');
      const peer=row.a===account?row.b:row.a;
      if(action==='cancel'){
        this.run("UPDATE market_trades SET status='cancelled' WHERE id=?",id);
        this.log('trade-cancel',account,peer,{id});return {status:'cancelled'};
      }
      if(action==='accept'){
        requireRule(row.status==='invited'&&row.b===account,'รับคำเชิญรายการนี้ไม่ได้');
        this.run("UPDATE market_trades SET status='open' WHERE id=?",id);return {status:'open'};
      }
      requireRule(row.status==='open','รออีกฝ่ายรับคำเชิญ');
      requireRule(row.revision===body.revision,'ข้อเสนอเปลี่ยนแล้ว กรุณาตรวจสอบอีกครั้ง');
      if(action==='offer'){
        requireRule(Array.isArray(body.items)&&body.items.length<=6&&body.items.every(validId)&&new Set(body.items).size===body.items.length&&integer(body.gold,0,PRICE_MAX),'ข้อเสนอไม่ถูกต้อง');
        for(const item of body.items)this.availableItem(account,item);
        requireRule(this.gold(account)>=body.gold,'ทองในคลังไม่เพียงพอ');
        this.run('UPDATE market_offers SET items=?,gold=? WHERE trade=? AND account=?',JSON.stringify(body.items),body.gold,id,account);
        this.run('UPDATE market_offers SET confirmed=0,final=0 WHERE trade=?',id);
        this.run('UPDATE market_trades SET revision=revision+1 WHERE id=?',id);
        return {status:'open'};
      }
      requireRule(action==='confirm'||action==='final','คำขอแลกเปลี่ยนไม่ถูกต้อง');
      const offers=this.all('SELECT * FROM market_offers WHERE trade=? ORDER BY account',id);
      if(action==='confirm'){
        this.run('UPDATE market_offers SET confirmed=1 WHERE trade=? AND account=?',id,account);
        return {status:'open'};
      }
      requireRule(offers.every(offer=>offer.confirmed),'ทั้งสองฝ่ายต้องยืนยันข้อเสนอก่อน');
      this.run('UPDATE market_offers SET final=1 WHERE trade=? AND account=?',id,account);
      if(!offers.find(offer=>offer.account===peer)?.final)return {status:'open'};
      const [left,right]=offers;
      const validate=offer=>{
        requireRule(this.gold(offer.account)>=offer.gold,'ทองในคลังเปลี่ยนไป กรุณาแก้ข้อเสนอ');
        return readJSON(offer.items).map(item=>this.availableItem(offer.account,item));
      };
      const leftItems=validate(left),rightItems=validate(right);
      this.checkRoom(left.account,rightItems.length-leftItems.length);
      this.checkRoom(right.account,leftItems.length-rightItems.length);
      const feeLeft=Math.floor(left.gold*5/100),feeRight=Math.floor(right.gold*5/100);
      this.addGold(left.account,right.gold-feeRight-left.gold);
      this.addGold(right.account,left.gold-feeLeft-right.gold);
      for(const item of leftItems)this.run('UPDATE vault_items SET account=? WHERE id=?',right.account,item.id);
      for(const item of rightItems)this.run('UPDATE vault_items SET account=? WHERE id=?',left.account,item.id);
      this.run("UPDATE market_trades SET status='done' WHERE id=?",id);
      this.log('trade',left.account,right.account,{id,left:{items:leftItems,gold:left.gold},right:{items:rightItems,gold:right.gold},fee:feeLeft+feeRight});
      return {status:'done'};
    });
  }
}

export function marketRoutes(store,topups,{secure=true,isAdmin=()=>false}={}){
  const limits=new Map(),presence=new Map();
  return async(req,res)=>{
    const url=new URL(req.url,'http://localhost');
    if(!(url.pathname==='/api/topup/market'||url.pathname.startsWith('/api/topup/market/')))return false;
    const path=url.pathname.slice('/api/topup/market'.length);
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Type','application/json; charset=utf-8');
    const reply=(status,value)=>{res.writeHead(status);res.end(JSON.stringify(value));return true;};
    const now=Date.now(),minute=Math.floor(now/60000);
    for(const [key,value] of limits)if(value.minute!==minute)limits.delete(key);
    for(const [key,value] of presence)if(value<now)presence.delete(key);
    const rate=key=>{
      const entry=limits.get(key)??{minute,count:0};
      if(limits.size>=10000&&!limits.has(key))return false;
      limits.set(key,entry);return ++entry.count<=100;
    };
    if(!rate('ip:'+String(req.headers['x-real-ip']||req.socket.remoteAddress)))return reply(429,{error:'ทำรายการถี่เกินไป กรุณารอสักครู่'});
    if(req.method!=='GET'&&req.headers.origin!==`https://${req.headers.host}`&&(secure||req.headers.origin!==`http://${req.headers.host}`))
      return reply(403,{error:'ต้นทางไม่ถูกต้อง'});
    try{
      if(path==='/admin'&&req.method==='GET'){
        if(!isAdmin(req))return reply(401,{error:'กรุณาเข้าสู่ระบบแอดมิน'});
        return reply(200,{records:store.all('SELECT * FROM trade_log ORDER BY id DESC LIMIT 100')});
      }
      const secret=String(req.headers.cookie||'').split(/;\s*/).find(x=>x.startsWith('tilmo_customer='))?.slice(15);
      const account=topups.account(secret)?.id;
      if(!account)return reply(401,{error:'กรุณาเชื่อมบัญชีก่อนใช้ตลาด'});
      if(!rate('account:'+account))return reply(429,{error:'ทำรายการถี่เกินไป กรุณารอสักครู่'});
      if(req.method==='GET'&&path===''){
        const character=url.searchParams.get('character');
        requireRule(validId(character),'ตัวละครไม่ถูกต้อง');
        presence.set(account,now+35000);
        const params=url.searchParams;
        return reply(200,store.view(account,character,{slot:params.get('slot'),job:params.get('job'),element:params.get('element'),
          tier:params.get('tier')?Number(params.get('tier')):undefined,max:Number(params.get('max')),sort:params.get('sort'),q:params.get('q')}));
      }
      if(req.method!=='POST'||!['/transfer','/ack','/list','/buy','/cancel','/invite','/trade'].includes(path))return reply(404,{error:'ไม่พบรายการ'});
      let length=0;const chunks=[];
      for await(const chunk of req){
        length+=chunk.length;
        requireRule(length<=8192,'ข้อมูลมีขนาดใหญ่เกินไป');
        chunks.push(chunk);
      }
      const data=JSON.parse(Buffer.concat(chunks).toString());
      requireRule(data&&typeof data==='object'&&!Array.isArray(data),'ข้อมูลไม่ถูกต้อง');
      if(path==='/transfer')return reply(200,store.transfer(account,data));
      if(path==='/ack'){store.acknowledge(account,data.character,data.request);return reply(200,{ok:true});}
      if(path==='/list')return reply(200,store.list(account,data));
      if(path==='/buy')return reply(200,store.buy(account,data));
      if(path==='/cancel'){store.cancel(account,data);return reply(200,{ok:true});}
      if(path==='/invite'){
        requireRule(presence.has(account)&&presence.has(data.peer),'ทั้งสองฝ่ายต้องเปิดหน้าตลาดในเมือง');
        return reply(200,store.invite(account,data.peer));
      }
      return reply(200,store.trade(account,data));
    }catch(error){
      if(error instanceof MarketError||error instanceof SyntaxError)return reply(400,{error:error instanceof MarketError?error.message:'ข้อมูลไม่ถูกต้อง'});
      console.error('Market request failed',error.code??error.name);
      return reply(503,{error:'ตลาดไม่พร้อมใช้งาน กรุณาลองใหม่'});
    }
  };
}
