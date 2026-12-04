import test from 'node:test';
import assert from 'node:assert/strict';
import {Run,stageInfo} from '../src/model.js';

test('each new monster appears in its native world with its own stats', () => {
  for (const [stage, type, radius, random] of [
    [1, 'bramble', 16, .95], [11, 'emberbat', 14, .95], [21, 'frostmite', 18, .95]
  ]) {
    const run = new Run(() => random);
    run.stage = stage;
    run.enemies = [];
    run.spawnWave(stage, stageInfo(stage));
    assert.equal(run.enemies[0].type, type);
    assert.equal(run.enemies[0].r, radius);
    assert.ok(run.enemies[0].max > 0);
  }
});

test('new ranged and slam creatures telegraph before attacking', () => {
  for (const [type, warning] of [['emberbat', 'shot'], ['frostmite', 'slam']]) {
    const run = new Run(() => .5);
    run.enemies = [];
    run.attack = run.spawn = 999;
    run.addEnemy(type, 85, 0);
    run.enemies[0].cd = 0;
    run.update(.05);
    assert.equal(run.enemies[0].warn.kind, warning);
    assert.ok(run.enemies[0].warn.t > .5);
  }
});
