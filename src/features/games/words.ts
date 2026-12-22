import type { Entry, Row } from "../../data/load";
import { words as pictured } from "../../data/pictures";
import { due, type History } from "../../lib/srs";
import { shuffle, type Card } from "./game";
const key = "vocab.words";
/** How well each word went in the games: 0 after a miss, up to 5. */
export type Marks = Record<string, number | undefined>;
export function marks(): Marks {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
  } catch {
    return {};
  }
}
export function remark(old: Marks, played: Card[], missed: Card[]): Marks {
  const next = { ...old };
  for (const { text } of played)
    next[text] = missed.some((c) => c.text === text)
      ? 0
      : Math.min(5, (old[text] ?? 0) + 1);
  return next;
}
export function remember(played: Card[], missed: Card[]) {
  try {
    localStorage.setItem(key, JSON.stringify(remark(marks(), played, missed)));
  } catch {
    // A full device only forgets how the words went, never the result.
  }
}
const plain = /^[a-z]{2,11}$/;
const known = 4;
/**
 * Words to play with from the whole dictionary: those due, those met before,
 * and the next new ones in order of how common they are. The better the
 * player does, the further the new ones reach.
 */
export function widen(
  rows: Row[],
  words: Card[],
  history: History,
  went: Marks = {},
): Card[] {
  const root = (id: string) => id.split("#")[0];
  const met = new Set(Object.keys(history).map(root));
  const waiting = new Set(due(history).map((p) => root(p.senseId)));
  const own = new Map(words.map((c) => [c.text, c]));
  let reach = 300 + 3 * Object.values(went).filter((n) => n! > 1).length;
  return rows.flatMap((r): Card[] => {
    if (r.functionWord || !plain.test(r.text) || !r.meaning) return [];
    const mark = went[r.text];
    const mine = own.get(r.text);
    const seen = !!mine || mark !== undefined || met.has(r.id);
    if (!seen && reach-- <= 0) return [];
    return [
      {
        id: r.id,
        text: r.text,
        meaning: r.meaning,
        ...mine,
        pos: r.pos,
        ipa: r.us,
        pictured: r.pos === "n" && pictured.has(r.text),
        tier: !seen
          ? "new"
          : mine?.due || waiting.has(r.id) || mark === 0
            ? "due"
            : mark !== undefined && mark >= known
              ? "known"
              : "met",
      },
    ];
  });
}
const senses = (meaning: string) =>
  meaning
    .toLowerCase()
    .split(/[,;()]/)
    .map((s) => s.trim())
    .filter(Boolean);
/** True when both could answer the same question. */
export const clash = (a: Card, b: Card) =>
  a.text === b.text ||
  senses(a.meaning).some((s) => senses(b.meaning).includes(s));
/** Wrong answers from the whole pool, of the same kind of word if possible. */
export function decoys(card: Card, pool: Card[], count: number): Card[] {
  const out: Card[] = [];
  const fits = shuffle(pool).sort(
    (a, b) => Number(b.pos === card.pos) - Number(a.pos === card.pos),
  );
  for (const c of fits) {
    if (out.length === count) break;
    if (![card, ...out].some((o) => clash(o, c))) out.push(c);
  }
  return out;
}
const share = { due: 0.35, met: 0.25, new: 0.35, known: 0.05 };
/** Words without end: none comes back at once, missed ones come back soon. */
export function stream(pool: Card[], last: string[] = []) {
  const recent = [...last];
  const back: { card: Card; at: number }[] = [];
  let turn = 0;
  return {
    next(fits: (c: Card) => boolean = () => true): Card {
      turn++;
      const i = back.findIndex((a) => a.at <= turn && fits(a.card));
      const wait = recent.slice(-Math.min(14, Math.floor(pool.length / 2)));
      const rested = pool.filter((c) => fits(c) && !wait.includes(c.id));
      const from = rested.length ? rested : pool;
      let roll = Math.random();
      const tier = Object.entries(share).find(([, s]) => (roll -= s) < 0)?.[0];
      const some = from.filter((c) => (c.tier ?? "met") === tier);
      const card = i < 0 ? shuffle(some.length ? some : from)[0] : back[i].card;
      if (i >= 0) back.splice(i, 1);
      recent.push(card.id);
      return card;
    },
    /** Asks for this word once more in a few turns. */
    again(card: Card) {
      if (!back.some((a) => a.card.id === card.id))
        back.push({ card, at: turn + 3 });
    },
  };
}
export type Stream = ReturnType<typeof stream>;
/** Example sentences of the dictionary, with the gap where the word stood. */
export function examples(entries: Entry[]): Card[] {
  return entries.flatMap(({ word, senses }) =>
    word.isFunctionWord
      ? []
      : senses.flatMap((s) =>
          s.learnable
            ? (s.examples ?? []).flatMap(({ en, vi }): Card[] => {
                if (!vi) return [];
                const parts = en.split(
                  new RegExp("\\b" + word.text + "\\b", "i"),
                );
                const [before, after] = parts;
                return [
                  {
                    id: s.id,
                    text: word.text,
                    meaning: s.meaningVi,
                    sentence: { en, vi },
                    cue:
                      parts.length === 2
                        ? {
                            before,
                            after,
                            form: en.slice(
                              before.length,
                              before.length + word.text.length,
                            ),
                            vi,
                            speaker: "narrator",
                          }
                        : undefined,
                  },
                ];
              })
            : [],
        ),
  );
}
