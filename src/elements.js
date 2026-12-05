export const ELEMENTS={
  neutral:{name:'ไร้ธาตุ',icon:'⚪',color:'#c6ced4'},
  fire:{name:'ไฟ',icon:'🔥',color:'#ff8a38'},
  water:{name:'น้ำ',icon:'💧',color:'#59bcff'},
  earth:{name:'ดิน',icon:'🪨',color:'#c39063'},
  wind:{name:'ลม',icon:'🍃',color:'#8ce877'},
  holy:{name:'แสง',icon:'✨',color:'#ffdb77'},
  dark:{name:'มืด',icon:'🌑',color:'#b78bff'},
};

const STRONG={fire:'wind',wind:'earth',earth:'water',water:'fire',holy:'dark',dark:'holy'};
const MONSTER={slime:'water',runner:'earth',bramble:'earth',emberbat:'fire',frostmite:'water',
  spitter:'dark',brute:'earth',archer:'wind',bomber:'fire',imp:'dark'};
const STAGE=['earth','fire','water','holy','dark','earth','wind','fire','water','holy','dark','earth','wind','water','holy','dark'];

export const normalizeElement=id=>Object.hasOwn(ELEMENTS,id)?id:'neutral';
export const elementLabel=id=>{const {icon,name}=ELEMENTS[normalizeElement(id)];return icon+' '+name;};
export const monsterElement=(type,field='neutral')=>MONSTER[type]??field;
export const stageElement=world=>STAGE[world-1]??'earth';

export function elementMultiplier(attack,defence){
  const a=normalizeElement(attack),d=normalizeElement(defence);
  if(a==='neutral'||d==='neutral')return 1;
  if(STRONG[a]===d)return 1.5;
  if(STRONG[d]===a)return .7;
  return a===d?.75:1;
}

const ELEMENTAL=Object.keys(ELEMENTS).filter(id=>id!=='neutral');
const COUNTER=Object.fromEntries(Object.entries(STRONG).map(([attack,defence])=>[defence,attack]));
export function rollWeaponElement(rng,fieldElement){
  if(rng()>=.4)return 'neutral';
  const counter=COUNTER[normalizeElement(fieldElement)];
  if(counter&&rng()<.5)return counter;
  return ELEMENTAL[Math.floor(rng()*ELEMENTAL.length)];
}
export const elementColor=id=>id&&id!=='neutral'?ELEMENTS[id]?.color:undefined;
