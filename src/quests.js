import {VALLEY_HUNT_TARGET, VALLEY_NAME} from './bone-valley.js';
import {FOREST_HUNT_TARGET} from './twilight.js';
import {MEADOW_HUNT_TARGET} from './meadow.js';

export const MAIN_QUEST_TITLE = 'ตามแสงสุดท้าย';
export const GUARD_DIALOGUE = [
  'ตื่นแล้วหรือ เมื่อคืนข้าเห็นแสงตกลงไปในทุ่งหญ้าเขียว',
  'ช่วงนี้มอนสเตอร์ออกมาใกล้ถนน ช่วยจัดการพวกมันแล้วกลับมาบอกข้าที',
  'เดินผ่านประตูเมืองไปตามถนน หากเจออันตรายให้กลับมาที่นี่',
];

const guard = 'guard';
export const QUEST_STEPS = [
  {id:'meet-guard',title:'แผนที่จากนายเฝ้าประตู',text:'คุยกับนายเฝ้าประตูเมือง',giver:guard,goal:{type:'talk',npc:guard}},
  {id:'first-light',title:'แสงนอกกำแพง',text:`กำจัดมอนสเตอร์ในทุ่งหญ้าเขียว ${MEADOW_HUNT_TARGET} ตัว`,giver:guard,goal:{type:'meadow_hunt',count:MEADOW_HUNT_TARGET}},
  {id:'report-guard',title:'ข่าวจากทุ่งหญ้า',text:'กลับไปรายงานนายเฝ้าประตูเมือง',giver:guard,goal:{type:'talk',npc:guard}},
  {id:'forest-hunt',title:'เงาในป่าสนธยา',text:`กำจัดมอนสเตอร์ในป่าไม้สนธยา ${FOREST_HUNT_TARGET} ตัว`,giver:guard,goal:{type:'forest_hunt',count:FOREST_HUNT_TARGET}},
  {id:'valley-hunt',title:'รอยเท้าใต้ซากกระดูก',text:`กำจัดมอนสเตอร์ใน${VALLEY_NAME} ${VALLEY_HUNT_TARGET} ตัว`,giver:guard,goal:{type:'valley_hunt',count:VALLEY_HUNT_TARGET}},
];

export function restoreQuestStep(value) {
  return Number.isInteger(value) && value >= 0 ? Math.min(value, QUEST_STEPS.length) : 0;
}

export function advanceQuest(step, event) {
  const goal = QUEST_STEPS[step]?.goal;
  if (!goal || goal.type !== event.type) return step;
  if (goal.type === 'talk' && goal.npc !== event.npc) return step;
  if ('count' in goal && event.count < goal.count) return step;
  return step + 1;
}
