"""Skapar appens röst: audio/*.mp3 + audio/index.json.

  pip install pythaitts praat-parselmouth lameenc numpy
  node tools/list-sounds.mjs > sounds.json
  python tools/make-voice.py sounds.json audio [del] [antal delar]
  python tools/make-voice.py sounds.json audio index

Rösten är MakHamTTS "Paradee" (PyThaiTTS, Apache 2.0). Modellen får fonem direkt, och
varje enskild stavelse får sedan den thailändska standardtonens tonhöjdskurva (Praat),
så att tonen alltid är den som appens regler räknar ut.
"""
import json, os, re, sys, unicodedata
import numpy as np

SR, CENTER, SPEED = 24000, 6.0, 0.85
ARROW = {'mid': '→', 'low': '↓', 'falling': '↘', 'high': '↑', 'rising': '↗'}
# Tonhöjd i halvtoner kring röstens mittläge, från stavelsens början till slut
SHAPE = {'mid': [0, .1, .1, 0, 0, -.2, -.5, -.9, -1.4], 'low': [-1, -1.8, -2.6, -3.2, -3.7, -4.2, -4.6, -5, -5.2],
         'falling': [2.4, 3.5, 4.3, 4.6, 4.0, 2.4, 0, -2.6, -4.4], 'high': [.2, 0, .2, .6, 1.3, 2.2, 3.3, 4.2, 4.5],
         'rising': [-2, -3, -3.8, -4.2, -4, -2.8, -.8, 1.6, 3.4]}
INIT = {'k': 'k', 'kh': 'kʰ', 'ng': 'ŋ', 'j': 'ʨ', 'ch': 'ʨʰ', 's': 's', 'y': 'j', 'd': 'd', 't': 't', 'th': 'tʰ', 'n': 'n', 'b': 'b',
        'p': 'p', 'ph': 'pʰ', 'f': 'f', 'm': 'm', 'r': 'r', 'l': 'l', 'w': 'w', 'h': 'h', 'ʔ': 'ʔ'}
SHORT = {'a': 'a', 'i': 'i', 'ʉ': 'ɯ', 'u': 'u', 'e': 'e', 'ɛ': 'ɛ', 'o': 'o', 'ɔ': 'ɔ', 'ə': 'ɤ', 'ia': 'ia', 'ʉa': 'ɯa', 'ua': 'ua'}
VOWEL = {**{k: v + 'ʔ' for k, v in SHORT.items()}, **{k * 2: v + 'ː' for k, v in SHORT.items() if len(k) == 1},
         'iia': 'ia', 'ʉʉa': 'ɯa', 'uua': 'ua', 'am': 'am', 'ai': 'aj', 'ao': 'aw'}
FIN = {'': '', 'k': 'k', 't': 't', 'p': 'p', 'ng': 'ŋ', 'n': 'n', 'm': 'm', 'i': 'j', 'o': 'w'}
# Namnorden, stavelse för stavelse
WORDS = {'ไก่': 'kaj↓', 'ไข่': 'kʰaj↓', 'ขวด': 'kʰuat↓', 'ควาย': 'kʰwaːj→', 'คน': 'kʰon→', 'ระฆัง': 'ra↑.kʰaŋ→', 'งู': 'ŋuː→', 'จาน': 'ʨaːn→',
         'ฉิ่ง': 'ʨʰiŋ↓', 'ช้าง': 'ʨʰaːŋ↑', 'โซ่': 'soː↘', 'เฌอ': 'ʨʰɤː→', 'หญิง': 'jiŋ↗', 'ชฎา': 'ʨʰa↑.daː→', 'ปฏัก': 'pa↓.tak↓', 'ฐาน': 'tʰaːn↗',
         'มณโฑ': 'mon→.tʰoː→', 'ผู้เฒ่า': 'pʰuː↘.tʰaw↘', 'เณร': 'neːn→', 'เด็ก': 'dek↓', 'เต่า': 'taw↓', 'ถุง': 'tʰuŋ↗', 'ทหาร': 'tʰa↑.haːn↗',
         'ธง': 'tʰoŋ→', 'หนู': 'nuː↗', 'ใบไม้': 'baj→.maːj↑', 'ปลา': 'plaː→', 'ผึ้ง': 'pʰɯŋ↘', 'ฝา': 'faː↗', 'พาน': 'pʰaːn→', 'ฟัน': 'fan→',
         'สำเภา': 'sam↗.pʰaw→', 'ม้า': 'maː↑', 'ยักษ์': 'jak↑', 'เรือ': 'rɯa→', 'ลิง': 'liŋ→', 'แหวน': 'wɛːn↗', 'จุฬา': 'ʨu↓.laː→', 'ศาลา': 'saː↗.laː→',
         'ฤๅษี': 'rɯː→.siː↗', 'เสือ': 'sɯa↗', 'หีบ': 'hiːp↓', 'อ่าง': 'ʔaːŋ↓', 'นกฮูก': 'nok↑.huːk↘'}
DIA = {'\u0300': '↓', '\u0302': '↘', '\u0301': '↑', '\u030C': '↗'}
# Sekunder som behålls före den tonande delen, efter begynnelsekonsonant
LEAD = [('ʨʰ', .16), ('ʨ', .10), ('kʰ', .13), ('tʰ', .13), ('pʰ', .13), ('s', .18), ('f', .16), ('h', .13), ('', .06)]
ASCII = {'ʉ': 'v', 'ɛ': 'x', 'ɔ': 'q', 'ə': 'z', 'ʔ': '0'}

