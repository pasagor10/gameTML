# Calm procedural music

Background music is generated live with WebAudio in `src/sound.js` (no recordings, nothing to license).
Each area has its own lo-fi song: soft electric-piano chords, round sine bass, a sparse pentatonic melody,
brushed hats/rim, gentle kick and light vinyl crackle, all through a warm low-pass and a little reverb.

| Area (`music()` name) | Tempo | Feel |
| --- | --- | --- |
| town | 68 BPM | Fmaj7–Em7–Dm7–Cmaj7, no kick |
| field | 76 BPM | Am9–Fmaj7–Cmaj7–G6, soft beat |
| boss (guardian / world boss) | 82 BPM | Dm9–B♭maj7–Gm7–E7, still calm |

A 250 ms look-ahead scheduler queues bars 1.6 s ahead and rejoins on time after a hidden tab. Songs crossfade
over 1.6 s. The sound button (`setMusic`) still mutes through `musicBus`, and nothing is scheduled while music is off.
`prepareMusic()` is kept as a no-op, so entry no longer downloads the town MP3. The old CC0 files in
`assets/music/` are unused but left in place. Test: `tests/music.test.mjs`.

## Softer combat sounds (2026-11-23)

Players found hit effects harsh. All effects now pass through a -7 dB high shelf (3.2 kHz) and a 7 kHz low-pass on
`sfxBus`. Hits are a cushioned low "pop" plus a short note from A-minor pentatonic (same key as the field music):
a plucked note for blades, a small chime for mage/priest, a wooden tick for gunner/archer; the recorded blade clip is
only a quiet layer. Gunner shots are a soft triangle "pew" instead of square-wave noise; swings, slashes, spells,
crits (no metal clang) and the hero-hurt sound (no sawtooth buzz) are quieter. Rapid repeats are spaced further:
hit 70 ms, swing 60 ms, shot 50 ms, coin 60 ms, crit 120 ms. Also fixed: hit sounds read `arg.class` but the model sends
`cls`, so every class used to get the blade sound.

Second pass (same day, still too ugly per player feedback): monster hits are now just a tiny low "puk" (260→120 Hz, 60 ms,
very quiet) with a faint high tone for mage/priest; no recorded blade clip and no random notes. Hits are spaced 120 ms
apart; crits add a soft low thump and one quiet high note. Slash no longer adds a note.

## Monster death sound and the sound picker

The disliked "เอือ" was the recorded `die1-3.mp3` groan played on every monster kill (`kill` cue). Those takes are no
longer loaded or played. `kill` now plays a short non-voice sound from `KILL_STYLES` (default "ฟุ้บ" — soft smoke puff, chosen by the owner; others: วิ้ง soft puff + two
high notes; also ฟุ้บ, ป๊อป ๆ, ติ๊ง, เงียบ ๆ), spaced at least 80 ms apart. Monster-hit sounds come from `HIT_STYLES`
(default "ป๊อก"). `/hit-sounds.html` lets you audition both sets; its "เลือก" button only saves to that browser
(`tilmo-kill-style` / `tilmo-hit-style`), so change the defaults in `src/sound.js` to change them for everyone.

Effects volume: `SFX_LEVEL = 0.5` in `src/sound.js` halves every effect (about −6 dB), including its reverb send. Music level is unchanged.

## Big fights: combat sound budget

At high level with crowds the game asks for ~75 combat sounds per second, which was tiring. `src/sfx-limit.js`
(`SfxLimiter`, used by `sfx()`) lets at most 3 combat effects start per 0.3 s (≈10/s). Each one that joins a busy moment
is quieter (1, 0.69, 0.53), and every combat effect has its own minimum spacing (kill 0.2 s, hit 0.16 s, crit 0.2 s,
coin/slash/cast 0.12 s, swing/shot/arrow 0.08 s, spell/holy 0.15 s). UI, rewards, level-up, boss and hurt sounds are
never thinned. Measured locally with 90 slimes: 74.5 cues/s requested, ~10/s played. Test: `tests/sfx-limit.test.mjs`.
New file to deploy with sound.js: `src/sfx-limit.js`.

## Boss entrance sound (no more "cow")

The `roar` cue (boss summoned/appears, boss rage, nova attack, joining the world boss) played the CC0 `roar1-3.mp3`
slowed to 0.72×, which players said sounded like a cow; `bossDown` also used it at 0.55×. Those takes are no longer
loaded. `roar` now plays one of `BOSS_STYLES` (default "ตูม ตูม" war drums; also ก้อง gong, วูบ dark magic swell,
เปรี้ยง thunder), selectable on `/hit-sounds.html`; `bossDown` keeps its low boom and victory notes without the roar.
