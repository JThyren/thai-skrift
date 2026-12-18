// Framsteg sparas lokalt på telefonen (localStorage).
const KEY = 'thai-skrift-v1';

const defaults = () => ({ done: {}, cards: {}, settings: { deva: true, rom: true } });

let state = load();

function load() {
  try {
    return { ...defaults(), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return defaults();
  }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export const store = {
  get settings() { return state.settings; },
  setSetting(k, v) { state.settings[k] = v; save(); },
  isDone(id) { return !!state.done[id]; },
  markDone(id, score) { state.done[id] = { at: Date.now(), score }; save(); },
  doneCount() { return Object.keys(state.done).length; },

  // Leitner-lådor 1–5 per kort (kort-id t.ex. "ก" eller "v:อะ")
  box(id) { return state.cards[id]?.box ?? 0; },
  record(id, correct) {
    const c = state.cards[id] || { box: 0, seen: 0, right: 0 };
    c.seen++;
    if (correct) { c.right++; c.box = Math.min(5, Math.max(1, c.box + 1)); }
    else c.box = 1;
    c.last = Date.now();
    state.cards[id] = c;
    save();
  },
  // Välj kort viktat mot svaga kort
  weightedPick(ids, n) {
    const pool = ids.map((id) => ({ id, w: 6 - this.box(id) + Math.random() * 2 }));
    pool.sort((a, b) => b.w - a.w);
    const top = pool.slice(0, Math.max(n, Math.ceil(ids.length * 0.7)));
    for (let i = top.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [top[i], top[j]] = [top[j], top[i]];
    }
    return top.slice(0, n).map((x) => x.id);
  },
  mastered(ids) { return ids.filter((id) => this.box(id) >= 4).length; },
  reset() { state = defaults(); save(); },
};
