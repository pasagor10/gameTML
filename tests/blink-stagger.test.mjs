import test from 'node:test';
import assert from 'node:assert/strict';
import {blinking} from '../src/cutout.js';
import {Run, SKILL_STAGGER} from '../src/model.js';

test('characters blink on rhythms of their own, never all at once', () => {
  const seeds = Array.from({length: 12}, (_, i) => Math.imul(i + 1, 2654435761) >>> 0);
  let together = 0, closed = 0, samples = 0;
  for (let t = 0; t < 60; t += 1 / 60) {
    const shut = seeds.filter(seed => blinking(t, seed)).length;
    if (shut === seeds.length) together++;
    if (shut > seeds.length / 2) together++;
    closed += shut;samples += seeds.length;
  }
  assert.equal(together, 0, 'no frame where most of the crowd has its eyes shut');
  const share = closed / samples;
  assert.ok(share > .02 && share < .07, `eyes closed ${(share * 100).toFixed(1)}% of the time`);
  // The same seed keeps the same rhythm from frame to frame.
  assert.equal(blinking(12.3, seeds[0]), blinking(12.3, seeds[0]));
});

test('switching AUTO on spreads ready skills apart instead of casting them together', () => {
  const r = new Run(() => .4);
  r.enemies = [];r.spawn = 1000;
  // AUTO only casts with a monster in reach (v0.31 mana rules).
  r.addEnemy('brute', 145);r.enemies[0].hp = r.enemies[0].max = 1e9;
  r.slots = ['ice', 'spark', 'gust'];
  for (const id of r.slots) {r.skills[id] = 1;r.cooldowns[id] = 0;}
  const casts = [];
  const cast = r.castSkills.bind(r);
  r.castSkills = (area, ids, mult) => {casts.push([ids[0], r.t]);return cast(area, ids, mult);};
  // Manual play first: the skills sit ready.
  for (let i = 0; i < 30; i++) r.update(1 / 30, {x: 0, y: 0}, false);
  assert.equal(casts.length, 0);
  for (let i = 0; i < 60; i++) r.update(1 / 30, {x: 0, y: 0}, true);
  const first = new Map();
  for (const [id, t] of casts) if (!first.has(id)) first.set(id, t);
  assert.equal(first.size, 3, 'every slotted skill fires within two seconds');
  const times = [...first.values()].sort((a, b) => a - b);
  for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] >= SKILL_STAGGER - .05, `gap ${times[i] - times[i - 1]}`);
});
