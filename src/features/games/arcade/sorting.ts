import { families, kinds } from "../bank/families";
import { groups } from "../bank/groups";
import { verbs, times, type Time } from "../bank/tenses";
import { shuffle, type Card } from "../game";
export type Bin = { id: string; name: string; note?: string };
export type Box = { card: Card; bin: string };
export type Stage = { bins: Bin[]; boxes: Box[] };
const byGroup = (): Stage => {
  const three = shuffle(groups).slice(0, 3);
  return {
    bins: three.map((g) => ({ id: g.id, name: g.meaning, note: g.text })),
    boxes: three.flatMap((g) =>
      g.words.map((w) => ({ card: { id: "en:" + w.text, ...w }, bin: g.id })),
    ),
  };
};
const byKind = (): Stage => ({
  bins: Object.entries(kinds).map(([id, name]) => ({ id, name, note: id })),
  boxes: families.flatMap(({ id, meaning, forms }) =>
    Object.entries(forms).map(([bin, text]) => ({
      card: { id: id + ":" + bin, text, meaning: "họ từ “" + meaning + "”" },
      bin,
    })),
  ),
});
const byTime = (): Stage => ({
  bins: Object.entries(times).map(([id, name]) => ({ id, name })),
  boxes: verbs.flatMap(({ text, meaning, forms }) =>
    (Object.keys(times) as Time[]).map((bin) => ({
      card: { id: "time:" + text + ":" + bin, text: forms[bin], meaning },
      bin,
    })),
  ),
});
/** Topics, parts of speech and tenses take turns. */
export function stage(turn: number): Stage {
  const { bins, boxes } = [byGroup, byKind, byTime][turn % 3]();
  return { bins, boxes: shuffle(boxes) };
}
