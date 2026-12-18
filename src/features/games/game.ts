import type { Episode } from "../../data/episode";
import type { Vocabulary } from "../episode/content";
import { eligible, type History } from "../../lib/srs";
export type Card = { id: string; text: string; meaning: string };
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
    return [{ id, text: word.text, meaning: sense.meaningVi }];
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
