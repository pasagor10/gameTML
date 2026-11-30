// Each character owns its save, equipment, profile and run history. Legacy keys stay intact.
export const CHARACTER_LIMIT = 6;
export const LEGACY_ROSTER = 'tilmo-characters-v1';
export const RESET_HERO_PREFIX = 'hero-reset-';
export const CURRENT_ROSTER = 'tilmo-characters-v2';
const FIELDS = ['tilmo-save', 'tilmo-stash', 'tilmo-profile', 'tilmo-runs'];
export function createCharacterStore(storage, {index = LEGACY_ROSTER} = {}) {
  let state;
  const raw = storage.getItem(index);
  if (raw) {
    state = JSON.parse(raw);
    if (state.v !== 1 || !Array.isArray(state.slots) || !state.slots.length || !state.slots.some(s => s.id === state.active)) throw Error('อ่านรายชื่อตัวละครไม่ได้');
  } else if (index === CURRENT_ROSTER) {
    state = restartWithNames(storage);
    storage.setItem(index, JSON.stringify(state));
  } else {
    const id = 'hero-1';
    for (const key of FIELDS) {
      const value = storage.getItem(key);
      if (value !== null) storage.setItem(`${id}:${key}`, value);
    }
    state = {v: 1, active: id, slots: [{id}]};
    storage.setItem(index, JSON.stringify(state));
  }
  const commit = next => { storage.setItem(index, JSON.stringify(next)); state = next; };
  const freshId = () => 'hero-' + crypto.randomUUID();
  return {
    get active() { return state.active; },
    list() { return state.slots.map(s => ({...s})); },
    getItem(key, id = state.active) { return storage.getItem(`${id}:${key}`); },
    setItem(key, value) { storage.setItem(`${state.active}:${key}`, value); },
    removeItem(key) { storage.removeItem(`${state.active}:${key}`); },
    select(id) {
      if (!state.slots.some(s => s.id === id)) throw Error('ไม่พบตัวละคร');
      commit({...state, active: id});
    },
    reset() {
      // Archive the roster first. Its saves stay linked to their original IDs for recovery.
      storage.setItem('tilmo-roster-backup:' + freshId(), JSON.stringify(state));
      const id = freshId();
      commit({v: 1, active: id, slots: [{id}]});
    },
    create(profile) {
      if (state.slots.length >= CHARACTER_LIMIT) throw Error('ครบ 6 ตัวละครแล้ว');
      if (!['a','b'].includes(profile.appearance)) throw Error('ข้อมูลตัวละครไม่ถูกต้อง');
      const id = freshId();
      storage.setItem(`${id}:tilmo-profile`, JSON.stringify({...profile,job:'novice'}));
      commit({...state, active: id, slots: [...state.slots, {id}]});
      return id;
    }
  };
}

// A new roster isolates fresh progress from the old build and any open old tabs.
function restartWithNames(storage) {
  const read = key => {
    try { return JSON.parse(storage.getItem(key)); } catch { return null; }
  };
  const previous = read(LEGACY_ROSTER);
  const legacy = Array.isArray(previous?.slots) && previous.slots.length
    ? previous.slots.filter(slot => typeof slot?.id === 'string').slice(0, CHARACTER_LIMIT)
    : [{id: 'hero-1'}];
  const slots = [];
  let active;
  for (const slot of legacy) {
    const id = RESET_HERO_PREFIX + slot.id;
    const prefix = slot.id + ':';
    const run = (read(prefix + 'tilmo-save') ?? (!previous ? read('tilmo-save') : null))?.run;
    const profile = read(prefix + 'tilmo-profile') ?? (!previous ? read('tilmo-profile') : null);
    const name = [run?.name, profile?.name].find(value => typeof value === 'string' && value.trim());
    if (name && storage.getItem(id + ':tilmo-profile') === null)
      storage.setItem(id + ':tilmo-profile', JSON.stringify({name}));
    slots.push({id});
    if (slot.id === previous?.active) active = id;
  }
  if (!slots.length) slots.push({id: 'hero-' + crypto.randomUUID()});
  return {v: 1, active: active ?? slots[0].id, slots};
}
