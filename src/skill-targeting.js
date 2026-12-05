import {EXTRA_SKILLS} from './extra-classes.js';

const enemy=range=>({targeting:'enemy',range});
const self=range=>({targeting:'self',range});
const ground=range=>({targeting:'ground',range});
const extra={
  line:enemy(520),fan:enemy(480),line3:enemy(520),fan5:enemy(520),push:enemy(450),
  zone:ground(390),rain:ground(450),rain3:ground(500),aura:self(150),passive:self(0),
};

export const SKILL_TARGETING=Object.freeze({
  ...Object.fromEntries(EXTRA_SKILLS.map(skill=>[skill.id,extra[skill.pattern]])),
  fire:self(115),ice:enemy(450),spark:enemy(300),gust:ground(160),area:self(0),haste:self(0),
  whirl:self(175),wave:enemy(390),judgement:ground(340),charge:self(275),quake:ground(190),
  bladerain:ground(340),ironwill:self(0),bloodlust:self(0),
  meteor:ground(380),vortex:ground(360),nova:ground(250),blizzard2:ground(360),
  thunder:ground(380),beam:enemy(460),manaflow:self(0),arcanemind:self(0),
  scatter:enemy(275),grenade:ground(340),drone:self(320),rocket:enemy(420),
  mine:ground(175),barrage:ground(400),deadeye:self(0),quickdraw:self(0),
  heavensword:ground(600),dragonstorm:self(210),worldsplitter:enemy(710),
  starfall:ground(600),singularity:ground(600),divinenova:ground(300),
  orbital:ground(600),annihilation:enemy(650),railgun:enemy(710),
  ascension:self(0),titanbody:self(0),warlord:self(0),might:self(0),vigor:self(0),
});
