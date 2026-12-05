import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {randomUUID} from 'node:crypto';
import {TopupStore,topupRoutes} from '../server/topup.mjs';
import {MarketStore,marketRoutes} from '../server/market.mjs';

const character='hero-market';
const gear=(id,kind='ring')=>({id,kind,tier:0,plus:0,crit:0});
function setup(){
  const topup=new TopupStore(':memory:');
  let now=1720000000000;
  const market=new MarketStore(topup.db,()=>now);
  return {topup,market,advance:ms=>{now+=ms;},accounts:[topup.createAccount(),topup.createAccount(),topup.createAccount()]};
}
function perform(market,account,action,data,request=randomUUID()){
  return market.transfer(account,{character,request,action,...data});
}
function item(market,account,id,kind){
  return perform(market,account,'deposit-item',{item:gear(id,kind),level:20,stage:11}).item;
}
function gold(market,account,amount){
  return perform(market,account,'deposit-gold',{gold:amount,balance:amount});
}
function view(market,account,filters){return market.view(account,character,filters);}

test('deposits, withdrawals and acknowledgements are idempotent without duplicating an item',()=>{
  const {topup,market,accounts:[a]}=setup();
  try{
    const request=randomUUID(),data={item:gear(1),level:20,stage:11};
    const deposited=perform(market,a.id,'deposit-item',data,request);
    assert.deepEqual(perform(market,a.id,'deposit-item',data,request),deposited);
    assert.throws(()=>perform(market,a.id,'deposit-item',data),/เคยฝาก/);
    gold(market,a.id,420);
    const wRequest=randomUUID(),withdrawn=perform(market,a.id,'withdraw-item',{item:deposited.item.id},wRequest);
    assert.deepEqual(perform(market,a.id,'withdraw-item',{item:deposited.item.id},wRequest),withdrawn);
    assert.equal(view(market,a.id).vault.length,0);
    assert.equal(perform(market,a.id,'withdraw-gold',{gold:420}).gold,420);
    assert.equal(market.gold(a.id),0);
    assert.equal(view(market,a.id).pending.length,4);
    market.acknowledge(a.id,character,wRequest);
    assert.ok(!view(market,a.id).pending.some(result=>result.id===wRequest));
  }finally{topup.close();}
});

test('market filters, cancels and expires listings, and charges the advertised gold fee',()=>{
  const {topup,market,advance,accounts:[a,b]}=setup();
  try{
    const ring=item(market,a.id,1),armor=item(market,a.id,2,'armor');
    const listing=market.list(a.id,{item:ring.id,price:200});
    assert.equal(view(market,b.id,{slot:'ring',tier:0,q:'แหวน',max:200}).listings.length,1);
    assert.equal(view(market,b.id,{slot:'armor'}).listings.length,0);
    assert.equal(view(market,b.id,{q:'ไม่มีชื่อนี้'}).listings.length,0);
    gold(market,b.id,300);
    assert.equal(market.buy(b.id,listing).fee,10);
    assert.equal(market.gold(a.id),190);
    assert.equal(market.gold(b.id),100);
    assert.ok(view(market,b.id).vault.some(i=>i.id===ring.id));
    assert.throws(()=>market.buy(b.id,listing),/ถูกซื้อแล้ว/);
    const cancel=market.list(a.id,{item:armor.id,price:100});market.cancel(a.id,cancel);
    market.list(a.id,{item:armor.id,price:100});
    advance(3*86400000+1);
    assert.equal(view(market,a.id).own.length,0);
    assert.equal(market.availableItem(a.id,armor.id).id,armor.id);
    assert.equal(view(market,b.id).history[0].detail.fee,10);
  }finally{topup.close();}
});

