const KEY = 'dagens';

const pad = n => String(n).padStart(2, '0');

export function todayKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const strings = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);

export function loadState(storage, date) {
  const day = todayKey(date);
  let raw = null;
  try {
    raw = JSON.parse(storage.getItem(KEY));
  } catch {
    raw = null;
  }
  if (!raw || typeof raw !== 'object') return { day, done: [], hidden: [] };
  return {
    day,
    done: raw.day === day ? strings(raw.done) : [],
    hidden: strings(raw.hidden),
  };
}

export function saveState(storage, state) {
  try {
    storage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* privat modus eller full lagring: siden virker fortsatt */
  }
}

export function toggle(list, id) {
  return list.includes(id) ? list.filter(x => x !== id) : [...list, id];
}

export function progress(games, state) {
  const visible = games.filter(g => !state.hidden.includes(g.id));
  return {
    done: visible.filter(g => state.done.includes(g.id)).length,
    total: visible.length,
  };
}

export function grouped(games, groups, isVisible) {
  return groups
    .map(group => ({ group, games: games.filter(g => g.group === group && isVisible(g)) }))
    .filter(r => r.games.length > 0);
}
