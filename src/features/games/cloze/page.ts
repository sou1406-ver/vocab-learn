import type { Frame } from "../bank/frames";
import { shuffle, type Card } from "../game";
/** One word on the page; `fits` are the words that may fill its gap. */
export type Token = { word: string; tail: string; fits?: string[] };
export type Line = { card: Card; tokens: Token[] };
export type Page = { lines: Line[]; story: boolean };
const token = (raw: string): Token => {
  const [, head, tail] = /^(.*?[\p{L}\p{N}])([^\p{L}\p{N}]*)$/u.exec(raw) ?? [
    "",
    raw,
    "",
  ];
  // Short words and names carry too little to be remembered by.
  return /^[a-z][a-z']{2,}$/.test(head) || /^(I'm|It's|Don't)$/.test(head)
    ? { word: head, tail, fits: [head.toLowerCase()] }
    : { word: raw, tail: "" };
};
const written = (card: Card): Line => ({
  card,
  tokens: card.text.split(" ").map(token),
});
/** A frame shows one word but takes any that makes sense. */
const framed = (f: Frame): Line => {
  const word = shuffle(f.fits)[0];
  const text = f.start + word + f.end;
  return {
    card: { id: f.id, text, meaning: f.meaning.replace("…", "(" + word + ")") },
    tokens: text
      .split(" ")
      .map((raw, i) =>
        i === f.start.split(" ").length - 1
          ? { word, tail: raw.slice(word.length), fits: f.fits }
          : token(raw),
      ),
  };
};
/** Pages take turns: part of the story, then lines from everywhere. */
export function book(script: Card[], lines: Card[], frames: Frame[]) {
  const decks = [shuffle(lines), shuffle(frames)];
  const turn = [0, 0];
  const deal = (k: number) => decks[k][turn[k]++ % decks[k].length];
  let page = 0;
  return (): Page => {
    const story = page++ % 3 === 0 && script.length > 3;
    if (story) {
      const at = Math.floor(Math.random() * (script.length - 3));
      return { story, lines: script.slice(at, at + 4).map(written) };
    }
    const some = [deal(0), deal(0), deal(0)].map(written);
    return { story, lines: shuffle([...some, framed(deal(1) as Frame)]) };
  };
}
/** Marks a word by its line and place. */
export const spot = (line: number, at: number) => line * 100 + at;
/** Words that can still burn away. */
export const fuel = (page: Page, gone: number[]) =>
  page.lines.flatMap((l, i) =>
    l.tokens.flatMap((t, k) =>
      t.fits && !gone.includes(spot(i, k)) ? [spot(i, k)] : [],
    ),
  );
