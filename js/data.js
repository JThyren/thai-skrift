// Data för thai-skriften, ordnad enligt den indiska (sanskrit) skriftkartan.
// Rader = VAR i munnen ljudet bildas. Kolumner = HUR det bildas.
// Klass: M = mellanklass, H = högklass, L = lågklass.

export const CLASS_INFO = {
  M: { sv: 'Mellanklass', short: 'Mellan', thai: 'อักษรกลาง' },
  H: { sv: 'Högklass', short: 'Hög', thai: 'อักษรสูง' },
  L: { sv: 'Lågklass', short: 'Låg', thai: 'อักษรต่ำ' },
};

export const ROWS = [
  { id: 'velar', sv: 'Velar', thai: 'วรรค ก', where: 'Längst bak – tungryggen mot mjuka gommen (som k, g).', final: '-k' },
  { id: 'palatal', sv: 'Palatal', thai: 'วรรค จ', where: 'Tungan mot hårda gommen (som tj, j).', final: '-t' },
  { id: 'retroflex', sv: 'Retroflex', thai: 'วรรค ฎ', where: 'Tungspetsen böjd bakåt mot gomtaket (som svenskt "rt" i "kort").', final: '-t' },
  { id: 'dental', sv: 'Dental', thai: 'วรรค ด', where: 'Tungspetsen mot tänderna (som t, d).', final: '-t' },
  { id: 'labial', sv: 'Labial', thai: 'วรรค บ', where: 'Läpparna (som p, b, m).', final: '-p' },
];

export const EXTRA_ROWS = [
  { id: 'semi', sv: 'Halvvokaler', thai: 'อวรรค', where: 'Mjuka, tonande ljud (y, r, l, w) – precis som i sanskrit.' },
  { id: 'sib', sv: 'Väsljud & övriga', thai: 'อวรรค', where: 'Väsljuden s, h – samt อ och ฮ.' },
];

export const COLS = [
  { n: 1, sv: 'Tonlös, oaspirerad', ex: 'k som i "sky" – ingen luftpuff', cls: 'M' },
  { n: 2, sv: 'Tonlös, aspirerad', ex: 'k som i "katt" – med luftpuff', cls: 'H' },
  { n: 3, sv: 'Tonande', ex: 'g i sanskrit → kh i thai', cls: 'L' },
  { n: 4, sv: 'Tonande aspirerad', ex: 'gh i sanskrit → kh i thai', cls: 'L' },
  { n: 5, sv: 'Nasal', ex: 'ng, ñ, n, m', cls: 'L' },
];

