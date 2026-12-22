import { audio, talking } from "./sound";
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);
// Chords as MIDI notes, one a bar; every tune note comes from one scale, so
// any order of them fits.
const songs = {
  calm: {
    beat: 78,
    chords: [
      [53, 57, 60, 64],
      [52, 55, 59, 62],
      [50, 53, 57, 60],
      [48, 52, 55, 59],
    ],
    tune: [72, 74, 76, 79, 81, 84],
    /** How often a step of the bar has a tune note. */
    busy: [0.7, 0, 0.35, 0.2, 0.5, 0, 0.35, 0.15],
    bass: [0, 5],
    hat: [2, 6],
  },
  quick: {
    beat: 118,
    chords: [
      [57, 60, 64, 67],
      [53, 57, 60, 64],
      [48, 52, 55, 60],
      [55, 59, 62, 67],
    ],
    tune: [69, 72, 74, 76, 79, 81],
    busy: [0.8, 0.25, 0.5, 0.3, 0.7, 0.3, 0.5, 0.35],
    bass: [0, 3, 4, 6],
    hat: [1, 3, 5, 7],
  },
};
export type Song = keyof typeof songs;
const key = "vocab.music";
export const silent = () => localStorage.getItem(key) === "off";
export const silence = (on: boolean) =>
  localStorage.setItem(key, on ? "off" : "on");
const loud = 0.16;
/** Plays until the returned function is called. */
export function perform(name: Song) {
  const context = audio();
  if (!context) return () => {};
  const { beat, chords, tune, busy, bass, hat } = songs[name];
  const step = 60 / beat / 2;
  const out = context.createGain();
  out.gain.value = 0;
  const soft = context.createBiquadFilter();
  soft.frequency.value = 2400;
  soft.connect(out).connect(context.destination);
  const noise = context.createBuffer(1, 2400, context.sampleRate);
  noise.getChannelData(0).forEach((_, i, all) => {
    all[i] = Math.random() * 2 - 1;
  });
  function note(
    f: number,
    at: number,
    long: number,
    level: number,
    wave: OscillatorType,
    rise = 0.01,
  ) {
    const tone = context!.createOscillator();
    const gain = context!.createGain();
    tone.type = wave;
    tone.frequency.value = f;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(level, at + rise);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + long);
    tone.connect(gain).connect(soft);
    tone.start(at);
    tone.stop(at + long);
  }
  let phrase: (number | undefined)[] = [];
  let count = 0;
  let next = context.currentTime + 0.1;
  function write() {
    const n = count % 8;
    const bar = Math.floor(count / 8);
    const chord = chords[bar % chords.length];
    // A phrase of two bars comes back once before a new one is made up.
    if (count % 32 === 0) {
      let i = Math.floor(Math.random() * tune.length);
      phrase = Array.from({ length: 16 }, (_, k) => {
        i += Math.floor(Math.random() * 3) - 1;
        i = Math.max(0, Math.min(tune.length - 1, i));
        return Math.random() < busy[k % 8] ? tune[i] : undefined;
      });
    }
    if (!n)
      for (const c of chord) note(hz(c), next, step * 8.5, 0.16, "sine", 0.12);
    if (bass.includes(n)) note(hz(chord[0] - 12), next, step * 2, 0.5, "sine");
    const lead = phrase[count % 16];
    if (lead) note(hz(lead), next, step * 2.6, 0.2, "triangle");
    if (hat.includes(n)) {
      const puff = context!.createBufferSource();
      const gain = context!.createGain();
      puff.buffer = noise;
      gain.gain.value = 0.05;
      puff.connect(gain).connect(soft);
      puff.start(next);
    }
    count++;
    next += step;
  }
  const id = setInterval(() => {
    const now = context.currentTime;
    // Speech is what the games are about: music leaves at once, comes back slowly.
    const quiet = talking() || document.hidden;
    out.gain.setTargetAtTime(quiet ? 0 : loud, now, quiet ? 0.05 : 0.6);
    // After a sleeping tab the missed bars are skipped, not played in a rush.
    if (next < now) next = now + 0.05;
    while (next < now + 0.35) write();
  }, 100);
  return () => {
    clearInterval(id);
    out.gain.cancelScheduledValues(0);
    out.gain.setTargetAtTime(0, context.currentTime, 0.08);
    setTimeout(() => out.disconnect(), 600);
  };
}
