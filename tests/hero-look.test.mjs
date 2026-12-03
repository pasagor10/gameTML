import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LOOK, LOOK_KEYS, lookChoices, encodeLook, cleanLook, randomLook, resolveLook, availableLook} from '../src/hero-look.js';
import {Run} from '../src/model.js';
import {cleanState} from '../server/party.mjs';

const rig = JSON.parse(readFileSync(new URL('../assets/sprites/heroes/cutout-knight/rig.json', import.meta.url)));

test('a look code round-trips through its choices', () => {
  const choices = {hair: 3, hairColour: 9, eyes: 2, eyeColour: 6, mouth: 3, skin: 1, outfit: 1, outfitColour: 7, hat: 4, headSize: 3, custom: 1, outfitOverride: 1};
  const code = encodeLook(choices);
  assert.equal(code.length, LOOK_KEYS.length);
  assert.deepEqual(lookChoices(code), choices);
});

test('missing or damaged codes fall back to the appearance defaults', () => {
  assert.equal(resolveLook('', 'a').hair, 'tousled');
  assert.equal(resolveLook(undefined, 'b').hair, 'long');
  assert.equal(resolveLook('00000000').hat, 'none');
  assert.equal(resolveLook('00000000').headScale, 1);
  assert.equal(resolveLook('00000000').custom, false);
  assert.equal(cleanLook('zz<script>', 'a').length, LOOK_KEYS.length);
  assert.match(cleanLook('zz<script>', 'a'), /^[0-9a-z]+$/);
});

test('random looks only pick real choices', () => {
  for (let i = 0; i < 50; i++) {
    const c = lookChoices(randomLook());
    for (const k of LOOK_KEYS) assert.ok(c[k] >= 0 && c[k] < LOOK[k].length, k);
  }
});

test('every look choice has its pictures in the rig', () => {
  for (const {id} of LOOK.hair) {
    const s = rig.slots.hair[id];
    assert.ok(s && rig.arts[s.front] && rig.arts[s.back], id);
  }
  for (const {id} of LOOK.eyes) assert.ok(rig.slots.eyes[id]?.base && rig.arts[rig.slots.eyes[id].base], id);
  for (const {id} of LOOK.mouth) assert.ok(rig.arts[rig.slots.mouth[id]?.art], id);
  for (const {id} of LOOK.hat.slice(1)) {
    const hat = rig.slots.headwear[id];
    assert.ok(rig.arts[hat?.front] && rig.arts[hat?.back], id);
  }
  for (const {id} of LOOK.outfit) {
    const o = rig.slots.outfit[id];
    assert.ok(o && rig.slots.headwear[o.headwear], id);
    for (const art of o.torso) assert.ok(rig.arts[art], art);
  }
});

test('a hero keeps its look through saves and party state', () => {
  const look = encodeLook({hair: 7, outfit: 2, hat: 5, headSize: 4, custom: 1});
  const run = new Run(Math.random, {job: 'novice', appearance: 'b', look, name: 'มิกิ'});
  assert.equal(run.look, look);
  assert.equal(Run.restore(run.serialize()).look, look);
  assert.equal(cleanState(run.partyState()).look, look);
  assert.equal(cleanState({look: '<b>1</b>'}).look, 'b1b');
});


test('Frontier presets use matching art and survive the saved look format', () => {
  for (const [outfit, option] of LOOK.outfit.entries()) {
    if (!option.hat) continue;
    const hat = LOOK.hat.findIndex(item => item.id === option.hat);
    const hair = LOOK.hair.findIndex(item => item.id === option.hair);
    const outfitColour = LOOK.outfitColour.indexOf(option.dye);
    const hairColour = LOOK.hairColour.indexOf(option.hairDye);
    assert.ok([hat, hair, outfitColour, hairColour].every(index => index >= 0));
    assert.ok(availableLook('outfit', outfit, option.appearance));
    assert.ok(!availableLook('outfit', outfit, option.appearance === 'a' ? 'b' : 'a'));
    const selected = resolveLook(encodeLook({outfit, hat, hair, outfitColour, hairColour, custom: 1, outfitOverride: 1}));
    assert.deepEqual([selected.outfit, selected.hat, selected.hair], [option.id, option.hat, option.hair]);
    const garment = rig.slots.outfit[option.id];
    const headwear = rig.slots.headwear[option.hat];
    assert.equal(headwear.showHair, true);
    for (const part of [...garment.torso, ...garment.torsoBack, garment.sleeve, garment.cuff, garment.boot, garment.shin, garment.glove, headwear.front, headwear.back]) {
      assert.ok(rig.arts[part], part);
      assert.ok(readFileSync(new URL(`../assets/sprites/heroes/cutout-knight/${rig.arts[part].file}`, import.meta.url)).length, part);
    }
  }
});
