/** Sound effects are synthesised here and voices come from the browser: no audio files. */
import { getLang } from '../core/i18n';

const KEY = 'story-town:sound';

let on = true;
try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* storage blocked: keep sound on */ }
let ctx: AudioContext | null = null;

export const soundOn = () => on;

export function toggleSound(): boolean {
  on = !on;
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* not remembered */ }
  if (!on) hush();
  return on;
}

function audio(): AudioContext | null {
  if (!on) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, at: number, length: number, type: OscillatorType = 'sine', volume = 0.15) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + length);
}

export const sfx = {
  tap: () => tone(520, 0, 0.08, 'triangle'),
  pick: () => { tone(660, 0, 0.12, 'triangle'); tone(990, 0.07, 0.16, 'triangle'); },
  place: () => { tone(220, 0, 0.12, 'square', 0.06); tone(330, 0.05, 0.12, 'triangle'); },
  no: () => tone(200, 0, 0.18, 'triangle', 0.1),
  chirp: () => [1700, 2100, 1900, 2400].forEach((f, i) => tone(f, i * 0.09, 0.08, 'sine', 0.07)),
  quack: () => { tone(430, 0, 0.1, 'sawtooth', 0.05); tone(330, 0.09, 0.14, 'sawtooth', 0.05); },
  rustle: () => [900, 700, 1100].forEach((f, i) => tone(f, i * 0.04, 0.05, 'triangle', 0.03)),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle')),
  giggle: () => [780, 980, 860, 1080].forEach((f, i) => tone(f, i * 0.08, 0.07, 'triangle', 0.09)),
  magic: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, i * 0.07, 0.35, 'sine', 0.08)),
  plop: () => { tone(420, 0, 0.09, 'sine', 0.14); tone(260, 0.07, 0.16, 'sine', 0.12); },
  pop: () => tone(880, 0, 0.06, 'sine', 0.12),
  hiccup: () => { tone(300, 0, 0.07, 'square', 0.05); tone(620, 0.07, 0.1, 'triangle', 0.12); },
  squeak: () => { tone(900, 0, 0.09, 'sine', 0.09); tone(1250, 0.08, 0.12, 'sine', 0.08); },
  honk: () => { tone(330, 0, 0.16, 'sawtooth', 0.06); tone(290, 0.18, 0.22, 'sawtooth', 0.06); },
  fade: () => [660, 520, 390].forEach((f, i) => tone(f, i * 0.18, 0.3, 'sine', 0.08)),
  crash: () => [180, 140, 100].forEach((f, i) => tone(f, i * 0.09, 0.2, 'sawtooth', 0.06)),
  sniff: () => { tone(520, 0, 0.12, 'sine', 0.06); tone(440, 0.2, 0.2, 'sine', 0.06); },
  /** One step of a small tune, 0 to 4. */
  sing: (i: number) => { const n = [523, 587, 659, 784, 880][i % 5]; tone(n, 0, 0.5, 'triangle', 0.13); tone(n / 2, 0, 0.6, 'sine', 0.08); },
  tune: () => [523, 659, 784, 659, 880, 784, 1047].forEach((n, i) => tone(n, i * 0.24, 0.4, 'triangle', 0.1)),
  whistle: () => { tone(1900, 0, 0.55, 'sine', 0.12); tone(1960, 0.02, 0.5, 'triangle', 0.06); },
  knock: () => [0, 0.22, 0.44].forEach((at) => tone(150, at, 0.09, 'square', 0.09)),
  gust: () => wind(0.6, 0.12),
  blow: () => wind(1.1, 0.25),
};

function wind(seconds: number, volume: number) {
  const a = audio();
  if (!a) return;
  const buffer = a.createBuffer(1, a.sampleRate * seconds, a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
  const src = a.createBufferSource();
  const filter = a.createBiquadFilter();
  const gain = a.createGain();
  src.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.value = 700;
  gain.gain.value = volume;
  src.connect(filter).connect(gain).connect(a.destination);
  src.start();
}

export function hush() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

/** Reads a line aloud when the device has a voice for the language; the text is always on screen too. */
export function speak(text: string, pitch = 1.1) {
  hush();
  if (!on || !('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  const english = getLang() === 'en';
  u.lang = english ? 'en-US' : 'zh-CN';
  u.rate = 0.9;
  u.pitch = pitch;
  const voice = speechSynthesis.getVoices().find((v) => (english ? /^en[-_]US/i : /^zh[-_](CN|Hans)/i).test(v.lang));
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}
