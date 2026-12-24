import {
  CONSONANTS, byChar, ROWS, EXTRA_ROWS, COLS, CLASS_INFO, LESSONS, LESSON_LETTERS,
  VOWEL_PAIRS, VOWEL_SPECIAL, VOWELS_FLAT, spokenName, rowInfo,
} from './data.js';
import { store } from './store.js';
import { speak, hasAudio, thaiVoices, voiceLabel, selectedVoice, setVoice, onVoicesChanged, APP_VOICE, lastPlayed, setOnPlayed } from './speech.js';
import { computeTone, randomSyllable, TONES, TONE_ORDER, MARKS, toneSvg, addTone } from './tones.js';

const $view = document.getElementById('view');
const $sheet = document.getElementById('sheet');
const $toast = document.getElementById('toast');

// ---------- Hjälpfunktioner ----------
const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const uniq = (a) => [...new Set(a)];

let toastTimer;
function toast(msg) {
  $toast.textContent = msg;
  $toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $toast.classList.remove('show'), 3800);
}
const say = (text) => speak(text, { onMissing: toast });
const sayLetter = (ch) => say(spokenName(byChar[ch]));

const pill = (cls) => `<span class="pill ${cls}">${CLASS_INFO[cls].short}</span>`;
const finalLabel = (f) => (f ? `-${f}` : '–');

// ---------- Kartan ----------
function tile(c, { mode = 'class', rom = true } = {}) {
  const colored = mode !== 'plain';
  const sub = mode === 'final' ? `<span class="tile-sub">${finalLabel(c.fin)}</span>` : '';
  const r = rom && mode !== 'final' ? `<span class="tile-rom">${c.init}</span>` : '';
  return `<button class="tile ${colored ? 'cls-' + c.cls : ''} ${c.kind}" data-ch="${c.ch}" aria-label="${c.ch}">
    <span class="tile-ch">${c.ch}</span>${sub}${r}</button>`;
}

const COL_SHORT = ['oasp.', 'asp.', 'tonande', 'ton. asp.', 'nasal'];

function gridHTML({ rows, mode = 'class', showAdded = false, showObsolete = false, rom = true }) {
  const keep = (c) => c.kind === 'base' || (showAdded && c.kind === 'added') || (showObsolete && c.kind === 'obsolete');
  const main = rows.filter((r) => ROWS.some((x) => x.id === r));
  const extra = rows.filter((r) => EXTRA_ROWS.some((x) => x.id === r));
  let html = '';
  if (main.length) {
    html += `<div class="grid-wrap"><table class="grid"><thead><tr><th></th>${COLS.map(
      (k) => `<th><div class="col-n">${k.n}</div>${mode !== 'plain' ? `<div class="col-cls ${k.cls}">${CLASS_INFO[k.cls].short}</div>` : `<div class="col-desc">${COL_SHORT[k.n - 1]}</div>`}</th>`
    ).join('')}</tr></thead><tbody>`;
    for (const rid of main) {
      const r = rowInfo(rid);
      html += `<tr><th class="row-h"><div>${r.sv}</div>${mode === 'final' ? `<div class="row-final">${r.final}</div>` : ''}</th>`;
      for (const k of COLS) {
        const cs = CONSONANTS.filter((c) => c.row === rid && c.col === k.n && keep(c));
        html += `<td><div class="cell">${cs.map((c) => tile(c, { mode, rom })).join('')}</div></td>`;
      }
      html += '</tr>';
    }
    html += '</tbody></table></div>';
  }
  for (const rid of extra) {
    const r = rowInfo(rid);
    const cs = CONSONANTS.filter((c) => c.row === rid && keep(c));
    html += `<div class="extra-row"><div class="extra-h">${r.sv}</div><div class="extra-tiles">${cs.map((c) => tile(c, { mode, rom })).join('')}</div></div>`;
  }
  return html;
}

function bindTiles(root) {
  root.querySelectorAll('.tile[data-ch]').forEach((b) =>
    b.addEventListener('click', () => openSheet(b.dataset.ch))
  );
}

// ---------- Detaljark ----------
function openSheet(ch) {
  const c = byChar[ch];
  const r = rowInfo(c.row);
  const col = COLS.find((k) => k.n === c.col);
  const pos = ROWS.some((x) => x.id === c.row)
    ? `${r.sv} · kolumn ${c.col} (${col.sv.toLowerCase()})`
    : r.sv;
  $sheet.innerHTML = `
    <div class="sheet-card" role="dialog" aria-modal="true">
      <button class="sheet-close" aria-label="Stäng">×</button>
      <div class="sheet-top">
        <div class="sheet-ch cls-${c.cls}">${c.ch}</div>
        <div>
          <div class="sheet-name th">${c.ch}อ ${c.name}</div>
          <div class="muted">${c.nameRom} – ${c.nameSv}</div>
          <button class="btn small play" data-say="${c.ch}">🔊 Lyssna</button>
        </div>
      </div>
      <dl class="facts">
        <dt>Klass</dt><dd>${pill(c.cls)} ${CLASS_INFO[c.cls].thai}</dd>
        <dt>Plats</dt><dd>${pos}</dd>
        <dt>Början</dt><dd><b>${c.init}</b></dd>
        <dt>Slut</dt><dd><b>${finalLabel(c.fin)}</b>${c.fin ? '' : ' <span class="muted">(används inte som slutljud)</span>'}</dd>
        ${c.kind !== 'base' ? `<dt>Typ</dt><dd>${c.kind === 'added' ? 'Thailändskt tillägg' : 'Föråldrad variant'}</dd>` : ''}
      </dl>
      ${c.note ? `<p class="note">${c.note}</p>` : ''}
    </div>`;
  $sheet.classList.add('open');
  $sheet.querySelector('.sheet-close').onclick = closeSheet;
  $sheet.querySelector('.play').onclick = () => sayLetter(c.ch);
  sayLetter(c.ch);
}
function closeSheet() { $sheet.classList.remove('open'); }
$sheet.addEventListener('click', (e) => { if (e.target === $sheet) closeSheet(); });

