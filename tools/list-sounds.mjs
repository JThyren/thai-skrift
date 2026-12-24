// Listar allt som appen läser upp, med ton enligt appens egna regler (js/tones.js).
// node tools/list-sounds.mjs > sounds.json
import { CONSONANTS, VOWELS_FLAT, spokenName } from '../js/data.js';
import { computeTone, randomSyllable } from '../js/tones.js';
let seed = 7; // samma urval varje gång
Math.random = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const out = new Map();
const add = (text, init, vowel, fin, tone) => { if (!out.has(text)) out.set(text, { text, syl: [[init, vowel, fin, tone]] }); };
for (const c of CONSONANTS) {
  if (c.kind === 'obsolete') continue;
  for (const v of VOWELS_FLAT) {
    const long = v.len === 'lång';
    const live = long || ['อำ', 'ไอ', 'ใอ', 'เอา'].includes(v.v);
    add(v.v.replace('อ', c.ch), c.init, v.r, '', computeTone(c.cls, live, long, '').tone);
  }
}
for (const [t, f, tone] of [['กาก', 'k', 'low'], ['กาด', 't', 'low'], ['กาบ', 'p', 'low'], ['กาง', 'ng', 'mid'], ['กาน', 'n', 'mid'], ['กาม', 'm', 'mid'], ['กาย', 'i', 'mid'], ['กาว', 'o', 'mid']]) add(t, 'k', 'aa', f, tone);
// Tonövningen: lika många stavelser av varje ton
const per = { mid: 0, low: 0, falling: 0, high: 0, rising: 0 };
for (let i = 0; i < 60000 && Object.values(per).some((n) => n < 120); i++) {
  const s = randomSyllable();
  if (per[s.tone] >= 120 || out.has(s.text)) continue;
  const base = s.rom.normalize('NFD').replace(/[\u0300-\u0302\u030C]/g, '').normalize('NFC');
  const init = s.c.init === 'ʔ' ? '' : s.c.init;
  const [, vowel, fin] = base.slice(init.length).match(/^([aeiouɛ]+)(ng|[nmktp])?$/);
  add(s.text, s.c.init, vowel, fin || '', s.tone); per[s.tone]++;
}
process.stdout.write(JSON.stringify({ names: CONSONANTS.map((c) => ({ ch: c.ch, cls: c.cls, init: c.init, text: spokenName(c), rom: c.nameRom })), syllables: [...out.values()], per }));
