export function leaderboard(real = [], me = null) {
  const key = p => `${p.name}|${p.job}`, seen = new Set(), rows = [];
  for (const p of real) if (!p.npc && !seen.has(key(p))) {seen.add(key(p));rows.push(p);}
  if (me && !seen.has(key(me))) rows.push(me);
  rows.sort((a, b) => b.level - a.level || b.cleared - a.cleared || b.cp - a.cp);
  return rows.map((p, i) => ({...p, rank: i + 1, you: !!me && key(p) === key(me)}));
}