test('direct trade requires both final confirmations and swaps everything atomically',()=>{
  const {topup,market,accounts:[a,b]}=setup();
  try{
    const left=item(market,a.id,1),right=item(market,b.id,2,'armor');
    gold(market,a.id,200);gold(market,b.id,120);
    const {id}=market.invite(a.id,b.id);
    const trade=(owner,action,revision,extra={})=>market.trade(owner,{id,action,revision,...extra});
    assert.throws(()=>trade(a.id,'accept',0),/รับคำเชิญ/);
    trade(b.id,'accept',0);
    trade(a.id,'offer',0,{items:[left.id],gold:80});
    trade(b.id,'offer',1,{items:[right.id],gold:20});
    trade(a.id,'confirm',2);trade(b.id,'confirm',2);
    trade(a.id,'final',2);
    assert.equal(market.gold(a.id),200);
    trade(a.id,'offer',2,{items:[left.id],gold:100});
    assert.throws(()=>trade(b.id,'final',2),/ข้อเสนอเปลี่ยน/);
    assert.throws(()=>trade(b.id,'final',3),/ทั้งสองฝ่าย/);
    trade(a.id,'confirm',3);trade(b.id,'confirm',3);trade(a.id,'final',3);
    const blocked=market.list(b.id,{item:right.id,price:200});
    assert.throws(()=>trade(b.id,'final',3),/กำลังตั้งขาย/);
    assert.equal(market.gold(a.id),200);assert.equal(market.gold(b.id),120);
    assert.ok(view(market,a.id).vault.some(i=>i.id===left.id));
    market.cancel(b.id,blocked);
    assert.equal(trade(b.id,'final',3).status,'done');
    assert.equal(market.gold(a.id),119);
    assert.equal(market.gold(b.id),195);
    assert.equal(market.availableItem(a.id,right.id).id,right.id);
    assert.equal(market.availableItem(b.id,left.id).id,left.id);
    assert.throws(()=>trade(b.id,'final',3),/สิ้นสุดแล้ว/);
  }finally{topup.close();}
});

test('invalid gear and paid gold cannot enter the market vault',()=>{
  const {topup,market,accounts:[a]}=setup();
  try{
    const deposit=item=>perform(market,a.id,'deposit-item',{item,level:4,stage:1});
    for(const bad of [{kind:'pet'},{tier:15},{plus:11},{raid:"yes"},{crit:.9},{kind:'weapon',job:'unknown'}]){
      assert.throws(()=>deposit({...gear(1),...bad}));
    }
    assert.equal(view(market,a.id).vault.length,0);
    topup.db.prepare("INSERT INTO exchanges VALUES(?,?,?,?,?,?,?,'delivered',?)").run('paid',a.id,'request',character,'ชื่อ',100,1000,0);
    assert.throws(()=>perform(market,a.id,'deposit-gold',{gold:10,balance:1000}),/ซื้อด้วยเพชร/);
    assert.equal(perform(market,a.id,'deposit-gold',{gold:10,balance:1010}).gold,10);
  }finally{topup.close();}
});

test('parallel authenticated HTTP buyers purchase one listing exactly once',async()=>{
  const {topup,market,accounts:[seller,a,b]}=setup();
  const marketApi=marketRoutes(market,topup,{secure:false}),topupApi=topupRoutes(topup,{secure:false});
  const server=http.createServer(async(req,res)=>{
    if(await marketApi(req,res)||await topupApi(req,res))return;
    res.writeHead(404);res.end();
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  try{
    gold(market,a.id,200);gold(market,b.id,200);
    const listed=item(market,seller.id,1);
    const listing=market.list(seller.id,{item:listed.id,price:200});
    const buy=(buyer,from=origin)=>fetch(origin+'/api/topup/market/buy',{
      method:'POST',headers:{origin:from,cookie:'tilmo_customer='+buyer.secret,'content-type':'application/json'},
      body:JSON.stringify(listing),
    });
    assert.equal((await buy(a,'https://untrusted.invalid')).status,403);
    const responses=await Promise.all([buy(a),buy(b)]);
    assert.deepEqual(responses.map(response=>response.status).sort(),[200,400]);
    assert.equal(market.gold(seller.id),190);
    assert.equal(market.gold(a.id)+market.gold(b.id),200);
    assert.equal([a,b].flatMap(buyer=>view(market,buyer.id).vault).filter(i=>i.id===listed.id).length,1);
  }finally{await new Promise(resolve=>server.close(resolve));topup.close();}
});

test('elemental and legacy weapons are searchable and keep their elements through a market purchase',()=>{
 const {topup,market,accounts:[seller,buyer]}=setup();
 try{
  const deposit=(id,element)=>perform(market,seller.id,'deposit-item',{item:{...gear(id,'weapon'),job:'mage',element},level:20,stage:11}).item;
  const fire=deposit(1,'fire'),neutral=deposit(2,undefined);
  assert.throws(()=>deposit(3,'unknown'),/ธาตุอาวุธไม่ถูกต้อง/);
  const listing=market.list(seller.id,{item:fire.id,price:100});
  market.list(seller.id,{item:neutral.id,price:100});
  market.list(seller.id,{item:item(market,seller.id,4).id,price:100});
  assert.deepEqual(view(market,buyer.id,{element:'fire'}).listings.map(row=>row.item.id),[fire.id]);
  assert.deepEqual(view(market,buyer.id,{element:'neutral'}).listings.map(row=>row.item.id),[neutral.id]);
  gold(market,buyer.id,300);
  market.buy(buyer.id,listing);
  assert.equal(perform(market,buyer.id,'withdraw-item',{item:fire.id}).item.element,'fire');
 }finally{topup.close();}
});