// kind: 'skt' = finns i sanskritkartan, 'added' = thailändskt tillägg, 'obsolete' = används inte längre
export const CONSONANTS = [
  // Velar
  { ch: 'ก', cls: 'M', init: 'k', fin: 'k', name: 'ไก่', nameRom: 'kài', nameSv: 'kyckling', row: 'velar', col: 1, skt: 'क', sktRom: 'ka', kind: 'skt' },
  { ch: 'ข', cls: 'H', init: 'kh', fin: 'k', name: 'ไข่', nameRom: 'khài', nameSv: 'ägg', row: 'velar', col: 2, skt: 'ख', sktRom: 'kha', kind: 'skt' },
  { ch: 'ฃ', cls: 'H', init: 'kh', fin: 'k', name: 'ขวด', nameRom: 'khùuat', nameSv: 'flaska', row: 'velar', col: 2, kind: 'obsolete', note: 'Föråldrad – används inte i modern thai.' },
  { ch: 'ค', cls: 'L', init: 'kh', fin: 'k', name: 'ควาย', nameRom: 'khwaai', nameSv: 'vattenbuffel', row: 'velar', col: 3, skt: 'ग', sktRom: 'ga', kind: 'skt', note: 'Var ett tonande g i sanskrit – i thai har det blivit kh, men behållit låg klass.' },
  { ch: 'ฅ', cls: 'L', init: 'kh', fin: 'k', name: 'คน', nameRom: 'khon', nameSv: 'människa', row: 'velar', col: 3, kind: 'obsolete', note: 'Föråldrad – används inte i modern thai.' },
  { ch: 'ฆ', cls: 'L', init: 'kh', fin: 'k', name: 'ระฆัง', nameRom: 'rá-khang', nameSv: 'klocka (tempel)', row: 'velar', col: 4, skt: 'घ', sktRom: 'gha', kind: 'skt' },
  { ch: 'ง', cls: 'L', init: 'ng', fin: 'ng', name: 'งู', nameRom: 'nguu', nameSv: 'orm', row: 'velar', col: 5, skt: 'ङ', sktRom: 'ṅa', kind: 'skt', note: 'ng-ljudet kan stå först i ordet i thai – öva på "ngaa".' },
  // Palatal
  { ch: 'จ', cls: 'M', init: 'j', fin: 't', name: 'จาน', nameRom: 'jaan', nameSv: 'tallrik', row: 'palatal', col: 1, skt: 'च', sktRom: 'ca', kind: 'skt', note: 'Ett oaspirerat "tj" – mellan svenskt "tj" och "dj".' },
  { ch: 'ฉ', cls: 'H', init: 'ch', fin: '', name: 'ฉิ่ง', nameRom: 'chìng', nameSv: 'cymbaler', row: 'palatal', col: 2, skt: 'छ', sktRom: 'cha', kind: 'skt' },
  { ch: 'ช', cls: 'L', init: 'ch', fin: 't', name: 'ช้าง', nameRom: 'cháang', nameSv: 'elefant', row: 'palatal', col: 3, skt: 'ज', sktRom: 'ja', kind: 'skt' },
  { ch: 'ซ', cls: 'L', init: 's', fin: 't', name: 'โซ่', nameRom: 'sôo', nameSv: 'kedja', row: 'palatal', col: 3, kind: 'added', note: 'Thailändskt tillägg: ช med en extra krok → s-ljud. Ärver låg klass från ช.' },
  { ch: 'ฌ', cls: 'L', init: 'ch', fin: '', name: 'เฌอ', nameRom: 'chəə', nameSv: 'träd', row: 'palatal', col: 4, skt: 'झ', sktRom: 'jha', kind: 'skt' },
  { ch: 'ญ', cls: 'L', init: 'y', fin: 'n', name: 'หญิง', nameRom: 'yǐng', nameSv: 'kvinna', row: 'palatal', col: 5, skt: 'ञ', sktRom: 'ña', kind: 'skt', note: 'Nasalen ñ har blivit y i början av ord och n i slutet.' },
  // Retroflex
  { ch: 'ฎ', cls: 'M', init: 'd', fin: 't', name: 'ชฎา', nameRom: 'chá-daa', nameSv: 'huvudbonad', row: 'retroflex', col: 1, kind: 'added', note: 'Thailändskt tillägg för d-ljudet (som inte fanns i kolumn 1). Mellanklass, precis som kolumnen.' },
  { ch: 'ฏ', cls: 'M', init: 't', fin: 't', name: 'ปฏัก', nameRom: 'pà-tàk', nameSv: 'oxpåk', row: 'retroflex', col: 1, skt: 'ट', sktRom: 'ṭa', kind: 'skt' },
  { ch: 'ฐ', cls: 'H', init: 'th', fin: 't', name: 'ฐาน', nameRom: 'thǎan', nameSv: 'piedestal', row: 'retroflex', col: 2, skt: 'ठ', sktRom: 'ṭha', kind: 'skt' },
  { ch: 'ฑ', cls: 'L', init: 'th', fin: 't', name: 'มณโฑ', nameRom: 'mon-thoo', nameSv: 'Montho (drottning i Ramakien)', row: 'retroflex', col: 3, skt: 'ड', sktRom: 'ḍa', kind: 'skt', note: 'Uttalas ibland d, som i บัณฑิต (ban-dìt) – ett minne av sanskritens tonande ḍ.' },
  { ch: 'ฒ', cls: 'L', init: 'th', fin: 't', name: 'ผู้เฒ่า', nameRom: 'phûu-thâo', nameSv: 'åldring', row: 'retroflex', col: 4, skt: 'ढ', sktRom: 'ḍha', kind: 'skt' },
  { ch: 'ณ', cls: 'L', init: 'n', fin: 'n', name: 'เณร', nameRom: 'neen', nameSv: 'novis (ung munk)', row: 'retroflex', col: 5, skt: 'ण', sktRom: 'ṇa', kind: 'skt' },
  // Dental
  { ch: 'ด', cls: 'M', init: 'd', fin: 't', name: 'เด็ก', nameRom: 'dèk', nameSv: 'barn', row: 'dental', col: 1, kind: 'added', note: 'Thailändskt tillägg för d-ljudet. Mellanklass, precis som kolumnen.' },
  { ch: 'ต', cls: 'M', init: 't', fin: 't', name: 'เต่า', nameRom: 'tào', nameSv: 'sköldpadda', row: 'dental', col: 1, skt: 'त', sktRom: 'ta', kind: 'skt', note: 'Oaspirerat t – som i "sto", utan luftpuff.' },
  { ch: 'ถ', cls: 'H', init: 'th', fin: 't', name: 'ถุง', nameRom: 'thǔng', nameSv: 'påse', row: 'dental', col: 2, skt: 'थ', sktRom: 'tha', kind: 'skt', note: 'th = t med luftpuff (inte engelskt "th").' },
  { ch: 'ท', cls: 'L', init: 'th', fin: 't', name: 'ทหาร', nameRom: 'thá-hǎan', nameSv: 'soldat', row: 'dental', col: 3, skt: 'द', sktRom: 'da', kind: 'skt' },
  { ch: 'ธ', cls: 'L', init: 'th', fin: 't', name: 'ธง', nameRom: 'thong', nameSv: 'flagga', row: 'dental', col: 4, skt: 'ध', sktRom: 'dha', kind: 'skt' },
  { ch: 'น', cls: 'L', init: 'n', fin: 'n', name: 'หนู', nameRom: 'nǔu', nameSv: 'mus', row: 'dental', col: 5, skt: 'न', sktRom: 'na', kind: 'skt' },
  // Labial
  { ch: 'บ', cls: 'M', init: 'b', fin: 'p', name: 'ใบไม้', nameRom: 'bai-máai', nameSv: 'löv', row: 'labial', col: 1, kind: 'added', note: 'Thailändskt tillägg för b-ljudet. Mellanklass, precis som kolumnen.' },
  { ch: 'ป', cls: 'M', init: 'p', fin: 'p', name: 'ปลา', nameRom: 'plaa', nameSv: 'fisk', row: 'labial', col: 1, skt: 'प', sktRom: 'pa', kind: 'skt', note: 'Oaspirerat p – som i "spel".' },
  { ch: 'ผ', cls: 'H', init: 'ph', fin: '', name: 'ผึ้ง', nameRom: 'phʉ̂ng', nameSv: 'bi', row: 'labial', col: 2, skt: 'फ', sktRom: 'pha', kind: 'skt', note: 'ph = p med luftpuff (inte f!).' },
  { ch: 'ฝ', cls: 'H', init: 'f', fin: '', name: 'ฝา', nameRom: 'fǎa', nameSv: 'lock', row: 'labial', col: 2, kind: 'added', note: 'Thailändskt tillägg: ผ med förlängd "svans" → f-ljud. Ärver hög klass från ผ.' },
  { ch: 'พ', cls: 'L', init: 'ph', fin: 'p', name: 'พาน', nameRom: 'phaan', nameSv: 'fotskål (offerskål)', row: 'labial', col: 3, skt: 'ब', sktRom: 'ba', kind: 'skt' },
  { ch: 'ฟ', cls: 'L', init: 'f', fin: 'p', name: 'ฟัน', nameRom: 'fan', nameSv: 'tand', row: 'labial', col: 3, kind: 'added', note: 'Thailändskt tillägg: พ med förlängd "svans" → f-ljud. Ärver låg klass från พ.' },
  { ch: 'ภ', cls: 'L', init: 'ph', fin: 'p', name: 'สำเภา', nameRom: 'sǎm-phao', nameSv: 'djonk (segelfartyg)', row: 'labial', col: 4, skt: 'भ', sktRom: 'bha', kind: 'skt' },
  { ch: 'ม', cls: 'L', init: 'm', fin: 'm', name: 'ม้า', nameRom: 'máa', nameSv: 'häst', row: 'labial', col: 5, skt: 'म', sktRom: 'ma', kind: 'skt' },
  // Halvvokaler
  { ch: 'ย', cls: 'L', init: 'y', fin: 'i', name: 'ยักษ์', nameRom: 'yák', nameSv: 'jätte', row: 'semi', col: 1, skt: 'य', sktRom: 'ya', kind: 'skt', note: 'I slutet bildar ย en diftong: -ai, -ui, -ooi …' },
  { ch: 'ร', cls: 'L', init: 'r', fin: 'n', name: 'เรือ', nameRom: 'rʉa', nameSv: 'båt', row: 'semi', col: 2, skt: 'र', sktRom: 'ra', kind: 'skt', note: 'Rullande r (ofta uttalat som l i vardagligt tal).' },
  { ch: 'ล', cls: 'L', init: 'l', fin: 'n', name: 'ลิง', nameRom: 'ling', nameSv: 'apa', row: 'semi', col: 3, skt: 'ल', sktRom: 'la', kind: 'skt' },
  { ch: 'ว', cls: 'L', init: 'w', fin: 'o', name: 'แหวน', nameRom: 'wɛ̌ɛn', nameSv: 'ring', row: 'semi', col: 4, skt: 'व', sktRom: 'va', kind: 'skt', note: 'I slutet bildar ว en diftong: -ao, -iu, -ɛɛo …' },
  { ch: 'ฬ', cls: 'L', init: 'l', fin: 'n', name: 'จุฬา', nameRom: 'jù-laa', nameSv: 'drake (pappersdrake)', row: 'semi', col: 5, skt: 'ळ', sktRom: 'ḷa', kind: 'skt' },
  // Väsljud & övriga
  { ch: 'ศ', cls: 'H', init: 's', fin: 't', name: 'ศาลา', nameRom: 'sǎa-laa', nameSv: 'paviljong', row: 'sib', col: 1, skt: 'श', sktRom: 'śa', kind: 'skt' },
  { ch: 'ษ', cls: 'H', init: 's', fin: 't', name: 'ฤๅษี', nameRom: 'rʉʉ-sǐi', nameSv: 'eremit', row: 'sib', col: 2, skt: 'ष', sktRom: 'ṣa', kind: 'skt' },
  { ch: 'ส', cls: 'H', init: 's', fin: 't', name: 'เสือ', nameRom: 'sʉ̌a', nameSv: 'tiger', row: 'sib', col: 3, skt: 'स', sktRom: 'sa', kind: 'skt' },
  { ch: 'ห', cls: 'H', init: 'h', fin: '', name: 'หีบ', nameRom: 'hìip', nameSv: 'kista', row: 'sib', col: 4, skt: 'ह', sktRom: 'ha', kind: 'skt', note: 'Används också som "ห นำ" – ett tyst h framför låga konsonanter som ändrar tonen.' },
  { ch: 'อ', cls: 'M', init: 'ʔ', fin: '', name: 'อ่าง', nameRom: 'àang', nameSv: 'balja', row: 'sib', col: 5, skt: 'अ', sktRom: 'a', kind: 'skt', note: 'Glottalstöt / "tyst" vokalbärare – står där när ordet börjar med en vokal.' },
  { ch: 'ฮ', cls: 'L', init: 'h', fin: '', name: 'นกฮูก', nameRom: 'nók-hûuk', nameSv: 'uggla', row: 'sib', col: 6, kind: 'added', note: 'Thailändskt tillägg: lågklass-partner till ห.' },
];