// ---------- Vyer ----------
function viewLearn() {
  const total = LESSONS.length;
  const done = LESSONS.filter((l) => store.isDone(l.id)).length;
  $view.innerHTML = `
    <header class="hero">
      <div class="hero-th">อักษรไทย</div>
      <h1>Lär dig thai-skriften</h1>
      <p>Med den indiska skriftkartan som nyckel – lär dig var bokstaven sitter, så följer ljud, klass och ton.</p>
      <div class="progress"><div style="width:${(done / total) * 100}%"></div></div>
      <div class="muted small">${done} av ${total} lektioner klara</div>
    </header>
    <ol class="lesson-list">
      ${LESSONS.map((l, i) => `
        <li><a class="lesson ${store.isDone(l.id) ? 'done' : ''}" href="#/lesson/${l.id}">
          <span class="lesson-n">${store.isDone(l.id) ? '✓' : i + 1}</span>
          <span class="lesson-t"><b>${l.title}</b><span class="muted">${l.sub}</span></span>
          <span class="chev">›</span></a></li>`).join('')}
    </ol>`;
}

function viewLesson(id) {
  const idx = LESSONS.findIndex((l) => l.id === id);
  const l = LESSONS[idx];
  if (!l) return viewLearn();
  const next = LESSONS[idx + 1];
  const parts = l.sections.map((s) => {
    switch (s.type) {
      case 'text': return `<div class="prose">${s.html}</div>`;
      case 'tip': return `<div class="tip">💡 ${s.html}</div>`;
      case 'grid': return gridHTML({ rows: s.rows || ROWS.map((r) => r.id), mode: s.mode, showAdded: s.showAdded, rom: true });
      case 'cards': return `<div class="cards">${s.letters.map((ch) => {
        const c = byChar[ch];
        return `<button class="lcard" data-ch="${ch}"><span class="lcard-ch cls-${c.cls}">${ch}</span>
          <span class="lcard-info"><b>${c.init}</b> <span class="th">${c.name}</span><br><span class="muted">${c.nameRom} · ${c.nameSv}</span></span>
          ${pill(c.cls)}</button>`;
      }).join('')}</div>`;
      case 'vowel-pairs': return vowelPairsHTML();
      case 'tone-table': return toneTableHTML();
      default: return '';
    }
  });
  $view.innerHTML = `
    <a class="back" href="#/learn">‹ Lektioner</a>
    <h1 class="lesson-title">${l.title}</h1>
    <p class="muted">${l.sub}</p>
    ${parts.join('')}
    <div class="lesson-actions">
      ${l.quiz ? `<button class="btn primary" id="startQuiz">Testa dig</button>` : ''}
      ${!l.quiz ? `<button class="btn primary" id="markDone">Markera som klar</button>` : ''}
      ${next ? `<a class="btn" href="#/lesson/${next.id}">Nästa: ${next.title} ›</a>` : ''}
    </div>`;
  bindTiles($view);
  $view.querySelectorAll('.lcard').forEach((b) => b.addEventListener('click', () => openSheet(b.dataset.ch)));
  bindSayText($view);
  $view.querySelector('#markDone')?.addEventListener('click', () => { store.markDone(l.id, 1); toast('Bra jobbat! ✓'); location.hash = next ? `#/lesson/${next.id}` : '#/learn'; });
  $view.querySelector('#startQuiz')?.addEventListener('click', () => {
    startQuiz({
      title: l.title,
      modes: l.quiz.modes,
      letters: l.quiz.letters,
      vowels: l.quiz.vowels,
      count: 10,
      onFinish: (score) => { if (score >= 0.7) store.markDone(l.id, score); },
      backHref: `#/lesson/${l.id}`,
      nextHref: next ? `#/lesson/${next.id}` : '#/learn',
    });
  });
}

function bindSayText(root) {
  root.querySelectorAll('[data-say-text]').forEach((b) =>
    b.addEventListener('click', () => say(b.dataset.sayText))
  );
}

function vowelPairsHTML() {
  return `<div class="pairs">${VOWEL_PAIRS.map((p) => `
    <div class="pair">
      <button class="vbtn" data-say-text="${p.s}"><span class="th">${p.s}</span><span class="muted">${p.sr}</span></button>
      <button class="vbtn long" data-say-text="${p.l}"><span class="th">${p.l}</span><span class="muted">${p.lr}</span></button>
      <span class="pair-hint">${p.hint}</span>
    </div>`).join('')}
    <h3>Specialvokaler</h3>
    ${VOWEL_SPECIAL.map((v) => `<div class="pair single">
      <button class="vbtn" data-say-text="${v.v}"><span class="th">${v.v}</span><span class="muted">${v.r}</span></button>
      <span class="pair-hint">${v.hint}</span></div>`).join('')}
  </div>`;
}

