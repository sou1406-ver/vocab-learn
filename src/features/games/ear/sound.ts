import { muted } from "../fx/sound";
function voice(text: string, rate = 1) {
  return new Promise<void>((done) => {
    const said = new SpeechSynthesisUtterance(text);
    said.lang = "en-US";
    said.rate = rate;
    said.onend = said.onerror = () => done();
    speechSynthesis.speak(said);
  });
}
export const audible = () =>
  !!window.speechSynthesis && !!window.SpeechSynthesisUtterance;
let context: AudioContext | undefined;
function crackle(seconds: number) {
  context ??= new AudioContext();
  const size = Math.round(context.sampleRate * seconds);
  const buffer = context.createBuffer(1, size, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * 0.12;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start();
  return new Promise<void>((done) => setTimeout(done, seconds * 1000));
}
/** Reads a line with static over the missing word. Returns a stop function. */
export function garbled(before: string, after: string) {
  let on = true;
  speechSynthesis.cancel();
  void (async () => {
    if (/\w/.test(before)) await voice(before);
    if (on) await crackle(0.7);
    if (on && /\w/.test(after)) await voice(after);
  })();
  return () => {
    on = false;
    speechSynthesis.cancel();
  };
}
/** A soft kick, or a light tick for the beat in between. */
export function drum(strong: boolean) {
  if (muted()) return;
  context ??= new AudioContext();
  const now = context.currentTime;
  const tone = context.createOscillator();
  const level = context.createGain();
  tone.frequency.setValueAtTime(strong ? 150 : 900, now);
  tone.frequency.exponentialRampToValueAtTime(strong ? 45 : 700, now + 0.12);
  level.gain.setValueAtTime(strong ? 0.35 : 0.05, now);
  level.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  tone.connect(level).connect(context.destination);
  tone.start(now);
  tone.stop(now + 0.16);
}
