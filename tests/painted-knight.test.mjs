import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {meshBend, solveLeg, soleY, paintedPose} from '../src/painted-knight.js';

const LEG = [49, 45];
const ankle = p => [-Math.sin(p.a) * LEG[0] - Math.sin(p.a + p.b) * LEG[1], Math.cos(p.a) * LEG[0] + Math.cos(p.a + p.b) * LEG[1]];
const o = {time: 1, phase: 0, moving: false, attacking: false, pose: null, swing: null, job: 'knight'};

test('every part picture is shipped', () => {
  const src = readFileSync(new URL('../src/painted-knight.js', import.meta.url), 'utf8');
  const names = [...src.match(/const WIDTH = \{([^}]*)\}/)[1].matchAll(/(\w+):/g)].map(m => m[1]);
  assert.equal(names.length, 21);
  for (const n of names) assert.ok(existsSync(new URL(`../assets/sprites/heroes/painted-knight/${n}.webp`, import.meta.url)), n);
});
test('leg IK puts the ankle on its target with the knee bending back', () => {
  for (const [x, y] of [[0, 84], [39, 84], [-39, 84], [10, 62]]) {
    const p = solveLeg(x, y), [ax, ay] = ankle(p);
    assert.ok(Math.hypot(ax - x, ay - y) < 1e-6, `${x},${y}`);assert.ok(p.b >= 0);
  }
});
test('a limb with straight joints is not bent', () => {
  for (const y of [-5, 0, 18, 36, 42]) assert.deepEqual(meshBend(7, y, 36, 0, 0).map(v => +v.toFixed(9)), [7, y]);
});
test('every knight move gives finite joints', () => {
  for (const skill of ['whirl', 'dragonstorm', 'wave', 'judgement', 'charge', 'quake', 'bladerain', 'heavensword', 'worldsplitter'])
    for (const q of [0, .3, .6, 1]) {
      const p = paintedPose({...o, pose: {kind: 'slash', skill, life: 1 - q, max: 1}});
      for (const v of [p.near.a, p.near.b, p.near.f, p.far.a, p.nearArm.a, p.nearArm.b, p.hand, p.lean, p.hop, p.shift, soleY(p.near, false)]) assert.ok(Number.isFinite(v), `${skill} ${q}`);
    }
});
