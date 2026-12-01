import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/sound.js',import.meta.url),'utf8');
test('music is procedural with a calm town and faster combat tempo',()=>{
  const [town,field,boss]=[...src.matchAll(/bpm:\s*(\d+)/g)].map(m=>+m[1]);assert.ok(town<field&&field<boss);
  assert.doesNotMatch(src,/assets\/music\/[^'"]+\.(mp3|ogg)/,'no heavy recordings are streamed');
  assert.match(src,/export function setMusic/);assert.match(src,/!musicEnabled\) return/,'nothing is scheduled while music is off');
  for(const mood of ['town','field','boss'])assert.match(src,new RegExp(`\\b${mood}:\\s*\\{ bpm`));});
