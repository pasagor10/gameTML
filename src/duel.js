const DAY_MS=86400000, THAI_OFFSET=7*3600000;
export const DUEL_TURNS=11, MAX_ENERGY=5;
export const DUEL_MOVES={
  strike:{name:'ฟันเร็ว',detail:'+1 พลัง · ทำดาเมจทันที',cost:0},
  heavy:{name:'ฟันหนัก',detail:'ใช้ 2 พลัง · เจาะการ์ด',cost:2},
  guard:{name:'ตั้งรับ',detail:'ลดดาเมจ · ฟื้น 2 พลัง',cost:0},
  dodge:{name:'พุ่งหลบ',detail:'ใช้ 1 พลัง · หลบสำเร็จแล้วสวนแรง',cost:1}
};
export const INTENTS={
  strike:{name:'ฟันเร็ว',hint:'ตั้งรับเพื่อลดดาเมจ หรือพุ่งหลบเพื่อเตรียมสวน',damage:13},
  heavy:{name:'ฟันหนัก',hint:'แรงแต่หลบได้ · ถ้าบอทใกล้ล้ม ฟันปิดเกมก่อนก็ได้',damage:24},
  feint:{name:'ล่อให้หลบ',hint:'พุ่งหลบจะโดนดัก · ฟันสวน หรือตั้งรับแล้วเก็บพลัง',damage:10},
  guard:{name:'ตั้งการ์ด',hint:'ฟันเร็วโดนบล็อก · ฟันหนักเจาะการ์ดได้',damage:0},
  rest:{name:'เสียจังหวะ',hint:'บอทไม่โจมตีตานี้ · เป็นโอกาสทำดาเมจหรือฟื้นพลัง',damage:0}
};
const RIVALS=[
  {id:'scout',name:'ไลลา',job:'assassin',role:'จู่โจม',hp:61,plan:['strike','feint','guard','strike','rest']},
  {id:'knight',name:'อัสลาน',job:'knight',role:'การ์ดหนัก',hp:76,plan:['guard','heavy','strike','guard','rest']},
  {id:'mage',name:'มิโกะ',job:'mage',role:'อ่านจังหวะ',hp:88,plan:['heavy','feint','strike','guard','heavy','rest']}
];
export const duelDay=(now=Date.now())=>Math.floor((now+THAI_OFFSET)/DAY_MS);
export function dailyRivals(day=duelDay()){
  return RIVALS.map((r,i)=>({...r, offset:(day+i*3)%r.plan.length, bonus:(day+i)%3}));
}
export const DUEL_BENCHMARKS=[
  {name:'เงาคริสตัล',score:1580},{name:'มือดาบราตรี',score:1370},{name:'ผู้เฝ้าสนาม',score:1180}
];
export function newDuel(rival){
  return {rival,turn:1,hp:100,enemyHp:rival.hp,energy:3,focus:false,result:null,score:0,log:[]};
}
export function currentIntent(state){
  const {offset,plan}=state.rival;
  return plan[(state.turn-1+offset)%plan.length];
}
export function resolveDuel(state,move){
  if(state.result||!Object.hasOwn(DUEL_MOVES,move)||state.energy<DUEL_MOVES[move].cost)return state;
  const intent=currentIntent(state), bot=INTENTS[intent];
  const next={...state,energy:state.energy-DUEL_MOVES[move].cost}, notes=[];
  if(move==='strike'||move==='heavy'){
    const base=move==='heavy'?23:13;
    const damage=(intent==='guard'?(move==='heavy'?base+5:4):base)+(state.focus?8:0);
    next.enemyHp=Math.max(0,state.enemyHp-damage);
    next.focus=false;
    if(move==='strike')next.energy++;
    notes.push(`${state.focus?'สวนกลับ':'โจมตี'} ${damage}`);
  }
  if(next.enemyHp>0){
    let damage=bot.damage?(bot.damage+state.rival.bonus):0;
    if(move==='guard'){
      damage=Math.ceil(damage*.26);next.energy+=2;
      notes.push('ฟื้นพลัง 2');
    }else if(move==='dodge'){
      if(intent==='strike'||intent==='heavy'){
        damage=0;next.focus=true;
        notes.push('หลบสำเร็จ · โจมตีครั้งถัดไป +8');
      }else if(intent==='feint'){
        damage+=7;notes.push('โดนล่อหลบ');
      }else notes.push('บอทไม่ได้โจมตี');
    }
    if(damage){
      next.hp=Math.max(0,next.hp-damage);
      notes.push(`รับ ${damage} ดาเมจ`);
    }
  }
  next.energy=Math.min(MAX_ENERGY,next.energy);
  next.log=[{turn:state.turn,text:notes.join(' · ')},...state.log].slice(0,4);
  if(next.enemyHp===0){
    next.result='win';next.score=900+next.hp*5+(DUEL_TURNS-state.turn)*42;
  }else if(next.hp===0||state.turn===DUEL_TURNS){
    next.result=next.hp===0?'lose':'time';
  }else next.turn++;
  return next;
}
export function recordDuel(records,day,id,score){
  const today=records?.[day]||{};
  if(score<=0||score<=(today[id]||0))return records||{};
  const recent=Object.fromEntries(Object.entries(records||{}).filter(([date])=>Number(date)>=day-30));
  return {...recent,[day]:{...today,[id]:score}};
}
export function duelStreak(records,day){
  let start=records?.[day]?day:day-1,days=0;
  while(records?.[start]){days++;start--;}
  return days;
}
