// Uppläsning med telefonens inbyggda thailändska röst (Web Speech API).
const VOICE_KEY = 'thai-skrift-voice';
let thaiVoice = null;
let warned = false;
const listeners = new Set();

const isThai = (v) => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('th');

// Premium > förbättrad > övriga. Lokala röster före nätverksröster.
function quality(v) {
  const id = `${v.voiceURI} ${v.name}`.toLowerCase();
  if (id.includes('premium')) return 3;
  if (id.includes('enhanced') || id.includes('förbättrad')) return 2;
  return v.localService === false ? 0 : 1;
}

export function thaiVoices() {
  if (!hasSpeech()) return [];
  return speechSynthesis.getVoices().filter(isThai).sort((a, b) => quality(b) - quality(a));
}

export function voiceLabel(v) {
  const q = quality(v);
  const tag = q === 3 ? ' (premium)' : q === 2 ? ' (förbättrad)' : '';
  return /enhanced|premium|förbättrad/i.test(v.name) ? v.name : v.name + tag;
}

function loadVoice() {
  const voices = thaiVoices();
  const saved = localStorage.getItem(VOICE_KEY);
  thaiVoice = voices.find((v) => v.voiceURI === saved) || voices[0] || null;
  listeners.forEach((fn) => fn());
}

if ('speechSynthesis' in window) {
  loadVoice();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoice);
}

export function onVoicesChanged(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function currentVoice() { return thaiVoice; }
export function setVoice(uri) {
  localStorage.setItem(VOICE_KEY, uri);
  loadVoice();
}

export function hasSpeech() {
  return 'speechSynthesis' in window;
}

export function speak(text, { rate = 0.75, onMissing } = {}) {
  if (!hasSpeech()) {
    onMissing?.('Din webbläsare saknar talsyntes.');
    return;
  }
  if (!thaiVoice) loadVoice();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'th-TH';
  if (thaiVoice) u.voice = thaiVoice;
  u.rate = rate;
  speechSynthesis.speak(u);
  if (!thaiVoice && !warned) {
    warned = true;
    onMissing?.('Ingen thailändsk röst hittades. Installera thai under telefonens inställningar för text-till-tal.');
  }
}
