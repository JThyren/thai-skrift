// Uppläsning. Standard är appens egen röst (audio/, skapad med tools/make-voice.py),
// där varje stavelse har rätt ton. Telefonens röst (Web Speech API) är reserv och valbar.
const VOICE_KEY = 'thai-skrift-rost';
export const APP_VOICE = 'app';
const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
const player = new Audio();
player.preload = 'auto';
let files = null; // text → ljudfil
let warned = false;
const listeners = new Set();

const ready = fetch('./audio/index.json')
  .then((r) => (r.ok ? r.json() : {}))
  .catch(() => ({}))
  .then((x) => { files = x; });

const isThai = (v) => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('th');

// Premium > förbättrad > övriga. Lokala röster före nätverksröster.
function quality(v) {
  const id = `${v.voiceURI} ${v.name}`.toLowerCase();
  if (id.includes('premium')) return 3;
  if (id.includes('enhanced') || id.includes('förbättrad')) return 2;
  return v.localService === false ? 0 : 1;
}

export function thaiVoices() {
  return synth ? synth.getVoices().filter(isThai).sort((a, b) => quality(b) - quality(a)) : [];
}

export function voiceLabel(v) {
  const tag = ['', '', ' (förbättrad)', ' (premium)'][quality(v)];
  return /enhanced|premium|förbättrad/i.test(v.name) ? v.name : v.name + tag;
}

synth?.addEventListener?.('voiceschanged', () => listeners.forEach((fn) => fn()));
export function onVoicesChanged(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function selectedVoice() {
  const saved = localStorage.getItem(VOICE_KEY);
  return thaiVoices().some((v) => v.voiceURI === saved) ? saved : APP_VOICE;
}
export function setVoice(id) { localStorage.setItem(VOICE_KEY, id); }
export const hasAudio = (text) => !!files?.[text];

function speakWithPhone(text, rate, onMissing) {
  if (!synth) { onMissing?.('Ljudet kunde inte spelas upp.'); return; }
  const voices = thaiVoices();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'th-TH';
  const voice = voices.find((v) => v.voiceURI === selectedVoice()) || voices[0];
  if (voice) u.voice = voice;
  u.rate = rate;
  u.onstart = () => played(`telefonens röst${voice ? ` (${voice.name})` : ''}`);
  synth.speak(u);
  if (!voice && !warned) {
    warned = true;
    onMissing?.('Ljudet kunde inte spelas upp. Kontrollera internetanslutningen.');
  }
}

// Vilken röst som senast hördes, visas under Öva
export let lastPlayed = '';
let onPlayed = null;
export function setOnPlayed(fn) { onPlayed = fn; }
function played(name) { lastPlayed = name; onPlayed?.(); }
player.addEventListener('playing', () => played('appens röst'));

let turn = 0;
export function speak(text, { rate = 0.75, onMissing } = {}) {
  const mine = ++turn;
  synth?.cancel();
  player.pause();
  if (selectedVoice() !== APP_VOICE) { speakWithPhone(text, rate, onMissing); return; }
  const play = () => {
    if (mine !== turn) return;
    if (!hasAudio(text)) { speakWithPhone(text, rate, onMissing); return; }
    player.src = `./audio/${files[text]}.mp3`;
    player.play().catch((e) => {
      // AbortError = ett nytt ljud startade, NotAllowedError = iOS kräver ett tryck först
      if (mine === turn && !['AbortError', 'NotAllowedError'].includes(e.name)) speakWithPhone(text, rate, onMissing);
    });
  };
  if (files) play(); else ready.then(play);
}