def phon(init, vowel, fin):
    v = VOWEL[vowel]
    return INIT[init] + (v.rstrip('ʔ') + FIN[fin] if fin else v)
def sid(init, vowel, fin, tone):
    return re.sub('[ʉɛɔəʔ]', lambda m: ASCII[m[0]], f'{init}-{vowel}-{fin or "_"}-{tone}')
def nid(ch): return f'name-{ord(ch):x}'

def setup():
    global model, parselmouth, call
    import parselmouth
    from parselmouth.praat import call
    from pythaitts.pretrained.makham import MakHamTTSParadee
    model = MakHamTTSParadee(intra_op_threads=1)
def synth(ph):
    ids = [0] + [model._vocab[c] for c in ph] + [0]
    a = model._session.run(None, {'input_ids': np.array([ids]), 'speed': np.array([SPEED], dtype=np.float32)})[0][0]
    # Klipp bort modellens svaga brus: behåll konsonanten före rösten och en kort utklang
    a = a.astype(float); _, x, _ = pitch(a, 15)
    lead = next(t for start, t in LEAD if ph.startswith(start))
    a = a[max(0, int((x[0] - lead) * SR)):int((x[-1] + .07) * SR)].copy()
    i, o = int(.01 * SR), int(.05 * SR); a[:i] *= np.linspace(0, 1, i); a[-o:] *= np.linspace(1, 0, o)
    return a
def pitch(a, drop):
    s = parselmouth.Sound(a, SR); p = s.to_pitch_ac(time_step=.005, pitch_floor=100, pitch_ceiling=550)
    f, x = p.selected_array['frequency'], p.xs(); it = s.to_intensity(minimum_pitch=100, time_step=.005)
    iv = np.nan_to_num(np.array([it.get_value(t) or -99 for t in x]), nan=-99)
    ok = (f > 0) & (iv > iv.max() - drop)
    return s, x[ok], f[ok]
def shaped(ph, tone):
    a = synth(ph + ARROW[tone]); s, x, _ = pitch(a, 18)
    man = call(s, 'To Manipulation', .005, 100, 550); tier = call('Create PitchTier', 't', 0, s.duration)
    for u, y in zip(np.linspace(x[0], x[-1], 9), SHAPE[tone]): call(tier, 'Add point', float(u), 200 * 2 ** ((CENTER + y) / 12))
    call([man, tier], 'Replace pitch tier')
    return call(man, 'Get resynthesis (overlap-add)').values[0]
def heard_tone(a):
    """Vilken standardton ligger ljudets uppmätta tonhöjdskurva närmast?"""
    _, x, f = pitch(a, 18); y = 12 * np.log2(np.interp(np.linspace(x[0], x[-1], 9), x, f) / 200) - CENTER
    return min(SHAPE, key=lambda t: np.abs(y - np.array(SHAPE[t])).mean())
def norm(a):
    k = np.abs(a) > .02 * np.abs(a).max(); a = a * (.1 / np.sqrt(np.mean(a[k] ** 2))); return a * min(1, .95 / np.abs(a).max())
def save(path, a):
    import lameenc
    e = lameenc.Encoder(); e.set_bit_rate(48); e.set_in_sample_rate(SR); e.set_channels(1); e.set_quality(2); e.silence()
    a = np.concatenate([np.zeros(int(.03 * SR)), norm(a), np.zeros(int(.05 * SR))])
    open(path, 'wb').write(bytes(e.encode((a * 32767).astype(np.int16).tobytes()) + e.flush()))

def main():
    d = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    if sys.argv[3:] == ['index']:
        idx = {n['text']: nid(n['ch']) for n in d['names']} | {s['text']: sid(*s['syl'][0]) for s in d['syllables']}
        miss = [v for v in idx.values() if not os.path.exists(f'{out}/{v}.mp3')]
        assert not miss, miss[:5]
        json.dump(idx, open(f'{out}/index.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(len(idx), 'texter'); return
    part, parts = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
    setup(); bad = []; n = 0
    for s in sorted({tuple(x['syl'][0]) for x in d['syllables']})[part::parts]:
        a = shaped(phon(*s[:3]), s[3]); n += 1
        if heard_tone(a) != s[3]: bad.append((sid(*s), heard_tone(a), round(len(a) / SR, 2)))
        save(f'{out}/{sid(*s)}.mp3', a)
    for c in d['names'][part::parts]:
        w = c['text'].split(' ')[1]; ph = WORDS[w]
        want = [next((DIA[x] for x in unicodedata.normalize('NFD', y) if x in DIA), '→') for y in c['rom'].split('-')]
        assert re.findall('[→↓↘↑↗]', ph) == want, (w, ph, want)
        first = shaped(INIT[c['init']] + 'ɔː', 'rising' if c['cls'] == 'H' else 'mid')
        word = synth(ph) if '.' in ph else shaped(ph[:-1], next(t for t, x in ARROW.items() if x == ph[-1]))
        save(f"{out}/{nid(c['ch'])}.mp3", np.concatenate([norm(first), np.zeros(int(.14 * SR)), norm(word)])); n += 1
    print(f'del {part}: {n} filer, avvikande ton: {len(bad)}', bad[:12])
if __name__ == '__main__': main()
