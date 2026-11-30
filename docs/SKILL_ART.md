# AI skill artwork

Generated with the built-in image_gen tool. The exact prompt is in SKILL_ART_PROMPT.txt. The original PNG and optimized WebP live in assets/ui/skills/skill-atlas-v1.{png,webp}. Runtime uses the 584 KiB WebP once for all 42 skills; src/skill-art.js contains the stable skill-to-region mapping. Regions account for uneven painted grid boundaries to prevent neighbouring icons bleeding into small buttons.

Shown in the combat HUD, equipped slots, skill grid and selected-skill detail. Button names, levels, cooldowns and locked-state shading remain available.

Local browser verified the skill screen and no console errors. Syntax checks and 104 tests passed; all 42 model skill IDs map to artwork. Deployed to /opt/tilmo/releases/20261123-ai-skill-art, stamp skillart1. Previous release /opt/tilmo/releases/20261123-ascended8 retained. Public atlas HTTP 200 and SHA-256 matches local asset; public game imports the stamped artwork module. Relay stayed active.
