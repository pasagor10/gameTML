import {FIELD_CONTENT} from './field-content.js';

export const MATERIALS=Object.fromEntries(Object.values(FIELD_CONTENT).flatMap(({node,material})=>[
 [node,{name:material}],[`${node}Rare`,{name:`${material}ชั้นดี`,rare:true}],
]));
export const RECIPES={
 potions:{title:'ต้มยาฟื้นพลัง ×2',item:'herb',count:3,gold:30},
 strong:{title:'ต้มยาฟื้นพลัง 60% ×1',item:'herb',count:3,gold:55},
 pet:{title:'ทำขนมให้สัตว์เลี้ยง',count:1,gold:0},
};
export const FORGE_MATERIALS=['ore','amber','ice','fireore','rune','starshard'];

export const ELITE_GEAR_CHANCE=.15;
