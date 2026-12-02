import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/sound.js',import.meta.url),'utf8');
test('music is procedural with a calm town and faster combat tempo',()=>{
  const [town,field,boss]=[...src.matchAll(/bpm:\s*(\d+)/g)].map(m=>+m[1]);assert.ok(town<field&&field<boss);
  assert.doesNotMatch(src,/assets\/music\/[^'"]+\.(mp3|ogg)/,'no heavy recordings are streamed');
  assert.match(src,/export function setMusic/);assert.match(src,/!musicEnabled\) return/,'nothing is scheduled while music is off');
  for(const mood of ['town','field','boss'])assert.match(src,new RegExp(`\\b${mood}:\\s*\\{ bpm`));});

test('each soundtrack has a different eight-bar melody, playable rhythm and drum pattern',async()=>{
  const {SONGS}=await import('../src/sound.js');
  const tracks=Object.values(SONGS);
  assert.ok(tracks[0].bpm>=90);
  assert.equal(new Set(tracks.map(s=>JSON.stringify(s.drums))).size,3);
  assert.equal(new Set(tracks.map(s=>JSON.stringify(s.melody))).size,3);
  for(const track of tracks){
    assert.equal(track.melody.length,8);
    assert.ok(track.melody.every(bar=>bar.length===track.rhythm.length&&bar.every(Number.isFinite)));
    assert.ok(track.rhythm.every((slot,i)=>slot>=0&&slot<8&&(!i||slot>track.rhythm[i-1])));
  }
});