export const byChar = Object.fromEntries(CONSONANTS.map((c) => [c.ch, c]));

// Text som läses upp: "กอ ไก่"
export function spokenName(c) {
  return `${c.ch}อ ${c.name}`;
}

// ---- Vokaler ----
// Indiska ordningen (sanskrit) och dess thailändska motsvarigheter
export const SKT_VOWELS = [
  { skt: 'अ', sktRom: 'a', thai: 'อะ', note: 'Kort a. Visarga (ः) blev thailändska ะ.' },
  { skt: 'आ', sktRom: 'ā', thai: 'อา', note: 'Lång a.' },
  { skt: 'इ', sktRom: 'i', thai: 'อิ' },
  { skt: 'ई', sktRom: 'ī', thai: 'อี' },
  { skt: 'उ', sktRom: 'u', thai: 'อุ', note: 'Thailändskt u låter som svenskt o i "bok".' },
  { skt: 'ऊ', sktRom: 'ū', thai: 'อู' },
  { skt: 'ऋ', sktRom: 'ṛ', thai: 'ฤ', note: 'Vokaliskt r – i thai uttalat rʉ, ri eller rəə.' },
  { skt: 'ॠ', sktRom: 'ṝ', thai: 'ฤๅ', note: 'rʉʉ' },
  { skt: 'ऌ', sktRom: 'ḷ', thai: 'ฦ', note: 'lʉ (sällsynt)' },
  { skt: 'ॡ', sktRom: 'ḹ', thai: 'ฦๅ', note: 'lʉʉ (sällsynt)' },
  { skt: 'ए', sktRom: 'e', thai: 'เอ' },
  { skt: 'ऐ', sktRom: 'ai', thai: 'ไอ' },
  { skt: 'ओ', sktRom: 'o', thai: 'โอ' },
  { skt: 'औ', sktRom: 'au', thai: 'เอา' },
  { skt: 'अं', sktRom: 'aṃ', thai: 'อำ', note: 'Anusvara (ं) blev thailändska ํ – syns i อำ.' },
];

