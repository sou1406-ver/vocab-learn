import type { Episode, Line } from "../../data/episode";
import type { Vocabulary } from "../episode/content";
import { eligible, type History } from "../../lib/srs";
import { day } from "../../lib/date";
export type Card = {
  id: string;
  text: string;
  meaning: string;
  due?: boolean;
  pos?: string;
  ipa?: string;
  /** How far the player has come with the word. */
  tier?: "due" | "met" | "new" | "known";
  /** There is a picture of it in public/objects. */
  pictured?: boolean;
  /** A whole sentence to work with. */
  sentence?: { en: string; vi: string };
  /** A few lines of the episode in story order. */
  lines?: Line[];
  cue?: {
    before: string;
    after: string;
    form: string;
    vi: string;
    speaker: Line["speaker"];
  };
};
export type RoundProps = {
  cards: Card[];
  /** Everything the cards were dealt from. */
  pool: Card[];
  /** `played` replaces the dealt cards when the player brought their own. */
  finish: (
    missed: Card[],
    moves?: number,
    played?: Card[],
    score?: number,
  ) => void;
};
export function playable(e: Episode, dict: Vocabulary, history: History) {
  const used = new Set<string>();
  return [...e.newWords, ...e.reviewWords].flatMap((id) => {
    const { word, sense } = dict[id];
    if (
      !eligible(word, sense, history) ||
      used.has(word.text) ||
      used.has(sense.meaningVi) ||
      !/^([a-zA-Z]){2,11}$/.test(word.text)
    )
      return [];
    used.add(word.text);
    used.add(sense.meaningVi);
    const due = history[id]?.recall?.due;
    return [
      {
        id,
        text: word.text,
        meaning: sense.meaningVi,
        due: !!due && due <= day(),
      },
    ];
  });
}
export function shuffle<T>(items: T[]) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
/** Words from the last round wait their turn; due words lead the rest. */
export function deal(pool: Card[], size: number, last: string[] = []) {
  const rank = (c: Card) => (last.includes(c.id) ? 2 : c.due ? 0 : 1);
  return shuffle(
    shuffle(pool)
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, size),
  );
}
/** Shuffled tiles where no word touches its own meaning on the board. */
export function pairs(cards: Card[], columns: number) {
  const tiles = cards.flatMap((c) => [
    { ...c, label: c.text, lang: "en" },
    { ...c, label: c.meaning, lang: "vi" },
  ]);
  const touching = (mixed: typeof tiles) =>
    mixed.some(
      (t, i) =>
        t.id === mixed[i + columns]?.id ||
        ((i + 1) % columns > 0 && t.id === mixed[i + 1]?.id),
    );
  let mixed = shuffle(tiles);
  // ponytail: about one shuffle in five passes; the cap only guards tiny boards
  for (let i = 0; i < 200 && touching(mixed); i++) mixed = shuffle(tiles);
  return mixed;
}
export function scramble(text: string) {
  const letters = shuffle([...text]);
  if (letters.join("") === text) letters.push(letters.shift()!);
  return letters;
}
export function hint(text: string, letters: string[], picked: number[]) {
  const prefix: number[] = [];
  for (const id of picked) {
    if (letters[id] !== text[prefix.length]) break;
    prefix.push(id);
  }
  if (prefix.length < text.length)
    prefix.push(
      letters.findIndex(
        (l, i) => l === text[prefix.length] && !prefix.includes(i),
      ),
    );
  return prefix;
}
export function points(total: number, misses: number) {
  return Math.max(0, total - misses) * 100;
}

export function dialogueCards(e: Episode, pool: Card[]): Card[] {
  const used = new Set<string>();
  const cards: Card[] = [];
  for (const line of e.script) {
    if (!("words" in line) || /^b/.test(line.id)) continue;
    for (const { senseId, form } of line.words) {
      const card = pool.find((c) => c.id === senseId);
      if (!card || used.has(senseId) || !/^[a-z]+$/i.test(form)) continue;
      const parts = line.en.split(new RegExp("\\b" + form + "\\b", "i"));
      if (parts.length !== 2) continue;
      const [before, after] = parts;
      cards.push({
        ...card,
        cue: {
          before,
          after,
          form: line.en.slice(before.length, before.length + form.length),
          vi: line.vi,
          speaker: line.speaker,
        },
      });
      used.add(senseId);
      break;
    }
  }
  return cards;
}
// Telex turns "see" into "sê", so typed answers never match.
export function foreign(text: string) {
  return /[^\x20-\x7e’]/.test(text);
}
export function speak(text: string, rate = 1) {
  window.speechSynthesis?.cancel();
  if (!window.speechSynthesis) return;
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "en-US";
  voice.rate = rate;
  window.speechSynthesis.speak(voice);
}
/** A random game id, never the one just played when there is another. */
export function pickGame(ids: string[], last?: string) {
  const fresh = ids.filter((id) => id !== last);
  const from = fresh.length ? fresh : ids;
  return from[Math.floor(Math.random() * from.length)];
}
