/** One tone or puff of noise: when it starts, how long it lasts, how loud. */
type Note = {
  at?: number;
  for: number;
  loud: number;
  /** Tone in Hz, sliding to `to`; without it the note is noise. */
  hz?: number;
  to?: number;
  wave?: OscillatorType;
  /** Low-pass cutoff of the noise. */
  soft?: number;
};
const tune = (
  hz: number[],
  gap: number,
  long: number,
  loud: number,
  wave: OscillatorType = "triangle",
): Note[] =>
  hz.map((f, i) => ({
    hz: f,
    at: i * gap,
    for: i + 1 < hz.length ? long : long * 1.8,
    loud,
    wave,
  }));
// All made here from tones and noise, so there are no files or licences.
export const sounds = {
  tap: [{ hz: 520, to: 380, for: 0.04, loud: 0.1 }],
  right: tune([659, 988], 0.08, 0.13, 0.3),
  wrong: [
    { hz: 220, to: 130, for: 0.24, loud: 0.26, wave: "triangle" },
    { hz: 208, to: 123, for: 0.24, loud: 0.1, wave: "square" },
  ],
  slip: [{ hz: 190, to: 150, for: 0.1, loud: 0.28, wave: "triangle" }],
  go: tune([392, 523, 784], 0.07, 0.09, 0.24),
  tick: [{ hz: 1100, for: 0.03, loud: 0.14, wave: "sine" }],
  hint: tune([880, 1175], 0.07, 0.1, 0.14, "sine"),
  win: tune([523, 659, 784, 1047], 0.11, 0.2, 0.3),
  end: tune([440, 392, 349], 0.13, 0.17, 0.24),
  record: tune([784, 988, 1175, 1568, 1976], 0.07, 0.14, 0.22, "sine"),
  pop: [
    { for: 0.07, loud: 0.5, soft: 3200 },
    { hz: 700, to: 180, for: 0.08, loud: 0.3 },
  ],
  thud: [
    { hz: 170, to: 55, for: 0.15, loud: 0.55, wave: "sine" },
    { for: 0.05, loud: 0.3, soft: 900 },
  ],
  zap: [{ hz: 1500, to: 220, for: 0.14, loud: 0.16, wave: "sawtooth" }],
  boom: [
    { for: 0.35, loud: 0.5, soft: 700 },
    { hz: 110, to: 38, for: 0.32, loud: 0.5, wave: "sine" },
  ],
  slash: [
    { for: 0.12, loud: 0.35, soft: 5200 },
    { at: 0.07, hz: 150, to: 50, for: 0.2, loud: 0.5, wave: "sine" },
  ],
  splash: [{ for: 0.28, loud: 0.3, soft: 1500 }],
  eat: [
    { hz: 330, to: 620, for: 0.07, loud: 0.3 },
    { at: 0.06, hz: 500, to: 820, for: 0.07, loud: 0.26 },
  ],
  knock: [
    { hz: 320, to: 210, for: 0.07, loud: 0.4, wave: "sine" },
    { for: 0.03, loud: 0.25, soft: 2000 },
  ],
  crack: [
    { for: 0.05, loud: 0.45, soft: 4500 },
    { at: 0.07, for: 0.07, loud: 0.35, soft: 3000 },
  ],
  fall: [{ hz: 780, to: 120, for: 0.5, loud: 0.2, wave: "sine" }],
  flip: [{ for: 0.06, loud: 0.22, soft: 2600 }],
  door: [
    { hz: 95, to: 70, for: 0.3, loud: 0.35, wave: "triangle" },
    { at: 0.05, for: 0.22, loud: 0.16, soft: 800 },
  ],
  coin: tune([1319, 1976], 0.06, 0.12, 0.18, "sine"),
  step: [{ for: 0.07, loud: 0.8, soft: 1300 }],
  send: [{ hz: 420, to: 1050, for: 0.13, loud: 0.2, wave: "sine" }],
} satisfies Record<string, Note[]>;
export type Sound = keyof typeof sounds;
export const lasts = (name: Sound) =>
  Math.max(...sounds[name].map((n: Note) => (n.at ?? 0) + n.for));
/** Puts a sound on the timeline; `raise` shifts it up in semitones. */
export function schedule(
  context: BaseAudioContext,
  out: AudioNode,
  name: Sound,
  start: number,
  raise = 0,
) {
  for (const n of sounds[name] as Note[]) {
    const at = start + (n.at ?? 0);
    const level = context.createGain();
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(n.loud, at + 0.006);
    level.gain.exponentialRampToValueAtTime(0.0001, at + n.for);
    level.connect(out);
    if (n.hz) {
      const tone = context.createOscillator();
      const up = 2 ** (raise / 12);
      tone.type = n.wave ?? "triangle";
      tone.frequency.setValueAtTime(n.hz * up, at);
      if (n.to)
        tone.frequency.exponentialRampToValueAtTime(n.to * up, at + n.for);
      tone.connect(level);
      tone.start(at);
      tone.stop(at + n.for);
    } else {
      const size = Math.ceil(context.sampleRate * n.for);
      const buffer = context.createBuffer(1, size, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
      const noise = context.createBufferSource();
      const filter = context.createBiquadFilter();
      filter.frequency.value = n.soft ?? 2000;
      noise.buffer = buffer;
      noise.connect(filter).connect(level);
      noise.start(at);
    }
  }
}
const key = "vocab.muted";
export const muted = () => localStorage.getItem(key) === "true";
export const mute = (on: boolean) => localStorage.setItem(key, String(on));
let context: AudioContext | undefined;
/** The one audio context of the games, or nothing where there is no audio. */
export function audio() {
  if (typeof AudioContext === "undefined") return;
  context ??= new AudioContext();
  // Browsers keep audio asleep until the first tap or key.
  if (context.state === "suspended") void context.resume();
  return context;
}
export const talking = () =>
  !!window.speechSynthesis &&
  (speechSynthesis.speaking || speechSynthesis.pending);
const played: Partial<Record<Sound, number>> = {};
export function play(name: Sound, raise = 0) {
  if (muted()) return;
  const context = audio();
  if (!context) return;
  // Two parts of a game may report the same thing at once.
  const now = performance.now();
  if (now - (played[name] ?? -100) < 60) return;
  played[name] = now;
  const volume = context.createGain();
  volume.gain.value = talking() ? 0.15 : 0.5;
  volume.connect(context.destination);
  schedule(context, volume, name, context.currentTime + 0.01, raise);
  setTimeout(() => volume.disconnect(), lasts(name) * 1000 + 200);
}
