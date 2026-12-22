import { scramble, shuffle, type Card } from "../game";
import type { Stream } from "../words";
/** True when the letters are enough to write the word. */
export function writes(letters: string, word: string) {
  const left = [...letters];
  return [...word].every((l) => {
    const i = left.indexOf(l);
    if (i >= 0) left.splice(i, 1);
    return i >= 0;
  });
}
export type Bowl = { letters: string[]; wanted: Card[]; more: string[] };
const most = 6;
/** Letters of one word, and the other words that hide in them. */
export function bowl(words: Stream, all: Card[]): Bowl {
  for (let i = 0; ; i++) {
    const base = words.next((c) => c.text.length >= 6 && c.text.length <= 7);
    const seen = new Set([base.text]);
    const inside = all.filter(({ text }) => {
      if (text.length < 3 || text.length > base.text.length) return false;
      if (seen.has(text) || !writes(base.text, text)) return false;
      return seen.add(text);
    });
    // ponytail: a poor word is redealt; after 40 tries anything will do
    if (inside.length < 3 && i < 40) continue;
    const some = shuffle(inside).slice(0, most - 1);
    return {
      letters: scramble(base.text),
      wanted: [...some, base].sort((a, b) => a.text.length - b.text.length),
      more: inside.filter((c) => !some.includes(c)).map((c) => c.text),
    };
  }
}
