import {DUEL_MOVES,DUEL_TURNS,MAX_ENERGY,INTENTS,DUEL_BENCHMARKS,currentIntent,
  dailyRivals,duelDay,duelStreak,newDuel,recordDuel,resolveDuel} from './duel.js';
import {drawToonHero} from './toon.js';
import {whenCutoutReady} from './cutout.js';

const SCORE_KEY='tilmo-duel-daily';
const escape=s=>String(s??'').replace(/[&<>"']/g,x=>`&#${x.charCodeAt(0)};`);
const icon={strike:'⚔',heavy:'✦',guard:'⛨',dodge:'➤'};
const opponentIcon={assassin:'◇',knight:'⛨',mage:'✦'};
const dateLabel=day=>new Intl.DateTimeFormat('th-TH',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(day*86400000));

export function openDuelArena(root,{hero,store,onClose}){
  let selected=null,match=null,records={};
  const day=duelDay(),opponents=dailyRivals(day);
  try{records=JSON.parse(store.getItem(SCORE_KEY)||'{}')||{};}catch{}
  function scores(id){return records[day]?.[id]||0;}
  function layout(content){
    root.innerHTML=`<section class="panel duel-panel" aria-labelledby="duelTitle">
      <header class="duel-header"><div><small>สนามประลอง · ${dateLabel(day)}</small><h2 id="duelTitle">ประลองกับบอท</h2></div><button class="duel-close" type="button" aria-label="ออกจากสนามประลอง">✕</button></header>
      ${content}</section>`;
    root.querySelector('.duel-close').onclick=onClose;
  }
  function redrawHero(){
    for(const canvas of root.querySelectorAll('[data-duel-art]')){
      const context=canvas.getContext('2d'),isPlayer=canvas.dataset.duelArt==='player';
      const fighter=isPlayer?hero:opponents.find(r=>r.id===canvas.dataset.duelArt);
      if(!fighter)continue;
      context.clearRect(0,0,canvas.width,canvas.height);
      context.save();context.translate(canvas.width/2,canvas.height*.88);context.scale(1.15,1.15);
      drawToonHero(context,0,0,{job:fighter.job,look:fighter.look,appearance:fighter.appearance,tier:isPlayer?fighter.tier||0:2,direction:isPlayer?'se':'sw',time:1.15});
      context.restore();
    }
  }
  function picker(){
    match=null;
    const wins=opponents.filter(r=>scores(r.id)>0).length,streak=duelStreak(records,day);
    layout(`<p class="duel-lede">อ่านท่าบอทแล้วเลือกแผนทีละตา · ทุกตัวละครใช้พลังเท่ากัน</p>
      <div class="duel-daily"><b>ชนะวันนี้ ${wins}/3</b><span>${streak?`ชนะต่อเนื่อง ${streak} วัน`:'คู่ต่อสู้เปลี่ยนแผนทุกวัน เวลา 00:00 น. ไทย'}</span></div>
      <div class="duel-rivals">${opponents.map(r=>`<button type="button" data-duel-rival="${r.id}">
        <canvas width="140" height="145" data-duel-art="${r.id}" aria-hidden="true"></canvas><span><b>${opponentIcon[r.job]} ${r.name}</b><small>${r.role} · HP ${r.hp}</small><em>${scores(r.id)?'สถิติ '+scores(r.id).toLocaleString()+' แต้ม':'เริ่มท้า ↗'}</em></span></button>`).join('')}</div>`);
    root.querySelectorAll('[data-duel-rival]').forEach(b=>b.onclick=()=>{
      selected=opponents.find(r=>r.id===b.dataset.duelRival);match=newDuel(selected);fight();
    });
    redrawHero();
  }
  const bar=(hp,max)=>`<meter min="0" max="${max}" value="${hp}">${hp} / ${max}</meter><small>${hp}/${max} HP</small>`;
  function fight(){
    const side=currentIntent(match), intent=INTENTS[side];
    layout(`<div class="duel-turn"><strong>ตา ${match.turn}/${DUEL_TURNS}</strong><span>พลัง <b>${match.energy}/${MAX_ENERGY}</b>${match.focus?' · พร้อมสวน +8':''}</span></div>
      <div class="duel-stage"><div><b>${escape(hero.name||'คุณ')}</b><canvas width="160" height="150" data-duel-art="player" aria-hidden="true"></canvas>${bar(match.hp,100)}</div>
      <div><b>${selected.name} <small>บอท</small></b><canvas width="160" height="150" data-duel-art="${selected.id}" aria-hidden="true"></canvas>${bar(match.enemyHp,selected.hp)}</div></div>
      <div class="duel-intent" data-intent="${side}"><b>บอทจะ${intent.name}</b><small>${intent.hint}</small></div>
      <p class="duel-log" aria-live="polite">${match.log[0]?.text||'เลือกท่าแรกของคุณ'}</p>
      <div class="duel-moves">${Object.entries(DUEL_MOVES).map(([id,m])=>`<button type="button" data-duel-move="${id}" ${match.energy<m.cost?'disabled':''}><b>${icon[id]} ${m.name}</b><small>${m.detail}</small></button>`).join('')}</div>`);
    root.querySelectorAll('[data-duel-move]').forEach(b=>b.onclick=()=>{
      const move=b.dataset.duelMove;match=resolveDuel(match,move);
      if(match.result){
        const next=recordDuel(records,day,selected.id,match.score);
        if(next!==records){records=next;try{store.setItem(SCORE_KEY,JSON.stringify(records));}catch{}}
        results();
      }else{
        fight();const next=root.querySelector(`[data-duel-move="${move}"]:not(:disabled)`);next?.focus();
      }
    });
    redrawHero();
  }
  function results(){
    const score=scores(selected.id);
    const benchmarks=DUEL_BENCHMARKS.map(row=>({...row,score:row.score-(selected.hp-61)*5}));
    const table=[...benchmarks,{name:hero.name||'คุณ',score,you:true}].sort((a,b)=>b.score-a.score);
    layout(`<div class="duel-result"><strong>${match.result==='win'?'ชนะการประลอง':match.result==='time'?'หมดตาประลอง':'แพ้การประลอง'}</strong>
      <p>${selected.name} · ${match.score?match.score.toLocaleString()+' แต้ม':'ลองเปลี่ยนจังหวะตั้งรับและสวน'}</p></div>
      <h3 class="duel-score-title">กระดานคะแนนวันนี้ · ${selected.name}</h3>
      <ol class="duel-scores">${table.map((row,i)=>`<li class="${row.you?'me':''}"><span>${i+1}</span><b>${escape(row.name)} <small>${row.you?'คุณ · สถิติดีสุด':'บอท'}</small></b><strong>${row.score?row.score.toLocaleString():'—'}</strong></li>`).join('')}</ol>
      <div class="duel-result-actions"><button type="button" data-duel-retry>ท้าอีกครั้ง</button><button type="button" data-duel-pick>เลือกคู่ต่อสู้</button></div>`);
    root.querySelector('[data-duel-retry]').onclick=()=>{match=newDuel(selected);fight();};
    root.querySelector('[data-duel-pick]').onclick=picker;
  }
  picker();
  whenCutoutReady.then(()=>{if(root.querySelector('.duel-panel'))redrawHero();});
}
