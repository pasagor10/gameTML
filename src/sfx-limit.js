// Keeps big fights easy on the ears: combat effects share a small budget per moment, and each one gets
// quieter as the room gets busier. UI, rewards and warnings are never thinned.
export const COMBAT = new Set(['hit', 'crit', 'kill', 'swing', 'slash', 'shot', 'arrow', 'volley', 'cast', 'spell', 'holy', 'smite', 'coin']);
export const MIN_GAP = {kill: 0.2, hit: 0.16, crit: 0.2, swing: 0.08, slash: 0.12, shot: 0.08, arrow: 0.08, cast: 0.12, spell: 0.15, holy: 0.15, smite: 0.2, coin: 0.12};
export const WINDOW = 0.3, BUDGET = 3;
export class SfxLimiter {
  constructor() {this.last = new Map();this.recent = [];}
  // Returns the volume multiplier to play at (0..1), or 0 to skip.
  allow(name, t, gap = 0.03) {
    if (t - (this.last.get(name) ?? -1e9) < Math.max(gap, COMBAT.has(name) ? MIN_GAP[name] || 0 : 0)) return 0;
    if (!COMBAT.has(name)) {this.last.set(name, t);return 1;}
    this.recent = this.recent.filter(x => t - x < WINDOW);
    if (this.recent.length >= BUDGET) return 0;
    const busy = this.recent.length;this.recent.push(t);this.last.set(name, t);
    return 1 / (1 + 0.45 * busy);
  }
}
