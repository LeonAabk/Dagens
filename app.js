import { games, groups } from './games.js';
import { todayKey, loadState, saveState, toggle, progress, grouped } from './state.js';

const store = (() => {
  try { return window.localStorage; } catch { return null; }
})();

const $ = id => document.getElementById(id);
let state = loadState(store, new Date());
let editing = false;

const icon = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>',
  eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><line x1="2" x2="22" y1="2" y2="22"/></svg>',
};

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function row(g, i) {
  const done = state.done.includes(g.id);
  const hidden = state.hidden.includes(g.id);
  const num = String(i + 1).padStart(2, '0');
  const play = g.url
    ? `<a class="play" href="${esc(g.url)}" target="_blank" rel="noopener">Spill ${icon.out}<span class="sr"> ${esc(g.name)} (åpnes i ny fane)</span></a>`
    : `<span class="soon">Lenke kommer</span>`;
  const action = editing
    ? `<button type="button" class="vis" data-hide="${g.id}" aria-pressed="${!hidden}">
         ${hidden ? icon.eyeOff : icon.eye}<span>${hidden ? 'Skjult' : 'Vises'}</span>
       </button>`
    : `${play}
       <button type="button" class="tick" data-done="${g.id}" aria-pressed="${done}">
         ${icon.check}<span class="sr">${done ? 'Merk som ikke spilt' : 'Merk som spilt'}: ${esc(g.name)}</span>
       </button>`;
  return `<li class="game${done && !editing ? ' is-done' : ''}${hidden ? ' is-hidden' : ''}">
    <span class="num">${num}</span>
    <div class="info"><h4>${esc(g.name)}</h4><p>${esc(g.about)}</p></div>
    <div class="actions">${action}</div>
  </li>`;
}

function render() {
  const fmt = new Intl.DateTimeFormat('nb-NO', { weekday: 'long', day: 'numeric', month: 'long' });
  const d = fmt.format(new Date());
  $('date').textContent = d.charAt(0).toUpperCase() + d.slice(1);

  const p = progress(games, state);
  $('count').innerHTML = p.total === 0
    ? 'Ingen spill på listen'
    : p.done === p.total
      ? '<strong>Alt er gjort i dag.</strong> Nye oppgaver i morgen.'
      : `<strong>${p.done} av ${p.total}</strong> gjort i dag`;
  $('bar-fill').style.width = p.total ? `${(p.done / p.total) * 100}%` : '0';

  let n = 0;
  const visible = g => editing || !state.hidden.includes(g.id);
  $('games').innerHTML = grouped(games, groups, visible).map(({ group, games: list }) => {
    const shown = list.filter(g => !state.hidden.includes(g.id));
    const done = shown.filter(g => state.done.includes(g.id)).length;
    const tally = editing ? '' : `<span class="group-count">${done}/${shown.length}</span>`;
    return `<section class="group">
      <h3 class="group-title"><span>${esc(group)}</span>${tally}</h3>
      <ol class="games">${list.map(g => row(g, n++)).join('')}</ol>
    </section>`;
  }).join('');
  $('empty').hidden = editing || p.total > 0;
  $('edit-hint').hidden = !editing;
  $('edit').setAttribute('aria-pressed', String(editing));
  $('edit').querySelector('span').textContent = editing ? 'Ferdig' : 'Tilpass';
}

function update(next) {
  state = { ...state, ...next };
  saveState(store, state);
  render();
}

$('games').addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.done) update({ done: toggle(state.done, t.dataset.done) });
  if (t.dataset.hide) update({ hidden: toggle(state.hidden, t.dataset.hide) });
});

$('edit').addEventListener('click', () => {
  editing = !editing;
  render();
});

// Siden kan stå åpen over midnatt: les tilstanden på nytt når fanen vises igjen.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.day !== todayKey(new Date())) {
    state = loadState(store, new Date());
    render();
  }
});

render();
