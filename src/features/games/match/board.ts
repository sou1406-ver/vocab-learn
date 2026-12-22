import { extras, groups } from "../bank/groups";
import { shuffle, type Card } from "../game";
export type Kin = { id: string; name: string; words: Card[] };
/** Topic words with a meaning, each in one group only. */
export function kins(pool: Card[]): Kin[] {
  const homes = new Map<string, number>();
  const all = groups.map((g) => ({
    g,
    texts: [...new Set([...g.words.map((w) => w.text), ...extras(g)])],
  }));
  for (const { texts } of all)
    for (const t of texts) homes.set(t, (homes.get(t) ?? 0) + 1);
  return all.map(({ g, texts }) => ({
    id: g.id,
    name: g.meaning,
    words: texts.flatMap((text): Card[] => {
      if (homes.get(text) !== 1) return [];
      const known =
        g.words.find((w) => w.text === text) ??
        pool.find((c) => c.text === text && c.pos !== "v");
      return known ? [{ id: "en:" + text, text, meaning: known.meaning }] : [];
    }),
  }));
}
/** Four groups of four, all mixed up. */
export function board(all: Kin[], last: string[] = []) {
  const fresh = all.filter((k) => !last.includes(k.id) && k.words.length > 3);
  const four = shuffle(fresh)
    .slice(0, 4)
    .map((k) => ({ ...k, words: shuffle(k.words).slice(0, 4) }));
  return { four, tiles: shuffle(four.flatMap((k) => k.words)) };
}