// Korta/långa par. hint = svensk uttalshjälp
export const VOWEL_PAIRS = [
  { s: 'อะ', l: 'อา', sr: 'a', lr: 'aa', hint: 'a som i "hatt" / "hat"' },
  { s: 'อิ', l: 'อี', sr: 'i', lr: 'ii', hint: 'i som i "vitt" / "vit"' },
  { s: 'อึ', l: 'อือ', sr: 'ʉ', lr: 'ʉʉ', hint: 'som ett i, fast med tungan längre bak och orundade läppar' },
  { s: 'อุ', l: 'อู', sr: 'u', lr: 'uu', hint: 'svenskt o som i "bott" / "bot"' },
  { s: 'เอะ', l: 'เอ', sr: 'e', lr: 'ee', hint: 'e som i "fett" / "fet"' },
  { s: 'แอะ', l: 'แอ', sr: 'ɛ', lr: 'ɛɛ', hint: 'ä som i "lätt" / "läs"' },
  { s: 'โอะ', l: 'โอ', sr: 'o', lr: 'oo', hint: 'å som i "kål" (kort/lång)' },
  { s: 'เอาะ', l: 'ออ', sr: 'ɔ', lr: 'ɔɔ', hint: 'öppet å som i "gått" / "dåre"' },
  { s: 'เออะ', l: 'เออ', sr: 'ə', lr: 'əə', hint: 'som e:et i "gosse" (neutral vokal)' },
  { s: 'เอียะ', l: 'เอีย', sr: 'ia', lr: 'iia', hint: 'i + a (diftong)' },
  { s: 'เอือะ', l: 'เอือ', sr: 'ʉa', lr: 'ʉʉa', hint: 'ʉ + a (diftong)' },
  { s: 'อัวะ', l: 'อัว', sr: 'ua', lr: 'uua', hint: 'u + a (diftong), som "oa"' },
];