function toneTableHTML() {
  const colsDef = [
    ['Levande', true, true, ''],
    ['Död, kort', false, false, ''],
    ['Död, lång', false, true, ''],
    ['อ่', true, true, '\u0E48'],
    ['อ้', true, true, '\u0E49'],
    ['อ๊', true, true, '\u0E4A'],
    ['อ๋', true, true, '\u0E4B'],
  ];
  const short = { mid: 'mellan', low: 'låg', falling: 'fall.', high: 'hög', rising: 'stig.' };
  const rows = ['M', 'H', 'L'].map((cls) => `<tr><th>${pill(cls)}</th>${colsDef.map(([, live, long, mark]) => {
    if ((mark === '\u0E4A' || mark === '\u0E4B') && cls !== 'M') return '<td class="na">–</td>';
    const { tone } = computeTone(cls, live, long, mark);
    return `<td class="t-${tone}">${toneSvg(tone, 26)}<div>${short[tone]}</div></td>`;
  }).join('')}</tr>`).join('');
  return `<div class="grid-wrap"><table class="tone-table"><thead><tr><th></th>
    <th colspan="3">Inget tonmärke</th><th colspan="4">Tonmärke</th></tr><tr><th></th>${colsDef.map(([h]) => `<th class="${h.startsWith('อ') ? 'th big' : ''}">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

function viewMap() {
  const s = store.settings;
  const showAdded = s.added ?? true;
  const showObs = s.obsolete ?? false;
  $view.innerHTML = `
    <h1>Skriftkartan</h1>
    <p class="muted">Tryck på en bokstav för att höra den och se detaljer.</p>
    <div class="toggles">
      <label><input type="checkbox" id="tRom" ${s.rom ? 'checked' : ''}> Ljud</label>
      <label><input type="checkbox" id="tAdded" ${showAdded ? 'checked' : ''}> Tillägg</label>
      <label><input type="checkbox" id="tObs" ${showObs ? 'checked' : ''}> Föråldrade</label>
      <label><input type="checkbox" id="tFinal" ${s.finalMode ? 'checked' : ''}> Slutljud</label>
    </div>
    <div class="legend">${pill('M')} ${pill('H')} ${pill('L')}</div>
    ${gridHTML({ rows: [...ROWS, ...EXTRA_ROWS].map((r) => r.id), mode: s.finalMode ? 'final' : 'class', showAdded, showObsolete: showObs, rom: s.rom })}
    <div class="tip">💡 Kolumn 1 = mellan, kolumn 2 = hög, kolumn 3–5 = låg. Halvvokalerna är låga, väsljuden höga.</div>`;
  const bind = (id, key) => $view.querySelector(id).addEventListener('change', (e) => { store.setSetting(key, e.target.checked); viewMap(); });
  bind('#tRom', 'rom'); bind('#tAdded', 'added'); bind('#tObs', 'obsolete'); bind('#tFinal', 'finalMode');
  bindTiles($view);
}

const MODES = {
  sound: { t: 'Ljud', d: 'Se bokstaven – välj ljudet', icon: 'ก→k' },
  listen: { t: 'Lyssna', d: 'Hör namnet – välj bokstaven', icon: '🔊' },
  class: { t: 'Klass', d: 'Mellan, hög eller låg?', icon: '◐' },
  map: { t: 'Kartan', d: 'Placera bokstaven i kartan', icon: '▦' },
  final: { t: 'Slutljud', d: 'Hur låter den i slutet?', icon: '-k' },
  vowel: { t: 'Vokaler', d: 'Läs vokalen', icon: 'อา' },
  tone: { t: 'Toner', d: 'Räkna ut tonen', icon: '〰' },
  syllable: { t: 'Stavelser', d: 'Hör stavelsen – välj stavningen', icon: 'กา' },
};

function unlockedLetters() {
  const set = new Set();
  for (const l of LESSONS) if (store.isDone(l.id)) {
    (LESSON_LETTERS[l.id] || []).forEach((c) => set.add(c));
    (l.quiz?.letters || []).forEach((c) => set.add(c));
  }
  return [...set];
}

function viewPractice() {
  const unlocked = unlockedLetters();
  const all = CONSONANTS.filter((c) => c.kind !== 'obsolete').map((c) => c.ch);
  const scope = store.settings.scope || (unlocked.length >= 5 ? 'mine' : 'all');
  const pool = scope === 'mine' && unlocked.length >= 5 ? unlocked : all;
  $view.innerHTML = `
    <h1>Öva</h1>
    <div class="seg" role="tablist">
      <button class="${scope === 'mine' ? 'on' : ''}" data-scope="mine" ${unlocked.length < 5 ? 'disabled' : ''}>Mina bokstäver (${unlocked.length})</button>
      <button class="${scope === 'all' ? 'on' : ''}" data-scope="all">Alla (${all.length})</button>
    </div>
    ${unlocked.length < 5 ? '<p class="muted small">Klara några lektioner så kan du öva på just dina bokstäver.</p>' : ''}
    <div class="stat">Behärskade: <b>${store.mastered(pool)}</b> / ${pool.length}</div>
    <div class="mastery">${pool.map((ch) => `<span class="m-dot b${store.box(ch)}" title="${ch}">${ch}</span>`).join('')}</div>
    <div class="modes">${Object.entries(MODES).map(([k, m]) => `
      <button class="mode" data-mode="${k}"><span class="mode-i">${m.icon}</span><span><b>${m.t}</b><br><span class="muted">${m.d}</span></span></button>`).join('')}
      <button class="mode mix" data-mode="mix"><span class="mode-i">✦</span><span><b>Blandat</b><br><span class="muted">Ljud, klass, karta & slutljud</span></span></button>
    </div>
    <div class="voice-card" id="voiceCard"></div>
    <button class="btn ghost small" id="reset">Nollställ framsteg</button>`;
  renderVoiceCard();
  $view.querySelectorAll('[data-scope]').forEach((b) => b.addEventListener('click', () => { store.setSetting('scope', b.dataset.scope); viewPractice(); }));
  $view.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
    const m = b.dataset.mode;
    startQuiz({
      title: m === 'mix' ? 'Blandat' : MODES[m].t,
      modes: m === 'mix' ? ['sound', 'class', 'map', 'final', 'listen'] : [m],
      letters: pool,
      vowels: m === 'vowel',
      count: 15,
      backHref: '#/practice',
    });
  }));
  $view.querySelector('#reset').addEventListener('click', () => {
    if (confirm('Vill du nollställa alla framsteg?')) { store.reset(); viewPractice(); }
  });
}

