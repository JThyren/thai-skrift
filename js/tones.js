// Tonregler och generator av övningsstavelser.
import { CONSONANTS } from './data.js';

export const TONES = {
  mid: { sv: 'Mellanton', thai: 'สามัญ', mark: '', path: 'M4 14 L36 14' },
  low: { sv: 'Låg ton', thai: 'เอก', mark: '\u0300', path: 'M4 18 Q20 22 36 26' },
  falling: { sv: 'Fallande ton', thai: 'โท', mark: '\u0302', path: 'M4 12 Q16 2 36 28' },
  high: { sv: 'Hög ton', thai: 'ตรี', mark: '\u0301', path: 'M4 10 Q24 8 36 2' },
  rising: { sv: 'Stigande ton', thai: 'จัตวา', mark: '\u030C', path: 'M4 18 Q18 28 36 4' },
};
export const TONE_ORDER = ['mid', 'low', 'falling', 'high', 'rising'];

export const MARKS = {
  '': { sv: 'Inget tonmärke', name: '–' },
  '\u0E48': { sv: 'ไม้เอก', name: '่' },
  '\u0E49': { sv: 'ไม้โท', name: '้' },
  '\u0E4A': { sv: 'ไม้ตรี', name: '๊' },
  '\u0E4B': { sv: 'ไม้จัตวา', name: '๋' },
};

/**
 * Räkna ut tonen.
 * @param {'M'|'H'|'L'} cls
 * @param {boolean} live  levande stavelse
 * @param {boolean} longVowel
 * @param {string} mark   '' | ่ | ้ | ๊ | ๋
 * @returns {{tone: string, why: string}}
 */
export function computeTone(cls, live, longVowel, mark) {
  const clsSv = { M: 'mellanklass', H: 'högklass', L: 'lågklass' }[cls];
  if (mark === '\u0E48') {
    return cls === 'L'
      ? { tone: 'falling', why: `ไม้เอก ( ่ ) på ${clsSv} → fallande` }
      : { tone: 'low', why: `ไม้เอก ( ่ ) på ${clsSv} → låg` };
  }
  if (mark === '\u0E49') {
    return cls === 'L'
      ? { tone: 'high', why: `ไม้โท ( ้ ) på ${clsSv} → hög` }
      : { tone: 'falling', why: `ไม้โท ( ้ ) på ${clsSv} → fallande` };
  }
  if (mark === '\u0E4A') return { tone: 'high', why: 'ไม้ตรี ( ๊ ) → alltid hög (används bara med mellanklass)' };
  if (mark === '\u0E4B') return { tone: 'rising', why: 'ไม้จัตวา ( ๋ ) → alltid stigande (används bara med mellanklass)' };
  if (live) {
    return cls === 'H'
      ? { tone: 'rising', why: 'Högklass + levande stavelse → stigande' }
      : { tone: 'mid', why: `${clsSv[0].toUpperCase() + clsSv.slice(1)} + levande stavelse → mellanton` };
  }
  if (cls === 'L') {
    return longVowel
      ? { tone: 'falling', why: 'Lågklass + död stavelse med lång vokal → fallande' }
      : { tone: 'high', why: 'Lågklass + död stavelse med kort vokal → hög' };
  }
  return { tone: 'low', why: `${clsSv[0].toUpperCase() + clsSv.slice(1)} + död stavelse → låg` };
}

// Vokalmallar: C = konsonant, T = tonmärke, F = slutkonsonant
const VOWELS = [
  { r: 'a', long: false, open: (C, T) => C + T + 'ะ', closed: (C, T, F) => C + '\u0E31' + T + F },
  { r: 'aa', long: true, open: (C, T) => C + T + 'า', closed: (C, T, F) => C + T + 'า' + F },
  { r: 'i', long: false, open: (C, T) => C + '\u0E34' + T, closed: (C, T, F) => C + '\u0E34' + T + F },
  { r: 'ii', long: true, open: (C, T) => C + '\u0E35' + T, closed: (C, T, F) => C + '\u0E35' + T + F },
  { r: 'u', long: false, open: (C, T) => C + '\u0E38' + T, closed: (C, T, F) => C + '\u0E38' + T + F },
  { r: 'uu', long: true, open: (C, T) => C + '\u0E39' + T, closed: (C, T, F) => C + '\u0E39' + T + F },
  { r: 'ee', long: true, open: (C, T) => 'เ' + C + T, closed: (C, T, F) => 'เ' + C + T + F },
  { r: 'ɛɛ', long: true, open: (C, T) => 'แ' + C + T, closed: (C, T, F) => 'แ' + C + T + F },
  { r: 'oo', long: true, open: (C, T) => 'โ' + C + T, closed: (C, T, F) => 'โ' + C + T + F },
  { r: 'o', long: false, open: (C, T) => 'โ' + C + T + 'ะ', closed: null },
];

const FINALS = [
  { f: '', r: '', live: null },
  { f: 'น', r: 'n', live: true },
  { f: 'ง', r: 'ng', live: true },
  { f: 'ม', r: 'm', live: true },
  { f: 'ก', r: 'k', live: false },
  { f: 'ด', r: 't', live: false },
  { f: 'บ', r: 'p', live: false },
];

const INITIALS = CONSONANTS.filter(
  (c) => c.kind !== 'obsolete' && !['ฎ', 'ฏ', 'ฐ', 'ฑ', 'ฒ', 'ณ', 'ฌ', 'ฬ', 'ษ', 'ศ', 'ภ', 'ฆ', 'ธ'].includes(c.ch)
);

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function addTone(rom, tone) {
  const m = TONES[tone].mark;
  if (!m) return rom;
  const i = rom.search(/[aeiouɛɔəʉ]/);
  if (i < 0) return rom;
  return (rom.slice(0, i + 1) + m + rom.slice(i + 1)).normalize('NFC');
}

export function randomSyllable() {
  for (;;) {
    const c = pick(INITIALS);
    const v = pick(VOWELS);
    let fin = pick(FINALS);
    if (!v.closed) fin = FINALS[0];
    const marks = c.cls === 'M' ? ['', '', '\u0E48', '\u0E49', '\u0E4A', '\u0E4B'] : ['', '', '', '\u0E48', '\u0E49'];
    const T = pick(marks);
    const live = fin.f ? fin.live : v.long;
    const text = fin.f ? v.closed(c.ch, T, fin.f) : v.open(c.ch, T);
    const { tone, why } = computeTone(c.cls, live, v.long, T);
    const init = c.init === 'ʔ' ? '' : c.init;
    const rom = addTone(init + v.r + fin.r, tone);
    return {
      text, tone, why, rom, c, live, long: v.long, mark: T,
      steps: [
        `${c.ch} = ${({ M: 'mellanklass', H: 'högklass', L: 'lågklass' })[c.cls]}`,
        `${v.long ? 'Lång' : 'Kort'} vokal${fin.f ? `, slutar på -${fin.r}` : ', inget slutljud'} → ${live ? 'levande' : 'död'} stavelse`,
        T ? `Tonmärke: ${MARKS[T].sv}` : 'Inget tonmärke',
      ],
    };
  }
}

export function toneSvg(tone, size = 40) {
  return `<svg class="tone-svg" viewBox="0 0 40 30" width="${size}" height="${size * 0.75}" aria-hidden="true">
    <line x1="2" y1="15" x2="38" y2="15" class="tone-mid-line"/>
    <path d="${TONES[tone].path}" class="tone-path"/></svg>`;
}
