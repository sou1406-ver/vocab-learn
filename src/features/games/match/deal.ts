import type { Episode, Line } from "../../../data/episode";
import type { Card } from "../game";
export function halves(line: string) {
  const words = line.trim().split(/\s+/);
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}
/** Whole lines of the episode with a fitting number of words. */
export const scriptCards = (e: Episode, min: number, max: number): Card[] =>
  e.script.flatMap((l) => {
    if (!spoken(l)) return [];
    const count = l.en.split(/\s+/).length;
    return count < min || count > max
      ? []
      : [{ id: e.id + ":" + l.id, text: l.en, meaning: l.vi }];
  });
const window = 4;
const spoken = (l: Episode["script"][number]): l is Line =>
  "en" in l && l.speaker !== "pet" && /^[ln]/.test(l.id);
/** Runs of four lines in a row; a branch in the story ends a run. */
export function scenes(e: Episode): Card[] {
  const out: Card[] = [];
  let run: Line[] = [];
  for (const l of e.script) {
    if (/^b/.test(l.id)) run = [];
    else if (spoken(l)) run.push(l);
    if (run.length < window) continue;
    out.push({
      id: e.id + ":" + run[0].id,
      text: run[0].en,
      meaning: run[0].vi,
      lines: run,
    });
    run = [];
  }
  return out;
}