const VERSION = 13; // samma nummer som CACHE i sw.js
function renderVoiceCard() {
  const el = document.getElementById('voiceCard');
  if (!el) return;
  const cur = selectedVoice();
  const opts = [[APP_VOICE, 'Appens röst (rekommenderas)'], ...thaiVoices().map((v) => [v.voiceURI, `Telefonen: ${voiceLabel(v)}`])];
  el.innerHTML = `
    <h3>Röst för uppläsning</h3>
    <div class="voice-row">
      <select id="voiceSel">${opts.map(([id, t]) => `<option value="${id}" ${id === cur ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <button class="btn small" id="voiceTest">🔊 Testa</button>
    </div>
    <p class="muted small">Appens röst är datorgenererad, med tonen inställd stavelse för stavelse.</p>
    <p class="small" id="voiceInfo"></p>`;
  const info = () => {
    const p = document.getElementById('voiceInfo');
    if (p) p.textContent = `Version ${VERSION}${lastPlayed ? ` · Spelade: ${lastPlayed}` : ''}`;
  };
  info();
  setOnPlayed(info);
  const test = () => sayLetter('ข');
  el.querySelector('#voiceSel').addEventListener('change', (e) => { setVoice(e.target.value); test(); });
  el.querySelector('#voiceTest').addEventListener('click', test);
}
onVoicesChanged(renderVoiceCard);

function viewTones() {
  const st = { cls: 'M', live: true, long: true, mark: '' };
  $view.innerHTML = `
    <h1>Toner</h1>
    <p class="muted">Räkna ut tonen steg för steg.</p>
    <div class="calc">
      <div class="calc-row"><span>Klass</span><div class="seg" data-k="cls">
        <button data-v="M">Mellan</button><button data-v="H">Hög</button><button data-v="L">Låg</button></div></div>
      <div class="calc-row"><span>Stavelse</span><div class="seg" data-k="live">
        <button data-v="1">Levande</button><button data-v="0">Död</button></div></div>
      <div class="calc-row"><span>Vokal</span><div class="seg" data-k="long">
        <button data-v="0">Kort</button><button data-v="1">Lång</button></div></div>
      <div class="calc-row"><span>Tonmärke</span><div class="seg marks" data-k="mark">
        ${Object.entries(MARKS).map(([m, x]) => `<button data-v="${m}" class="${m ? 'th big' : ''}">${m ? 'อ' + m : 'inget'}</button>`).join('')}</div></div>
      <div class="calc-out" id="calcOut"></div>
    </div>
    <div class="prose"><p><b>Levande</b> = lång vokal, eller slutar på -m, -n, -ng, -i, -o.<br><b>Död</b> = kort vokal utan slutljud, eller slutar på -k, -t, -p.</p></div>
    ${toneTableHTML()}
    <div class="tones-legend">${TONE_ORDER.map((t) => `<span>${toneSvg(t, 30)} ${TONES[t].sv} <span class="th">${TONES[t].thai}</span></span>`).join('')}</div>
    <button class="btn primary wide" id="toneQuiz">Träna på stavelser</button>`;
  const upd = () => {
    $view.querySelectorAll('.seg[data-k]').forEach((seg) => {
      const k = seg.dataset.k;
      seg.querySelectorAll('button').forEach((b) => {
        const v = k === 'live' || k === 'long' ? b.dataset.v === '1' : b.dataset.v;
        b.classList.toggle('on', st[k] === v);
        if (k === 'mark') b.disabled = (b.dataset.v === '\u0E4A' || b.dataset.v === '\u0E4B') && st.cls !== 'M';
      });
    });
    if ((st.mark === '\u0E4A' || st.mark === '\u0E4B') && st.cls !== 'M') st.mark = '';
    const { tone, why } = computeTone(st.cls, st.live, st.long, st.mark);
    $view.querySelector('#calcOut').innerHTML = `${toneSvg(tone, 56)}<div><b>${TONES[tone].sv}</b> <span class="th">${TONES[tone].thai}</span><div class="muted">${why}</div></div>`;
  };
  $view.querySelectorAll('.seg[data-k] button').forEach((b) => b.addEventListener('click', () => {
    const k = b.parentElement.dataset.k;
    st[k] = k === 'live' || k === 'long' ? b.dataset.v === '1' : b.dataset.v;
    upd();
  }));
  upd();
  $view.querySelector('#toneQuiz').addEventListener('click', () => startQuiz({ title: 'Toner', modes: ['tone'], count: 12, backHref: '#/tones' }));
}

// ---------- Ljuda: konsonant + vokal ----------
const SYL_CONS = CONSONANTS.filter((c) => c.kind !== 'obsolete');
const LIVE_SPECIAL = ['อำ', 'ไอ', 'ใอ', 'เอา'];
const sylText = (c, v) => v.v.replace('อ', c.ch); // första อ är platshållaren
function sylInfo(c, v) {
  const long = v.len === 'lång';
  const live = long || LIVE_SPECIAL.includes(v.v);
  const { tone, why } = computeTone(c.cls, live, long, '');
  const rom = addTone((c.init === 'ʔ' ? '' : c.init) + v.r, tone);
  return { text: sylText(c, v), tone, why, rom, live, long };
}

const sylState = { c: 'ก', v: 1, mode: 'explore' };

function viewSyllables() {
  const c = byChar[sylState.c];
  const v = VOWELS_FLAT[sylState.v];
  const info = sylInfo(c, v);
  const pairs = VOWELS_FLAT.filter((x) => !VOWEL_SPECIAL.some((s) => s.v === x.v));
  const specials = VOWELS_FLAT.filter((x) => VOWEL_SPECIAL.some((s) => s.v === x.v));
  const vbtn = (x) => {
    const idx = VOWELS_FLAT.indexOf(x);
    return `<button class="vchip ${idx === sylState.v ? 'on' : ''} ${x.len === 'lång' ? 'long' : ''}" data-v="${idx}"><span class="th">${sylText(c, x)}</span></button>`;
  };
  $view.innerHTML = `
    <h1>Ljuda</h1>
    <p class="muted">Sätt ihop en konsonant och en vokal och hör hur de låter tillsammans.</p>
    <div class="syl-card">
      <button class="syl-big th" id="sylPlay">${info.text}</button>
      <div class="syl-meta">${toneSvg(info.tone, 34)} <b>${TONES[info.tone].sv}</b> <span class="muted">· ${info.rom}</span></div>
      <div class="muted small">${c.ch} ${({ M: 'mellanklass', H: 'högklass', L: 'lågklass' })[c.cls]} + ${info.long ? 'lång' : 'kort'} vokal ${v.v} → ${info.live ? 'levande' : 'död'} stavelse → ${TONES[info.tone].sv.toLowerCase()}</div>
      <div class="syl-actions">
        <button class="btn small" id="sylSay">🔊 Lyssna</button>
        <button class="btn small" id="sylRand">🎲 Slumpa</button>
        <button class="btn small primary" id="sylQuiz">Öva</button>
      </div>
    </div>
    <h3>Konsonant</h3>
    <div class="cchips">${SYL_CONS.map((x) => `<button class="cchip th cls-${x.cls} ${x.ch === sylState.c ? 'on' : ''}" data-c="${x.ch}">${x.ch}</button>`).join('')}</div>
    <h3>Vokal <span class="muted small">(kort · lång)</span></h3>
    <div class="vchips">${pairs.map(vbtn).join('')}</div>
    <div class="vchips specials">${specials.map(vbtn).join('')}</div>
    <div class="tip">💡 Byt konsonant och lyssna på hur tonen ändras med klassen. Låg- och mellanklass ger mellanton med lång vokal, högklass ger stigande ton.</div>`;
  const play = () => say(info.text);
  $view.querySelector('#sylPlay').addEventListener('click', play);
  $view.querySelector('#sylSay').addEventListener('click', play);
  $view.querySelector('#sylRand').addEventListener('click', () => {
    sylState.c = SYL_CONS[Math.floor(Math.random() * SYL_CONS.length)].ch;
    sylState.v = Math.floor(Math.random() * VOWELS_FLAT.length);
    rerenderSyl();
  });
  $view.querySelector('#sylQuiz').addEventListener('click', () => startQuiz({ title: 'Stavelser', modes: ['syllable'], count: 12, backHref: '#/syllables' }));
  $view.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { sylState.c = b.dataset.c; rerenderSyl(); }));
  $view.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { sylState.v = +b.dataset.v; rerenderSyl(); }));
}
function rerenderSyl() {
  const y = window.scrollY;
  viewSyllables();
  window.scrollTo(0, y);
  say(sylInfo(byChar[sylState.c], VOWELS_FLAT[sylState.v]).text);
}

function syllableQuestion() {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const c = pick(SYL_CONS);
  const v = pick(VOWELS_FLAT);
  const info = sylInfo(c, v);
  const opts = new Set([info.text]);
  // två med samma konsonant men annan vokal, en med samma vokal men annan konsonant
  for (const x of shuffle(VOWELS_FLAT)) { if (opts.size >= 3) break; opts.add(sylText(c, x)); }
  for (const x of shuffle(SYL_CONS)) { if (opts.size >= 4) break; if (x.init !== c.init) opts.add(sylText(x, v)); }
  const list = shuffle([...opts]);
  return {
    id: null, mode: 'syllable', prompt: `<button class="play-big" id="replay">🔊</button>`, q: 'Vilken stavelse hörde du?',
    opts: list.map((t) => ({ v: t, label: t, th: true })), answer: info.text,
    explain: `<span class="th">${info.text}</span> = <span class="th">${c.ch}</span> + <span class="th">${v.v}</span> · ${TONES[info.tone].sv.toLowerCase()}<br><span class="muted">Tryck på 🔊 för att höra den igen.</span>`,
    before: () => say(info.text),
  };
}

// ---------- Quiz ----------
const ALL_FINALS = ['k', 't', 'p', 'ng', 'n', 'm', 'i', 'o'];
// Typstavelse för varje slutljud: กา + representativ slutkonsonant
const FINAL_SYL = { k: 'กาก', t: 'กาด', p: 'กาบ', ng: 'กาง', n: 'กาน', m: 'กาม', i: 'กาย', o: 'กาว' };

function makeQuestion(mode, ch, letters) {
  const c = byChar[ch];
  const others = (pool, correct, n = 3) => shuffle(pool.filter((x) => x !== correct)).slice(0, n);
  switch (mode) {
    case 'sound': {
      // Fyra ljud från olika konsonanter (olika begynnelseljud) – ett är rätt
      const used = new Set([c.init]);
      const distract = [];
      for (const x of shuffle(CONSONANTS.filter((x) => x.kind !== 'obsolete'))) {
        if (distract.length === 3) break;
        if (!used.has(x.init)) { used.add(x.init); distract.push(x.ch); }
      }
      const opts = shuffle([ch, ...distract]);
      return {
        id: ch, mode, prompt: big(ch), q: 'Vilket ljud hör till bokstaven? Lyssna och välj.',
        opts: opts.map((o, n) => ({ v: o, label: `<span class="opt-n">${n + 1}</span><span class="opt-spk">🔊</span>`, reveal: `<span class="opt-n">${n + 1}</span><span class="th opt-ch">${o}</span><span class="th opt-name">${byChar[o].name}</span>`, play: () => sayLetter(o), audio: true })),
        answer: ch,
        explain: `<span class="th">${c.ch}อ ${c.name}</span> · ${pill(c.cls)}<br><span class="muted">Rätt svar: nummer ${opts.indexOf(ch) + 1}. Tryck på knapparna för att höra ljuden igen.</span>`,
        after: () => sayLetter(ch),
      };
    }
    case 'class': {
      return { id: ch, mode, prompt: bigWithListen(c), q: 'Vilken klass? Lyssna på tonen med lång (า) och kort (ะ) vokal.', opts: ['M', 'H', 'L'].map((k) => ({ v: k, label: CLASS_INFO[k].short, cls: k })), answer: c.cls, explain: explainClass(c) + classTones(c), after: () => sayLetter(ch) };
    }
    case 'final': {
      const opts = shuffle([c.fin, ...others(ALL_FINALS, c.fin)]);
      return {
        id: ch, mode, prompt: big(ch), q: 'Hur låter den i slutet av en stavelse? Lyssna och välj.',
        opts: opts.map((o, n) => ({ v: o, label: `<span class="opt-n">${n + 1}</span><span class="opt-spk">🔊</span>`, reveal: `<span class="opt-n">${n + 1}</span><span class="th opt-ch">${FINAL_SYL[o]}</span>`, play: () => say(FINAL_SYL[o]), audio: true })),
        answer: c.fin,
        explain: explainFinal(c, opts.indexOf(c.fin) + 1),
        after: () => say(FINAL_SYL[c.fin]),
      };
    }
    case 'listen': {
      let cand = shuffle(letters.filter((x) => x !== ch)).slice(0, 3);
      if (cand.length < 3) cand = [...cand, ...others(CONSONANTS.filter((x) => x.kind !== 'obsolete' && !cand.includes(x.ch)).map((x) => x.ch), ch, 3 - cand.length)];
      const opts = shuffle([ch, ...cand]);
      return { id: ch, mode, prompt: `<button class="play-big" id="replay">🔊</button>`, q: 'Vilken bokstav hörde du?', opts: opts.map((o) => ({ v: o, label: o, th: true })), answer: ch, explain: explainLetter(c), before: () => sayLetter(ch) };
    }
    case 'map': {
      return { id: ch, mode, prompt: bigWithListen(c), q: 'Var sitter den på kartan? Tryck på rätt ruta.', map: true, answer: `${c.row}:${c.col}`, explain: explainLetter(c), after: () => sayLetter(ch) };
    }
    default: return null;
  }
}

function vowelQuestion() {
  const v = VOWELS_FLAT[Math.floor(Math.random() * VOWELS_FLAT.length)];
  const label = (x) => `${x.r} (${x.len})`;
  const pool = uniq(VOWELS_FLAT.map(label));
  const opts = shuffle([label(v), ...shuffle(pool.filter((x) => x !== label(v))).slice(0, 3)]);
  return { id: 'v:' + v.v, mode: 'vowel', prompt: big(v.v), q: 'Vilken vokal är det?', opts: opts.map((o) => ({ v: o, label: o })), answer: label(v), explain: `<span class="th">${v.v}</span> = <b>${v.r}</b> (${v.len}) – ${v.hint}`, after: () => say(v.v) };
}

function toneQuestion() {
  let s = randomSyllable();
  for (let i = 0; i < 400 && !hasAudio(s.text); i++) s = randomSyllable(); // helst en som appens röst kan
  return {
    id: null, mode: 'tone', prompt: big(s.text), q: 'Vilken ton har stavelsen?',
    opts: TONE_ORDER.map((t) => ({ v: t, label: `${toneSvg(t, 28)} ${TONES[t].sv}`, html: true })),
    answer: s.tone,
    explain: `<ol class="steps">${s.steps.map((x) => `<li>${x}</li>`).join('')}<li><b>${s.why}</b></li></ol><div class="muted">Uttal: <b>${s.rom}</b> · påhittad övningsstavelse</div>`,
    after: () => say(s.text),
  };
}

// Bokstaven med lyssnarknappar: namnet, lång vokal och kort vokal
function bigWithListen(c) {
  const btns = [[spokenName(c), 'Namn'], [c.ch + 'า', c.ch + 'า'], [c.ch + 'ะ', c.ch + 'ะ']]
    .map(([t, label]) => `<button class="btn small" data-hear="${t}">🔊 <span class="th">${label}</span></button>`).join('');
  return `<div>${big(c.ch)}<div class="q-listen">${btns}</div></div>`;
}
const big = (t) => `<div class="q-big th">${t}</div>`;
function explainLetter(c) {
  const r = rowInfo(c.row);
  return `<span class="th">${c.ch}อ ${c.name}</span> · ${pill(c.cls)}<br><span class="muted">${r.sv}${ROWS.some((x) => x.id === c.row) ? `, kolumn ${c.col}` : ''}</span>`;
}
// Klassen hörs på tonerna i lång och kort öppen stavelse
function classTones(c) {
  const t = (long) => TONES[computeTone(c.cls, long, long, '').tone].sv.toLowerCase();
  return `<br><span class="muted">Så hörs det: <span class="th">${c.ch}า</span> ${t(true)}, <span class="th">${c.ch}ะ</span> ${t(false)}</span>`;
}
function explainClass(c) {
  let why;
  if (c.row === 'semi') why = 'Halvvokal → låg';
  else if (c.row === 'sib') why = c.ch === 'อ' ? 'Vokalbärare → mellan' : c.ch === 'ฮ' ? 'Tillägg, partner till ห → låg' : 'Väsljud → hög';
  else if (c.kind === 'added') why = c.col === 1 ? 'Tillägg i kolumn 1 → mellan' : `Tillägg, ärver klass från ${CONSONANTS.find((x) => x.row === c.row && x.col === c.col && x.kind === 'base')?.ch}`;
  else why = `Kolumn ${c.col} → ${CLASS_INFO[COLS[c.col - 1].cls].short.toLowerCase()}`;
  return `${pill(c.cls)} ${why}<br><span class="th">${c.ch}อ ${c.name}</span>`;
}
function explainFinal(c, n) {
  const r = rowInfo(c.row);
  const syl = FINAL_SYL[c.fin];
  const same = syl.slice(-1);
  return `<span class="th">${c.ch}</span> i slutet låter som <span class="th">${same}</span>${same === c.ch ? '' : ` – <span class="th">กา${c.ch}</span> uttalas som <span class="th">${syl}</span>`}.<br>
    <span class="muted">${r.sv}${ROWS.some((x) => x.id === c.row) ? `-raden, kolumn ${c.col}` : ''} · Rätt svar: nummer ${n}. Tryck på knapparna för att höra ljuden igen.</span>`;
}

function mapPickerHTML() {
  let html = `<table class="grid picker"><thead><tr><th></th>${COLS.map(
    (k) => `<th><div class="col-n">${k.n}</div><div class="col-desc">${COL_SHORT[k.n - 1]}</div></th>`
  ).join('')}</tr></thead><tbody>`;
  for (const r of ROWS) {
    html += `<tr><th class="row-h">${r.sv}</th>${COLS.map((k) => `<td><button class="pick" data-a="${r.id}:${k.n}" aria-label="${r.sv} kolumn ${k.n}"></button></td>`).join('')}</tr>`;
  }
  html += '</tbody></table>';
  for (const r of EXTRA_ROWS) {
    const n = CONSONANTS.filter((c) => c.row === r.id).length;
    html += `<div class="extra-row"><div class="extra-h">${r.sv}</div><div class="extra-tiles">${Array.from({ length: n }, (_, i) => `<button class="pick" data-a="${r.id}:${i + 1}">${i + 1}</button>`).join('')}</div></div>`;
  }
  return html;
}

function startQuiz({ title, modes, letters = [], vowels = false, count = 10, onFinish, backHref = '#/learn', nextHref }) {
  const letterModes = modes.filter((m) => ['sound', 'class', 'final', 'listen', 'map'].includes(m));
  const pickLetters = [];
  while (letterModes.length && letters.length && pickLetters.length < count) pickLetters.push(...store.weightedPick(letters, Math.min(count - pickLetters.length, letters.length)));
  const qs = [];
  for (let i = 0; i < count; i++) {
    const m = modes[i % modes.length];
    if (m === 'tone') qs.push(toneQuestion());
    else if (m === 'vowel') qs.push(vowelQuestion());
    else if (m === 'syllable') qs.push(syllableQuestion());
    else {
      let ch = pickLetters[i];
      // final-läget: bara bokstäver som kan stå sist
      if (m === 'final' && !byChar[ch].fin) ch = shuffle(letters.filter((x) => byChar[x].fin))[0] || 'ก';
      qs.push(makeQuestion(m, ch, letters));
    }
  }
  const order = shuffle(qs);
  let i = 0, right = 0;

  const render = () => {
    const q = order[i];
    $view.innerHTML = `
      <div class="quiz-top"><a class="back" href="${backHref}">✕</a>
        <div class="progress"><div style="width:${(i / order.length) * 100}%"></div></div>
        <span class="muted small">${i + 1}/${order.length}</span></div>
      <div class="quiz">
        <div class="q-prompt">${q.prompt}</div>
        <p class="q-text">${q.q}</p>
        ${q.map ? mapPickerHTML() : `<div class="opts ${q.opts.length === 5 ? 'five' : ''}">${q.opts.map((o, n) => `<button class="opt ${o.cls ? 'cls-' + o.cls : ''} ${o.th ? 'th big' : ''} ${o.audio ? 'audio' : ''}" data-a="${o.v}" data-n="${n}">${o.label}</button>`).join('')}</div>`}
        <div class="feedback" id="fb"></div>
        <button class="btn primary wide" id="check" disabled>Rätta</button>
      </div>`;
    q.before?.();
    $view.querySelector('#replay')?.addEventListener('click', () => q.before());
    $view.querySelectorAll('[data-hear]').forEach((b) => b.addEventListener('click', () => say(b.dataset.hear)));
    let selected = null;
    const $check = $view.querySelector('#check');
    $view.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => {
      const o = q.opts?.[b.dataset.n];
      o?.play?.();
      if ($view.querySelector('.answered')) return;
      $view.querySelectorAll('[data-a]').forEach((x) => x.classList.toggle('sel', x === b));
      selected = b;
      $check.disabled = false;
    }));
    $check.addEventListener('click', () => {
      if (!$view.querySelector('.answered')) { if (selected) answer(selected); }
      else { i++; i < order.length ? render() : finish(); }
    });
  };

  const answer = (b) => {
    const q = order[i];
    const ok = b.dataset.a === q.answer;
    if (ok) right++;
    if (q.id) store.record(q.id, ok);
    $view.querySelector('.quiz').classList.add('answered');
    $view.querySelectorAll('[data-a]').forEach((x) => {
      x.classList.remove('sel');
      if (x.dataset.a === q.answer) x.classList.add('right');
      else if (x === b) x.classList.add('wrong');
      const o = q.opts?.[x.dataset.n];
      if (o?.reveal) x.innerHTML = o.reveal;
      if (!o?.play) x.disabled = true;
    });
    const fb = $view.querySelector('#fb');
    fb.innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><b>${ok ? 'Rätt!' : 'Inte riktigt'}</b><div>${q.explain}</div></div>`;
    const $check = $view.querySelector('#check');
    $check.textContent = i + 1 < order.length ? 'Nästa' : 'Resultat';
    q.after?.();
    $check.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const finish = () => {
    const score = right / order.length;
    onFinish?.(score);
    $view.innerHTML = `
      <div class="result">
        <div class="result-score">${right}/${order.length}</div>
        <h2>${score >= 0.9 ? 'Utmärkt! 🎉' : score >= 0.7 ? 'Bra jobbat!' : 'Fortsätt öva!'}</h2>
        <p class="muted">${title}${onFinish ? (score >= 0.7 ? ' – lektionen är klar ✓' : ' – 70 % krävs för att klara lektionen') : ''}</p>
        <div class="lesson-actions">
          <button class="btn primary" id="again">Igen</button>
          ${nextHref && score >= 0.7 ? `<a class="btn" href="${nextHref}">Fortsätt ›</a>` : ''}
          <a class="btn" href="${backHref}">Tillbaka</a>
        </div>
      </div>`;
    $view.querySelector('#again').addEventListener('click', () => startQuiz({ title, modes, letters, vowels, count, onFinish, backHref, nextHref }));
  };

  render();
}

// ---------- Router ----------
function route() {
  closeSheet();
  const h = location.hash.replace(/^#\/?/, '') || 'learn';
  const [page, arg] = h.split('/');
  document.querySelectorAll('.tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.tab === (page === 'lesson' ? 'learn' : page)));
  if (page === 'lesson') viewLesson(arg);
  else if (page === 'map') viewMap();
  else if (page === 'practice') viewPractice();
  else if (page === 'tones') viewTones();
  else if (page === 'syllables') viewSyllables();
  else viewLearn();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Ny version hämtad precis vid start: ladda om en gång så att den används direkt
  const updating = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (updating && performance.now() < 10000 && !document.querySelector('.quiz')) location.reload();
  });
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
