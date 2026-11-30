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
];

export function restoreQuestStep(value) {
  return Number.isInteger(value) && value >= 0 ? Math.min(value, QUEST_STEPS.length) : 0;
}

export function advanceQuest(step, event) {
  const goal = QUEST_STEPS[step]?.goal;
  if (!goal || goal.type !== event.type) return step;
  if (goal.type === 'talk' && goal.npc !== event.npc) return step;
  if (goal.type === 'meadow_hunt' && event.count < goal.count) return step;
  return step + 1;
}
