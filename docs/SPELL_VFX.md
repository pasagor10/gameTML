# Dimensional spell VFX

Live release `/opt/tilmo/releases/20261123-spell-spectacle`, version `spellfx1`. Rollback: `/opt/tilmo/releases/20261123-ai-skill-art`. Static files only; relay stayed active.

The built-in image_gen tool produced assets/ui/vfx/spell-atlas-v1.png from the exact prompt in SPELL_VFX_PROMPT.txt. Runtime loads the 380 KiB WebP sibling once. Sixteen isolated black-backed textures composite with screen blending, animated with travel, rotation, expansion, ground accents and fading. Images have a procedural fallback while loading.

src/skill-spectacle.js handles large swords, dragon storm, cosmic vortex, meteor, solar nova, orbital beam, missile volleys, railgun, explosions, ice, crescent waves and lightning. src/skill-fx.js dispatches these enhanced paths; original effects remain fallback for other types. Model changes add optional visual skill IDs to existing effects and zones; damage, radius, timers and cooldowns are retained.

Validation: 106 tests pass, including visual identity, balanced canvas state and finite geometry at start/middle/end of effects. Local actual combat rendered on desktop and 390px mobile breakpoint without console errors; desktop sample about 59–60 FPS and 1.8–1.9ms CPU p95 on this machine, not a device-wide performance guarantee. Public versioned renderer import verified; public VFX WebP HTTP 200 and SHA-256 matches local. Preview output/skill-vfx-preview.jpg; combat screenshot output/skill-vfx-in-game.jpg.

## Reduced Canvas effects (user preference)

Replaced the runtime spectacle renderer with the original Canvas paths, gently enhanced. No AI VFX textures are imported or loaded by combat; skill-menu AI icons stay unchanged. Zones render at 48% opacity with a 150 world-unit decorative radius cap; bursts render at 65% opacity with a 160-unit radius cap. Fewer arms, sparks and rings; no tall light pillars. Modest filled crescent, small faceted meteor and compact forked lightning add form. Gameplay damage and hit areas remain unchanged; these caps affect decorative visuals only.

Live release `/opt/tilmo/releases/20261123-canvas-fx-light`, stamp `canvaslight1`; prior release retained. Existing tests updated to exercise the active Canvas renderer. 106 tests pass; actual gameplay checked without browser errors, approximately 60 FPS on the local desktop sample. Public renderer verified to have no spectacle module import.
