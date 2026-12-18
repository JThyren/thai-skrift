// Uppläsning med telefonens inbyggda thailändska röst (Web Speech API).
let thaiVoice = null;
let warned = false;

function loadVoice() {
  if (!('speechSynthesis' in window)) return;
  const voices = speechSynthesis.getVoices();
  thaiVoice = voices.find((v) => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('th')) || null;
}

if ('speechSynthesis' in window) {
  loadVoice();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoice);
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