export const VOWEL_SPECIAL = [
  { v: 'อำ', r: 'am', hint: 'สระอำ – kort a + m (anusvara ํ)' },
  { v: 'ไอ', r: 'ai', hint: 'ไม้มลาย – den vanliga formen' },
  { v: 'ใอ', r: 'ai', hint: 'ไม้ม้วน – bara i ca 20 ord' },
  { v: 'เอา', r: 'ao', hint: 'som "au" i "Laura"' },
];

export const VOWELS_FLAT = [
  ...VOWEL_PAIRS.flatMap((p) => [
    { v: p.s, r: p.sr, len: 'kort', hint: p.hint },
    { v: p.l, r: p.lr, len: 'lång', hint: p.hint },
  ]),
  ...VOWEL_SPECIAL.map((x) => ({ v: x.v, r: x.r, len: 'kort', hint: x.hint })),
];

// ---- Lektioner ----
const rowLetters = (row, includeAdded = false) =>
  CONSONANTS.filter((c) => c.row === row && (c.kind === 'skt' || (includeAdded && c.kind === 'added'))).map((c) => c.ch);

export const LESSONS = [
  {
    id: 'idea',
    title: 'Idén: den indiska kartan',
    sub: 'Varför thai-skriften är logisk',
    sections: [
      { type: 'text', html: `
        <p>Thai-skriften kommer från Indien (via de sydindiska Pallava-skrifterna och khmer). Sanskrit ordnade sina konsonanter i en <b>karta</b>: en rad för varje plats i munnen, en kolumn för varje sätt att uttala.</p>
        <p>Det smarta: om du vet <b>var</b> en bokstav sitter på kartan så vet du nästan allt om den – hur den låter, vilken <b>klass</b> den har (och därmed hur tonerna fungerar) och hur den låter i <b>slutet</b> av ett ord.</p>` },
      { type: 'grid', mode: 'skt' },
      { type: 'text', html: `
        <h3>Raderna – var i munnen?</h3>
        <ol class="rows-list">
          <li><b>Velar</b> – längst bak (k)</li>
          <li><b>Palatal</b> – hårda gommen (tj)</li>
          <li><b>Retroflex</b> – tungspetsen böjd bakåt (ṭ)</li>
          <li><b>Dental</b> – tänderna (t)</li>
          <li><b>Labial</b> – läpparna (p)</li>
        </ol>
        <p>Du rör dig alltså från halsen och fram till läpparna. Säg raderna högt: <i>ka – ca – ṭa – ta – pa</i> och känn hur ljudet flyttar framåt.</p>
        <h3>Kolumnerna – hur?</h3>
        <ol class="rows-list">
          <li><b>Tonlös, oaspirerad</b> – k som i "sky"</li>
          <li><b>Tonlös, aspirerad</b> – k med luftpuff som i "katt"</li>
          <li><b>Tonande</b> – g</li>
          <li><b>Tonande aspirerad</b> – gh</li>
          <li><b>Nasal</b> – ng</li>
        </ol>
        <p>Säg en rad som en ramsa: <i>ka – kha – ga – gha – nga</i>. Det är så indiska barn lär sig alfabetet – och det är så du kommer att lära dig thai.</p>` },
      { type: 'tip', html: 'Håll en hand framför munnen: på kolumn 2 ska du känna en luftpuff, på kolumn 1 nästan ingen. Den skillnaden är betydelsebärande i thai!' },
    ],
  },
  {
    id: 'velar', title: 'Rad 1: Velar – ก', sub: 'ก ข ค ฆ ง',
    sections: [
      { type: 'text', html: `<p>Den första raden bildas längst bak i munnen. I sanskrit: <span class="deva">क ख ग घ ङ</span> – ka, kha, ga, gha, ṅa.</p>
        <p>Thai har <b>tappat de tonande ljuden</b>: ค (ga) och ฆ (gha) uttalas idag båda som <b>kh</b>, precis som ข. Men de har kvar sin plats på kartan – och därmed sin klass.</p>` },
      { type: 'grid', rows: ['velar'], mode: 'skt' },
      { type: 'cards', letters: ['ก', 'ข', 'ค', 'ฆ', 'ง'] },
      { type: 'tip', html: 'ฃ och ฅ är två föråldrade varianter i samma rad. Du ser dem i alfabetet men inte i modern text.' },
    ],
    quiz: { letters: ['ก', 'ข', 'ค', 'ฆ', 'ง'], modes: ['sound', 'map', 'listen'] },
  },
  {
    id: 'palatal', title: 'Rad 2: Palatal – จ', sub: 'จ ฉ ช ฌ ญ',
    sections: [
      { type: 'text', html: `<p>Tungan mot hårda gommen. Sanskrit: <span class="deva">च छ ज झ ञ</span> – ca, cha, ja, jha, ña.</p>
        <p>Samma mönster som rad 1: kolumn 3 och 4 (ช, ฌ) har blivit aspirerade <b>ch</b>. Nasalen ญ (ña) uttalas <b>y</b> i början av ord.</p>` },
      { type: 'grid', rows: ['palatal'], mode: 'skt' },
      { type: 'cards', letters: ['จ', 'ฉ', 'ช', 'ฌ', 'ญ'] },
      { type: 'tip', html: 'Se mönstret: kolumn 2, 3 och 4 låter likadant (aspirerat). Skillnaden syns först när vi kommer till klasser och toner.' },
    ],
    quiz: { letters: ['จ', 'ฉ', 'ช', 'ฌ', 'ญ'], modes: ['sound', 'map', 'listen'] },
  },
  {
    id: 'retroflex', title: 'Rad 3: Retroflex – ฏ', sub: 'ฏ ฐ ฑ ฒ ณ',
    sections: [
      { type: 'text', html: `<p>Sanskrit: <span class="deva">ट ठ ड ढ ण</span> – ṭa, ṭha, ḍa, ḍha, ṇa. Tungspetsen böjs bakåt.</p>
        <p>Thai har inga retroflexa ljud, så den här raden <b>låter precis som den dentala raden</b> (t, th, th, th, n). Raden används främst i lånord från sanskrit och pali – t.ex. ณ i <span class="th">คุณ</span> (khun, "du").</p>` },
      { type: 'grid', rows: ['retroflex'], mode: 'skt' },
      { type: 'cards', letters: ['ฏ', 'ฐ', 'ฑ', 'ฒ', 'ณ'] },
      { type: 'tip', html: 'Knep: retroflex-bokstäverna är ofta "krångligare" varianter av sina dentala kusiner. Lär dig dem som par: ฏ/ต, ฐ/ถ, ฑ/ท, ฒ/ธ, ณ/น.' },
    ],
    quiz: { letters: ['ฏ', 'ฐ', 'ฑ', 'ฒ', 'ณ'], modes: ['sound', 'map'] },
  },
  {
    id: 'dental', title: 'Rad 4: Dental – ต', sub: 'ต ถ ท ธ น',
    sections: [
      { type: 'text', html: `<p>Sanskrit: <span class="deva">त थ द ध न</span> – ta, tha, da, dha, na. Tungspetsen mot tänderna.</p>
        <p>En mycket vanlig rad. ท och ธ (da, dha) uttalas <b>th</b> – alltså t med luftpuff, inte engelskt "th".</p>` },
      { type: 'grid', rows: ['retroflex', 'dental'], mode: 'skt' },
      { type: 'cards', letters: ['ต', 'ถ', 'ท', 'ธ', 'น'] },
    ],
    quiz: { letters: ['ต', 'ถ', 'ท', 'ธ', 'น', 'ฏ', 'ฐ', 'ฑ', 'ฒ', 'ณ'], modes: ['sound', 'map', 'listen'] },
  },
  {
    id: 'labial', title: 'Rad 5: Labial – ป', sub: 'ป ผ พ ภ ม',
    sections: [
      { type: 'text', html: `<p>Sanskrit: <span class="deva">प फ ब भ म</span> – pa, pha, ba, bha, ma. Läpparna.</p>
        <p>ผ, พ och ภ uttalas alla <b>ph</b> = p med luftpuff. Inte f! (f-ljudet kommer i lektionen om tillägg.)</p>` },
      { type: 'grid', rows: ['labial'], mode: 'skt' },
      { type: 'cards', letters: ['ป', 'ผ', 'พ', 'ภ', 'ม'] },
      { type: 'tip', html: 'Nu har du hela 5×5-kartan! Gå till fliken <b>Kartan</b> och se den i sin helhet.' },
    ],
    quiz: { letters: ['ป', 'ผ', 'พ', 'ภ', 'ม'], modes: ['sound', 'map', 'listen'] },
  },
  {
    id: 'classes', title: 'Kolumnerna = klasserna', sub: 'Mellan · Hög · Låg',
    sections: [
      { type: 'text', html: `<p>Här kommer det stora genombrottet. Thai har tre <b>konsonantklasser</b> som styr tonerna. Att plugga dem utantill är tungt – men kartan ger dem gratis:</p>
        <ul class="class-rules">
          <li><span class="pill M">Mellan</span> Kolumn 1 – tonlös, oaspirerad</li>
          <li><span class="pill H">Hög</span> Kolumn 2 – tonlös, aspirerad</li>
          <li><span class="pill L">Låg</span> Kolumn 3, 4 och 5 – de (ursprungligen) tonande</li>
        </ul>
        <p>Det är därför thai har flera bokstäver för samma ljud: ข (hög) och ค (låg) låter båda kh, men de ger olika toner.</p>` },
      { type: 'grid', rows: ['velar', 'palatal', 'retroflex', 'dental', 'labial'], mode: 'class' },
      { type: 'tip', html: 'Minnesregel: <b>tonande i sanskrit → låg i thai</b>. Rösten "sjunker" när ljudet blev tonlöst.' },
    ],
    quiz: { letters: ['ก', 'ข', 'ค', 'ฆ', 'ง', 'จ', 'ฉ', 'ช', 'ฌ', 'ญ', 'ฏ', 'ฐ', 'ฑ', 'ฒ', 'ณ', 'ต', 'ถ', 'ท', 'ธ', 'น', 'ป', 'ผ', 'พ', 'ภ', 'ม'], modes: ['class', 'map'] },
  },
  {
    id: 'added', title: 'Thailändska tillägg', sub: 'ด บ ฎ · ซ ฝ ฟ · ฮ',
    sections: [
      { type: 'text', html: `<p>Thai behövde några ljud som sanskritkartan inte hade. Lösningen: nya bokstäver – och de placeras <b>i kartan</b> så att klassen fortfarande stämmer.</p>
        <h3>d och b → kolumn 1 (mellan)</h3>
        <p><span class="th">ฎ ด บ</span> – thailändskt d och b. De står bredvid ฏ, ต och ป i kolumn 1, och är därför <b>mellanklass</b>.</p>
        <h3>s och f → ärver klass från "föräldern"</h3>
        <p><span class="th">ซ</span> = ช + krok → s, <b>låg</b> (som ช).<br>
        <span class="th">ฝ</span> = ผ med lång svans → f, <b>hög</b> (som ผ).<br>
        <span class="th">ฟ</span> = พ med lång svans → f, <b>låg</b> (som พ).</p>
        <h3>ฮ – lågklass-h</h3>
        <p>ห är hög. ฮ lades till som dess låga partner.</p>` },
      { type: 'grid', rows: ['velar', 'palatal', 'retroflex', 'dental', 'labial'], mode: 'class', showAdded: true },
      { type: 'cards', letters: ['ด', 'บ', 'ฎ', 'ซ', 'ฝ', 'ฟ', 'ฮ'] },
    ],
    quiz: { letters: ['ด', 'บ', 'ฎ', 'ซ', 'ฝ', 'ฟ', 'ฮ', 'ต', 'ป', 'ช', 'ผ', 'พ'], modes: ['sound', 'class', 'map'] },
  },
  {
    id: 'semisib', title: 'Halvvokaler & väsljud', sub: 'ย ร ล ว ฬ · ศ ษ ส ห · อ',
    sections: [
      { type: 'text', html: `<p>Utanför 5×5-kartan har sanskrit två grupper till – och klasserna följer samma logik:</p>
        <h3>Halvvokaler: <span class="deva">य र ल व ळ</span></h3>
        <p><span class="th">ย ร ล ว ฬ</span> – y, r, l, w, l. Tonande, mjuka ljud – precis som nasalerna → <b>låg klass</b>.</p>
        <h3>Väsljud: <span class="deva">श ष स ह</span></h3>
        <p><span class="th">ศ ษ ส ห</span> – s, s, s, h. Tonlösa ljud med "luft" – precis som kolumn 2 → <b>hög klass</b>. Tre s – från sanskritens ś, ṣ och s.</p>
        <h3>อ – vokalbäraren</h3>
        <p><span class="th">อ</span> motsvarar sanskritens <span class="deva">अ</span>: ett "tomt" startljud (glottalstöt). Tonlös och oaspirerad → <b>mellanklass</b>.</p>` },
      { type: 'grid', rows: ['semi', 'sib'], mode: 'class' },
      { type: 'cards', letters: ['ย', 'ร', 'ล', 'ว', 'ฬ', 'ศ', 'ษ', 'ส', 'ห', 'อ'] },
      { type: 'tip', html: 'Nu kan du alla 9 mellanklass-konsonanter: ก จ ฎ ฏ ด ต บ ป อ. En klassisk ramsa: <span class="th">ไก่ จิก เด็ก ตาย บน ปาก โอ่ง</span> ("hönan hackade barnet som dog på krukans kant").' },
    ],
    quiz: { letters: ['ย', 'ร', 'ล', 'ว', 'ฬ', 'ศ', 'ษ', 'ส', 'ห', 'อ'], modes: ['sound', 'class', 'listen'] },
  },
  {
    id: 'finals', title: 'Slutljud: raden bestämmer', sub: '-k · -t · -p · -ng · -n · -m',
    sections: [
      { type: 'text', html: `<p>I slutet av en stavelse "kollapsar" konsonanterna till bara några få ljud – och <b>raden på kartan</b> avgör vilket:</p>
        <ul class="class-rules">
          <li><b>Velar</b> → <b>-k</b> (nasalen ง → -ng)</li>
          <li><b>Palatal, retroflex, dental</b> + väsljuden → <b>-t</b> (nasalerna → -n)</li>
          <li><b>Labial</b> → <b>-p</b> (nasalen ม → -m)</li>
          <li>ร ล ฬ ญ → <b>-n</b></li>
          <li>ย → <b>-i</b>, ว → <b>-o</b> (diftonger)</li>
        </ul>
        <p>Slutljuden -k, -t, -p är <b>osläppta</b>: munnen stängs men ingen luft släpps ut. Exempel: <span class="th">รถ</span> (rót, bil), <span class="th">นก</span> (nók, fågel), <span class="th">ภาพ</span> (phâap, bild).</p>` },
      { type: 'grid', rows: ['velar', 'palatal', 'retroflex', 'dental', 'labial'], mode: 'final', showAdded: true },
    ],
    quiz: { letters: ['ก', 'ข', 'ค', 'ง', 'จ', 'ช', 'ซ', 'ด', 'ต', 'ถ', 'ท', 'น', 'บ', 'ป', 'พ', 'ภ', 'ม', 'ร', 'ล', 'ส', 'ศ', 'ญ', 'ณ', 'ฎ', 'ฐ'], modes: ['final'] },
  },
  {
    id: 'vowels', title: 'Vokalerna: korta & långa par', sub: 'Den indiska vokalordningen',
    sections: [
      { type: 'text', html: `<p>Även vokalerna följer den indiska ordningen. Sanskrit räknar upp dem i par – kort och lång: <span class="deva">अ आ इ ई उ ऊ …</span></p>
        <p>I thai skrivs vokalerna <b>runt</b> konsonanten: före, efter, över eller under. Här visas de med อ som "hållare".</p>` },
      { type: 'skt-vowels' },
      { type: 'text', html: '<h3>Alla thailändska par</h3><p>Längden är betydelsebärande – och viktig för tonerna! Tryck för att höra.</p>' },
      { type: 'vowel-pairs' },
      { type: 'tip', html: 'ะ i slutet av korta vokaler kommer från sanskritens <i>visarga</i> (ः) – ett litet "andetag" som markerar att vokalen är kort och avhuggen.' },
    ],
    quiz: { vowels: true, modes: ['vowel'] },
  },
  {
    id: 'tones', title: 'Tonerna', sub: 'Klass + levande/död + tonmärke',
    sections: [
      { type: 'text', html: `<p>Thai har fem toner. Tonen i en stavelse räknas ut av tre saker:</p>
        <ol class="rows-list">
          <li><b>Konsonantklassen</b> – som du får från kartan.</li>
          <li><b>Levande eller död stavelse</b> – levande: lång vokal eller slutar på -m, -n, -ng, -i, -o. Död: kort vokal utan slutljud, eller slutar på -k, -t, -p.</li>
          <li><b>Tonmärket</b> (om det finns): ่ ไม้เอก, ้ ไม้โท, ๊ ไม้ตรี, ๋ ไม้จัตวา.</li>
        </ol>` },
      { type: 'tone-table' },
      { type: 'text', html: `<h3>ห นำ – det tysta h:et</h3>
        <p>Lågklass-sonoranterna (ง ญ ณ น ม ย ร ล ว) har ingen högklass-partner. Lösningen: skriv ett tyst <span class="th">ห</span> framför, så följer stavelsen <b>högklass</b>-reglerna: <span class="th">หมา</span> (mǎa, hund), <span class="th">หนู</span> (nǔu, mus).</p>` },
      { type: 'tip', html: 'Använd fliken <b>Toner</b> för att räkna ut toner steg för steg och träna på påhittade stavelser.' },
    ],
    quiz: { modes: ['tone'] },
  },
];

export const LESSON_LETTERS = Object.fromEntries(
  LESSONS.map((l) => [l.id, (l.sections || []).filter((s) => s.type === 'cards').flatMap((s) => s.letters)])
);

export const ALL_ROW_IDS = [...ROWS.map((r) => r.id), ...EXTRA_ROWS.map((r) => r.id)];
export const rowInfo = (id) => [...ROWS, ...EXTRA_ROWS].find((r) => r.id === id);
export { rowLetters };
