import {FIELD_CONTENT} from './field-content.js';

export const MATERIALS=Object.fromEntries(Object.values(FIELD_CONTENT).flatMap(({node,material})=>[
 [node,{name:material}],[`${node}Rare`,{name:`${material}ชั้นดี`,rare:true}],
]));
// Element stones (หินธาตุ) drop from field monsters and pay for changing a weapon's element at the forge.
MATERIALS.elementStone={name:'หินธาตุ'};
export const ELEMENT_STONE_CHANCE=.015;
export const ELEMENT_STONES_FROM={elite:2,boss:3};
// Gold for changing a weapon's element, on top of one element stone: about 2.4 times a +0 enhance.
export const elementChangeCost=item=>Math.round(60*(item.tier+1)**2);
export const RECIPES={
 potions:{title:'ต้มยาฟื้นพลัง ×2',item:'herb',count:3,gold:30},
 strong:{title:'ต้มยาฟื้นพลัง 60% ×1',item:'herb',count:3,gold:55},
 pet:{title:'ทำขนมให้สัตว์เลี้ยง',count:1,gold:0},
};
export const FORGE_MATERIALS=['ore','amber','ice','fireore','rune','starshard'];

export const ELITE_GEAR_CHANCE=.15;
