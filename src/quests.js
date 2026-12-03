import {QUEST_STEPS} from './quest-data.js';
export {MAIN_QUEST_TITLE,GUARD_DIALOGUE,QUEST_STEPS} from './quest-data.js';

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
