import type { Episode, Line } from "../../data/episode";
import type { Vocabulary } from "../episode/content";
import { eligible, type History } from "../../lib/srs";
import { day } from "../../lib/date";
export type Card = {
  id: string;
  text: string;
  meaning: string;
  due?: boolean;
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
  finish: (missed: Card[], moves?: number) => void;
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
export function deal(pool: Card[], size: number) {
  const mixed = shuffle(pool);
  return shuffle(
    [...mixed.filter((c) => c.due), ...mixed.filter((c) => !c.due)].slice(
      0,
      size,
    ),
  );
}
export function pairs(cards: Card[]) {
  return shuffle(
    cards.flatMap((c) => [
      { ...c, label: c.text, lang: "en" },
      { ...c, label: c.meaning, lang: "vi" },
    ]),
  );
}
export function questions(cards: Card[]) {
  return cards.map((answer) => ({
    answer,
    options: shuffle([
      answer,
      ...shuffle(
        cards.filter((c) => c.id !== answer.id && c.meaning !== answer.meaning),
      ).slice(0, 2),
    ]),
  }));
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
